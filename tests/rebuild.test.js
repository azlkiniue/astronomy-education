/* The harness that runs the Original rebuilds without a page (rebuild.js): every one of them loads, runs and draws, and
   the ones that ask more of their page than the others get it. What a rebuild shows is for its Sim's model run. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { root } = require("./load.js"), { rebuild } = require("./rebuild.js");
const ids = fs.readdirSync(path.join(root, "sims")).filter(f => f.endsWith(".html")).map(f => f.slice(0, -5));

test("all 104 rebuilds are here", () => assert.equal(ids.length, 104));

for (const id of ids) test(`${id} loads, runs for a second and draws`, () => {
  for (const lang of ["en", "id"]) {
    const old = rebuild(id, lang), drew = when => assert.ok(old.drawn().length, `it drew nothing ${when}, in "${lang}"`);
    drew("at the start");
    if (!old.playing() && old.controls.play) old.press("play");
    old.run(1);
    drew("after a second");
  }
});

/* The five that the harness couldn't run at first, each used in the way that needed what was missing. */
const picture = old => JSON.stringify(old.drawn());

test("basketball: its own clock runs, and its list and its slider follow", () => {
  const old = rebuild("basketball"), was = picture(old);
  old.set("bb.mode", "anim");
  assert.equal(old.playing(), true);
  old.run(1);                                                              // 0.05° in a millisecond
  assert.ok(Math.abs(old.controls["bb.pos"].value() - 50) <= 1, `${old.controls["bb.pos"].value()}°`);
  assert.notEqual(picture(old), was);
  old.press("bb.reset"); old.run(1);
  assert.deepEqual([old.controls["bb.mode"].value(), old.controls["bb.pos"].value(), old.playing()], ["manual", 0, false]);
  assert.equal(picture(old), was);
});

test("heliacalrisingsim: a value it changes itself is in its lists and sliders", () => {
  const old = rebuild("heliacalrisingsim");
  old.set("hr.location", "2"); assert.notEqual(old.controls["hr.lat"].value(), 40.8);
  old.press("hr.reset"); assert.equal(old.controls["hr.lat"].value(), 40.8);
  old.set("hr.lock", "sunrise"); old.run(1);
  assert.notEqual(old.controls["hr.time"].value(), 12);
});

test("gasRetentionSimulator: a gas is added, and its particles fly once it runs", () => {
  const old = rebuild("gasRetentionSimulator"), empty = picture(old);
  old.set("gr.addGas", "xenon"); old.run(1);
  const still = picture(old);
  assert.notEqual(still, empty);
  old.press("gr.start"); old.run(1);
  assert.notEqual(picture(old), still);
});

test("seasonsim: the days go on while it runs", () => {
  const old = rebuild("seasonsim"), day = () => [old.controls["ss.month"].value(), old.controls["ss.day"].value()].join("/"), was = old.readouts();
  assert.equal(day(), "1/1");
  old.press("ss.animate"); old.run(5); old.press("ss.animate");            // 11.6 days in a second
  const now = old.readouts();
  assert.notDeepEqual(now, was);
  old.run(5);
  assert.deepEqual(old.readouts(), now);
});

test("variableStarPhotometryAnalyzer: its frames are made as soon as it is loaded", () => {
  const drawn = rebuild("variableStarPhotometryAnalyzer").drawn();
  assert.ok(drawn.some(x => x[0] === "drawImage"), "the field of stars isn't there");
});

test("flux-inverse-square: two lamps have the same labels, and each has its own controls", () => {
  const old = rebuild("flux-inverse-square"), { controls } = old, was = old.readouts();
  assert.deepEqual(["is.power", "is.dist", "is.power 2", "is.dist 2"].filter(name => !(name in controls)), []);
  old.set("is.power", 100);                                                                  // a list of six bulbs, as in the Original
  assert.deepEqual([controls["is.power"].value(), controls["is.power 2"].value()].map(Number), [100, controls["is.power 2"].start]);
  assert.notDeepEqual(old.readouts(), was);
});

test("habitable-zone: its table of stars is read from its file", async () => {
  const old = rebuild("habitable-zone"), words = () => old.drawn().filter(x => x[0] === "fillText").map(x => x[1]).join("");
  assert.match(words(), /loading/);
  await old.loaded();
  assert.doesNotMatch(words(), /loading/);
  assert.match(words(), /MercuryVenus|MVE/);
});
