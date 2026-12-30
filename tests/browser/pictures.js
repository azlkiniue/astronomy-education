/* Takes pictures of every finished Next-gen sim twice on this machine, as it was on `main` and as it is in this folder, and
   lists the sims whose pictures differ. The second checker looks at those (docs/next-gen/done.md, "When a shared drawing or the
   framework changes").
     npm run pictures                       every finished sim
     SIMS=moonphases,kepler npm run pictures    only these
     BASE=1a2b3c4 npm run pictures          against another commit than the one this branch started from on main
   Each pair that differs goes to stills/compare/, for the pull request. It uses WebKit, which was seen to draw the same page the
   same way every time. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), { execFile, execFileSync } = require("node:child_process"), playwright = require("playwright");
const { root, sims } = require("../load.js"), { visit, close, list, here, LANGS, SMALL, LARGE } = require("./open.js");

const SCREENS = { laptop: LARGE, phone: SMALL }, OUT = path.join(root, "stills/compare"), MOST = 50;     // `gh pr comment` takes 50 files
const git = (...words) => execFileSync("git", words, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(), is = (...words) => { try { return git(...words); } catch { return null; } };

/* ================================================================ the version from before */

const main = is("rev-parse", "--verify", "--quiet", "origin/main") ? "origin/main" : "main";
const base = process.env.BASE ? git("rev-parse", "--short", process.env.BASE + "^{commit}") : git("rev-parse", "--short", git("merge-base", main, "HEAD"));
/** @type {Map<string, Promise<Buffer | null>>} */ const old = new Map();
/** A file as it was, or null. Nothing is checked out: git gives it from where it keeps it. */
function before(file) {
  if (!old.has(file)) old.set(file, new Promise(done => execFile("git", ["cat-file", "blob", `${base}:${file}`], { cwd: root, encoding: "buffer", maxBuffer: 2 ** 28 }, (e, body) => done(e ? null : body))));
  return old.get(file);
}

/* ================================================================ taking them */

/** Every state of a sim, with its picture: the opening screen, every option of every choice, and then whatever can be opened. @returns {Promise<[string, Buffer][]>} */
const take = (sim, screen, lang, files) => visit("webkit", sim, lang, { screen: SCREENS[screen], files }, async page => {
  /** @type {[string, Buffer][]} */ const out = [];
  await page.exposeFunction("__picture", async name => { out.push([name, await page.screenshot({ fullPage: true })]); });
  await page.evaluate(async () => { __check.stay(); await __check.walk({ measure: false, picture: __picture }); });
  const walked = out.splice(0);
  await page.evaluate(() => __check.options(__picture));
  return [walked[0], ...out, ...walked.slice(1)];
});

/** Runs in an empty page. Compares two pictures, and puts them beside each other with a line round what changed. */
async function beside([was, now, title, left, right]) {
  const image = async data => { const i = new Image(); i.src = "data:image/png;base64," + data; await i.decode(); return i; }, [a, b] = await Promise.all([image(was), image(now)]);
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height), canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d", { willReadFrequently: true });
  const pixels = i => { const c = canvas(w, h); c.drawImage(i, 0, 0); return new Uint32Array(c.getImageData(0, 0, w, h).data.buffer); }, p = pixels(a), q = pixels(b);
  let n = 0, mark = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) {
    const x = i % w, y = (i - x) / w;
    n++; for (const part of [i, p[i], q[i]]) mark = Math.imul(mark ^ part, 0x01000193) + (mark >>> 15) | 0;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (!n) return null;
  const top = 76, gap = 24, c = canvas(2 * w + gap, h + top);
  c.fillStyle = "#fff"; c.fillRect(0, 0, 2 * w + gap, h + top);
  c.fillStyle = "#000"; c.font = "600 22px sans-serif"; c.fillText(title, 12, 30, 2 * w); c.font = "20px sans-serif"; c.fillText(left, 12, 60); c.fillText(right, w + gap, 60);
  c.drawImage(a, 0, top); c.drawImage(b, w + gap, top);
  c.strokeStyle = "#ff2d9b"; c.lineWidth = 3;
  for (const from of [0, w + gap]) c.strokeRect(from + x0 - 5, top + y0 - 5, x1 - x0 + 11, y1 - y0 + 11);
  return { n, key: `${w} ${h} ${n} ${mark}`, picture: c.canvas.toDataURL("image/png").split(",")[1] };
}

/* ================================================================ comparing */

