/* What only a browser can see in a Next-gen sim: the browser checks in docs/next-gen/stack.md, in the engines behind Chrome
   and Safari. It finds every sim in next-sims/ by itself. What runs inside the page is in inpage.js.
     npm run check:browser                                     every sim, in both engines
     SIMS=moonphases ENGINES=webkit npm run check:browser      only these
     SHARD=2/6 npm run check:browser                           a part of the sims, for more than one machine
   The stills for the second checker go to stills/. */
"use strict";
const { describe, it, after } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { pathToFileURL } = require("node:url");
const playwright = require("playwright"), { root, read, sims } = require("../load.js"), { tables, allowed } = require("../inventory.js");

const LANGS = ["en", "id"], HOME = "http://localhost/", PHONE = { deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const SCREENS = { "360 × 640": { viewport: { width: 360, height: 640 }, ...PHONE }, "640 × 360": { viewport: { width: 640, height: 360 }, ...PHONE }, "1280 × 720": { viewport: { width: 1280, height: 720 } } };
const SMALL = "360 × 640", LARGE = "1280 × 720";

const list = name => process.env[name]?.split(",").map(x => x.trim()).filter(Boolean), [part, parts] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const engines = list("ENGINES") ?? ["chromium", "webkit"], asked = list("SIMS"), stills = path.join(root, "stills");
const chosen = asked ? asked.map(id => sims.find(s => s.id === id) ?? assert.fail(`there is no sim called "${id}"`)) : sims.filter(s => s.page.startsWith("next-sims/")).filter((_, i) => i % parts === part - 1);

/* ================================================================ one page at a time, and never more than the machine can take */

let free = Math.max(2, Math.floor(os.availableParallelism() * 0.75));
/** @type {(() => void)[]} */ const waiting = [];
async function turn(work) {
  if (free > 0) free--; else await new Promise(go => waiting.push(go));
  try { return await work(); } finally { const next = waiting.shift(); if (next) next(); else free++; }
}

/** The browser of each engine that is in use now, and every one that was started. */
const running = {}, started = [], start = engine => { const browser = playwright[engine].launch(); started.push(browser); return browser; };
const pause = ms => new Promise(done => setTimeout(done, ms).unref());
/** A browser on a busy machine sometimes stops answering, or loses its page. That says nothing about the sim. */
class Broken extends Error { }
const LIMIT = Number(process.env.LIMIT ?? 150) * 1000, broke = e => e instanceof Broken || /has been closed|Target crashed|Page crashed|browserType\.launch|Timeout \d+ms exceeded/.test(e.message);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
/** Opens a sim, gives it to `work`, and closes it. When the browser breaks, it is done once more in a new one. */
const visit = (engine, ...given) => turn(async () => {
  const once = browser => Promise.race([open(browser, ...given), pause(LIMIT).then(() => { throw new Broken(`${engine} didn't answer for ${LIMIT / 1000} seconds`); })]), first = running[engine] ??= start(engine);
  try { return await once(first); }
  catch (e) {
    if (!broke(e)) throw e;
    console.error(`${engine} broke, so this page is opened once more: ${e.message.split("\n")[0]}`);
    if (running[engine] === first) running[engine] = start(engine);                          // the pages that are still open in the old one can finish
    return await once(running[engine]);
  }
});
/** An error on the way is a failure, whatever the check is about. */
async function open(browser, sim, lang, { screen = LARGE, motion = "reduce", disk = false, check = true }, work) {
  const context = await (await browser).newContext({ ...SCREENS[screen], reducedMotion: motion, colorScheme: "dark", locale: "en-US" }), errors = [];
  try {
    // from disk, a browser doesn't let a page read its own pictures, so everything that measures is served
    await context.route(/^https?:/, route => {
      const { origin, pathname } = new URL(route.request().url()), file = path.join(root, decodeURIComponent(pathname));
      if (disk || origin + "/" !== HOME) { errors.push(`it asks for ${route.request().url()}`); return route.abort(); }
      if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ path: file, contentType: TYPES[path.extname(file)] });
    });
    if (check) await context.addInitScript({ path: path.join(__dirname, "inpage.js") });
    const page = await context.newPage();
    page.setDefaultTimeout(20000); page.setDefaultNavigationTimeout(90000);                 // a busy machine may take long to load a page
    page.on("pageerror", e => errors.push(String(e.stack ?? e).split("\n").slice(0, 3).join(" ")));
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    page.on("requestfailed", r => errors.push(`${r.url()} didn't load: ${r.failure()?.errorText}`));
    page.on("response", r => { if (r.status() >= 400) errors.push(`${r.url()} isn't there`); });
    await page.goto((disk ? pathToFileURL(path.join(root, sim.page)).href : HOME + sim.page) + "?lang=" + lang);
    await page.waitForSelector("canvas", { state: "attached" }).catch(() => errors.push("there is no picture on the page"));
    if (errors.length) assert.fail(`the page has errors\n  ${[...new Set(errors)].join("\n  ")}`);
    if (check) await page.evaluate(() => __check.ready()); else await page.waitForTimeout(500);
    const out = await work(page);
    assert.deepEqual([...new Set(errors)], [], "the page has errors");
    return out;
  } finally { await Promise.race([context.close(), pause(5000)]); }
}
const none = (faults, what) => assert.equal(faults.length, 0, `${faults.length} ${faults.length === 1 ? "place where" : "places where"} ${what}:\n  ${faults.slice(0, 40).join("\n  ")}`);

