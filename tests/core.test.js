/* The framework's first part by itself: numbers, variables and a visit, tried on small made-up sims. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), { load, plain, read } = require("./load.js");
const { Next } = load(), _ = Next._;

test("numbers are written in the page's language, with a real minus sign and never −0", () => {
  assert.equal(_.num("en", 299792.458, 1), "299,792.5");
  assert.equal(_.num("id", 299792.458, 1), "299.792,5");
  assert.equal(_.num("en", -3.14, 1), "−3.1");
  assert.equal(_.num("en", -0.04, 1), "0.0");
  assert.equal(_.figures("id", 0.012345, 3), "0,0123");
});

test("typed numbers are read in the page's language, and 1,5 is never 15", () => {
  const cases = [
    ["en", "1,5", 1.5], ["id", "1,5", 1.5], ["en", "1.5", 1.5], ["id", "1.5", 1.5],
    ["en", "1,500", 1500], ["id", "1.500", 1500], ["en", "1.500", 1.5], ["id", "1,500", 1.5],
    ["en", "1,234,567", 1234567], ["id", "1.234.567", 1234567], ["en", "1,234.5", 1234.5], ["en", "1.234,5", 1234.5], ["id", "1.234,5", 1234.5],
    ["en", "0,500", 0.5], ["id", "0.500", 0.5], ["en", ".5", 0.5], ["en", "5.", 5], ["id", "−3,5", -3.5], ["en", " 12 000 ", 12000], ["en", "+4", 4], ["en", "0", 0],
    ["en", "", null], ["en", "-", null], ["en", ",", null], ["en", "abc", null], ["en", "1.2.3", null], ["en", "1,23,456", null], ["en", "1,2.3,4", null], ["en", "1-2", null]
  ];
  for (const [lang, text, is] of cases) assert.equal(_.read(lang, text), is, `${lang} "${text}"`);
});

test("what is written can be read again", () => {
  const random = Next.random(3);
  for (let i = 0; i < 2000; i++) {
    const x = (random() - 0.5) * 10 ** Math.floor(random() * 9), digits = Math.floor(random() * 4), rounded = Number(x.toFixed(digits));
    for (const lang of ["en", "id"]) {
      const text = _.num(lang, x, digits), back = _.read(lang, text);
      assert.ok(Math.abs(back - rounded) <= 1e-9 * Math.max(1, Math.abs(x)), `${lang} ${x} → ${text} → ${back}`);
    }
  }
});

test("a slider and a box give the number that is on show", () => {
  assert.equal(_.snap({ start: 0, min: 0, max: 10, step: 0.1 }, 3.14159), 3.1);
  assert.equal(_.snap({ start: 1, min: 1, max: 9, step: 2 }, 5.9), 5);
  assert.equal(_.snap({ start: 1, min: 0.1, max: 85, figures: 2 }, 12.34), 12);
  assert.equal(_.snap({ start: 0, min: 0, max: 1, step: 0.25 }, 0.6), 0.5);
});

test("an arrow key always changes the number on show, up and down again", () => {
  const d = { start: 1, min: 0.1, max: 85, spaced: "tens", figures: 2 };
  assert.equal(_.next(d, 9.9, 1), 10); assert.equal(_.next(d, 10, -1), 9.9); assert.equal(_.next(d, 85, 1), 85); assert.equal(_.next(d, 0.1, -1), 0.1);
  for (let x = 0.1, n = 0; x < 85; n++) { const y = _.next(d, x, 1); assert.notEqual(_.write("en", d, y), _.write("en", d, x)); assert.equal(_.next(d, y, -1), x); x = y; assert.ok(n < 400); }
});

test("a variable keeps its range, its options and its old value when the new one is no number", () => {
  const m = Next.model({ variables: { a: { start: 2, min: 0, max: 5 }, b: { start: 1, options: [1, 2, 4] }, c: { start: "x", options: ["x", "y"] }, d: { start: false } }, compute: v => v });
  const from = c => plain(Next.change(m, Next.start(m), c));
  assert.deepEqual(from({ a: 9 }), { a: 5, b: 1, c: "x", d: false });
  assert.equal(from({ a: NaN }).a, 2); assert.equal(from({ b: 2.9 }).b, 2); assert.equal(from({ c: "y" }).c, "y"); assert.equal(from({ d: true }).d, true);
  assert.throws(() => from({ e: 1 }), /no variable called "e"/); assert.throws(() => from({ c: "z" }), /not one of/);
});

test("maths reads as plain text", () => {
  const { frac, sym, sup, sub, ratio } = Next.maths, text = html => _.plain(html);
  assert.equal(text(frac(1, 4)), "1/4");
  assert.equal(text(frac(sym("G") + sym("M") + sub(1), sym("R") + sup(2))), "GM1/(R^2)");
  assert.equal(text(ratio(4 / 9)), "4/9"); assert.equal(text(ratio(-1 / 3)), "−1/3"); assert.equal(ratio(27), "27"); assert.equal(ratio(0), "0");
  assert.equal(ratio(Math.PI), "3.14");
});

test("chance from a seed is the same every time, and evenly spread", () => {
  const a = Next.random(5), b = Next.random(5), seen = Array.from({ length: 4000 }, a);
  assert.deepEqual(seen.slice(0, 50), Array.from({ length: 50 }, b));
  for (let i = 0; i < 10; i++) { const n = seen.filter(x => Math.floor(x * 10) === i).length; assert.ok(n > 320 && n < 480, `${i}: ${n}`); }
});

test("the framework's own words are there in both languages, with the same gaps", () => {
  const gaps = s => (s.match(/\{\w+\}/g) ?? []).sort();
  assert.deepEqual(Object.keys(_.own.en).sort(), Object.keys(_.own.id).sort());
  for (const k in _.own.en) assert.deepEqual(plain(gaps(_.own.id[k])), plain(gaps(_.own.en[k])), k);
});

test("the colours are the ones in look.md", () => {
  const look = read("docs/next-gen/look.md");
  for (const [name, hex] of Object.entries(_.colour)) assert.ok(look.includes("`" + hex + "`"), `${name} ${hex}`);
});

/* ---------------------------------------------------------------- a visit */

