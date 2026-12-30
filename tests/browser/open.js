/* Opens a page of the project in a browser: what the browser checks (sims.test.js), the comparison of pictures (pictures.js)
   and the second checker's tool (look.js) have in common. */
"use strict";
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { pathToFileURL } = require("node:url");
const playwright = require("playwright"), { root } = require("../load.js");

const LANGS = ["en", "id"], HOME = "http://localhost/", PHONE = { deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const SCREENS = { "360 × 640": { viewport: { width: 360, height: 640 }, ...PHONE }, "640 × 360": { viewport: { width: 640, height: 360 }, ...PHONE }, "1280 × 720": { viewport: { width: 1280, height: 720 } } };
const SMALL = "360 × 640", LARGE = "1280 × 720";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".swf": "application/x-shockwave-flash" };
/** A list in the environment, such as SIMS=moonphases,kepler. */
const list = name => process.env[name]?.split(",").map(x => x.trim()).filter(Boolean);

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
const close = () => Promise.race([Promise.allSettled(started.map(async browser => (await browser).close())), pause(10000)]);
/** A browser on a busy machine sometimes stops answering, or loses its page. That says nothing about the sim. */
class Broken extends Error { }
const LIMIT = Number(process.env.LIMIT ?? 150) * 1000, broke = e => e instanceof Broken || /has been closed|Target crashed|Page crashed|browserType\.launch|Timeout \d+ms exceeded/.test(e.message);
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

/** A file of the project as it is in this folder, or null. */
const here = async file => { const at = path.join(root, file); return fs.existsSync(at) ? fs.promises.readFile(at) : null; };

/** An error on the way is a failure, whatever the check is about. `screen` is one of SCREENS, or a screen of its own. `files` gives the page its files: from this folder, unless
 *  another version of the project is asked for. */
async function open(browser, sim, lang, { screen = LARGE, motion = "reduce", disk = false, check = true, files = here }, work) {
  const context = await (await browser).newContext({ ...typeof screen === "string" ? SCREENS[screen] : screen, reducedMotion: motion, colorScheme: "dark", locale: "en-US" }), errors = [];
  try {
    // from disk, a browser doesn't let a page read its own pictures, so everything that measures is served
    await context.route(/^https?:/, async route => {
      const { origin, pathname } = new URL(route.request().url()), file = decodeURIComponent(pathname).slice(1);
      if (disk || origin + "/" !== HOME) { errors.push(`it asks for ${route.request().url()}`); return route.abort(); }
      const body = await files(file);
      return body ? route.fulfill({ body, contentType: TYPES[path.extname(file)] }) : route.fulfill({ status: 404, body: "" });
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

module.exports = { visit, close, turn, list, here, LANGS, SCREENS, SMALL, LARGE, HOME, PHONE, TYPES };
