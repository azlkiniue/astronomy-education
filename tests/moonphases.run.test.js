/* The model run of the Three Views Simulator (ADR 0002): its model and its Original rebuild get the same inputs, and have
   to give the same. The rebuild is driven through its own controls, and read from its readouts and its picture.
   The ids are the rows of docs/inventory/moonphases.md. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), { sims, load } = require("./load.js"), { rebuild } = require("./rebuild.js");
const { Next, sim } = load(sims.find(s => s.id === "moonphases")), { model } = sim, RAD = Math.PI / 180;

// the rebuild's own places: the Sun at (304, 300), and in the panel the Moon's disc with a radius of 71
const SUN = [304, 300], DISC = 71, FROM = ["earth", "sun", "space"];
const close = (is, was, what, within = 1e-9) => assert.ok(Math.abs(is - was) < within, `${what}: ${is}, and in the rebuild ${was}`);
const same = (is, was, what, within) => close(Math.abs(Next.mod(is - was + Math.PI, 2 * Math.PI) - Math.PI), 0, `${what} (${is}, and in the rebuild ${was})`, within);

/** Both sims, driven together. */
function pair(lang = "en") {
  const old = rebuild("moonphases", lang), drag = (name, x, y) => old.pointer(name, SUN[0] + x, SUN[1] - y);
  let v = Next.start(model);
  const set = c => { v = Next.change(model, v, c); };
  return {
    old, now: () => ({ v, r: model.compute(v) }),
    from(x) { old.set("mp.persp", x); set({ from: x }); },
    speed(x) { old.set("mp.speed", x); set({ speed: x }); },
    run(seconds) { if (!old.playing()) old.press("play"); old.run(seconds); set(model.tick(v, seconds)); },
    /** The observer in space is dragged from where they are. */
    eye(x, y) { drag("pointerdown", v.eyeX, v.eyeY); drag("pointermove", x, y); drag("pointerup", x, y); set({ eyeX: x, eyeY: y }); },
    restart() { old.press("mp.restart"); set({ day: Next.start(model).day }); }
  };
}

/** Everything that both of them give, compared. */
function compare({ old, now }, lang = "en") {
  const { v, r } = now(), at = `on day ${v.day}, from ${v.from} (${v.eyeX}, ${v.eyeY})`, drawn = old.drawn(), arc = radius => drawn.filter(x => x[0] === "arc" && Math.abs(x[3] - radius) < 1e-6);
  const place = ([, x, y], is, what) => { close(is.x, x - SUN[0], `${what}, across, ${at}`); close(is.y, y - SUN[1], `${what}, down, ${at}`); };
  const [night] = arc(14.8), moon = arc(5.5), turned = drawn.find(x => x[0] === "fill" && Math.hypot(x[1] - night[1], x[2] - night[2]) < 1e-6);

  place(night, r.earth, "M3 Earth");
  place(moon[0], r.moon, "M1 the Moon");
  same(r.earthLight + Math.PI / 2, night[4], `P2 Earth's night side ${at}`);
  same(-r.earthSpin, turned[3], `M4 Earth's turning ${at}`, 1e-7);
  // P3, corrected: lit as in the view. From Earth that is the same as in the Original
  if (v.from === "earth") same(r.toSun + Math.PI / 2, moon[1][4], `P3 the Moon's night side ${at}`);
  if (v.from === "space") place(arc(4)[0], r.eye, "M11 the observer");

  // P4: the arrow points from whoever looks to the Moon
  const line = drawn.findLastIndex(x => x[0] === "lineTo" && Math.hypot(x[1] - moon[0][1], x[2] - moon[0][2]) < 9.1), from = drawn.slice(0, line).findLast(x => x[0] === "moveTo");
  if (Math.hypot(r.eye.x - r.moon.x, r.eye.y - r.moon.y) > 40) same(Math.atan2(r.moon.y - r.eye.y, r.moon.x - r.eye.x), Math.atan2(moon[0][2] - from[2], moon[0][1] - from[1]), `P4 the arrow ${at}`, 1e-6);

  // M5 to M7: the edge of the dark part, and the side it is on
  const edge = drawn.find(x => x[0] === "ellipse"), dark = arc(DISC).at(-1);
  close(Math.abs(Math.cos(r.angle)), edge[3] / DISC, `the edge of the dark ${at}`);
  if (Math.abs(Math.sin(r.angle)) > 1e-7) { assert.equal(Math.sin(r.angle) < 0, dark[6], `the dark side ${at}`); if (Math.abs(Math.cos(r.angle)) > 1e-9) assert.equal((Math.sin(r.angle) < 0 ? -1 : 1) * Math.cos(r.angle) > 0, edge[8], `more or less than half ${at}`); }

  // M8 to M10: which side of the Moon. The Original's pictures start 45° further on (see "Corrections" in the Brief)
  const picture = drawn.find(x => x[0] === "drawImage")[1], number = /(\d\d)\.jpg$/.exec(picture)?.[1];
  assert.equal(number === undefined, v.from === "earth", `M8 one face from Earth ${at}`);
  if (v.from === "earth") assert.equal(r.turn, 0);
  else {
    // from space it turned them the wrong way when the observer moved, and left out where Earth is. With that put right, the numbers agree
    const look = Math.atan2(r.moon.y - r.eye.y, r.eye.x - r.moon.x), wrong = v.from === "space" ? 2 * look + r.earthLight - Math.PI : 0, n = Next.mod((r.turn + wrong) / RAD + 45, 360) / 360 * 59;
    if (Math.abs(n - Math.round(n)) > 1e-6) assert.equal(Math.floor(n), Number(number), `M9, M10 the picture ${at}`);
  }

  // what the rebuild adds to its Original: the names and the numbers beside the picture
  const says = old.readouts(), text = sim.strings[lang], share = Next._.num(lang, Math.round(r.lit * 100));
  if (Math.abs(r.lit * 200 % 2 - 1) > 1e-6) assert.equal(`${text.phases[r.phase]} · ${share}%`.toLowerCase(), says["mp.rPhase"].toLowerCase(), at);
  close(Next.mod(r.dayOfMonth - parseFloat(says["mp.rDay"]) + 14, 28), 14, `the day of the month ${at}`, 0.0500001);        // day 28 is day 0
  assert.ok(Math.abs(Next.mod(r.dayOfYear - parseFloat(says["mp.rYear"]) + 182, 365) - 182) <= 1, `the day of the year ${at}`);
}

