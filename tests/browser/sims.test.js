/* What only a browser can see in a Next-gen sim: the browser checks in docs/next-gen/stack.md, in the engines behind Chrome
   and Safari. It finds every sim in next-sims/ by itself. What runs inside the page is in inpage.js.
     npm run check:browser                                     every sim, in both engines
     SIMS=moonphases ENGINES=webkit npm run check:browser      only these
     SHARD=2/6 npm run check:browser                           a part of the sims, for more than one machine
   The stills for the second checker go to stills/. */
"use strict";
const { describe, it, after } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { root, read, sims } = require("../load.js"), { tables, allowed } = require("../inventory.js"), { visit, close, list, LANGS, SCREENS, SMALL, LARGE } = require("./open.js");

const [part, parts] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const engines = list("ENGINES") ?? ["chromium", "webkit"], asked = list("SIMS"), stills = path.join(root, "stills");
const chosen = asked ? asked.map(id => sims.find(s => s.id === id) ?? assert.fail(`there is no sim called "${id}"`)) : sims.filter(s => s.page.startsWith("next-sims/")).filter((_, i) => i % parts === part - 1);

const none = (faults, what) => assert.equal(faults.length, 0, `${faults.length} ${faults.length === 1 ? "place where" : "places where"} ${what}:\n  ${faults.slice(0, 40).join("\n  ")}`);

/* ================================================================ the checks */

after(close);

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

    it("stops the animation when the thing that moves is dragged, and at no other drag (S18)", async () => none(await visit(engine, sim, "en", {}, async page => {
      const things = await page.evaluate(() => { const { sim } = __check.at; return sim.time ? [sim.main, sim.second, sim.third].flatMap(view => Object.entries(view?.things ?? {}).filter(([, is]) => is.drag).map(([name]) => name)) : []; }), out = [];
      for (const name of things) out.push(...await stops(page, name));
      return out;
    }), "a drag does something else to the animation than it should"));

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

    it("lets a learner type a number straight after a press in its box", async () => {
      const out = [];
      await Promise.all(Object.entries({ mouse: LARGE, finger: SMALL }).map(([by, screen]) => visit(engine, sim, "en", { screen }, async page => {
        for (const [i, name] of (await page.evaluate(() => __check.typeable())).entries()) for (const what of await types(page, name, by, i ? [PARTS[i % 3]] : PARTS)) out.push(`${what}   (with a ${by})`);
      })));
      none(out, "typing doesn't do what it should");
    });

    it("has enough contrast in every text and mark (S38)", async () => none(await everywhere("S38"), "the contrast is too low"));
    it("has enough contrast in every line it draws (S38)", async () => none((await Promise.all([SMALL, LARGE].map(async screen => (await visit(engine, sim, "en", { screen }, page => page.evaluate(() => __check.faint()))).map(x => `${screen}: ${x}`)))).flat(), "a line is too faint"));
    it("is laid out the same after the window had another size for a while", async () => none((await Promise.all([[LARGE, { width: 800, height: 720 }], [SMALL, { width: 1280, height: 720 }]].map(([screen, other]) => visit(engine, sim, "en", { screen }, async page => {
      const places = () => page.evaluate(async () => { await __check.ready(); return __check.places(); }), was = await places();
      for (const size of [other, SCREENS[screen].viewport]) { await page.setViewportSize(size); await page.evaluate(() => __check.ready()); }
      const is = await places();
      return [...was.filter(x => !is.includes(x)).map(x => `${screen}: ${x} isn't there any more`), ...is.filter(x => !was.includes(x)).map(x => `${screen}: ${x} is new`)];
    })))).flat(), "something has moved"));
    it("keeps the picture and the panel in view while there is room, and never over the rest of the page", async () => none((await Promise.all(Object.keys(SCREENS).flatMap(screen => LANGS.map(async lang =>
      (await visit(engine, sim, lang, { screen }, page => page.evaluate(() => __check.stays()))).map(x => `${x}   (${screen}, ${lang})`))))).flat(), "one of them is where it shouldn't be"));
    it("shows the question when a Challenge asks it, and the Challenge's card after it", async () => none((await Promise.all([...Object.keys(SCREENS).map(screen => [screen, false]), [LARGE, true]].flatMap(([screen, full]) => [["en"], ["id"], ["en", "no-preference"]].map(async ([lang, motion]) =>
      (await visit(engine, sim, lang, { screen, motion }, page => page.evaluate(how => __check.asks(how), { full, glides: !!motion }))).map(x => `${x}   (${screen}, ${lang})`))))).flat(), "it is out of sight, or the page jumps"));
    it("never scrolls sideways (S39)", async () => none(await everywhere("S39"), "it is wider than the screen"));
    it("shows every number whole in the box it is typed in (S39)", async () => none(await everywhere("box"), "a number is cut off"));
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
  const there = await onShow(page, name);
  if (there === null) return [];
  if (!there) return [`"${name}" is never in the picture`];
  const was = (await state()).now;
  for (const way of WAYS) { await pull(page, name, way); if ((await state()).now !== was) return []; }
  return [`dragging "${name}" changes nothing`];
}

/** Brings a thing in the picture on show that can be dragged, also one that only stands there in some states, such as the eye in
 *  "From space". Says whether that went, or null when nothing of that name can be dragged. */
