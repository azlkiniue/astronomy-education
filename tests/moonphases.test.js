/* The Three Views Simulator's own rules. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), { sims, load } = require("./load.js"), { pen } = require("./pen.js");
const { Next, sim } = load(sims.find(s => s.id === "moonphases")), { model } = sim, on = (day, more) => ({ ...Next.start(model), day, ...more });
const DEG = 180 / Math.PI, /** How far apart two angles are, in degrees. */ apart = (a, b) => Math.abs(Next.mod((a - b) * DEG + 180, 360) - 180);

test("full on day 0, half on day 7 and new on day 14, as in the Original", () => {
  assert.equal(model.compute(on(0)).phase, 4);
  assert.ok(Math.abs(model.compute(on(7)).lit - 0.5) < 1e-9);
  assert.equal(model.compute(on(14)).phase, 0);
});

test("dragging the Moon to where it already is changes nothing", () => {
  for (let day = -30; day < 60; day += 1.7) {
    const { moon } = model.compute(on(day)), to = model.solve.facing(on(day), moon.x, moon.y).day;
    assert.ok(Math.abs(to - day) < 1e-6, `${day} → ${to}`);
  }
});

/* The Moon keeps one face to Earth. `turn` is how far the middle of the view lies to the west of that face. */
test("from Earth it is always the same face, and from the Sun every side of the Moon in turn", () => {
  for (const day of [0, 7, 14, 21, 100.3]) assert.equal(model.compute(on(day)).turn, 0);
  // full moon: the Sun sees the face we see. New moon: it lights the far side. In between it lights the western or the eastern half.
  for (const [day, west] of [[0, 0], [7, 90], [14, 180], [21, 270], [28, 0], [371, 90]]) assert.ok(apart(model.compute(on(day, { from: "sun" })).turn, west / DEG) < 1e-6, `day ${day}`);
});

test("from space it is the face that is turned to the eye", () => {
  for (let day = 0; day < 400; day += 9.7) {
    const { earth, moon } = model.compute(on(day)), eye = (to, far = 1) => model.compute(on(day, { from: "space", eyeX: moon.x + (to.x - moon.x) * far, eyeY: -(moon.y + (to.y - moon.y) * far) })).turn;
    assert.ok(apart(eye(earth), 0) < 1e-6, `on Earth, day ${day}`);
    assert.ok(apart(eye(earth, -1), Math.PI) < 1e-6, `behind the Moon, day ${day}`);
  }
});

test("the same places on the Moon are lit, wherever you look from", () => {
  // The Sun stands `angle` west of the middle of every view. In space it is as near as it is drawn, which moves it by up to 17.5°.
  for (let day = 0; day < 400; day += 9.7) for (const [eyeX, eyeY] of [[260, 260], [-280, 40], [10, -270]]) {
    const at = from => { const { turn, angle } = model.compute(on(day, { from, eyeX, eyeY })); return turn + angle; };
    assert.ok(apart(at("sun"), at("earth")) < 1e-6, `from the Sun, day ${day}`);
    assert.ok(apart(at("space"), at("earth")) < 17.6, `from ${eyeX}, ${eyeY}, day ${day}`);
  }
});

test("the view shows one face from Earth, and elsewhere a Moon that turns as the days pass", () => {
  const shows = (from, day) => {
    const at = Next._.visit(sim, "en", Next.random(1)), { pic, log } = pen(Next, sim.second, 190, 190);
    at.set({ from, day }); sim.second.draw(pic, at.now);
    return log.find(x => x[0] === "lit").at(-1);
  };
  for (const day of [0, 5, 12]) assert.equal(shows("earth", day), 0);
  for (const from of ["sun", "space"]) assert.equal(new Set([0, 5, 12].map(day => shows(from, day).toFixed(3))).size, 3, from);
});

test("with the view hidden, nothing else on the page says how the Moon looks (S47)", () => {
  const at = Next._.visit(sim, "en", Next.random(1)), says = () => [sim.why.asks(at.now), ...Object.values(sim.numbers).map(f => f(at.now))].join(" ");
  at.set({ shown: false });
  assert.deepEqual([sim.numbers.phase(at.now), sim.numbers.lit(at.now)], ["?", "?"]);
  const now = says(); at.set({ day: 14 });
  assert.equal(says().replace(/\d+(\.\d)?/g, "#"), now.replace(/\d+(\.\d)?/g, "#"));
});

