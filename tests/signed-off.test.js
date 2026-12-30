/* Checks the sign-off check and the one on "Left out", with a mistake planted for each thing they have to find. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), { tables, parts, signedOff, together, CHECKS } = require("./inventory.js");

const page = rows => tables(`## Signed off\n\n| When | Who | What was checked | What was found |\n|---|---|---|---|\n${rows.join("\n")}\n`)["Signed off"];
const GOOD = ["| 3 January 2027, before the build | the second checker | The Inventory, and the Brief | Two rows added |", "| 4 January 2027, the Brief | the maintainer | The Brief | Nothing to change |",
  "| 9 January 2027, after the build | the second checker | Every view | Nothing to change |", "| 9 January 2027, the Indonesian | the reader | Every text | Three texts changed |"];

test("a sim with all four sign-offs has nothing missing, with changes after them or without", () => {
  assert.deepEqual(signedOff(page(GOOD)), { faults: [], missing: [] });
  assert.deepEqual(signedOff(page([...GOOD, "| 12 March 2027, after a change | the second checker | Earth's new blue | Nothing to change |"])), { faults: [], missing: [] });
});

test("each sign-off that is missing is found, whether its row is gone or still has a dash in it", () => {
  for (const [i, check] of Object.keys(CHECKS).entries()) {
    assert.deepEqual(signedOff(page(GOOD.filter((_, j) => j !== i))), { faults: [], missing: [check] });
    assert.deepEqual(signedOff(page(GOOD.map((row, j) => j === i ? row.replace(/[^|]+\|$/, " – |") : row))), { faults: [], missing: [check] });
  }
  assert.deepEqual(signedOff([]).missing, Object.keys(CHECKS));
});

test("a sign-off by someone who can't give it, without a date, with another name or with a cell too few is a mistake", () => {
  const says = row => signedOff(page([row])).faults.join();
  assert.match(says(GOOD[1].replace("the maintainer", "the second checker")), /"the Brief" is signed off by the second checker, not by the maintainer/);
  assert.match(says(GOOD[2].replace("the second checker", "the builder")), /signed off by the builder/);
  assert.match(says(GOOD[0].replace("3 January 2027, ", "")), /isn't a date and one of the checks/);
  assert.match(says(GOOD[0].replace("January", "Janury")), /no real date/);
  assert.match(says(GOOD[2].replace("after the build", "after the built")), /isn't a date and one of the checks/);
  assert.match(says(GOOD[3].replace("| Every text ", "")), /has 3 cells/);
});

test("a row says \"left out\" only if the Brief lists something as left out, and the other way round", () => {
  const rows = kept => [["C1", "A slider", "seen", "–", "`speed`"], ["C2", "A sound", "seen", "–", kept]], brief = says => parts(`# Brief\n\n## Left out\n\n${says}\n\n## Corrections\n\nNone.\n`)["Left out"], out = (kept, says) => together(rows(kept), /\bleft out\b/i, brief(says));
  assert.equal(out("`sound`", "None. Everything is there."), "");
  assert.equal(out("left out: no goal needs it", "- The sound, because no goal needs it."), "");
  assert.match(out("left out: no goal needs it", "None. Everything is there."), /C2, but the Brief says: None/);
  assert.match(out("`sound`", "- The sound, because no goal needs it."), /none, but the Brief says: - The sound/);
});