function onShow(page, name) {
  return page.evaluate(async name => {
    const { at } = __check, thing = Object.values({ main: at.sim.main, second: at.sim.second, third: at.sim.third, why: at.sim.why }).some(view => view?.things?.[name]?.drag), on = () => { const e = document.querySelector(`.hit[data-thing="${name}"]`); return !!e && e.getBoundingClientRect().width > 0; };
    if (!thing) return null;
    if (at.sim.third) { document.querySelectorAll(".vhead input")[at.sim.third.things?.[name] ? 1 : 0].click(); await __check.settle(); }      // it takes turns with the second
    if (on()) return true;
    for (const [other, d] of Object.entries(at.vars)) for (const x of "options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : []) { at.reset(); at.set({ [other]: x }); await __check.settle(); if (on()) return true; }
    return false;
  }, name);
}
/** Two ways to drag something, because it may stand at the end of the one. */
const WAYS = [[-40, -30], [40, 30]];
/** Drags a thing with the mouse, also one that is moving. */
async function pull(page, name, [dx, dy]) {
  for (let i = 0; i < 5; i++) {
    const { x, y, width, height } = await page.locator(`.hit[data-thing="${name}"]`).boundingBox(), at = [x + width / 2, y + height / 2];
    await page.mouse.move(...at); await page.mouse.down();
    const has = await page.evaluate(() => [...document.querySelectorAll(".over")].some(e => e.style.cursor === "grabbing"));   // what moves may be gone already
    if (has) { await page.mouse.move(at[0] + dx / 2, at[1] + dy / 2); await page.mouse.move(at[0] + dx, at[1] + dy); }
    await page.mouse.up();
    if (has) return;
  }
  throw Error(`"${name}" can't be taken hold of`);
}
/** Whether dragging a thing stops the animation just when it should (S18). What moves by itself is seen, not read from the sim: what
 *  changes while the animation runs is compared with what the drag changes while it stands still. */
async function stops(page, name) {
  if (!await onShow(page, name)) return [`"${name}" is never in the picture`];
  const state = () => page.evaluate(() => ({ ...__check.at.v })), changed = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]), run = on => page.evaluate(on => { const { at } = __check; if (on) at.play(); else at.pause(); }, on);
  const start = await state();
  await run(true); await page.waitForTimeout(150); await run(false);
  const still = await state(), moves = changed(start, still);
  let drags = [];
  for (const way of WAYS) if (!drags.length) { await pull(page, name, way); drags = changed(still, await state()); }
  if (!moves.length || !drags.length) return [`${moves.length ? `dragging "${name}"` : "Play"} changes nothing`];
  await run(true); await pull(page, name, WAYS[0]);
  const runs = await page.evaluate(() => __check.at.playing), same = drags.some(k => moves.includes(k));
  await run(false);
  return runs !== same ? [] : [same ? `dragging "${name}" leaves the animation running, though it moves ${drags.join(" and ")}, as running time does` : `dragging "${name}" stops the animation, though it only changes ${drags.join(" and ")}, which running time doesn't`];
}

/** Where to press in a number box: at the left, in the middle and at the right. All boxes come from the same code, so only a sim's first
 *  one is pressed in all three places, and the others in one each. */
const PARTS = [0.2, 0.5, 0.8];
/** Presses twice in the box of a variable, and then once more to type. The first press has to select the number, so that
 *  what is typed takes its place, also when the hand slips a little, or over the edge of the box. The second has to put the cursor between two digits. */
async function types(page, name, by, parts) {
  const out = [], mouse = by === "mouse", rest = () => page.waitForTimeout(mouse ? 60 : 400);   // two quick taps select a word, as everywhere
  for (const part of parts) {
    const box = await page.evaluate(name => __check.box(name), name);
    if (!box) return [];                                                     // it is never on show, which another check finds
    await rest();
    const x = box.left + part * box.width, y = box.top + box.height / 2, press = () => mouse ? page.mouse.click(x, y) : page.touchscreen.tap(x, y);
    const slip = async (from, to) => { await page.mouse.move(from, y); await page.mouse.down(); await page.mouse.move(to, y); await page.mouse.up(); }, edge = box.left + box.width;
    const now = () => page.evaluate(name => { const e = document.activeElement; return { there: e.matches("input[type=text]"), shows: e.value, cursor: e.selectionStart === e.selectionEnd, is: __check.at.v[name] }; }, name);
    await press(); await rest();
    if (!(await now()).there) { out.push(`a press on the box of ${name} doesn't get there`); continue; }
    await press(); await rest();
    if (!(await now()).cursor) out.push(`a second press in the box of ${name} doesn't put the cursor there`);
    await page.evaluate(() => document.activeElement.blur());
    if (!mouse || part === 0.2) await press(); else if (part === 0.5) await slip(x, x + 1); else await slip(edge - 2, edge + 3);
    await page.waitForTimeout(60);
    await page.keyboard.type(box.text);
    const { shows } = await now();
    if (shows !== box.text) { out.push(`typing ${box.text} in the box of ${name} gives "${shows}"`); continue; }
    await page.keyboard.press("Enter");
    const { is } = await now();
    if (Math.abs(is - box.want) > 1e-9 * Math.max(1, Math.abs(box.want))) out.push(`${name} is ${is} after typing ${box.text}`);
  }
  return out;
}

/** The numbers with a point or a comma in an English text, against those in the same Indonesian one: "299,792.5" is "299.792,5". */
function differs(en, id) {
  const all = text => text.match(/\d+(?:[.,]\d+)+/g) ?? [], swap = x => x.replace(/[.,]/g, c => c === "." ? "," : "."), left = all(id);
  const missing = all(en).filter(x => { const i = left.indexOf(swap(x)); if (i >= 0) left.splice(i, 1); return i < 0; });
  return missing.length || left.length ? [`"${en}" against "${id}"`] : [];
}