(async () => {
  const asked = list("SIMS"), after = asked ? sims.filter(s => asked.includes(s.id)) : sims.filter(s => s.page.startsWith("next-sims/"));
  const gone = asked ? [] : git("ls-tree", "--name-only", base, "next-sims/").split("\n").filter(f => f.endsWith(".html") && !after.some(s => s.page === f)).map(f => path.basename(f, ".html"));
  for (const id of asked ?? []) if (!after.some(s => s.id === id)) throw Error(`there is no sim called "${id}"`);
  const changed = git("status", "--porcelain").length > 0, ahead = process.env.BASE ? 0 : Number(git("rev-list", "--count", `${base}..${main}`)), branch = is("branch", "--show-current") || "this folder";
  console.log(`before: ${base}${process.env.BASE ? "" : `, where this branch left ${main}`}\nafter:  ${branch}${changed ? ", with what isn't committed yet" : ""}`);
  if (ahead) console.log(`${main} has ${ahead} newer ${ahead === 1 ? "commit" : "commits"} that this branch doesn't have. They aren't in these pictures.`);
  fs.rmSync(OUT, { recursive: true, force: true });

  const browser = await playwright.webkit.launch(), bench = await browser.newPage(), left = `before: ${base}`, right = `after: ${branch}`;
  /** @type {{ id: string, new?: boolean, all: number, differ: string[], pairs: { screen: string, name: string, picture: string }[], broke?: string }[]} */
  const done = await Promise.all(after.map(async sim => {
    const out = { id: sim.id, all: 0, differ: [], pairs: [], broke: "" }, keys = new Set();
    if (!await before(sim.page)) return { ...out, new: true };
    try {
      const sets = await Promise.all(Object.keys(SCREENS).flatMap(screen => LANGS.map(async lang => ({ screen, lang, was: await take(sim, screen, lang, before), now: await take(sim, screen, lang, here) }))));
      for (const { screen, lang, was, now } of sets) {
        // a state goes by its name, and by its place when only the words of the name have changed
        const same = was.length === now.length, pair = same ? now.map((x, i) => [x[0], was[i][1], x[1]]) : [...new Map([...was, ...now]).keys()].map(name => [name, was.find(x => x[0] === name)?.[1], now.find(x => x[0] === name)?.[1]]);
        out.all += pair.length;
        for (const [i, [name, a, b]] of pair.entries()) {
          if (a && b && a.equals(b)) continue;
          const where = `${screen}, ${lang}, ${name}`;
          if (!a || !b) { out.differ.push(`${where}   (only ${a ? "before" : "after"})`); continue; }
          const found = await bench.evaluate(beside, [a.toString("base64"), b.toString("base64"), `${sim.id}, ${where}`, left, right]);
          if (!found) continue;                                             // the files differ, the pictures don't
          out.differ.push(where);
          // the same change in the same place, such as in the other language or with a fold open, is saved once
          if (!keys.has(found.key)) { keys.add(found.key); out.pairs.push({ screen, name: [sim.id, screen, lang, String(i + 1).padStart(2, "0"), name.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)].join("-"), picture: found.picture }); }
        }
      }
    } catch (e) { out.broke = e.message; }
    console.log(out.broke ? `✖ ${sim.id} couldn't be compared: ${out.broke}` : out.differ.length ? `≠ ${sim.id}: ${out.differ.length} of ${out.all} pictures differ` : `= ${sim.id}: ${out.all} pictures, all the same`);
    return out;
  }));

  // one of every sim and screen, then a second one of each, and so on: so all of them are in the pull request, also when there are many
  const rows = done.flatMap(d => Object.keys(SCREENS).map(screen => d.pairs.filter(p => p.screen === screen))), pairs = [];
  for (let i = 0; i < Math.max(0, ...rows.map(row => row.length)); i++) for (const row of rows) if (row[i]) pairs.push(row[i]);
  if (pairs.length) fs.mkdirSync(OUT, { recursive: true });
  if (pairs.length > MOST) fs.mkdirSync(path.join(OUT, "more"));
  for (const [i, { name, picture }] of pairs.entries()) fs.writeFileSync(path.join(OUT, i < MOST ? "" : "more", name + ".png"), Buffer.from(picture, "base64"));

  const differ = done.filter(d => d.differ.length), names = list => list.map(d => d.id).join(", ") || "none";
  console.log(`\nDiffer: ${names(differ)}`);
  for (const d of differ) console.log(`  ${d.id}\n    ${d.differ.slice(0, 12).join("\n    ")}${d.differ.length > 12 ? `\n    and ${d.differ.length - 12} more` : ""}`);
  console.log(`The same: ${names(done.filter(d => !d.new && !d.broke && !d.differ.length))}`);
  if (done.some(d => d.new)) console.log(`New, so there is nothing to compare: ${names(done.filter(d => d.new))}`);
  if (gone.length) console.log(`Not there any more: ${gone.join(", ")}`);
  if (pairs.length) console.log(`\n${pairs.length} ${pairs.length === 1 ? "pair is" : "pairs are"} in stills/compare/${pairs.length > MOST ? `, ${pairs.length - MOST} of them in more/` : ""}. For the pull request:\n  gh pr comment <number> --body "Pictures before and after" $(printf -- '--attach %s ' stills/compare/*.png)`);
  await browser.close();
  if (done.some(d => d.broke)) process.exitCode = 1;
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(close);
