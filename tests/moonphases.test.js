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

test("the view shows the photograph from Earth only, and elsewhere a Moon that turns as the days pass", () => {
  const shows = (from, day) => {
    const at = Next._.visit(sim, "en", Next.random(1)), { pic, log } = pen(Next, sim.second, 190, 190);
    at.set({ from, day }); sim.second.draw(pic, at.now);
    return log.find(x => x[0] === "lit").at(-1);
  };
  for (const day of [0, 5, 12]) assert.equal(shows("earth", day), "near");
  for (const from of ["sun", "space"]) assert.equal(new Set([0, 5, 12].map(day => shows(from, day).toFixed(3))).size, 3, from);
});
