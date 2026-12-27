/* Eclipsing Binary Simulator, rough: the look prototype's model, declared for the framework. Tries limits, presets and the tens slider. */
const EclipsingBinaryModel = Next.model({
  variables: {
    preset: { start: "none", options: ["none", "equal", "total", "uneven", "oval", "kpaql", "ewori"] },
    m1: { start: 1, min: 0.1, max: 85, spaced: "tens", figures: 2, unit: "M☉" }, r1: { start: 1.5, min: 0.1, max: 50, spaced: "tens", figures: 2, unit: "R☉" }, t1: { start: 8700, min: 3000, max: 45000, spaced: "tens", figures: 3, unit: "K" },
    m2: { start: 1, min: 0.1, max: 85, spaced: "tens", figures: 2, unit: "M☉" }, r2: { start: 1.5, min: 0.1, max: 50, spaced: "tens", figures: 2, unit: "R☉" }, t2: { start: 5000, min: 3000, max: 45000, spaced: "tens", figures: 3, unit: "K" },
    a: { start: 10, min: 0.5, max: 60, step: 0.1, unit: "R☉" }, e: { start: 0.3, min: 0, max: 0.6, step: 0.01 }, lon: { start: 150, min: 0, max: 360, step: 1, unit: "°" }, inc: { start: 80, min: 0, max: 90, step: 0.1, unit: "°" },
    phase: { start: 0.7, digits: 2 }, speed: { start: 41, min: 1, max: 100, step: 1 }
  },

  tick: (v, seconds) => ({ phase: v.phase + v.speed / 400 * seconds }),

  // the stars may never touch: a star that grows is held back, a pair that comes closer stops
  settle(v, changed) {
    const P = { none: null, equal: { m1: 1, m2: 1, r1: 1, r2: 1, t1: 6000, t2: 6000, a: 6, e: 0, lon: 0, inc: 90 }, total: { m1: 1, m2: 1, r1: 2, r2: 1, t1: 6000, t2: 6000, a: 6, e: 0, lon: 0, inc: 90 }, uneven: { m1: 1, m2: 1, r1: 1, r2: 1, t1: 8000, t2: 6000, a: 6, e: 0, lon: 0, inc: 90 }, oval: { m1: 1, m2: 1, r1: 1, r2: 1, t1: 6000, t2: 6000, a: 6, e: 0.4, lon: 0, inc: 90 },
      kpaql: { m1: 1.48, m2: 1.5, r1: 1.7, r2: 1.8, t1: 7400, t2: 7400, a: 13.6, e: 0, lon: 0, inc: 90 }, ewori: { m1: 1.02, m2: 1.05, r1: 1.05, r2: 1.09, t1: 5781, t2: 5970, a: 19.5, e: 0.068, lon: 314, inc: 89.65 } };
    if (changed.includes("preset")) return P[v.preset] || {};
    if (changed.every(k => k === "phase" || k === "speed")) return {};
    const near = v.a * (1 - v.e), all = { preset: /** @type {const} */ ("none") };
    if (changed.includes("r1")) return { ...all, r1: Math.min(v.r1, near - v.r2) };
    if (changed.includes("r2")) return { ...all, r2: Math.min(v.r2, near - v.r1) };
    if (changed.includes("a")) return { ...all, a: Math.max(v.a, (v.r1 + v.r2) / (1 - v.e)) };
    if (changed.includes("e")) return { ...all, e: Math.min(v.e, 1 - (v.r1 + v.r2) / v.a) };
    return all;
  },

  compute(v) {
    const RAD = Math.PI / 180, TAU = 2 * Math.PI, sky = (/** @type {number} */ M) => {
      let E = M; for (let i = 0; i < 12; i++) E = M + v.e * Math.sin(E); const n = 2 * Math.atan(Math.sqrt((1 + v.e) / (1 - v.e)) * Math.tan(E / 2)), q = v.a * (1 - v.e * v.e) / (1 + v.e * Math.cos(n)), w = n + v.lon * RAD, y = q * Math.sin(w);
      return { x: q * Math.cos(w), y: y * Math.cos(v.inc * RAD), z: y * Math.sin(v.inc * RAD) };                 // z is towards us
    };
    const cover = (/** @type {number} */ d, /** @type {number} */ a, /** @type {number} */ b) => { if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2; const p = Math.acos((d * d + a * a - b * b) / (2 * d * a)), q = Math.acos((d * d + b * b - a * a) / (2 * d * b)); return a * a * (p - Math.sin(2 * p) / 2) + b * b * (q - Math.sin(2 * q) / 2); };
    const f1 = v.t1 ** 4, f2 = v.t2 ** 4, full = Math.PI * (v.r1 ** 2 * f1 + v.r2 ** 2 * f2), flux = (/** @type {number} */ p) => { const s = sky(p * TAU); return 1 - cover(Math.hypot(s.x, s.y), v.r1, v.r2) * (s.z > 0 ? f1 : f2) / full; };
    const share = v.m2 / (v.m1 + v.m2), lum = (/** @type {number} */ r, /** @type {number} */ t) => r * r * (t / 5808) ** 4;
    // when one star stands in front of the other: the light dips there
    const eclipses = []; for (let i = 0; i < 200; i++) { const before = flux((i - 1) / 200), here = flux(i / 200); if (here < 1 && here < before && here <= flux((i + 1) / 200)) eclipses.push(i / 200); }
    return { eclipses, phase: Next.mod(v.phase, 1), at: (/** @type {number} */ p) => sky(p * TAU), share, flux, now: flux(v.phase), period: 0.115496 * Math.sqrt(v.a ** 3 / (v.m1 + v.m2)), l1: lum(v.r1, v.t1), l2: lum(v.r2, v.t2) };
  }
});