const words = { title: "", about: "", x: { name: "x" }, t: { name: "t" }, guess: { ideas: { slip: "" } }, reach: { ideas: { slip: "" } } };
const made = more => ({
  id: "made", strings: { en: words, id: words }, numbers: {}, controls: ["x"], main: { draw() { } },
  model: Next.model({ variables: { x: { start: 0, min: 0, max: 10 }, t: { start: 0, min: 0, max: 4 } }, compute: v => ({ twice: v.x * 2 }), tick: (v, s) => ({ t: v.t + s }), solve: { half: (v, y) => ({ x: y / 2 }) } }),
  time: { of: "t", says: () => "" },
  challenges: {
    guess: { kind: "pick", covers: ["second"], pose: random => ({ set: { x: 1 + Math.floor(random() * 9) }, answers: [{ is: 1, right: true }, { is: 2, idea: "slip" }, { is: 3, idea: "slip" }] }) },
    reach: { kind: "reach", covers: ["second"], pose: random => ({ set: { x: 0 }, goal: 2 + 2 * Math.floor(random() * 5) }), says: () => "", met: (goal, now) => now.r.twice === goal, idea: (goal, now) => now.v.x === goal ? "slip" : undefined }
  }, ...more
});

test("a visit: the learner changes a value, and the model follows", () => {
  let told = 0; const at = _.visit(made(), "en", Next.random(1), () => told++);
  assert.equal(at.fresh, true); at.set({ x: 3 });
  assert.equal(at.now.r.twice, 6); assert.equal(at.fresh, false); assert.equal(told, 1);
  at.set(at.now.solve.half(8)); assert.equal(at.v.x, 4);
  at.reset(); assert.equal(at.v.x, 0); assert.equal(at.fresh, true);
});

test("a visit: Play runs to the end, stops there, and starts over", () => {
  const at = _.visit(made(), "en", Next.random(1));
  at.tick(1); assert.equal(at.v.t, 0, "it opens still");
  at.play(); at.tick(3); assert.equal(at.v.t, 3); assert.equal(at.playing, true); at.tick(3); assert.equal(at.v.t, 4); assert.equal(at.playing, false);
  at.play(); assert.equal(at.v.t, 0);
});