test("Earth has the same side to the Sun at the same time on every day", () => {
  // where the Sun stands over the turning Earth: once round in a day, wherever Earth is on its orbit
  const over = day => { const { earthLight, earthSpin } = model.compute(on(day)); return -earthLight - earthSpin; };
  for (const day of [1, 9, 200, 364]) assert.ok(apart(over(day), over(1)) < 1e-6, `day ${day}`);
  assert.ok(apart(over(1.25), over(1) - Math.PI / 2) < 1e-6);
});

test("in \"Put it there\" the Moon goes by the eight phases, and otherwise anywhere", () => {
  const at = Next._.visit(sim, "en", Next.random(5)), { moon: thing } = sim.main.things, drag = () => { const { earth, moon } = at.now.r; at.set(thing.drag(earth.x + (moon.x - earth.x) * 2 + 7, earth.y + (moon.y - earth.y) * 2 - 20, at.now)); return at.v.day / 3.5; };
  at.set({ day: 4.4 });
  assert.notEqual(drag() % 1, 0);
  at.pose("put"); at.set({ day: 4.4 });
  assert.equal(drag() % 1, 0);
});

test("\"Put it there\" judges what Earth sees, whatever the learner can set meanwhile", () => {
  const at = Next._.visit(sim, "en", Next.random(8)), { from } = model.variables, still = name => !!sim.controls.map(c => typeof c === "string" ? { of: c } : c).find(c => c.of === name).off?.(at.now);
  assert.deepEqual([still("from"), still("shown")], [false, false], "in Explore, the learner looks from anywhere, or hides the view");
  for (const start of from.options) for (let i = 0; i < 40; i++) {
    at.set({ from: start, shown: false }); at.pose("put");
    if (!still("shown")) at.set({ shown: false });
    for (const view of still("from") ? [at.v.from] : from.options) for (let station = 0; station < 8; station++) {
      at.set({ from: view, day: station * 3.5 }); at.check();
      const { goal, verdict } = at.ask, sees = model.compute(on(station * 3.5)).phase;
      assert.equal(verdict.ok, sees === goal, `asked for ${goal} while Earth sees ${sees}, with View from on ${view}`);
      // what stands beside the sentence, "as the view now shows", is what Earth sees too
      assert.equal(at.now.r.phase, sees, `the view from ${view}`);
      assert.equal(sim.second.hidden(at.now), false, "the view that the sentence points to is there");
      if (verdict.ok) { at.pose("put"); break; }
    }
    at.leave(); assert.equal(at.v.from, start, "and afterwards from where it was");
  }
});

test("\"What will you see?\" asks about all three places, and its wrong answers fit the case", () => {
  const random = Next.random(3), seen = { earth: new Set(), sun: new Set(), space: new Set() }, deg = x => Math.round(Next.mod(x * DEG, 360));
  for (let i = 0; i < 600; i++) {
    const { set, answers } = sim.challenges.see.pose(random), v = on(set.day, { from: set.from, eyeX: set.eyeX, eyeY: set.eyeY }), r = model.compute(v), fromEarth = model.compute(on(set.day)).angle;
    assert.equal(answers.length, 4);
    for (const { is, right, idea } of answers) {
      seen[set.from].add(idea);
      if (right) assert.ok(apart(is, r.angle) < 1e-9);
      if (idea === "earth") { assert.ok(apart(is, fromEarth) < 1e-9); assert.notEqual(set.from, "earth"); }
      if (idea === "shadow") { assert.equal(r.phase, 4); assert.equal(deg(is), 180); }
    }
  }
  assert.deepEqual([...seen.earth].map(String).sort(), ["above", "dark", "mirror", "shadow", "undefined"]);
  assert.ok(seen.sun.has("earth") && seen.space.has("earth") && seen.space.has("mirror"));
});