test("the two start the same: on day 0, from Earth, standing still (P9)", () => {
  const both = pair(), { v } = both.now(), { controls } = both.old;
  assert.equal(both.old.playing(), false);
  assert.deepEqual([v.from, v.speed, v.eyeX, v.eyeY, sim.settings.shown.start], [controls["mp.persp"].start, controls["mp.speed"].start, 260, 260, controls["mp.moon"].start]);
  assert.deepEqual([...model.variables.from.options], [...controls["mp.persp"].options]);
  assert.deepEqual([model.variables.speed.min, model.variables.speed.max], [controls["mp.speed"].min, controls["mp.speed"].max]);
  compare(both);
});

for (const from of FROM) test(`from ${from}: every half day for more than a year`, () => {
  const both = pair(from === "sun" ? "id" : "en"); both.from(from); both.speed(100);
  for (let i = 0; i < 760; i++) { both.run(510 / 100 / 56); compare(both, from === "sun" ? "id" : "en"); }
  assert.ok(both.now().v.day > 365);
});

test("the speed, at its ends, its start and in between (M2, C6)", () => {
  for (const speed of [1, 11, 21, 31, 41, 50, 51, 61, 71, 81, 91, 100]) { const both = pair(); both.speed(speed); both.run(13.7); compare(both); close(both.now().v.day, 28 * 13.7 * speed / 510, `speed ${speed}`); }
});

test("the observer, all over their square and past its edge (M11, C2)", () => {
  const both = pair(); both.from("space"); both.run(2);
  for (let x = -300; x <= 300; x += 60) for (const y of [-300, -171, -50, 0.5, 90, 200, 300]) { both.eye(x, y); compare(both); }
});

test("Restart goes back to the start and stops, and the rest stays (C5)", () => {
  const both = pair(); both.from("space"); both.eye(-40, 130); both.speed(83); both.run(9); both.restart();
  assert.equal(both.old.playing(), false);
  assert.deepEqual({ ...both.now().v }, { day: 0, from: "space", eyeX: -40, eyeY: 130, speed: 83 });
  assert.ok(sim.time.back);
  compare(both);
});

test("200 visits by chance", () => {
  const random = Next.random(2026), one = list => list[Math.floor(random() * list.length)];
  for (let i = 0; i < 200; i++) {
    const both = pair();
    for (let j = 0; j < 4; j++) one([() => both.from(one(FROM)), () => both.speed(Math.round(1 + 99 * random())), () => both.run(12 * random()), () => { both.from("space"); both.eye(560 * random() - 280, 560 * random() - 280); }, () => both.restart()])();
    compare(both);
  }
});

test("with the Moon hidden the view is empty, and the rest stays (C7, P8)", () => {
  const { old } = pair(), at = Next._.visit(sim, "en", Next.random(1));
  assert.equal(old.drawn().some(x => x[0] === "drawImage"), true); assert.equal(sim.second.hidden(at.now), false);
  old.set("mp.moon", false); at.set({ shown: false });
  assert.equal(old.drawn().some(x => x[0] === "drawImage"), false); assert.equal(sim.second.hidden(at.now), true);
});