test("a visit: a drag stops the animation when it changes what running time changes, and only then (S18)", () => {
  const at = _.visit(made(), "en", Next.random(1));
  at.play(); at.hold({ x: 3 }); assert.equal(at.playing, true, "x stands still by itself, so moving it stops nothing");
  at.hold({ x: 3, t: 1 }); assert.equal(at.playing, false); at.tick(1); assert.equal(at.v.t, 0, "and it stays stopped");
  assert.equal(at.v.x, 0, "taking hold changes nothing yet");
});

test("a visit: with a lap, the clock runs on", () => {
  const at = _.visit(made({ time: { of: "t", lap: 4, says: () => "" }, model: { ...made().model, variables: { x: { start: 0, min: 0, max: 10 }, t: { start: 0 } } } }), "en", Next.random(1));
  at.play(); for (let i = 0; i < 9; i++) at.tick(1); assert.equal(at.v.t, 9); assert.equal(at.playing, true);
});

test("a visit: pick an answer", () => {
  const at = _.visit(made(), "en", Next.random(1)); at.set({ x: 7 });
  let last = null;
  for (let i = 0; i < 40; i++) {
    at.pose("guess"); assert.equal(at.locked, true); assert.equal(at.covers("second"), true); assert.equal(at.now.covered, true); assert.equal(at.now.asked.right, undefined, "the answer isn't given away");
    assert.notEqual(at.v.x, last, "never the same case twice in a row"); last = at.v.x;
    const right = at.ask.answers.findIndex(a => a.right), wrong = (right + 1) % 3;
    at.answer(i % 2 ? right : wrong); at.answer(right);
    assert.equal(at.ask.verdict.ok, i % 2 === 1, "the first answer counts"); assert.equal(at.covers("second"), false); assert.equal(at.now.asked.right, 1);
    if (i % 2 === 0) assert.equal(at.ask.verdict.idea, "slip");
  }
  assert.deepEqual(plain(at.score).right, 20); assert.equal(at.score.tries, 40);
  at.leave(); assert.equal(at.v.x, 7, "back to the values from before"); assert.equal(at.ask, null);
});

test("a visit: reach a goal, and moving on after a miss covers it again", () => {
  const at = _.visit(made(), "en", Next.random(4)); at.pose("reach"); const { goal } = at.ask;
  at.set({ x: goal > 10 ? 10 : goal }); at.check(); assert.equal(at.ask.verdict.ok, false); assert.equal(at.covers("second"), false);
  if (goal <= 10) assert.equal(at.ask.verdict.idea, "slip");
  at.play(); at.tick(0.1); assert.equal(at.covers("second"), true, "running time covers it too");
  at.set({ x: goal / 2 }); at.check(); assert.equal(at.playing, false); assert.equal(at.ask.verdict.ok, true); assert.deepEqual([at.score.right, at.score.tries], [0, 1], "the first check counts");
  at.set({ x: 0 }); assert.equal(at.covers("second"), false, "once met, it stays open");
});

test("a visit: a goal is never one that is met already, and never the same case twice in a row", () => {
  const m = Next.model({ variables: { x: { start: 1, min: 0, max: 3 } }, compute: v => v });
  const at = _.visit({ id: "t", model: m, strings: { en: {}, id: {} }, controls: ["x"], numbers: {}, main: { draw() {} }, challenges: { go: { kind: "reach", pose: random => ({ goal: Math.floor(random() * 4) }), says: String, met: (goal, now) => now.v.x === goal } } }, "en", Next.random(5));
  for (let i = 0, last; i < 200; i++) {
    at.pose("go"); const { goal } = at.ask;
    assert.notEqual(goal, at.v.x); assert.notEqual(goal, last);
    last = goal; at.set({ x: goal }); at.check(); assert.equal(at.ask.verdict.ok, true);
  }
  at.leave(); assert.equal(at.v.x, 1);
});
