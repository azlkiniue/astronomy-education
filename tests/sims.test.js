/* PROTOTYPE. What Node can check about every sim, with no page: it loads core.js and the sim's own three files, unchanged. */
const { test } = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const js = path.join(__dirname, "../assets/js"), ids = fs.readdirSync(js + "/next-sims").filter(d => fs.existsSync(`${js}/next-sims/${d}/view.js`));
function load(id) {
  const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(js + "/next/core.js", "utf8"), ctx);
  vm.runInContext('Math.random = Date.now = () => { throw Error("chance and time come from outside"); }', ctx);
  for (const f of ["model", "strings", "view"]) vm.runInContext(fs.readFileSync(`${js}/next-sims/${id}/${f}.js`, "utf8"), ctx, { filename: `${id}/${f}.js` });
  return { Next: vm.runInContext("Next", ctx), sim: vm.runInContext("Next.declared[0]", ctx) };
}
const flat = (o, at = "") => Object.entries(o).flatMap(([k, x]) => typeof x === "string" ? [[at + k, x]] : flat(x, at + k + "."));

for (const id of ids) test(id, async t => {
  const { Next, sim } = load(id), vars = { ...sim.model.variables, ...sim.settings }, named = [...sim.controls, ...Object.values(sim.folds || {}).flat()].flatMap(c => typeof c === "string" ? c : c.of);
  await t.test("every text is there in both languages, with the same gaps", () => {
    const en = flat(sim.strings.en), idn = new Map(flat(sim.strings.id)); assert.deepEqual([...idn.keys()].sort(), en.map(x => x[0]).sort());
    for (const [k, s] of en) assert.deepEqual((idn.get(k).match(/\{\w+\}/g) || []).sort(), (s.match(/\{\w+\}/g) || []).sort(), k);
  });
  await t.test("every variable can be set, by a control or by the clock", () => { for (const k in vars) assert.ok(named.includes(k) || (sim.time && sim.time.of === k), k + " has no control"); });
  await t.test("the same values always give the same result", () => { const v = Next.start(sim.model), once = () => JSON.stringify(sim.model.compute(v)); assert.equal(once(), once()); });
  await t.test("values stay in range", () => { for (const [k, d] of Object.entries(sim.model.variables)) if (d.max !== undefined) for (const x of [-1e9, 1e9]) { const v = Next.change(sim.model, Next.start(sim.model), { [k]: x }); assert.ok(v[k] >= d.min && v[k] <= d.max, k); } });
  for (const [k, c] of Object.entries(sim.challenges || {})) await t.test(`500 cases of "${k}" have one right answer, and every wrong one is explained`, () => {
    const random = Next.random(7); for (let i = 0; i < 500; i++) { const q = c.pose(random); if (q.set) Next.change(sim.model, Next.start(sim.model), q.set); if (c.kind !== "pick") continue;
      assert.equal(q.answers.filter(a => a.right).length, 1); assert.equal(q.answers.length, 4); assert.equal(new Set(q.answers.map(a => +Next.mod(a.is, 2 * Math.PI).toFixed(6))).size, 4, JSON.stringify(q)); for (const a of q.answers) if (!a.right) assert.ok(sim.strings.en[k].ideas[a.idea], a.idea); }
  });
});

test("the pilot's model: half a Moon on day 7, as in the Original", () => { const { sim, Next } = load("moonphases"), at = day => sim.model.compute({ ...Next.start(sim.model), day }); assert.ok(Math.abs(at(7).lit - .5) < 1e-9); assert.equal(at(0).phase, 4); assert.equal(at(14).phase, 0); });
test("dragging the Moon to where it already is changes nothing", () => { const { sim, Next } = load("moonphases"); for (let day = -30; day < 60; day += 1.7) { const v = { ...Next.start(sim.model), day }, r = sim.model.compute(v), d = sim.model.solve.facing(v, r.moon.x, r.moon.y).day; assert.ok(Math.abs(d - day) < 1e-6, day + " → " + d); } });
