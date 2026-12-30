/* Checks the browser checks. It plants one mistake at a time in a copy of the project, and sees that the check which is there
   to find it fails, in both engines and for that reason. Run it after changing a check:  npm run check:planted
   Only some of them:  npm run check:planted S38 S40 */
"use strict";
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { spawn } = require("node:child_process");
const root = path.join(__dirname, "../.."), NEXT = "assets/js/next/", MOON = "assets/js/next-sims/moonphases/", CSS = NEXT + "next.css", PAGE = NEXT + "page.js", VIEW = MOON + "view.js", INVENTORY = "docs/inventory/moonphases.md";

/** The names of the checks, as in sims.test.js. */
const DISK = "opens from disk", STILL = "opens still", STOPS = "stops the animation when", REACH = "still reaches every value", NUMBERS = "writes and reads numbers", TYPES = "straight after a press", TEXT = "contrast in every text", LINE = "contrast in every line", SIDEWAYS = "never scrolls sideways", LAID = "is laid out the same", STAYS = "in view while there is room", ASKS = "shows the question", BOX = "whole in the box", TOUCH = "touch areas", SIZE = "no text smaller";
const style = rule => [[CSS, null, rule]];
/** A link over two lines, whose middle is the text between them. Where a text wraps by itself differs from machine to machine. */
const WRAPPED = [[MOON + "strings.js", ">Moon Inclination</a>", ">Moon<br>Inclination</a>"], [MOON + "strings.js", ">Inklinasi Bulan</a>", ">Inklinasi<br>Bulan</a>"]];
/** What is planted, the check that has to find it, what that check has to say (null: it isn't a mistake, so the check has to pass), and where: a text and what replaces it, or null to add it at the end.
 *  @type {[string, string, RegExp | null, [string, string | null, string][], string?][]} */
