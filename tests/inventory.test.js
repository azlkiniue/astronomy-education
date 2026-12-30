/* The Inventory check, the part a machine can do (ADR 0002): for every finished Next-gen sim, its Inventory is complete, names
   real parts of the sim and is signed off, and its Brief has all its parts. The format is in docs/inventory/README.md.
   While a sim is being built, a sign-off that is missing is only a note. On GitHub, which sets CI, it fails: on a pull request
   and before a deploy. To see here what it would say there:  CI=1 npm test */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { spawnSync } = require("node:child_process");
const { root, read, sims, load } = require("./load.js"), { tables, parts, allowed, signedOff, together } = require("./inventory.js");

/** The pilot was finished before its Indonesian had a reader. This goes when it has one:
 *  https://github.com/azlkiniue/astronomy-education/issues/34 */
const WAITS = { moonphases: ["the Indonesian"] };
const PREFIX = { Model: "M", Controls: "C", Readouts: "R", Text: "T", Views: "P" };

for (const home of sims.filter(s => s.page.startsWith("next-sims/"))) test(`${home.id}: Inventory and Brief`, async t => {
  const inventory = read(`docs/inventory/${home.id}.md`), brief = read(`docs/brief/${home.id}.md`), page = tables(inventory), says = parts(brief);
  const { Next, sim } = load(home), at = Next._.visit(sim, "en", Next.random(1)), ids = new Set();
  const controls = new Set([...sim.controls, ...Object.values(sim.folds ?? {}).flat(), ...sim.time ? [sim.time.of] : []].flatMap(c => typeof c === "string" ? c : c.of)), views = ["main", "second", "third", "why"].filter(v => sim[v]);
  const dragged = new Set(views.flatMap(v => Object.entries(sim[v].things ?? {}).filter(x => x[1].drag).map(x => x[0]))), time = sim.time ? ["time.play", "time.pause", ...sim.time.back ? ["time.back"] : []] : [];
  const word = name => { let w = name.startsWith("own.") ? Next._.own.en : sim.strings.en; for (const k of name.replace(/^own\./, "").split(".")) w = w?.[k]; return typeof w === "string"; };
  const real = {
    Model: name => name === "tick" ? !!sim.model.tick : name in sim.model.variables || name in at.now.r,
    Controls: name => controls.has(name) || dragged.has(name) || time.includes(name),
    Readouts: name => name in sim.numbers || views.includes(name), Text: word, Views: name => views.includes(name)
  };

  await t.test("every row is kept as a part of the sim that is there, or left out with a reason", () => {
    for (const [table, letter] of Object.entries(PREFIX)) for (const [i, row] of (page[table] ?? assert.fail(`no table "${table}"`)).entries()) {
      const [id] = row, kept = row.at(-1);
      assert.equal(id, letter + (i + 1), `${table} is numbered in order`);
      ids.add(id);
      if (/^left out: \w/.test(kept)) continue;
      const names = [...kept.matchAll(/`([^`]+)`/g)].map(m => m[1]);
      assert.ok(names.length, `${id} doesn't say what it is kept as: ${kept}`);
      for (const name of names) assert.ok(real[table](name), `${id} is kept as "${name}", which the sim doesn't have`);
    }
  });

  // tests/browser/sims.test.js then sets every one of them on the page
  await t.test("every control that sets a variable has the values that the Original allowed", () => {
    for (const row of page.Controls) {
      const [id] = row, kept = row.at(-1);
      assert.equal(row.length, 5, `${id} has ${row.length} cells`);
      if (/^left out: \w/.test(kept)) continue;
      const given = allowed(row[3]), named = [...kept.matchAll(/`([^`]+)`/g)].map(m => m[1]).filter(name => controls.has(name));
      assert.deepEqual(Object.keys(given).sort(), named.sort(), `the values of ${id} are for exactly the variables it is kept as`);
      for (const [name, values] of Object.entries(given)) for (const x of values) assert.equal(typeof x, typeof at.vars[name].start, `${id} allows ${x} for ${name}`);
    }
  });

  await t.test("everything the tool finds in the Original is on the starting list, and went to a row or was left out for a reason", t => {
    const list = page["The starting list"], found = spawnSync("python3", [path.join(root, "tools/starting-list.py"), path.join(root, "originals", sim.original)], { encoding: "utf8" });
    for (const [what, where] of list) if (!/^left out: \w/.test(where)) {
      const to = where.match(/\b[MCRTP]\d+\b/g);
      assert.ok(to, `"${what}" went nowhere`);
      for (const id of to) assert.ok(ids.has(id), `"${what}" went to ${id}, which isn't there`);
    }
    if (found.error) return t.skip("there is no python3 here");
    assert.equal(found.status, 0, found.stderr);
    assert.deepEqual(list.map(x => x[0]), found.stdout.split(/\r?\n/).filter(Boolean));
  });

  await t.test("the Brief has all its parts, and every Wrong idea has a source and an answer", () => {
    for (const part of ["Goals", "Wrong ideas", "Main picture", "First action", "Challenges", "Model extensions", "Added to what the Original shows", "Left out", "Corrections", "Exemptions"]) assert.ok(says[part]?.length > 3, `the Brief says nothing under "${part}"`);
    const goals = says.Goals.match(/^\d\. /gm).length;
    assert.ok(goals >= 1 && goals <= 3, `${goals} goals`);
    const rows = Object.keys(PREFIX).flatMap(table => page[table]);
    assert.equal(together(rows, /\bCorrected\b/, says.Corrections), "");
    assert.equal(together(rows, /\bleft out\b/i, says["Left out"]), "");
    for (const row of tables(brief)["Wrong ideas"]) assert.ok(row.length === 3 && row.every(x => x.length > 3), row.join(" | "));
  });

  await t.test("its model is run against the Original rebuild", () => assert.ok(fs.existsSync(path.join(root, `tests/${home.id}.run.test.js`))));

  await t.test("everyone who has to check it has signed it off", t => {
    const { faults, missing } = signedOff(page["Signed off"] ?? []), waits = WAITS[home.id] ?? [];
    assert.deepEqual(faults, []);
    for (const check of missing) t.diagnostic(`${home.id} is not signed off yet: ${check}`);
    if (process.env.CI) assert.deepEqual(missing.filter(check => !waits.includes(check)), [], "it is not signed off");
  });
});
