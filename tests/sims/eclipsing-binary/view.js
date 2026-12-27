/* Eclipsing Binary Simulator, rough: folds, a graph, and a third view that takes turns with it. */
{
  const inset = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ u) => /** @type {const} */ ([10 * u, 12 * u, 24 * u, 38 * u]), lg = Math.log10;
  Next.sim({
    id: "eclipsing-binary", original: "naap/ebs/animations/ebs.swf", model: EclipsingBinaryModel, strings: EclipsingBinaryStrings, settings: { paths: { start: true } },
    looks: { m1: { colour: "first" }, r1: { colour: "first" }, t1: { colour: "first" }, m2: { colour: "second" }, r2: { colour: "second" }, t2: { colour: "second" } },
    controls: ["preset", "inc"],
    folds: { star1: ["m1", "r1", "t1"], star2: ["m2", "r2", "t2"], system: ["a", "e", "lon"], picture: ["speed", "paths"] },
    time: {
      of: "phase", lap: 1, step: 0.01, first: true,
      says: now => now.fill(now.text.phase.is, { x: now.num(now.r.phase, 2) }),
      marks: now => now.r.eclipses.map(at => ({ at, says: now.text.eclipse }))
    },
    numbers: { period: now => now.fill(now.text.days, { x: now.figures(now.r.period, 3) }), flux: now => now.num(now.r.now, 3), l1: now => now.figures(now.r.l1, 3), l2: now => now.figures(now.r.l2, 3) },
    main: {
      things: { star1: {}, star2: {} },
      draw(pic, { v, r }) {
        const { ctx, w, h, u, colour } = pic, k = Math.min(w, h * 1.6) / (v.a * (1 + v.e) * 2.3 + v.r1 + v.r2), at = (/** @type {number} */ p) => { const s = r.at(p); return [w / 2 - s.x * r.share * k, h / 2 + s.y * r.share * k, w / 2 + s.x * (1 - r.share) * k, h / 2 - s.y * (1 - r.share) * k, s.z]; };
        if (v.paths) for (const o of [0, 2]) { ctx.strokeStyle = colour.line; ctx.lineWidth = u; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const q = at(i / 120); ctx.lineTo(q[o], q[o + 1]); } ctx.stroke(); }
        const q = at(v.phase), one = () => { ctx.fillStyle = colour.first; ctx.beginPath(); ctx.arc(q[0], q[1], v.r1 * k, 0, 7); ctx.fill(); }, two = () => { ctx.fillStyle = colour.second; ctx.beginPath(); ctx.arc(q[2], q[3], v.r2 * k, 0, 7); ctx.fill(); };
        if (q[4] > 0) { one(); two(); } else { two(); one(); }
        pic.place("star1", q[0], q[1], { r: v.r1 * k }); pic.place("star2", q[2], q[3], { r: v.r2 * k, side: [0, -1] });
      }
    },
    second: {
      wide: true, area: { x: [0, 1], y: [1.05, 0], stretch: true, inset },
      things: { moment: { drag: (x, y, now) => ({ phase: Math.floor(now.v.phase) + Math.max(0, Math.min(0.999, x)) }) } },
      draw(pic, now) {
        const { ctx, u, w, h, colour } = pic, O = pic.at(0, 0), E = pic.at(1, 1.05); ctx.strokeStyle = colour.line; ctx.lineWidth = u; ctx.strokeRect(O.x, E.y, E.x - O.x, O.y - E.y);
        for (const x of [0, 0.5, 1]) { pic.label(now.num(x, 1), pic.at(x, 0).x, O.y + 12 * u, { kind: "axis" }); pic.label(now.num(x, 1), O.x - 6 * u, pic.at(0, x).y, { kind: "axis", align: "right" }); }
        ctx.strokeStyle = colour.result; ctx.lineWidth = 2 * u; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const p = pic.at(i / 200, now.r.flux(i / 200)); ctx.lineTo(p.x, p.y); } ctx.stroke();
        const p = pic.at(now.r.phase, now.r.now); ctx.fillStyle = colour.ink; ctx.beginPath(); ctx.arc(p.x, p.y, 5 * u, 0, 7); ctx.fill(); pic.place("moment", p.x, p.y, { r: 5 * u, anywhere: true });
      }
    },
    third: {
      wide: true, area: { x: [lg(45000), lg(3000)], y: [6, -3], stretch: true, inset },
      things: { dot1: { drag: x => ({ t1: 10 ** x }) }, dot2: { drag: x => ({ t2: 10 ** x }) } },
      draw(pic, now) {
        const { ctx, u, colour } = pic, O = pic.at(lg(45000), -3), E = pic.at(lg(3000), 6); ctx.strokeStyle = colour.line; ctx.lineWidth = u; ctx.strokeRect(O.x, E.y, E.x - O.x, O.y - E.y);
        for (const t of [30000, 10000, 5000]) pic.label(now.num(t), pic.at(lg(t), 0).x, O.y + 12 * u, { kind: "axis" }); for (const y of [6, 3, 0, -3]) pic.label("10" + Next.maths.sup(now.num(y)), O.x - 5 * u, pic.at(0, y).y, { kind: "axis", align: "right" });
        for (const [n, t, l, c] of /** @type {const} */ ([["dot1", now.v.t1, now.r.l1, "first"], ["dot2", now.v.t2, now.r.l2, "second"]])) { const p = pic.at(lg(t), lg(l)); ctx.fillStyle = colour[c]; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * u, 0, 7); ctx.fill(); pic.place(n, p.x, p.y, { r: 7 * u, side: [1, 0] }); }
      }
    }
  });
}
