/* What the learner sees of the Three Views Simulator. Everything else on the page comes from the framework. */
Next.sim({
  id: "moonphases", original: "classaction/animations/lunarcycles/moonphases.swf", model: MoonphasesModel, strings: MoonphasesStrings,
  settings: { shown: { start: true } },

  // "Put it there" asks what Earth sees, and its answer points to the view. So the view stays there, and with Earth, until it is over
  controls: [{ of: "from", off: now => now.asked?.id === "put" }, { of: ["eyeX", "eyeY"], named: "place", when: now => now.v.from === "space" }, "speed", { of: "shown", off: now => now.asked?.id === "put" }],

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
      moon: {
        first: true,
        // while the learner looks for a phase, the Moon goes by the eight of them: a finger on a phone can't stop on half a day
        drag: (x, y, now) => now.solve.facing(x, y, now.asked?.goal === undefined ? 0 : 8),
        says: now => now.fill(now.text.day.now, { x: Math.floor(now.r.dayOfMonth) })
      },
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
    draw(pic, { r }) { Next.draw.lit(pic, pic.w / 2, pic.h / 2, Math.min(pic.w, pic.h) / 2 - 2 * pic.u, { angle: r.angle, moon: r.turn }); }
  },

  why: {
    // with the view hidden, the question may not say how the Moon looks
    asks: now => !now.v.shown ? now.text.why.unseen : now.text.why.asks[[0, 1, 2, 3, 4, 3, 2, 1][now.r.phase]],
    draw(pic, { r, text }) { Next.draw.halves(pic, { light: r.toSun, eye: r.toEye, you: text.why.you, sunlight: text.why.sunlight }); }
  },

  challenges: {
    // each answer is the angle between the Sun and the learner, seen from the Moon: 0 is a full moon
    see: {
      kind: "pick", covers: ["second", "phase", "lit"],
      pose(random) {
        /** How much of the disc two answers differ in, at least. @type {(a: number, b: number) => number} */
        const apart = (a, b) => Math.sin(a) * Math.sin(b) > -1e-9 ? Math.abs(Math.cos(a) - Math.cos(b)) : 2 - Math.abs(Math.cos(a) + Math.cos(b));
        for (;;) {
          const which = random(), from = which < 0.6 ? "earth" : which < 0.75 ? "sun" : "space";
          // from Earth, full and new come up as well. Elsewhere, only days on which Earth sees something else than half a Moon
          const eighth = from === "earth" ? [0, 1, 3, 4, 5, 7][Math.floor(random() * 6)] : [1, 3, 5, 7][Math.floor(random() * 4)], day = 28 * (Math.floor(random() * 12) + (eighth + (eighth % 4 ? 0.4 * random() - 0.2 : 0)) / 8);
          const set = /** @type {const} */ ({ day, from, eyeX: Math.round(560 * random() - 280), eyeY: Math.round(560 * random() - 280), shown: true });
          const start = Next.start(MoonphasesModel), { angle, earth, moon, eye } = MoonphasesModel.compute(Next.change(MoonphasesModel, start, { day, from, eyeX: set.eyeX, eyeY: set.eyeY }));
          const half = Math.sin(angle) >= 0 ? Math.PI / 2 : -Math.PI / 2;
          if (eighth % 4 === 0) return { set, answers: [{ is: angle, right: true }, { is: angle + Math.PI, idea: eighth ? "dark" : "shadow" }, { is: half, idea: "above" }, { is: -half, idea: "above" }] };
          const fromEarth = MoonphasesModel.compute(Next.change(MoonphasesModel, start, { day })).angle;
          const wrong = from === "earth" ? [{ is: -angle, idea: "mirror" }, { is: half, idea: "above" }, { is: angle + Math.PI, idea: "dark" }]
            : [{ is: fromEarth, idea: "earth" }, ...from === "sun" ? [] : [{ is: -angle, idea: "mirror" }], { is: angle + Math.PI, idea: "dark" }, { is: half, idea: "above" }].slice(0, 3);
          // the learner has to stand clear of the Sun, Earth and the Moon, and no two answers may look alike
          if (from === "space" && [{ x: 0, y: 0 }, earth, moon].some(o => Math.hypot(eye.x - o.x, eye.y - o.y) < 60)) continue;
          const all = [angle, ...wrong.map(w => w.is)];
          if (all.every((a, i) => all.slice(i + 1).every(b => apart(a, b) > 0.35))) return { set, answers: [{ is: angle, right: true }, ...wrong] };
        }
      },
      draw(pic, is, { r }) { Next.draw.lit(pic, pic.w / 2, pic.h / 2, Math.min(pic.w, pic.h) / 2 - pic.u, { angle: is, moon: r.turn }); }
    },
    put: {
      kind: "reach", covers: ["second", "phase", "lit"],
      pose: random => ({ set: { from: "earth", shown: true }, goal: Math.floor(random() * 8) }),
      says: (goal, now) => now.fill(now.text.put.ask, { x: now.text.phases[goal] }),
      met: (goal, now) => now.r.phase === goal,
      idea: (goal, { r: { phase } }) => goal === 0 && phase === 4 ? "shadow" : phase === (8 - goal) % 8 ? "mirror" : phase === (goal + 4) % 8 ? "swap" : undefined
    }
  }
});
