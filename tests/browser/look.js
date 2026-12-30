/* The second checker's eyes (docs/next-gen/second-checker.md): opens a sim's Original or its Next-gen sim off screen, does what
   it is told with a real mouse, finger and keyboard, and saves pictures in stills/look/<id>/.
     npm run look -- original moonphases "shot start" "click 730 357" "wait 500" "shot from-sun"
     npm run look -- sim moonphases phone id "press Matahari" "set day 7" "shot from-sun" "text"
     npm run look -- pair moonphases from-sun-original from-sun
   Every step is one text in quotes. Before the steps of a sim: laptop (or phone, sideways, big), en (or id), calm for a learner
   who asked for less motion. The Original needs the internet, because Ruffle, which plays it, comes from there.
   To see all the steps:  npm run look */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), zlib = require("node:zlib"), playwright = require("playwright");
const { root, read, sims } = require("../load.js"), { visit, close, here, SCREENS, SMALL, LARGE, HOME, TYPES } = require("./open.js");

const [, , what, id, ...given] = process.argv, engine = process.env.ENGINE ?? "webkit", OUT = path.join(root, "stills/look", String(id));
const KINDS = { laptop: { ...SCREENS[LARGE], deviceScaleFactor: 2 }, phone: SCREENS[SMALL], sideways: SCREENS["640 × 360"], big: { viewport: { width: 1920, height: 1080 } } };
const STEPS = `Steps, for both:
  shot NAME [X Y W H]     a picture, one px for each px on the screen; of that part only, it is twice as large
  film NAME N MS          N pictures, MS apart, on one sheet
  click X Y               also: dbl X Y, move X Y (the mouse only goes there)
  drag X Y X Y            press, move, let go
  hold X Y X Y            the same without letting go, for a picture on the way; "up" lets go
  key NAME [N]            Tab, Enter, ArrowRight, Shift+Tab …, N times
  type TEXT               into whatever has the focus
  wait MS
For a sim only:
  press WORDS             the button, option, switch, tab or fold with that name
  set NAME VALUE          a variable of the model or a setting, such as "set day 7"; it takes the place of a control
  tap X Y                 a finger, on a phone
  swipe X Y X Y           a finger that drags, on a phone; only in Chromium
  whole NAME              a picture of the whole page, also what is below the window
  text                    every word on show
  values                  every variable, and what the model works out
  scroll Y                to that many px from the top
It uses WebKit. Put ENGINE=chromium before the command for the keyboard, because Safari's Tab key skips buttons, and for "swipe".
Places are px from the top left of the Original's stage or of the sim's window, as in the pictures of "shot".`;
const number = x => { const n = Number(x); if (!Number.isFinite(n)) throw Error(`"${x}" isn't a number`); return n; };
const file = name => path.join(OUT, name.replace(/\.png$/, "") + ".png");
const save = (name, body) => { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file(name), body); console.log(path.relative(root, file(name))); };

/** Pictures beside each other on one sheet, each with its name over it. @param {[string, Buffer][]} pictures */
async function sheet(browser, pictures, columns = pictures.length) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 400 } });
  try {
    await page.setContent(`<body style="margin:0;padding:8px;background:#fff;color:#000;font:600 15px sans-serif;display:grid;gap:8px;align-items:start;grid-template-columns:repeat(${columns},1fr)">${pictures.map(([name, body]) => `<div>${name}<br><img style="max-width:100%;max-height:900px" src="data:image/png;base64,${body.toString("base64")}"></div>`).join("")}`);
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    return await page.screenshot({ fullPage: true });
  } finally { await page.close(); }
}

