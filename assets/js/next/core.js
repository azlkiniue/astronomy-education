/* The Next-gen framework, first part: everything that needs no page. Tests load this file as it is.
   It keeps the values in range, writes and reads numbers, and runs one learner's visit to a sim: the clock and the
   Challenges. The contract with the sims is next.d.ts. What the framework's files share is inner.d.ts. */
"use strict";
/** @type {any} */ (globalThis).Next = (() => {
  /** @typedef {Next.Lang} Lang */
  /** @typedef {Next.Variable} Variable */

  /** @type {(x: number, min: number, max: number) => number} */
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  /** @type {(a: number, n: number) => number} */
  const mod = (a, n) => ((a % n) + n) % n;

  /* ================================================================ variables */

  /** @param {Variable} d */
  const kind = d => "options" in d ? "choice" : typeof d.start === "boolean" ? "switch" : "range";

  /** @param {Next.Variables} vars */
  const starts = vars => Object.fromEntries(Object.entries(vars).map(([name, d]) => [name, d.start]));

  /** One value as its variable allows it. What can't be used, such as NaN from a drag, leaves the old value.
   *  @param {Variable} d @param {any} x @param {any} old */
  function allowed(d, x, old) {
    if ("options" in d) {
      if (d.options.includes(x)) return x;
      if (typeof x !== "number" || typeof d.options[0] !== "number") throw Error(`${x} is not one of ${d.options.join(", ")}`);
      const options = /** @type {readonly number[]} */ (d.options);
      return Number.isFinite(x) ? options.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a) : old;
    }
    if (typeof d.start === "boolean") return !!x;
    const { min = -Infinity, max = Infinity } = /** @type {Next.Range} */ (d);
    return Number.isFinite(x) ? clamp(x, min, max) : old;
  }

  /** @param {Next.Variables} vars @param {any} v @param {any} change */
  function keep(vars, v, change) {
    const out = { ...v };
    for (const name in change) {
      if (!vars[name]) throw Error(`There is no variable called "${name}"`);
      if (change[name] !== undefined) out[name] = allowed(vars[name], change[name], v[name]);
    }
    return out;
  }

  /** Every change, on the page and in a test, goes through here.
   *  @param {Next.Model<any, any, any>} model @param {any} v @param {any} change @param {Next.Variables} vars */
  function change(model, v, change, vars = model.variables) {
    let out = keep(vars, v, change);
    const changed = Object.keys(change).filter(name => out[name] !== v[name]);
    if (model.settle && changed.length) out = keep(vars, out, model.settle(out, changed));
    return Object.freeze(out);
  }

  /* ================================================================ numbers, in the page's language */

  /** @type {Map<string, Intl.NumberFormat>} */
  const formats = new Map();
  /** @param {Lang} lang @param {Intl.NumberFormatOptions} how */
  function format(lang, how) {
    const key = lang + JSON.stringify(how);
    let f = formats.get(key);
    if (!f) formats.set(key, f = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US", how));
    return f;
  }
  /** A real minus sign, and never "−0". @param {string} s */
  const signed = s => s.replace("-", /[1-9∞]/.test(s) ? "−" : "");

  /** @type {typeof Next._.num} */
  const num = (lang, x, digits = 0) => signed(format(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x));
  /** @type {typeof Next._.figures} */
  const figures = (lang, x, n) => signed(format(lang, { minimumSignificantDigits: n, maximumSignificantDigits: n }).format(x));

  /** How many decimals a number has: 0.25 has two. @param {number} x */
  function decimals(x) {
    const [digits, power = "0"] = String(x).split("e");
    return Math.max(0, (digits.split(".")[1] || "").length - Number(power));
  }
  /** @param {Next.Range} d */
  const digitsOf = d => d.digits ?? decimals(d.step ?? 1);
  /** @type {typeof Next._.write} */
  const write = (lang, d, x) => d.figures ? figures(lang, x, d.figures) : num(lang, x, digitsOf(d));

  /** @type {typeof Next._.snap} */
  function snap(d, x) {
    if (d.step) { const from = d.min ?? 0; x = from + Math.round((x - from) / d.step) * d.step; }
    return Number(d.figures ? x.toPrecision(d.figures) : x.toFixed(digitsOf(d)));
  }
  /** @type {typeof Next._.next} */
  function next(d, x, way) {
    // the last digit on show; going down from 10 it is the last digit of 9.9
    const size = Math.abs(x) * (1 + way * 1e-9), last = d.figures && size ? 10 ** (Math.floor(Math.log10(size)) - d.figures + 1) : 10 ** -digitsOf(d);
    return clamp(snap(d, snap(d, x) + way * Math.max(last, d.step ?? 0)), d.min ?? -Infinity, d.max ?? Infinity);
  }

  /** A mark that can't be separating thousands is the decimal mark, whichever language the page is in: "1,5" is never 15.
   *  @type {typeof Next._.read} */
  function read(lang, text) {
    const s = text.trim().replace(/[−–]/g, "-").replace(/\s/g, "");
    if (!/^[-+]?[\d.,]*$/.test(s) || !/\d/.test(s)) return null;
    /** @param {string} thousands @param {string} decimal */
    const parts = (thousands, decimal) => {
      const grouped = new RegExp(`^[-+]?[1-9]\\d{0,2}(\\${thousands}\\d{3})+(\\${decimal}\\d*)?$`);
      return grouped.test(s) ? Number(s.replaceAll(thousands, "").replace(decimal, ".")) : null;
    };
    const dots = s.split(".").length - 1, commas = s.split(",").length - 1;
    if (dots && commas) return s.lastIndexOf(".") > s.lastIndexOf(",") ? parts(",", ".") : parts(".", ",");
    if (dots + commas > 1) return dots ? parts(".", ",") : parts(",", ".");
    const asThousands = lang === "id" ? dots && parts(".", ",") : commas && parts(",", ".");
    return asThousands || Number(s.replace(",", "."));
  }

  /** @type {typeof Next._.fill} */
  const fill = (text, gaps) => text.replace(/\{(\w+)\}/g, (gap, name) => String(gaps[name] ?? gap));        // a gap that was forgotten stays to be seen
  /** @type {typeof Next._.plain} */
  const plain = html => html.replace(/<[^>]*>/g, "");

  /* ================================================================ maths, set in HTML */

  /** The page's language, for the one kind of number that is written without a `now`. @type {Lang} */
  let language = "en";
  /** For a script and a screen reader, not for the eye. @param {string} s */
  const said = s => `<span class="said">${s}</span>`;
  /** @param {string | number} s */
  const bracketed = s => /[^\w.,′]/.test(plain(String(s))) ? said("(") + s + said(")") : String(s);

  /** @type {typeof Next.maths} */
  const maths = {
    sym: s => `<i>${s}</i>`,
    sub: s => `<sub>${s}</sub>`,
    sup: s => `${said("^")}<sup>${s}</sup>`,
    frac: (top, bottom) => `<span class="frac"><span>${bracketed(top)}</span>${said("/")}<span>${bracketed(bottom)}</span></span>`,
    result: s => `<span class="result">${s}</span>`,
    ratio(x) {
      const size = Math.abs(x), sign = x < 0 ? "−" : "";
      for (let bottom = 1; size && bottom <= 81; bottom++) {
        const top = Math.round(size * bottom);
        if (!top || Math.abs(top / bottom / size - 1) > 1e-9) continue;
        return bottom === 1 ? sign + num(language, top) : `${sign}<span class="sf"><b>${top}</b>${said("/")}<b>${bottom}</b></span>`;
      }
      return num(language, x, decimals(Number(x.toPrecision(3))));
    }
  };

  /* ================================================================ chance and colour */

  /** @type {typeof Next.random} */
  const random = seed => () => {                                          // "mulberry32": small, fast and evenly spread
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  /** The one list of colours, from docs/next-gen/look.md. The styles take theirs from here. @type {Record<Next.Colour, string>} */
  const colour = {
    first: "#e2791f", second: "#53c3f4", distance: "#957cf6", result: "#ffdb5c", you: "#f48dc1", right: "#5fe9b4",
    ink: "#eef2fb", quiet: "#aab6d3", line: "#6474a6", before: "#8f9bbd", ground: "#0e152d", page: "#0b1020"
  };

  /* ================================================================ the framework's own words */

  const own = {
    en: {
      site: "Astronomy Education", topics: "Topics", all: "All 126", back: "All simulations", language: "Language",
      version: "Version", next: "Next-gen", rebuild: "Rebuild", original: "Original (Flash)",
      full: "Full screen", unfull: "Leave full screen", more: "More", help: "Help", unhelp: "Close help", helpTip: "Press a ? to read about that part.",
      controls: "Controls", numbers: "Numbers", why: "Why", challenges: "Challenges", reset: "Reset", about: "About this simulation",
      play: "Play", pause: "Pause", toStart: "Back to the start", second: "Second view", across: "{x}, left to right", up: "{x}, bottom to top",
      answer: "Answer {n}", yours: "your answer", right: "Right.", check: "Check", again: "Another one", leave: "Back to Explore", score: "{right} of {tries} right",
      foot: "Educational recreation inspired by the UNL Astronomy Education Group (NAAP & ClassAction). Not affiliated with UNL."
    },
    id: {
      site: "Astronomy Education", topics: "Topik", all: "Semua 126", back: "Semua simulasi", language: "Bahasa",
      version: "Versi", next: "Baru", rebuild: "Lama", original: "Awal (Flash)",
      full: "Layar penuh", unfull: "Keluar dari layar penuh", more: "Lainnya", help: "Bantuan", unhelp: "Tutup bantuan", helpTip: "Tekan tanda ? untuk membaca penjelasan bagian di sampingnya.",
      controls: "Kontrol", numbers: "Data", why: "Mengapa", challenges: "Tantangan", reset: "Atur ulang", about: "Tentang simulasi ini",
      play: "Putar", pause: "Jeda", toStart: "Kembali ke awal", second: "Tampilan kedua", across: "{x}, dari kiri ke kanan", up: "{x}, dari bawah ke atas",
      answer: "Pilihan {n}", yours: "jawaban Anda", right: "Benar.", check: "Periksa", again: "Soal lain", leave: "Kembali menjelajah", score: "{right} dari {tries} benar",
      foot: "Dibuat ulang untuk keperluan pendidikan, terinspirasi oleh karya UNL Astronomy Education Group (NAAP & ClassAction). Tidak berafiliasi dengan UNL."
    }
  };

  /* ================================================================ a visit: one learner with one sim */

  /** @type {typeof Next._.visit} */
  function visit(sim, lang, random, changed = () => { }) {
    const { model, looks = {}, time } = sim, vars = { ...model.variables, ...sim.settings };
    if (time && !model.tick) throw Error(`${sim.id} has a time bar, but its model has no tick`);
    /** @type {any} */ let v, /** @type {any} */ r;
    /** @type {Next.AnyNow | null} */ let now = null;
    let playing = false, fresh = true;
    /** @type {Next.Ask | null} */ let ask = null;
    /** The values to go back to after the Challenges. @type {any} */ let before = null;
    /** @type {Record<string, { right: number, tries: number, last: string }>} */ const scores = {};

    /** @param {any} values */
    const take = values => { v = Object.freeze(values); r = model.compute(v); };
    const update = () => { now = null; changed(); };
    /** @param {string} name */
    const words = name => sim.strings[lang][name] ?? {};

    /** @param {string} name @param {any} x */
    function show(name, x = v[name]) {
      const d = vars[name], own = looks[name]?.write;
      if (own) return own(x);
      if ("options" in d) return typeof x === "string" ? words(name).options[x] : num(lang, x, Math.min(3, decimals(x)));
      return typeof x === "boolean" ? String(x) : write(lang, /** @type {Next.Range} */ (d), x);
    }
    /** @param {string} name */
    function pick(name) {
      const colour = looks[name]?.colour;
      return `<button type="button" class="chip${colour ? " " + colour : ""}" data-pick="${name}" aria-haspopup="true" aria-expanded="false"`
        + ` aria-label="${plain(words(name).name)}: ${plain(show(name))}"${locked() ? " disabled" : ""}><span>${show(name)}</span></button>`;
    }
    const locked = () => ask?.is.kind === "pick";
    const solve = Object.fromEntries(Object.entries(model.solve ?? {}).map(([name, f]) => [name, (/** @type {number[]} */ ...given) => f(v, ...given)]));

    /** What a sim's functions are given. It is made again after each change. @returns {Next.AnyNow} */
    function tell() {
      return {
        v, r, text: sim.strings[lang], lang, solve, playing, covered: !!ask && !ask.verdict,
        asked: ask && { id: ask.id, goal: ask.goal, picked: ask.answers[ask.choice]?.is, right: ask.verdict ? ask.answers.find(a => a.right)?.is : undefined },
        show: name => show(String(name)), num: (x, digits) => num(lang, x, digits), figures: (x, n) => figures(lang, x, n), percent: x => num(lang, x * 100) + "%",
        fill, pick: name => pick(String(name))
      };
    }

    /** @param {object} c */
    function put(c) {
      const was = v, is = change(model, v, c, vars);
      if (Object.keys(vars).some(name => is[name] !== was[name])) {
        take(is);
        if (ask?.verdict && !ask.verdict.ok && ask.is.kind === "reach") ask.verdict = null;      // moved on after a miss, so it is covered again
      }
      update();
    }

    function pause() { if (playing) { playing = false; update(); } }
    /** What running time changes, by name. */
    const moving = () => Object.keys(model.tick?.(v, 1 / 60) ?? {});

    /** @param {string} id */
    function pose(id) {
      const is = sim.challenges?.[id];
      if (!is) throw Error(`There is no Challenge called "${id}"`);
      const score = scores[id] ??= { right: 0, tries: 0, last: "" };
      const was = v;
      before ??= v;
      playing = false;
      for (let i = 0; i < 40; i++) {
        const one = is.pose(random), answers = "answers" in one ? one.answers.slice() : [], text = JSON.stringify(one);
        for (let i = answers.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [answers[i], answers[j]] = [answers[j], answers[i]]; }
        ask = { id, is, goal: "goal" in one ? one.goal : undefined, answers, choice: -1, verdict: null, counted: false };
        take(change(model, was, one.set ?? {}, vars));
        // not the same case twice in a row, and not one that is solved before the learner has done anything
        if (text !== score.last && !(is.kind === "reach" && is.met(ask.goal ?? 0, now ??= tell()))) { score.last = text; break; }
      }
      update();
    }

    /** @param {boolean} ok @param {string} [idea] */
    function judge(ok, idea) {
      if (!ask) return;
      if (!ask.counted) { ask.counted = true; scores[ask.id].tries++; if (ok) scores[ask.id].right++; }
      ask.verdict = { ok, idea };
      update();
    }

    take(starts(vars));
    language = lang;
    return {
      sim, vars, words, show, pause, pose,
      get v() { return v; },
      get now() { return now ??= tell(); },
      get lang() { return lang; },
      set lang(to) { language = lang = to; update(); },
      get playing() { return playing; },
      get fresh() { return fresh; },
      get ask() { return ask; },
      get score() { return ask ? scores[ask.id] : { right: 0, tries: 0 }; },
      get locked() { return locked(); },
      covers: name => !!ask && !ask.verdict && !!ask.is.covers?.includes(name),
      set(c) { fresh = false; put(c); },
      hold(c) { if (playing && moving().some(name => name in c)) pause(); },
      play() {
        if (playing || !time) return;
        const { min = 0, max } = /** @type {Next.Range} */ (vars[String(time.of)]);
        if (!time.lap && v[time.of] >= (max ?? Infinity)) put({ [time.of]: min });                // at the end, Play starts over
        playing = true; fresh = false;
        update();
      },
      tick(seconds) {
        if (!playing || !time || !model.tick) return;
        put(model.tick(v, seconds));
        if (!time.lap && v[time.of] >= (/** @type {Next.Range} */ (vars[String(time.of)]).max ?? Infinity)) pause();
      },
      reset() {
        playing = false; fresh = true; ask = before = null;
        take(starts(vars)); update();
      },
      answer(i) {
        const a = ask?.answers[i];
        if (!ask || !a || ask.verdict) return;
        ask.choice = i;
        judge(!!a.right, a.idea);
      },
      check() {
        if (ask?.is.kind !== "reach" || ask.verdict) return;
        pause();
        const { is, goal = 0 } = ask, ok = is.met(goal, now ??= tell());
        judge(ok, ok ? undefined : is.idea?.(goal, now));
      },
      leave() {
        if (!ask) return;
        playing = false; ask = null;
        take(before); before = null; update();
      }
    };
  }

  /* ================================================================ a picture's own space */

  /** Where a view's `area` lands in a picture of w × h px. @type {typeof Next._.fit} */
  function fit(view, w, h, u) {
    const a = view.area;
    if (!a) return null;
    const [x0, x1] = a.x, [y0, y1] = a.y, [top, right, bottom, left] = a.inset?.(w, h, u) ?? [0, 0, 0, 0];
    let kx = (w - left - right) / (x1 - x0), ky = (h - top - bottom) / (y1 - y0);
    const k = Math.min(Math.abs(kx), Math.abs(ky));
    if (!a.stretch) { kx = k * Math.sign(kx); ky = k * Math.sign(ky); }
    return { k, kx, ky, x: (left + w - right) / 2 - (x0 + x1) / 2 * kx, y: (top + h - bottom) / 2 - (y0 + y1) / 2 * ky };
  }

  /* ================================================================ */

  /** @type {typeof Next} */
  const api = {
    model: m => m,
    strings: s => /** @type {any} */ (s),
    sim(sim) {
      api.declared.push(/** @type {any} */ (sim));
      api._.open?.(/** @type {any} */ (sim));
    },
    mod, maths, random, declared: [],
    start: model => /** @type {any} */ (Object.freeze(starts(/** @type {any} */ (model.variables)))),
    change: (model, v, c) => change(model, v, c),
    draw: /** @type {any} */ ({}),                                        // each shared drawing adds itself
    _: /** @type {any} */ ({ kind, clamp, snap, next, num, figures, read, write, fill, plain, own, visit, fit, colour })
  };
  return api;
})();
