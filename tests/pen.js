/* A picture without a page: it looks like the `pic` a sim draws with, writes down what is drawn, and stops at what a
   real canvas would refuse or quietly leave out: a number that isn't one, and a radius below zero. */
"use strict";

/** @returns what `pic` a view gets, with `words`, `things` and `log` filled while it draws. */
function pen(Next, view, w, h) {
  const area = Next._.fit(view, w, h, 1), words = [], things = new Map(), log = [];
  const number = (x, where) => { if (typeof x === "number" && !Number.isFinite(x)) throw Error(`${where} was given ${x}`); return x; };
  const radii = { arc: [2], ellipse: [2, 3], arcTo: [4], createRadialGradient: [2, 5] };
  const note = (name, given) => {
    given.forEach(x => number(x, name));
    for (const i of radii[name] ?? []) if (given[i] < 0) throw Error(`${name} was given a radius of ${given[i]}`);
    log.push([name, ...given.filter(x => typeof x !== "object")]);
  };
  const ctx = new Proxy({}, {
    get: (set, name) => name in set ? set[name] : (...given) => {
      note(String(name), given);
      if (name === "measureText") return { width: String(given[0]).length * 8 };
      if (String(name).startsWith("create")) return { addColorStop: (...stop) => note("addColorStop", stop) };
    },
    set(set, name, x) { number(x, String(name)); set[name] = x; log.push([String(name), typeof x === "object" ? "" : x]); return true; }
  });
  const pic = {
    ctx, w, h, u: 1, k: area?.k ?? 1, colour: Next._.colour,
    at: (x, y) => area ? { x: area.x + x * area.kx, y: area.y + y * area.ky } : { x, y },
    label(text, x, y) { note("label", [x, y]); words.push(text); log.push(["text", text]); },
    place(name, x, y, how = {}) {
      for (const n of [how.r, how.w, how.h, ...how.side ?? [], how.ring?.x, how.ring?.y, how.ring?.r]) number(n, `place("${name}")`);
      note(`place("${name}")`, [x, y]);
      things.set(name, { x, y, ...how });
      if (how.name) words.push(how.name);
    },
    ease: (name, to) => number(to, `ease("${name}")`),
    shared(name, given) { note(name, given.flatMap(x => x && typeof x === "object" ? Object.values(x) : [x])); }
  };
  return { pic, words, things, log };
}
module.exports = { pen };
