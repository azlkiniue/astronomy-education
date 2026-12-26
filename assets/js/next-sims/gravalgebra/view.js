/* Gravity Algebra on the framework: an equation to press, a picture without a fixed shape, and glides. */
{
  const { sym, sub, sup, frac, ratio } = Next.maths, F = sym("F"), Fn = sym("F′"), G = sym("G"), M1 = sym("M") + sub(1), M2 = sym("M") + sub(2), R = sym("R");
  const inset = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ u) => /** @type {const} */ ([0, w * 0.13 + 6 * u, 0, w * 0.13 + 6 * u]);

  Next.sim({
    id: "gravalgebra", model: GravalgebraModel, strings: GravalgebraStrings,
    looks: { m1: { colour: "first", write: ratio }, m2: { colour: "second", write: ratio }, r: { colour: "distance", write: ratio } },

    equation: now => [
      [now.text.before, `${F} = ${frac(G + M1 + M2, R + sup(2))}`],
      [now.text.after, `${Fn} = ${frac(G + now.pick("m1") + M1 + now.pick("m2") + M2, "(" + now.pick("r") + R + ")" + sup(2))} = <span class="res">${now.covered && now.asked?.id === "predict" ? "?" : ratio(now.r.ratio)}${F}</span>`]
    ],

    controls: ["m1", "m2", "r"],
    numbers: {
      ratio: now => ratio(now.r.ratio),
      decimal: now => now.figures(now.r.ratio, 4),
      becomes: now => now.r.ratio === 1 ? now.text.same : now.fill(now.r.ratio > 1 ? now.text.up : now.text.down, { x: ratio(now.r.ratio) })
    },

    main: {
      area: { x: [0, 3], y: [-1, 1], stretch: true, inset },
      things: { m1: { opens: "m1" }, m2: { first: true, opens: "m2", drag: x => ({ r: x }), says: now => now.show("r") + R }, ruler: { drag: x => ({ r: x }) } },
      draw(pic, now) {
        const { ctx, u, w, colour } = pic, { m1, m2, r } = now.v, size = Math.min(w * 0.05, 22 * u), y = pic.at(0, 0).y - 14 * u, rule = y + size * 1.44 + 34 * u;
        const a = pic.at(0, 0).x, b = pic.at(pic.ease("r", r), 0).x, ra = size * pic.ease("a", Math.cbrt(m1)), rb = size * pic.ease("b", Math.cbrt(m2)), end = pic.at(3, 0).x;
        ctx.strokeStyle = colour.line; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(a, rule); ctx.lineTo(end, rule); ctx.stroke();
        ctx.strokeStyle = colour.distance; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(a, rule); ctx.lineTo(b, rule); ctx.stroke();
        for (const x of [1, 2, 3]) pic.label(ratio(x) + R, pic.at(x, 0).x, rule + 16 * u, { kind: "axis" });
        for (const [x, q, c] of /** @type {const} */ ([[a, ra, "first"], [b, rb, "second"]])) { ctx.fillStyle = colour[c]; ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.fill(); }
        if (!(now.covered && now.asked?.id === "predict")) {
          const len = Math.min(w * 0.07 * Math.exp(pic.ease("f", Math.log(now.r.ratio)) * 0.6), (b - a) * 0.95), up = y - Math.max(ra, rb) - 14 * u; ctx.strokeStyle = ctx.fillStyle = colour.result; ctx.lineWidth = 3 * u;
          for (const [x, d] of [[a, 1], [b, -1]]) { ctx.beginPath(); ctx.moveTo(x, up); ctx.lineTo(x + d * len, up); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + d * (len + 8 * u), up); ctx.lineTo(x + d * len, up - 5 * u); ctx.lineTo(x + d * len, up + 5 * u); ctx.fill(); }
          pic.label(Fn, a, up - 14 * u, { kind: "maths", colour: "result" });
        }
        pic.place("ruler", (a + end) / 2, rule + 6 * u, { w: end - a + 40 * u, r: 0, name: "" });
        pic.place("m1", a, y, { r: ra, side: [0, 1], name: now.show("m1") + M1 });
        pic.place("m2", b, y, { r: rb, side: [0, 1], name: now.show("m2") + M2 });
      }
    },

    why: {
      asks: now => now.r.ratio === 1 || now.covered ? now.text.why.plain : now.fill(now.text.why.ask, { x: ratio(now.r.ratio) }),
      says: now => now.text.why.says,
      area: { x: [-4, 4], y: [-1, 1], stretch: true, inset: (w, h, u) => [0, 24 * u, 0, 24 * u] },
      // one hop for each factor on a line where every step is a tripling; the distance hops twice
      draw(pic, now) {
        const { ctx, u, colour } = pic, step = (/** @type {number} */ x) => Math.log(x) / Math.log(3), line = pic.at(0, 0.15).y;
        ctx.strokeStyle = colour.line; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(pic.at(-4, 0).x, line); ctx.lineTo(pic.at(4, 0).x, line); ctx.stroke();
        for (const n of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) { const x = pic.at(n, 0).x; ctx.fillStyle = colour.line; ctx.fillRect(x - u, line - 5 * u, 2 * u, 10 * u); pic.label(ratio(3 ** n), x, line + 22 * u, { kind: "axis" }); }
        if (now.covered) return;
        let at = 0; for (const [f, c] of /** @type {const} */ ([[now.v.m1, "first"], [now.v.m2, "second"], [1 / now.v.r, "distance"], [1 / now.v.r, "distance"]])) {
          if (f === 1) continue; const x = pic.at(at, 0).x, to = pic.at(at += step(f), 0).x, up = f === 1 / now.v.r && c === "distance" ? 1 : 1; ctx.strokeStyle = colour[c]; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x, line); ctx.quadraticCurveTo((x + to) / 2, line - up * 70 * u, to, line); ctx.stroke(); ctx.fillStyle = colour[c]; ctx.beginPath(); ctx.arc(to, line, 5 * u, 0, 7); ctx.fill();
        }
        if (now.asked?.picked && now.asked.picked !== now.asked.right) { const x = pic.at(step(now.asked.picked), 0).x; ctx.fillStyle = colour.you; ctx.fillRect(x - 1.5 * u, line - 34 * u, 3 * u, 34 * u); pic.label("✗ " + ratio(now.asked.picked), x, line - 46 * u, { kind: "maths", colour: "you" }); }
      }
    },

    challenges: {
      predict: {
        kind: "pick", covers: ["ratio", "decimal", "becomes"],
        pose(random) {
          const C = GravalgebraModel.variables.m1.options, any = () => C[Math.floor(random() * 5)]; let set; do set = { m1: any(), m2: any(), r: any() }; while (set.r === 1 || GravalgebraModel.compute(set).ratio === 1);
          const { m1, m2, r } = set, right = GravalgebraModel.compute(set).ratio, slips = [[m1 * m2 / r, "square"], [m1 * m2 * r * r, "dist"], [1 / right, "flip"], [(m1 * m2) ** 2 / r ** 2, "mass"], [right * 2, "near"], [right / 2, "near"], [right * 3, "near"]];
          /** @type {{ is: number, idea: string }[]} */ const wrong = []; for (const [is, idea] of /** @type {[number, string][]} */ (slips)) if (wrong.length < 3 && [right, ...wrong.map(x => x.is)].every(x => Math.abs(x / is - 1) > 1e-9)) wrong.push({ is, idea });
          return { set, answers: [{ is: right, right: true }, ...wrong] };
        },
        says: is => ratio(is) + F
      },
      target: {
        kind: "reach",
        pose: random => ({ set: { m1: 1, m2: 1, r: 1 }, goal: [1 / 9, 1 / 4, 4 / 9, 3 / 4, 2, 4, 6, 9][Math.floor(random() * 8)] }),
        says: (goal, now) => now.fill(now.text.target.ask, { x: ratio(goal) }),
        met: (goal, now) => Math.abs(now.r.ratio / goal - 1) < 1e-9,
        idea: (goal, now) => Math.abs(now.r.ratio * goal - 1) < 1e-9 ? "flip" : undefined
      }
    }
  });
}
