/* What the learner sees of the Three Views Simulator. Everything else on the page comes from the framework. */
Next.sim({
  id: "moonphases", original: "classaction/animations/lunarcycles/moonphases.swf", model: MoonphasesModel, strings: MoonphasesStrings,
  settings: { shown: { start: true } },

  controls: ["from", { of: ["eyeX", "eyeY"], named: "place", when: now => now.v.from === "space" }, "speed", "shown"],

  time: { of: "day", lap: 28, step: 0.25, back: true, says: now => now.fill(now.text.day.now, { x: Math.floor(now.r.dayOfMonth) }) },

  numbers: {
    phase: now => now.v.shown ? now.text.phases[now.r.phase] : "?",
    lit: now => now.v.shown ? now.percent(now.r.lit) : "?",
    day: now => now.fill(now.text.day.of, { a: now.num(now.r.dayOfMonth, 1), b: 28 }),
    dayOfYear: now => now.fill(now.text.day.of, { a: now.num(now.r.dayOfYear), b: 365 })
  },

  main: {
    area: { x: [-296, 296], y: [-296, 296] },
    things: {
      sun: {}, earth: {},
      moon: { first: true, drag: (x, y, now) => now.solve.facing(x, y), says: now => now.fill(now.text.day.now, { x: Math.floor(now.r.dayOfMonth) }) },
      eye: { drag: (x, y) => ({ eyeX: x, eyeY: -y }) }
    },
    draw(pic, { v, r }) {
      const { ctx, u, k } = pic, sun = pic.at(0, 0), earth = pic.at(r.earth.x, r.earth.y), moon = pic.at(r.moon.x, r.moon.y), eye = pic.at(r.eye.x, r.eye.y);
      const rs = Math.max(13 * u, 28 * k), re = Math.max(8.5 * u, 19 * k), rm = Math.max(5.5 * u, 9.5 * k), out = [r.moon.x - r.earth.x, r.moon.y - r.earth.y];
      ctx.strokeStyle = pic.colour.line; ctx.lineWidth = 1.25 * u;
      for (const [c, d] of /** @type {const} */ ([[sun, 203 * k], [earth, 61 * k]])) { ctx.beginPath(); ctx.arc(c.x, c.y, d, 0, 7); ctx.stroke(); }
      Next.draw.sun(pic, sun.x, sun.y, rs);
      Next.draw.earth(pic, earth.x, earth.y, re, { light: r.earthLight, spin: r.earthSpin });
      Next.draw.moon(pic, moon.x, moon.y, rm, { light: r.toSun });
      Next.draw.gaze(pic, eye.x, eye.y, moon.x, moon.y, rm + 3 * u, v.from === "space" ? 15 * u : 0);

      pic.place("sun", sun.x, sun.y, { r: rs });
      pic.place("earth", earth.x, earth.y, { r: re, side: [-out[0], -out[1]] });
      pic.place("moon", moon.x, moon.y, { r: rm, side: [out[0], out[1]], ring: { x: earth.x, y: earth.y, r: 61 * k } });
      if (v.from === "space") { Next.draw.eye(pic, eye.x, eye.y); pic.place("eye", eye.x, eye.y, { r: 14 * u, anywhere: true }); }
    }
  },

  second: {
    from: now => now.text.from.says[now.v.from],
    hidden: now => !now.v.shown,
    draw(pic, { v, r }) { Next.draw.lit(pic, pic.w / 2, pic.h / 2, Math.min(pic.w, pic.h) / 2 - 2 * pic.u, { angle: r.angle, moon: v.from === "earth" ? "near" : r.turn }); }
  },

  why: {
    asks: now => now.text.why.asks[[0, 1, 2, 3, 4, 3, 2, 1][now.r.phase]],
    // Two halves: one is lit, one faces you, and you see what is both
    draw(pic, { r, text }) {
      const { ctx, w, h, u, colour } = pic, x = w / 2, y = h / 2, R = Math.min(h * 0.3, w * 0.2), half = (/** @type {number} */ d, /** @type {number} */ q) => { ctx.beginPath(); ctx.arc(x, y, q, d - Math.PI / 2, d + Math.PI / 2); };
      ctx.fillStyle = "#39425c"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.fillStyle = "#e3e7f0"; half(r.toSun, R); ctx.fill();
      ctx.fillStyle = "rgba(14,21,45,.72)"; half(r.toEye + Math.PI, R + 1); ctx.fill();
      ctx.strokeStyle = colour.you; ctx.lineWidth = 5 * u; half(r.toEye, R + 8 * u); ctx.stroke();
      ctx.lineWidth = 1.5 * u; ctx.setLineDash([5 * u, 5 * u]); ctx.beginPath(); ctx.moveTo(x + R * Math.sin(r.toEye), y - R * Math.cos(r.toEye)); ctx.lineTo(x - R * Math.sin(r.toEye), y + R * Math.cos(r.toEye)); ctx.stroke(); ctx.setLineDash([]);
      const cs = Math.cos(r.toSun), sn = Math.sin(r.toSun), D = R + 44 * u;
      ctx.strokeStyle = ctx.fillStyle = colour.result; ctx.lineWidth = 3 * u;
      for (const o of [-0.45, 0.45]) { const px = x + cs * D - sn * o * R, py = y + sn * D + cs * o * R, e = 26 * u; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - cs * (e - 8 * u), py - sn * (e - 8 * u)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - cs * e, py - sn * e); ctx.lineTo(px - cs * (e - 10 * u) - sn * 6 * u, py - sn * (e - 10 * u) + cs * 6 * u); ctx.lineTo(px - cs * (e - 10 * u) + sn * 6 * u, py - sn * (e - 10 * u) - cs * 6 * u); ctx.fill(); }
      const ex = x + Math.cos(r.toEye) * (R + 26 * u), ey = y + Math.sin(r.toEye) * (R + 26 * u); Next.draw.eye(pic, ex, ey);
      pic.label(text.why.you, ex + Math.cos(r.toEye) * 34 * u, ey + Math.sin(r.toEye) * 26 * u, { colour: "you" });
      const out = Math.max(D, R + (14 + 56 * Math.abs(cs) + 12 * Math.abs(sn)) * u), off = 0.45 * R + (12 + 50 * Math.abs(sn) + 12 * Math.abs(cs)) * u;
      pic.label(text.why.sunlight, x + cs * out - sn * off, y + sn * out + cs * off, { colour: "result" });
    }
  },

  challenges: {
    // each answer is the angle between the Sun and you, seen from the Moon: 0 is a full moon
    see: {
      kind: "pick", covers: ["second", "phase", "lit"],
      pose(random) {
        const eighth = [1, 3, 5, 7][Math.floor(random() * 4)], day = 28 * (Math.floor(random() * 12) + eighth / 8), v = Next.change(MoonphasesModel, Next.start(MoonphasesModel), { day }), { angle } = MoonphasesModel.compute(v);
        return { set: { day, from: "earth" }, answers: [{ is: angle, right: true }, { is: -angle, idea: "mirror" }, { is: Math.sin(angle) > 0 ? Math.PI / 2 : -Math.PI / 2, idea: "above" }, { is: angle + Math.PI, idea: "dark" }] };
      },
      draw(pic, is) { Next.draw.lit(pic, pic.w / 2, pic.h / 2, Math.min(pic.w, pic.h) / 2 - pic.u, { angle: is }); }
    },
    put: {
      kind: "reach", covers: ["second", "phase", "lit"],
      pose: random => ({ set: { from: "earth" }, goal: Math.floor(random() * 8) }),
      says: (goal, now) => now.fill(now.text.put.ask, { x: now.text.phases[goal] }),
      met: (goal, now) => now.r.phase === goal,
      idea: (goal, now) => now.r.phase === (8 - goal) % 8 ? "mirror" : now.r.phase === (goal + 4) % 8 ? "swap" : undefined
    }
  }
});