/** One step on a page. The mouse goes there first and rests: Ruffle loses a press that comes at once. */
async function step(page, text, sim) {
  const [verb, ...rest] = text.trim().split(/\s+/), { mouse } = page, at = () => rest.map(number), rest1 = text.trim().slice(verb.length).trim(), wait = ms => page.waitForTimeout(ms);
  const go = async (x, y) => { await mouse.move(x, y); await wait(80); };
  const pull = async ([x, y, x2, y2]) => { await go(x, y); await mouse.down(); await wait(80); for (let i = 1; i <= 10; i++) { await mouse.move(x + (x2 - x) * i / 10, y + (y2 - y) * i / 10); await wait(25); } await wait(80); };
  if (verb === "shot") { const [x, y, width, height] = rest.slice(1).map(number); return save(rest[0], await page.screenshot(height ? { clip: { x, y, width, height } } : { scale: "css" })); }
  if (verb === "film") {
    const [name, n, ms] = rest, out = [], start = Date.now();
    for (let i = 0; i < number(n); i++) { while (Date.now() < start + i * number(ms)) await wait(5); out.push([`${Date.now() - start} ms`, await page.screenshot({ scale: "css" })]); }
    return save(name, await sheet(page.context().browser(), out, Math.min(4, out.length)));
  }
  if (verb === "click" || verb === "dbl") { await go(...at()); await mouse.down(); await wait(60); await mouse.up(); if (verb === "dbl") { await mouse.down({ clickCount: 2 }); await mouse.up({ clickCount: 2 }); } return wait(120); }
  if (verb === "move") return go(...at());
  if (verb === "drag") { await pull(at()); await mouse.up(); return wait(120); }
  if (verb === "hold") return pull(at());
  if (verb === "up") { await mouse.up(); return wait(120); }
  if (verb === "key") { for (let i = 0; i < number(rest[1] ?? 1); i++) { await page.keyboard.press(rest[0]); await wait(40); } return wait(80); }
  if (verb === "type") return page.keyboard.type(rest1);
  if (verb === "wait") return wait(number(rest[0]));
  if (sim) {
    if (verb === "tap") { await page.touchscreen.tap(...at()); return wait(120); }
    if (verb === "swipe") {
      if (engine !== "chromium") throw Error(`"swipe" needs ENGINE=chromium before the command`);
      const [x, y, x2, y2] = at(), finger = await page.context().newCDPSession(page), send = (type, points) => finger.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await send("touchStart", [{ x, y }]);
      for (let i = 1; i <= 12; i++) { await send("touchMove", [{ x: x + (x2 - x) * i / 12, y: y + (y2 - y) * i / 12 }]); await wait(25); }
      await send("touchEnd", []); await wait(200);
      return console.log(`the page is scrolled to ${await page.evaluate(() => Math.round(scrollY))} px`);
    }
    if (verb === "whole") return save(rest[0], await page.screenshot({ fullPage: true }));
    if (verb === "scroll") { await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), number(rest[0])); return wait(120); }
    if (verb === "text") return console.log(await page.evaluate(() => document.body.innerText.replace(/\n\s*\n+/g, "\n")));
    if (verb === "values") return console.log(await page.evaluate(() => JSON.stringify({ values: __check.at.v, results: __check.at.now.r }, null, 1)));
    if (verb === "set") {
      const [name, value] = rest, said = await page.evaluate(([name, value]) => {
        const { at } = __check, d = at.vars[name];
        if (!d) return `there is no "${name}", only ${Object.keys(at.vars).join(", ")}`;
        at.set({ [name]: "options" in d ? d.options.find(o => String(o) === value) : typeof d.start === "boolean" ? value === "true" || value === "on" : Number(value) });
      }, [name, value]);
      if (said) throw Error(said);
      return wait(120);
    }
    if (verb === "press") {
      const marked = await page.evaluate(words => {
        const plain = s => (s ?? "").replace(/\s+/g, " ").trim().toLowerCase(), want = plain(words), all = [...document.querySelectorAll("button, summary, a, input, select")].filter(e => e.getBoundingClientRect().width > 0);
        const names = e => [e.getAttribute("aria-label"), e.textContent, e.closest("label")?.textContent, e.querySelector("b, .gname, span")?.textContent].map(plain), e = all.find(e => names(e).includes(want)) ?? all.find(e => names(e).some(n => n.startsWith(want)));
        if (!e) return all.map(e => names(e).find(Boolean)).filter(Boolean).join(" | ");
        e.setAttribute("data-press", ""); return "";
      }, rest1);
      if (marked) throw Error(`nothing is called "${rest1}". There is: ${marked}`);
      const e = page.locator("[data-press]"); await e.click({ force: true }); await page.evaluate(() => document.querySelector("[data-press]")?.removeAttribute("data-press"));
      return wait(200);
    }
  }
  throw Error(`"${text}" isn't a step.\n${STEPS}`);
}