/* ================================================================ the checks */

after(() => Promise.race([Promise.allSettled(started.map(async browser => (await browser).close())), pause(10000)]));

describe("Next-gen sims in a browser", { concurrency: true }, () => {
  if (!chosen.length) it("has no sims to check here", () => { });
  for (const sim of chosen) for (const engine of engines) describe(`${sim.id} in ${engine}`, { concurrency: true }, () => {
    /** Going through the whole sim takes the longest, so each screen and language is walked once, for all checks that need it. */
    const walks = {}, walk = (screen, lang) => walks[screen + lang] ??= visit(engine, sim, lang, { screen }, page => page.evaluate(() => __check.walk()));
    /** What one requirement finds on every screen, in both languages. */
    const everywhere = async rule => {
      const out = [];
      await Promise.all(Object.entries(SCREENS).flatMap(([screen, { viewport }]) => LANGS.map(async lang => {
        const { faults, wide } = await walk(screen, lang);
        if (rule === "S39" && wide > viewport.width) out.push(`the phone zooms out to ${wide} px to fit it all   (${screen}, ${lang})`);
        for (const f of faults) if (f.rule === rule) out.push(`${f.what}   (${screen}, ${lang}, ${f.state})`);
      })));
      return out.sort();
    };

    it("opens from disk without an error, and nothing breaks on the way through it", () => Promise.all(LANGS.map(async lang => {
      await visit(engine, sim, lang, { disk: true, check: false }, async page => { assert.ok(await page.locator("canvas").first().isVisible(), "the picture isn't on show"); });
      await visit(engine, sim, lang, { disk: true, screen: SMALL }, page => page.evaluate(() => __check.walk({ measure: false })));
    })));

    it("opens still (S13)", () => Promise.all([SMALL, LARGE].map(async screen => none(await visit(engine, sim, "en", { screen, motion: "no-preference" }, page => page.evaluate(() => __check.still())), "it doesn't open still"))));

    const file = `docs/inventory/${sim.id}.md`, inventory = fs.existsSync(path.join(root, file)) ? tables(read(file)).Controls : null;
    it("still reaches every value that the Original's controls allowed", { skip: !inventory && asked && !sim.page.startsWith("next-sims/") && "a sim that only tests the framework has no Inventory" }, async () => {
      assert.ok(inventory, `there is no ${file}`);
      const rows = inventory.filter(row => !/^left out: \w/.test(row.at(-1))), out = [];
      await Promise.all([SMALL, LARGE].map(screen => visit(engine, sim, "en", { screen }, async page => {
        for (const row of rows) {
          for (const [name, values] of Object.entries(allowed(row[3]))) for (const what of await page.evaluate(([name, values]) => __check.reach(name, values), [name, values])) out.push(`${screen}, ${row[0]}: ${what}`);
          for (const [, name] of row.at(-1).matchAll(/`([^`]+)`/g)) for (const what of await other(page, name)) out.push(`${screen}, ${row[0]}: ${what}`);
        }
      })));
      none(out, "a value of the Original is out of reach");
    });

    it("writes and reads numbers the way the page's language does (S33)", async () => {
      const out = [];
      await Promise.all([...LANGS.map(async lang => { for (const what of await visit(engine, sim, lang, {}, page => page.evaluate(() => __check.typed()))) out.push(`${lang}: ${what}`); }),
        ...Object.keys(SCREENS).map(async screen => {
          const [en, id] = (await Promise.all(LANGS.map(lang => walk(screen, lang)))).map(w => w.states), names = [Object.keys(en), Object.keys(id)];
          assert.equal(names[0].length, names[1].length, `${screen}: the two languages have other states`);
          for (const [i, state] of names[0].entries()) {
            const there = new Map(id[names[1][i]]);
            for (const [place, text] of en[state]) if (there.has(place)) for (const what of differs(text, there.get(place))) out.push(`${what}   (${place}, ${screen}, ${state})`);
          }
        })]);
      none([...new Set(out)], "a number doesn't follow the language");
    });

    it("has enough contrast in every text and mark (S38)", async () => none(await everywhere("S38"), "the contrast is too low"));
    it("has enough contrast in every line it draws (S38)", async () => none((await Promise.all([SMALL, LARGE].map(async screen => (await visit(engine, sim, "en", { screen }, page => page.evaluate(() => __check.faint()))).map(x => `${screen}: ${x}`)))).flat(), "a line is too faint"));
    it("never scrolls sideways (S39)", async () => none(await everywhere("S39"), "it is wider than the screen"));
    it("has touch areas of at least 44 × 44 px (S40)", async () => none(await everywhere("S40"), "a touch area is too small"));
    it("has no text smaller than 12 px (S41)", async () => none(await everywhere("S41"), "a text is too small"));

    if (engine === engines.at(-1)) it("has its stills saved", () => Promise.all(Object.entries({ phone: SMALL, laptop: LARGE }).flatMap(([name, screen]) => LANGS.map(lang => visit(engine, sim, lang, { screen, check: false }, page => page.screenshot({ path: path.join(stills, sim.id, `${name}-${lang}.png`), fullPage: true }))))));
  });
});

/** The parts of a Controls row that aren't a value: the buttons of the time bar, and what is dragged in the picture. */
async function other(page, name) {
  const state = () => page.evaluate(() => ({ playing: __check.at.playing, now: JSON.stringify(__check.at.v) })), clock = () => page.evaluate(() => __check.at.v[__check.at.sim.time.of]);
  const fresh = () => page.evaluate(async () => { __check.at.reset(); scrollTo(0, 0); await __check.settle(); });
  await fresh();
  for (const [button, what] of name === "time.back" ? [[".play", "Play"], [".tostart", "to go back to the start"]] : name.startsWith("time.") ? [[".play", "Play"]] : []) if (!await page.locator(button).count()) return [`there is no button ${what}`];
  if (name === "time.play" || name === "time.pause") {
    const was = await clock();
    await page.locator(".play").click(); await page.waitForTimeout(250);
    if (!(await state()).playing || await clock() === was) return ["Play doesn't start the clock"];
    await page.locator(".play").click();
    return (await state()).playing ? ["Pause doesn't stop the clock"] : [];
  }
  if (name === "time.back") {
    await page.locator(".play").click(); await page.waitForTimeout(250); await page.locator(".tostart").click();
    return await page.evaluate(() => { const { at } = __check; return at.playing || at.v[at.sim.time.of] !== at.vars[at.sim.time.of].start; }) ? ["the button doesn't go back to the start"] : [];
  }
  // a thing in the picture that only stands there in some states, such as the eye in "From space"
  const there = await page.evaluate(async name => {
    const { at } = __check, thing = Object.values({ main: at.sim.main, second: at.sim.second, third: at.sim.third, why: at.sim.why }).some(view => view?.things?.[name]?.drag), on = () => { const e = document.querySelector(`.hit[data-thing="${name}"]`); return !!e && e.getBoundingClientRect().width > 0; };
    if (!thing) return null;
    if (on()) return true;
    for (const [other, d] of Object.entries(at.vars)) for (const x of "options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : []) { at.reset(); at.set({ [other]: x }); await __check.settle(); if (on()) return true; }
    return false;
  }, name);
  if (there === null) return [];
  if (!there) return [`"${name}" is never in the picture`];
  const { x, y, width, height } = await page.locator(`.hit[data-thing="${name}"]`).boundingBox(), was = (await state()).now, at = [x + width / 2, y + height / 2];
  for (const [dx, dy] of [[-40, -30], [40, 30]]) {
    await page.mouse.move(...at); await page.mouse.down(); await page.mouse.move(at[0] + dx / 2, at[1] + dy / 2); await page.mouse.move(at[0] + dx, at[1] + dy); await page.mouse.up();
    if ((await state()).now !== was) return [];
  }
  return [`dragging "${name}" changes nothing`];
}

/** The numbers with a point or a comma in an English text, against those in the same Indonesian one: "299,792.5" is "299.792,5". */
function differs(en, id) {
  const all = text => text.match(/\d+(?:[.,]\d+)+/g) ?? [], swap = x => x.replace(/[.,]/g, c => c === "." ? "," : "."), left = all(id);
  const missing = all(en).filter(x => { const i = left.indexOf(swap(x)); if (i >= 0) left.splice(i, 1); return i < 0; });
  return missing.length || left.length ? [`"${en}" against "${id}"`] : [];
}