const mistakes = [
  ["a file is read in a way that only works on a server", DISK, /inventory|fetch|Not allowed|access control|CORS/i, [[VIEW, null, '\nfetch(new URL("../favicon.svg", location.href)).then(r => r.text());']]],
  ["something comes from another site", DISK, /asks for https:\/\/fonts/, style('@import url("https://fonts.example/x.css");\n').map(([f]) => [f, "", '@import url("https://fonts.example/x.css");\n'])],
  ["a script is missing", DISK, /drawings\/half\.js/, [["next-sims/moonphases.html", "drawings/halves.js", "drawings/half.js"]]],
  ["the Why view breaks", DISK, /pic\.gone/, [[NEXT + "drawings/halves.js", "const { ctx, w, h, u, colour } = pic,", "pic.gone(); const { ctx, w, h, u, colour } = pic,"]]],

  ["the clock runs from the start (S13)", STILL, /the animation runs/, [[PAGE, "lay(); show();\n", "lay(); show(); at.play();\n"]]],
  ["a picture moves by itself (S13)", STILL, /a picture changes/, [[VIEW, "ctx.strokeStyle = pic.colour.line;", "ctx.strokeStyle = pic.colour.line; ctx.fillRect(Date.now() / 9 % 200, 5, 9, 9); setTimeout(() => dispatchEvent(new Event('resize')), 50);"]]],
  ["a part of the page moves that isn't the cue (S13)", STILL, /is animated/, style("@keyframes sway { to { opacity: .5; } } h1 { animation: sway 1s infinite alternate; }")],

  ["a drag that leaves the clock alone stops the animation (S18)", STOPS, /dragging "eye" stops the animation, though it only changes eyeX and eyeY/, [[PAGE, "if (change) at.hold(change);", "if (change) at.pause();"]]],
  ["dragging what moves leaves the animation running (S18)", STOPS, /dragging "moon" leaves the animation running, though it moves day/, [[NEXT + "core.js", "if (playing && moving().some(name => name in c)) pause();", ""]]],

  ["a slider stops short", REACH, /C6: speed can't be 100, only 90/, [[MOON + "model.js", "min: 1, max: 100, step: 1", "min: 1, max: 90, step: 1"]]],
  ["a slider skips values", REACH, /C2: eyeY can't be -27[1-9]/, [[MOON + "model.js", "eyeY:  { start: 260, min: -280, max: 280, step: 1 }", "eyeY:  { start: 260, min: -280, max: 280, step: 10 }"]]],
  ["a choice of the Original isn't there", REACH, /C1: from can't be space/, [[MOON + "model.js", 'options: ["earth", "sun", "space"]', 'options: ["earth", "sun"]']]],
  ["a control never comes on show", REACH, /C2: eyeX has no control/, [[VIEW, 'when: now => now.v.from === "space"', "when: () => false"]]],
  ["a thing can't be dragged any more", REACH, /C2: dragging "eye" changes nothing/, [[VIEW, "drag: (x, y) => ({ eyeX: x, eyeY: -y })", "drag: () => ({})"]]],
  ["the button back to the start is gone", REACH, /C5: there is no button to go back/, [[VIEW, "step: 0.25, back: true", "step: 0.25"]]],
  ["the Original allowed more than was built", REACH, /C6: speed can't be 0\.5/, [[INVENTORY, "`speed`: 1, 50, 100", "`speed`: 0.5, 50, 100"]]],

  ["a number is written without the language (S33)", NUMBERS, /"0\.0 dari 28"/, [[VIEW, "a: now.num(now.r.dayOfMonth, 1)", "a: now.r.dayOfMonth.toFixed(1)"]]],
  ["a number on the canvas is written without the language (S33)", NUMBERS, /"29\.5" against "29\.5"/, [[VIEW, "ctx.strokeStyle = pic.colour.line;", 'ctx.font = `${16 * u}px sans-serif`; ctx.fillStyle = "#fff"; ctx.fillText("29.5", 40, 40); ctx.strokeStyle = pic.colour.line;']]],
  ["a text has the English number in Indonesian (S33)", NUMBERS, /29\.5/, [[MOON + "strings.js", "selang waktu itu 29,5 hari", "selang waktu itu 29.5 hari"]]],
  ["a box reads the comma as thousands (S33)", NUMBERS, /in the box of \w+ is read as/, [[NEXT + "core.js", 'return asThousands || Number(s.replace(",", "."));', 'return asThousands || Number(s.replace(",", ""));']], "eclipsing-binary"],

  ["a press in a number box leaves the old number standing", TYPES, /typing 241 in the box of eyeX gives/, [[PAGE, "e.preventDefault(); if (!whole()) typed.select();", ""]]],
  ["the cursor can't be put between two digits", TYPES, /a second press in the box of eyeX doesn't put the cursor there/, [[PAGE, "if (document.activeElement !== typed) addEventListener(\"mouseup\", e => { if (document.activeElement !== typed) return; e.preventDefault(); if (!whole()) typed.select(); }", "addEventListener(\"mouseup\", e => { e.preventDefault(); typed.select(); }"]]],

  ["a text is too dim (S38)", TEXT, /:1 "Educational/, style(".foot { color: #55607f; }")],
  ["a text in the picture lies on something bright (S38)", TEXT, /:1 "(Sun|Matahari)" in lab name/, [[VIEW, 'pic.place("sun", sun.x, sun.y, { r: rs });', 'pic.label(now.text.sun.name, sun.x, sun.y);'], [VIEW, "draw(pic, { v, r }) {\n      const { ctx, u, k }", "draw(pic, now) {\n      const { v, r } = now, { ctx, u, k }"]]],
  ["a text on the canvas is too dim (S38)", TEXT, /on the canvas: "far"/, [[VIEW, "ctx.strokeStyle = pic.colour.line;", 'ctx.font = `${16 * u}px sans-serif`; ctx.fillStyle = "#4a5678"; ctx.fillText("far", 40, 40); ctx.strokeStyle = pic.colour.line;']]],
  ["an old and faded text (S38)", TEXT, /in ctlname/, style(".ctlname { opacity: .4; }")],
  ["the sign on a button is too dim (S38)", TEXT, /the mark/, style(".tostart { color: #3a4566; }")],
  ["an orbit is too faint (S38)", LINE, /a line in #333c5c/, [[VIEW, "ctx.strokeStyle = pic.colour.line;", 'ctx.strokeStyle = "#333c5c";']]],

  ["something is wider than a phone (S39)", SIDEWAYS, /360 × 640/, style(".reset { min-width: 26rem; }")],
  ["a long Indonesian word is wider than a phone (S39)", SIDEWAYS, /360 × 640, id/, [[MOON + "strings.js", 'name: "Kecepatan animasi"', 'name: "Kecepatananimasiyangpanjangsekalisampaitidakmuatlagi"']]],

  ["a box is too narrow for its longest number on a phone (S39)", BOX, /"−\d+" is \d px too long for the box of eyeX {3}\(360 × 640/, style(".small .typed input { min-width: 3.27rem; }")],

  ["a part of the phone's layout stays behind on a laptop", LAID, /1280 × 720: ctl .* is new/, [[PAGE, "for (const e of [tabs, chalPane, whyPane]) e.remove();", ""]]],

  ["the panel slides over the Challenges", STAYS, /the panel lies \d\d px over offer "Put it there/, [[PAGE, "add(bench, chal?.offers);", "add(two, chal?.offers);"], [CSS, null, ".chal { grid-column: 1 / -1; }"]]],
  ["the panel scrolls away from an open Why", STAYS, /the panel scrolls out of view with \d+ px of room left/, style(".side { position: static; }")],

  ["a question stays above the window", ASKS, /the question of "put" is \d+ px above the window/, [[PAGE, 'e.scrollIntoView({ block: "nearest", behavior: glide() });', ""]]],
  ["a question stays behind the picture on a phone", ASKS, /the question of "put" is behind the picture .*\(360 × 640/, [[PAGE, "b.left < c.right ? c.height : 0", "b.left < c.right ? 0 : 0"]]],
  ["the page moves though the question is on show", ASKS, /the question of "\w+" was on show, and still the page jumps/, [[PAGE, 'e.focus({ preventScroll: true });\n        const b', 'e.focus({ preventScroll: true }); e.scrollIntoView({ block: "center" });\n        const b']]],
  ["the browser moves the page while it glides to a question", ASKS, /on the way to the question of "see" the page goes \d+ px too far first/, [[CSS, "html, .side { overflow-anchor: none; }", ""]]],

  ["a button is too low (S40)", TOUCH, /× 3\d px: reset/, style(".reset { min-height: 2.2rem; height: 2.2rem; }")],
  ["a link in a paragraph is too low (S40)", TOUCH, /"UNL"/, [[MOON + "strings.js", 'about: "<p>Half of', 'about: "<p><a href=\\"https://astro.unl.edu\\">UNL</a> Half of'], [CSS, ".aboutbody a { position: relative; padding-block: .75rem; }", ""]]],
  ["a link that wraps is too low (S40)", TOUCH, /× [12]\d px: aboutbody "MoonInclination"/, [...WRAPPED, [CSS, ".aboutbody a { position: relative; padding-block: .75rem; }", ""]]],
  ["a link that wraps, which is fine (S40)", TOUCH, null, WRAPPED],
  ["a thing in the picture is hard to hit (S40)", TOUCH, /"moon" in the picture/, [[NEXT + "picture.js", "const TOUCH = 44;", "const TOUCH = 30;"]]],
  ["a button lies under something (S40)", TOUCH, /is covered/, style(".sidefoot { position: relative; } .sidefoot::after { content: ''; position: absolute; inset: 0; }")],

  ["a text is too small (S41)", SIZE, /1[01]\.\d px: hi/, style(".hi { font-size: .7rem !important; }")],
  ["a text is made smaller with a transform (S41)", SIZE, /\d px: ctlname/, style(".ctlname { transform: scale(.7); }")],
  ["a text on the canvas is too small (S41)", SIZE, /10\.0 px on the canvas: "near"/, [[VIEW, "ctx.strokeStyle = pic.colour.line;", 'ctx.font = `${10 * u}px sans-serif`; ctx.fillStyle = "#fff"; ctx.fillText("near", 40, 40); ctx.strokeStyle = pic.colour.line;']]]
];

/** A copy of what a mistake can go into. Everything else is only linked. */
function copy() {
  const to = fs.mkdtempSync(path.join(os.tmpdir(), "planted-")), mine = ["assets/js/next", "assets/js/next-sims", "next-sims", "docs/inventory", "tests", "assets/js", "assets", "docs"];
  const make = at => { for (const name of fs.readdirSync(path.join(root, at))) {
    const one = path.join(at, name), from = path.join(root, one);
    if ([".git", ".claude", "stills"].includes(name)) continue;
    if (["assets/js", "assets", "docs"].includes(one)) { fs.mkdirSync(path.join(to, one)); make(one); }
    else if (mine.includes(one)) fs.cpSync(from, path.join(to, one), { recursive: true }); else fs.symlinkSync(from, path.join(to, one));
  } };
  make("");
  return to;
}
async function plant([name, check, says, changes, sim = "moonphases"]) {
  const at = copy(), start = Date.now();
  try {
    for (const [file, old, now] of changes) {
      const was = fs.readFileSync(path.join(at, file), "utf8");
      if (old && was.split(old).length !== 2) return `can't be planted: ${file} has "${old}" ${was.split(old).length - 1} times`;
      fs.writeFileSync(path.join(at, file), old === null ? was + "\n" + now : old === "" ? now + was : was.replace(old, () => now));
    }
    const missed = await Promise.all(["chromium", "webkit"].map(engine => new Promise(done => {
      const run = spawn(process.execPath, ["--test", "--test-force-exit", "--test-reporter=tap", `--test-name-pattern=${check}`, "tests/browser/sims.test.js"], { cwd: at, env: { ...process.env, SIMS: sim, ENGINES: engine } });
      let out = "";
      for (const from of [run.stdout, run.stderr]) from.on("data", x => { out += x; });
      if (!says) return void run.on("close", code => done(code === 0 && new RegExp(`[^t] ok \\d+ - .*${check}`).test(out) ? "" : `${engine} took it for a mistake:\n${out.split("\n").filter(l => /is covered|px: /.test(l)).slice(0, 6).join("\n")}`));
      run.on("close", code => done(!new RegExp(`not ok \\d+ - .*${check}`).test(out) ? `${engine} didn't find it (exit ${code})` : says.test(out) ? "" : `${engine} failed for another reason:\n${out.split("\n").filter(l => /^ +(aboutbody|\d|[+-] |the page has|\S+ didn't|http|file:|Error|TypeError|page\.)|broke|is covered/.test(l)).slice(0, 14).join("\n")}`));
    })));
    return missed.filter(Boolean).join("\n    ") || Date.now() - start;
  } finally { fs.rmSync(at, { recursive: true, force: true }); }
}

(async () => {
  const only = process.argv.slice(2), todo = mistakes.filter(m => !only.length || only.some(x => (m[0] + m[1]).includes(x)));
  let missed = 0, next = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(os.availableParallelism() / 3)) }, async () => {
    while (next < todo.length) {
      const one = todo[next++], out = await plant(one);
      if (typeof out === "string") missed++;
      console.log(typeof out === "string" ? `✖ ${one[0]}\n    ${out}` : `✔ ${one[0]}, ${one[2] ? "found" : "passed"} by "${one[1]}" (${(out / 1000).toFixed()} s)`);
    }
  }));
  console.log(`\n${todo.length - missed} of ${todo.length} went as they should in both engines`);
  process.exitCode = missed ? 1 : 0;
})();