/** The Original's file, from the catalog. A few sims have two. */
function originals() {
  const page = vm.createContext({ window: {} });
  vm.runInContext(read("assets/js/catalog-data.js"), page);
  return [...new Set(page.window.ANIM.sections.flatMap(s => s.modules.flatMap(m => m.items)).filter(i => i.ready === id).map(i => i.swf))];
}
/** The size of its stage, which stands at the start of the file, in twentieths of a px. */
function stage(swf) {
  const raw = fs.readFileSync(path.join(root, swf)), body = raw.toString("latin1", 0, 3) === "CWS" ? zlib.inflateSync(raw.subarray(8)) : raw.subarray(8), n = body[0] >> 3;
  const bits = (from, long) => { let x = 0; for (let i = from; i < from + long; i++) x = x * 2 + (body[i >> 3] >> 7 - i % 8 & 1); return x; }, [x0, x1, y0, y1] = [0, 1, 2, 3].map(i => bits(5 + i * n, n));
  return { width: (x1 - x0) / 20, height: (y1 - y0) / 20 };
}

/** Plays the Original at its own size, so that a px here is a px in its code. */
async function original() {
  const all = originals(), nth = /^\d$/.test(given[0]) ? Number(given.shift()) : 1, swf = all[nth - 1];
  if (!swf) throw Error(all.length ? `there are only ${all.length} Originals` : `the catalog has no sim called "${id}"`);
  const viewport = stage(swf), ruffle = /https:\/\/[^"]+ruffle\.js/.exec(read("play.html"))[0], browser = await playwright[engine].launch();
  console.log(`${swf}, ${viewport.width} × ${viewport.height} px${all.length > 1 ? `. There are ${all.length}: ${all.join(", ")}. For the second: original ${id} 2` : ""}`);
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2 }), page = await context.newPage();
    await context.route(HOME + "**", async route => {
      const name = decodeURIComponent(new URL(route.request().url()).pathname).slice(1), body = name ? await here(name) : `<!DOCTYPE html><body style="margin:0;background:#fff"><script src="${ruffle}"></script>`;
      return body ? route.fulfill({ body, contentType: name ? TYPES[path.extname(name)] ?? "application/octet-stream" : "text/html" }) : route.fulfill({ status: 404, body: "" });
    });
    await page.goto(HOME);
    await page.evaluate(([swf, w, h]) => new Promise((done, fail) => {
      if (!window.RufflePlayer) return fail(Error("Ruffle didn't load. It needs the internet."));
      const player = RufflePlayer.newest().createPlayer();
      player.style.cssText = `display:block;width:${w}px;height:${h}px`; player.addEventListener("loadedmetadata", () => done());
      document.body.append(player); player.load({ url: swf, base: swf.slice(0, swf.lastIndexOf("/") + 1), autoplay: "on", unmuteOverlay: "hidden", letterbox: "off", contextMenu: "off" }).catch(fail);
    }), [HOME + swf, viewport.width, viewport.height]);
    await page.waitForTimeout(1500);
    for (const one of given) await step(page, one, false);
  } finally { await browser.close(); }
}

async function next() {
  const sim = sims.find(s => s.id === id) ?? (() => { throw Error(`there is no Next-gen sim called "${id}"`); })();
  let screen = KINDS.laptop, lang = "en", motion = "no-preference";
  for (; given.length && (given[0] in KINDS || ["en", "id", "calm"].includes(given[0])); given.shift()) if (given[0] in KINDS) screen = KINDS[given[0]]; else if (given[0] === "calm") motion = "reduce"; else lang = given[0];
  await visit(engine, sim, lang, { screen, motion }, async page => { for (const one of given) await step(page, one, true); });
}

/** Two pictures that are there, beside each other: the Original first. */
async function pair() {
  const browser = await playwright.webkit.launch(), [a, b, name = `${a}-beside-${b}`] = given;
  try { save(name, await sheet(browser, [["Original", fs.readFileSync(file(a))], ["Next-gen sim", fs.readFileSync(file(b))]])); } finally { await browser.close(); }
}

(async () => {
  const work = { original, sim: next, pair }[what];
  if (!work || !id) { console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].replace("/* ", "").replace(/^ {3}/gm, "") + "\n" + STEPS); return; }
  await work();
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(close);
