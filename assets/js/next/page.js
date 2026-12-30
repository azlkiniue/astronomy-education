/* The Next-gen framework, third part: the page. It takes one sim's declaration and builds everything that
   docs/next-gen/look.md describes, in the two layouts. No sim calls anything in here.
   The state is in a Visit, from core.js. This file only shows it, and hands on what the learner does. */
"use strict";
(() => {
  const { kind, clamp, snap, next, num, read, plain, fill, own, visit, colour, el, root, unit, calm, Picture } = Next._;

  /* ================================================================ icons */

  /** @param {string} shapes @param {string} [cls] */
  const svg = (shapes, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${shapes}</svg>`;
  const icon = {
    full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    back: svg('<path d="M14.5 5 8 12l6.5 7"/>'),
    more: svg('<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>', "solid"),
    down: svg('<path d="m6 9.5 6 6 6-6"/>'),
    shut: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    reset: svg('<path d="M5.5 9A7.5 7.5 0 1 1 4.5 13M5 4.5V9h4.5"/>'),
    play: svg('<path d="M7 4.5v15l12.5-7.5z"/>', "solid"),
    pause: svg('<path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/>', "solid"),
    start: svg('<path d="M6 5.5v13"/><path d="M18.5 5.5v13L9 12z" fill="currentColor"/>'),
    eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>'),
    across: svg('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),
    up: svg('<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>'),
    logo: '<svg class="logo" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#ffd166"/><ellipse cx="24" cy="24" rx="21" ry="8" stroke="#6ea8fe" stroke-width="2.5" transform="rotate(-25 24 24)"/><circle cx="42" cy="13" r="2.8" fill="#b692ff"/></svg>'
  };

  /* ================================================================ small helpers */

  /** @typedef {HTMLElement | null | undefined | false | ""} Kid */
  /** @template {HTMLElement} E @param {E} parent @param {(Kid | Kid[])[]} kids @returns {E} */
  const add = (parent, ...kids) => { parent.append(.../** @type {HTMLElement[]} */ (kids.flat().filter(Boolean))); return parent; };
  /** The phone's layout, or the laptop's (look.md). */
  const narrow = matchMedia("(max-width:900px),(max-height:480px)");
  const glide = () => /** @type {ScrollBehavior} */ (calm() ? "auto" : "smooth");

  /** The language in the address, or the one the learner chose anywhere on the site, or the browser's. @returns {Next.Lang} */
  function language() {
    let lang = new URLSearchParams(location.search).get("lang");
    try { lang ||= localStorage.getItem("lang"); } catch { /* no storage here */ }
    return lang === "id" || lang === "en" ? lang : navigator.language.startsWith("id") ? "id" : "en";
  }

  /* ================================================================ one sim's page */

  /** @param {Next.Sim} sim */
  function open(sim) {
    const { body } = document, html = document.documentElement, { time, looks = {}, why } = sim;
    const at = visit(sim, language(), Next.random(Date.now() | 0), () => redraw());
    for (const name in colour) html.style.setProperty("--" + name, colour[/** @type {Next.Colour} */ (name)]);

    let helping = false, resume = false, wide = false, whyOpen = false, tab = "controls", turn = 0;
    /** @param {string} word */
    const t = word => own[at.lang][word];
    /** Nothing reacts: the learner is reading help or picking an answer. */
    const dead = () => helping || at.locked;
    const cueing = () => at.fresh && !at.playing && !at.ask;

    /* ---------------------------------------------------------------- one frame */

    /** What is on show follows the state through these: each runs once now, and again in every frame in which something changed. */
    /** @type {Set<() => void>} */ const always = new Set();
    let live = always;
    /** @param {() => void} f */
    const keep = f => { live.add(f); f(); };
    /** @template {HTMLElement} E @param {E} e @param {() => string} f @returns {E} */
    const say = (e, f) => { let was = ""; keep(() => { const s = f(); if (s !== was) e.innerHTML = was = s; }); return e; };
    /** @template {HTMLElement} E @param {E} e @param {string} name @param {() => string | number | boolean | undefined} f @returns {E} */
    const attr = (e, name, f) => {
      /** @type {string | undefined} */ let was;
      keep(() => { const x = f(), s = x === undefined ? x : String(x); if (s === was) return; was = s; if (s === undefined) e.removeAttribute(name); else e.setAttribute(name, s); });
      return e;
    };
    /** @template {HTMLElement} E @param {E} e @param {() => boolean} f @returns {E} */
    const only = (e, f) => { keep(() => { e.hidden = !f(); }); return e; };

    /** @type {Next.Picture[]} */ const pictures = [];
    let queued = 0, last = 0;
    const redraw = () => { queued ||= requestAnimationFrame(frame); };
    /** @param {number} now */
    function frame(now) {
      queued = 0;
      const seconds = at.playing && last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = at.playing ? now : 0;
      if (seconds) at.tick(seconds);
      show();
      if (at.playing) redraw();
    }
    function show() {
      for (const f of always) f();
      for (const f of pop?.live ?? []) f();
      for (const p of pictures) if (p.root.offsetParent) p.frame();
    }

    /* ---------------------------------------------------------------- what opens beside something: notes, values, the menu */

    /** @type {{ box: HTMLElement, from: Element, live: Set<() => void> } | null} */
    let pop = null;
    /** @param {boolean} [focus] */
    function shut(focus) {
      if (!pop) return;
      const { box, from } = pop;
      pop = null;
      box.remove(); from.setAttribute("aria-expanded", "false");
      if (focus && from instanceof HTMLElement) from.focus({ preventScroll: true });
    }
    /** Opens a box beside `from`, or closes it when it is open already. `part` is what the box must not cover.
     *  @param {Element} from @param {string} cls @param {(box: HTMLElement) => void} build @param {{ above?: boolean, part?: Element | null }} [how] */
    function beside(from, cls, build, { above, part } = {}) {
      const again = pop?.from === from;
      shut();
      if (again) return null;
      const box = el("div", "pop " + cls), outside = live, mine = new Set();
      add(body, box);
      live = mine; build(box); live = outside;
      from.setAttribute("aria-expanded", "true");
      pop = { box, from, live: mine };
      const f = from.getBoundingClientRect(), p = (part ?? from).getBoundingClientRect(), b = box.getBoundingClientRect();
      const top = Math.min(f.top, p.top), bottom = Math.max(f.bottom, p.bottom), middle = f.left + f.width / 2, gap = 12;
      const over = top - b.height - gap, under = bottom + gap, up = above ? over >= 6 : under + b.height > innerHeight - 10 && over >= 6;
      const x = clamp(middle - b.width / 2, 10, Math.max(10, html.clientWidth - b.width - 10));
      box.style.left = x + "px"; box.style.top = (up ? over : Math.max(6, Math.min(under, innerHeight - b.height - 6))) + "px";
      box.style.setProperty("--tail", middle - x + "px");
      box.classList.toggle("up", up);
      return box;
    }
    /** A box that is being typed in stays: on a phone the keyboard itself moves the page. */
    const drift = () => { if (!pop?.box.contains(document.activeElement) || document.activeElement?.getAttribute("type") !== "text") shut(); };
    addEventListener("scroll", drift, { passive: true, capture: true });
    addEventListener("resize", drift);
    addEventListener("pointerdown", e => { const on = /** @type {Node} */ (e.target); if (pop && !pop.box.contains(on) && !pop.from.contains(on)) shut(); }, true);
    addEventListener("keydown", e => { if (e.key !== "Escape") return; if (pop) shut(true); else if (helping) { help(false); helpBtn.focus(); } });

    /** @param {string} cls @param {(() => string) | null} says @param {() => void} press */
    function button(cls, says, press) {
      const b = el("button", cls);
      b.type = "button";
      if (says) say(b, says);
      b.addEventListener("click", press);
      return b;
    }

    /* ---------------------------------------------------------------- help */

    /** A "?" that opens the help text of that name, beside `part`. @param {string} name @param {string} [part] */
    function helpButton(name, part) {
      const b = button("hm", () => '<span aria-hidden="true">?</span>', () => beside(b, "note", box => { box.setAttribute("role", "status"); say(box, () => `<p>${at.words(name).help}</p>`); }, { part: part ? b.closest(part) : null }));
      return attr(b, "aria-label", () => `${t("help")}: ${plain(at.words(name).name ?? "")}`);
    }
    /** The same, or nothing when there is no help of that name. @param {string} name @param {string} [part] */
    const mark = (name, part) => sim.strings.en[name]?.help ? helpButton(name, part) : null;
    /** @param {boolean} on */
    function help(on) {
      if (on === helping) return;
      shut();
      helping = on;
      body.classList.toggle("helping", on);
      if (on) { resume = at.playing; at.pause(); } else if (resume) { resume = false; at.play(); }
      redraw();
    }
    // with help open, pressing anywhere on a part opens its note, so a "?" never has to be hit exactly
    addEventListener("click", e => {
      const on = /** @type {Element} */ (e.target);
      if (!helping || on.closest(".hm,.pop,summary,.vhead label")) return;
      const b = /** @type {HTMLElement | null | undefined} */ (on.closest(".ctl,.timebar,.eqrow,.view2,.numpane,.whyhead")?.querySelector(".hm:not([hidden])"));
      if (b) { e.preventDefault(); e.stopPropagation(); b.click(); }
    }, true);

    /* ---------------------------------------------------------------- controls: the kind of a variable decides */

    /** @param {string} name */
    const colourOf = name => looks[name]?.colour;
    /** @param {HTMLElement} e @param {string} name */
    const tint = (e, name) => { const c = colourOf(name); if (c) e.style.setProperty("--c", colour[c]); };
    /** @param {string} name */
    const nameOf = name => plain(at.words(name).name ?? "");
    let groups = 0;

    /** @param {string} name @param {() => boolean} off */
    function choice(name, off) {
      const options = /** @type {Next.Choice} */ (at.vars[name]).options, inWords = typeof options[0] === "string";
      if (options.length > 5) {
        const s = attr(el("select"), "aria-label", () => nameOf(name));
        say(s, () => options.map((o, i) => `<option value="${i}">${plain(at.show(name, o))}</option>`).join(""));
        keep(() => { s.selectedIndex = options.indexOf(at.v[name]); s.disabled = off(); });
        s.onchange = () => at.set({ [name]: options[s.selectedIndex] });
        return add(el("div", "list"), s, el("span", "chev", icon.down));
      }
      const row = cells(() => nameOf(name), options.map((o, i) => ({ says: () => at.show(name, o), on: () => at.v[name] === o, off, pick: () => at.set({ [name]: options[i] }) })));
      if (inWords) row.classList.add("words");
      tint(row, name);
      return row;
    }
    /** @param {() => string} name @param {{ says(): string, on(): boolean, off?(): boolean, pick(): void }[]} options */
    function cells(name, options) {
      const row = attr(el("div", "choice"), "aria-label", name), group = "group" + groups++;
      row.setAttribute("role", "radiogroup");
      for (const { says, on, off, pick } of options) {
        const input = attr(el("input"), "aria-label", () => plain(says()));
        input.type = "radio"; input.name = group;
        input.onchange = pick;
        keep(() => { input.checked = on(); input.disabled = !!off?.(); });
        add(row, add(el("label"), input, say(el("span"), says)));
      }
      return row;
    }
    /** @param {string} name @param {() => boolean} off */
    function toggle(name, off) {
      const input = el("input");
      input.type = "checkbox"; input.setAttribute("role", "switch");
      input.onchange = () => at.set({ [name]: input.checked });
      keep(() => { input.checked = at.v[name]; input.disabled = off(); });
      return add(el("label", "toggle"), input, say(el("span", "tname"), () => at.words(name).name), el("span", "track"));
    }
    /** A slider with both ends written, and a box to type in. @param {string} name @param {() => boolean} off @param {string} [sign] @param {() => string} [called] */
    function slider(name, off, sign, called = () => nameOf(name)) {
      const d = /** @type {Next.Range} */ (at.vars[name]), { min, max, unit } = d;
      if (min === undefined || max === undefined) throw Error(`${name} has no min and max, so it can't have a slider`);
      const tens = d.spaced === "tens", to = tens ? Math.log10 : (/** @type {number} */ x) => x, from = tens ? (/** @type {number} */ x) => 10 ** x : to;
      /** How many digits wide a number is. A mark between digits takes less room than one of them. @param {string} s */
      const long = s => s.length - 0.6 * (s.match(/[.,]/g) ?? []).length;
      const says = (/** @type {number} */ x) => plain(at.show(name, x)), set = (/** @type {number} */ x) => at.set({ [name]: snap(d, x) });
      const bar = attr(attr(el("input"), "aria-label", called), "aria-valuetext", () => says(at.v[name]) + (unit ? " " + unit : "")), typed = attr(el("input"), "aria-label", called);
      bar.type = "range"; bar.min = String(to(min)); bar.max = String(to(max)); bar.step = tens || !d.step ? "any" : String(d.step);
      typed.type = "text"; typed.inputMode = min < 0 ? "text" : "decimal"; typed.autocomplete = "off";              // a phone's number keys have no minus sign
      keep(() => {
        const x = at.v[name], [low, high] = [says(min), says(max)];
        bar.disabled = typed.disabled = off();
        bar.value = String(to(x));
        bar.style.setProperty("--p", (to(x) - to(min)) / (to(max) - to(min)) * 100 + "%");
        if (document.activeElement !== typed) typed.value = says(x);
        typed.style.setProperty("--long", String(Math.max(long(low), long(high))));
      });
      bar.oninput = () => set(from(Number(bar.value)));
      bar.onkeydown = e => {
        const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!way || !tens && d.step) return;
        e.preventDefault();                                                // the browser's own step may be too small to see
        at.set({ [name]: next(d, at.v[name], way) });
      };
      const take = () => { const x = read(at.lang, typed.value); if (x !== null) set(x); typed.value = says(at.v[name]); };
      // The press that brings the cursor into the box selects the whole number, so that typing replaces it. When that press ends, WebKit
      // would put the cursor there, and a hand that slipped, also out of the box, has selected only a part. What is still selected isn't
      // selected again: in Chromium the next tap would then not put the cursor there
      const whole = () => typed.selectionStart === 0 && typed.selectionEnd === typed.value.length;
      typed.onpointerdown = () => {
        if (document.activeElement !== typed) addEventListener("mouseup", e => { if (document.activeElement !== typed) return; e.preventDefault(); if (!whole()) typed.select(); }, { once: true });
      };
      typed.onfocus = () => typed.select();
      typed.onchange = take;
      typed.onkeydown = e => { if (e.key !== "Enter") return; take(); if (matchMedia("(pointer: coarse)").matches) typed.blur(); else typed.select(); };   // on a phone the keyboard goes away
      return add(el("div", "slide"),
        add(el("div", "sliderow"), sign && el("span", "dir", sign), say(el("span", "lo"), () => says(min)), bar, say(el("span", "hi"), () => says(max))),
        add(el("label", "typed"), typed, unit && el("span", "unit", unit)));
    }

    /** The numbers at its ends are so long that a narrow panel leaves little room for the slider between them. @param {string} name */
    function wordy(name) {
      const { min, max } = /** @type {Next.Range} */ (at.vars[name]);
      return plain(at.show(name, min) + at.show(name, max)).length > 8;
    }
    /** One control with its name and its help. @param {Next.AnyControl} c */
    function control(c) {
      const o = typeof c === "string" ? { of: c } : c, pair = typeof o.of === "string" ? null : o.of, name = pair ? pair[0] : /** @type {string} */ (o.of), key = o.named ?? name;
      const off = () => dead() || !!o.off?.(at.now), k = kind(at.vars[name]);
      const long = (/** @type {string} */ word) => () => fill(t(word), { x: nameOf(key) });
      const body = pair ? add(el("div", "pair"), slider(pair[0], off, icon.across, long("across")), slider(pair[1], off, icon.up, long("up")))
        : k === "choice" ? choice(name, off) : k === "switch" ? toggle(name, off) : slider(name, off);
      const cls = pair ? "paired" : k === "range" ? "ranged" + (wordy(name) ? " wordy" : "") : k === "switch" ? "switched" : body.classList.contains("list") ? "listed" : body.classList.contains("words") ? "worded" : "celled";
      const whose = k !== "choice" && colourOf(name) ? `<b class="dot" style="background:${colour[/** @type {Next.Colour} */ (colourOf(name))]}"></b>` : "";
      const box = add(el("div", "ctl " + cls), k !== "switch" && add(el("div", "ctlname"), say(el("span"), () => whose + at.words(key).name), mark(key, ".ctl")), body, k === "switch" && mark(key, ".ctl"));
      box.dataset.of = pair ? pair.join(" ") : name;
      const { when } = o;
      return when ? only(box, () => when(at.now)) : box;
    }

    /** All values of a variable, beside a number in the equation or a thing in the picture. @param {string} name @param {Element} from */
    function values(name, from) {
      if (dead()) return;
      const d = at.vars[name];
      if (kind(d) === "switch") return at.set({ [name]: !at.v[name] });
      const box = beside(from, "picker", box => {
        box.style.setProperty("--c", colour[colourOf(name) ?? "ink"]);
        box.setAttribute("role", "group"); box.setAttribute("aria-label", nameOf(name));
        if (!("options" in d)) return void add(box, slider(name, dead));
        for (const o of d.options) {
          const b = button("", () => at.show(name, o), () => { at.set({ [name]: o }); shut(true); });
          attr(b, "aria-pressed", () => at.v[name] === o);
          add(box, b);
        }
      }, { above: true });
      /** @type {HTMLElement | null | undefined} */ (box?.querySelector("[aria-pressed=true],input[type=range]"))?.focus({ preventScroll: true });
    }

    /* ---------------------------------------------------------------- pictures */

    /** @type {Next.Host} */
    const host = {
      now: () => at.now, words: at.words, helping: () => helping, locked: () => at.locked, cueing, redraw, helpButton,
      held: (on, change) => { if (on) shut(); if (change) at.hold(change); redraw(); },
      change: at.set, open: values
    };
    /** @param {Next.AnyView} view @param {string} cls */
    function picture(view, cls, by = host) {
      const p = Picture(view, by, cls);
      pictures.push(p);
      return p.root;
    }

    /* ---------------------------------------------------------------- the title row and the menu */

    /** @param {string} word @param {string} [to] */
    function link(word, to) {
      const a = say(el("a"), () => t(word));
      if (to) a.href = root + to; else { a.setAttribute("aria-current", "page"); a.tabIndex = 0; }
      return a;
    }
    /** @param {string} cls */
    const versions = cls => add(attr(el("nav", "versions " + cls), "aria-label", () => t("version")),
      link("next"), link("rebuild", `sims/${sim.id}.html`), link("original", `play.html?s=${encodeURIComponent("originals/" + sim.original)}`));
    function languages() {
      const box = attr(el("div", "langs"), "aria-label", () => t("language"));
      box.setAttribute("role", "group");
      for (const lang of /** @type {Next.Lang[]} */ (["en", "id"])) add(box, attr(button("", () => lang.toUpperCase(), () => {
        at.lang = lang;
        try { localStorage.setItem("lang", lang); } catch { /* no storage here */ }
      }), "aria-pressed", () => at.lang === lang));
      return box;
    }

    // in full screen everything grows with the screen: all sizes are in rem, and the pictures follow the same number
    const scale = () => { html.style.fontSize = wide ? clamp(16 * Math.min(innerWidth / 1180, innerHeight / 700), 16, 34) + "px" : ""; redraw(); };
    /** @param {boolean} on */
    function fillScreen(on) { wide = on; shut(); body.classList.toggle("full", on); scale(); }
    async function fullScreen() {
      const on = !wide;
      try { if (on) await html.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen(); }
      catch { /* an iPhone can't: there the sim fills the window */ }
      fillScreen(on);
    }
    addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && wide) fillScreen(false); });
    addEventListener("resize", scale);
    /** @param {string} cls @param {boolean} [inWords] */
    const fullBtn = (cls, inWords) => attr(button("fullbtn " + cls, () => icon.full + (inWords ? `<span>${t(wide ? "unfull" : "full")}</span>` : ""), fullScreen), "aria-label", () => t(wide ? "unfull" : "full"));

    const site = add(el("header", "site"),
      Object.assign(el("a", "brand", `${icon.logo}<span>${own.en.site}</span>`), { href: root + "index.html" }),
      add(el("nav"), link("topics", "index.html"), link("all", "originals.html")), languages());
    const home = attr(el("a", "back", icon.back), "aria-label", () => t("back")), title = say(el("h1"), () => at.now.text.title), tip = say(el("p", "tip"), () => helping ? t("helpTip") : "");
    home.href = root + "index.html"; tip.setAttribute("role", "status");
    const helpBtn = attr(attr(button("helpbtn", () => helping ? icon.shut : "?", () => help(!helping)), "aria-label", () => t(helping ? "unhelp" : "help")), "aria-pressed", () => helping);
    const more = attr(button("more", () => icon.more, () => beside(more, "menu", box => { add(box, say(el("h2"), () => t("version")), versions("list"), say(el("h2"), () => t("language")), languages(), fullBtn("", true)); })), "aria-label", () => t("more"));
    const titleRow = add(el("div", "titlerow"), home, title, tip, versions("seg"), helpBtn, fullBtn(""), more);
    keep(() => { const { title: words } = at.now.text; html.lang = at.lang; document.title = `${words} — ${t("site")}`; title.classList.toggle("long", words.length > 22); });

    /* ---------------------------------------------------------------- the picture card */

    const card = el("section", "card");

    if (sim.equation) {
      const { equation } = sim, e = el("div");
      /** @type {string} */ let was;
      keep(() => {
        const says = equation(at.now), lines = typeof says === "string" ? null : says;
        const s = lines ? lines.map(([when, line]) => `<span class="when">${when}</span><span class="eq">${line}</span>`).join("") : String(says);
        if (s === was) return;
        // the pressed number is made anew, so what it had goes to its successor
        const had = /** @type {HTMLElement | null} */ (e.contains(document.activeElement) ? document.activeElement : null)?.dataset.pick;
        const from = pop && e.contains(pop.from) ? /** @type {HTMLElement} */ (pop.from).dataset.pick : undefined;
        e.className = lines ? "eqlines" : "eq";
        e.innerHTML = was = s;
        const chip = (/** @type {string} */ name) => /** @type {HTMLElement} */ (e.querySelector(`[data-pick="${name}"]`) ?? e);
        if (had) chip(had).focus({ preventScroll: true });
        if (pop && from) { pop.from = chip(from); pop.from.setAttribute("aria-expanded", "true"); }
      });
      e.addEventListener("click", x => { const chip = /** @type {HTMLElement | null} */ (/** @type {Element} */ (x.target).closest("[data-pick]")); if (chip?.dataset.pick) values(chip.dataset.pick, chip); });
      add(card, add(el("div", "eqs"), add(el("div", "eqrow"), e, mark("equation", ".eqrow"))));
    }

    const sides = /** @type {[string, Next.AnySideView][]} */ (Object.entries({ second: sim.second, third: sim.third }).filter(([, view]) => view));
    const views = add(el("div", "views"), add(el("div", "scenebox"), picture(sim.main, "scene")));
    if (sides.length) {
      const gone = (/** @type {number} */ i) => at.covers(sides[i][0]) || !!sides[i][1].hidden?.(at.now), box = el("div", "vbox"), head = el("div", "vhead"), [first] = sides[0], graph = !!sides[0][1].wide;
      views.classList.add(graph ? "graph" : "disc");
      sides.forEach(([, view], i) => add(box, only(picture(view, ""), () => i === turn && !gone(i))));
      add(box, only(el("div", "cover", "?"), () => gone(turn)));
      if (sides.length > 1) add(head, Object.assign(cells(() => t("second"), sides.map(([name], i) => ({ says: () => at.words(name).name, on: () => turn === i, pick: () => { turn = i; redraw(); } }))), { className: "choice words" }));
      else {
        const { from } = sides[0][1];
        add(head, say(el("h2"), () => at.words(first).name), from && say(el("p", "vfrom"), () => `${icon.eye}<span>${from(at.now)}</span>`));
      }
      add(views, add(el("section", "view2"), head, box, sides.map(([name], i) => { const m = mark(name, ".view2"); return m && only(m, () => i === turn); })));
    }
    add(card, views);

    if (time) {
      const clock = String(time.of), d = /** @type {Next.Range} */ (at.vars[clock]), { lap, marks } = time, low = lap ? 0 : d.min ?? 0, high = lap ?? d.max ?? 1;
      const bar = attr(attr(el("input"), "aria-label", () => nameOf(clock)), "aria-valuetext", () => plain(time.says(at.now))), place = () => lap ? Next.mod(at.v[clock], lap) : at.v[clock];
      /** The round that the bar is in while it is dragged: its far end is the end of this round, not the start of the next. @type {number | null} */
      let round = null;
      bar.type = "range"; bar.min = String(low); bar.max = String(high); bar.step = String(time.step ?? d.step ?? "any");
      bar.oninput = () => { at.pause(); round ??= lap ? Math.floor(at.v[clock] / lap) * lap : 0; at.set({ [clock]: round + Number(bar.value) }); };
      bar.onchange = () => { round = null; redraw(); };
      keep(() => { bar.disabled = dead(); if (round === null) bar.value = String(place()); bar.style.setProperty("--p", (Number(bar.value) - low) / (high - low) * 100 + "%"); });
      const cued = () => !!time.first && cueing();
      const play = attr(button("play", () => icon[at.playing ? "pause" : "play"] + (cued() ? `<span>${t("play")}</span>` : ""), () => { if (at.playing) at.pause(); else at.play(); }), "aria-label", () => t(at.playing ? "pause" : "play"));
      keep(() => { play.disabled = dead(); play.classList.toggle("cued", cued()); });
      const back = time.back && attr(button("tostart", () => icon.start, () => { at.pause(); at.set({ [clock]: d.start }); }), "aria-label", () => t("toStart"));
      if (back) keep(() => { back.disabled = dead(); });
      const line = add(el("div", "line"), bar);
      if (marks) add(line, markers(() => marks(at.now).map(m => ({ says: m.says, part: (m.at - low) / (high - low) }))));
      add(card, add(el("div", "timebar"), play, back, say(el("span", "lo"), () => num(at.lang, low)), line, say(el("span", "hi"), () => num(at.lang, high)), say(el("output"), () => time.says(at.now)), mark(clock, ".timebar")));
    }
    /** Marks under the time bar. Words that would run into each other go one row down, and are left out when that is full too.
     *  @param {() => { says: string, part: number }[]} list */
    function markers(list) {
      const box = el("div", "marks");
      let was = "";
      const lay = () => {
        const all = list(), key = [JSON.stringify(all), box.clientWidth, unit(), document.fonts.status].join();
        if (key === was) return;
        was = key;
        box.innerHTML = all.map(m => `<b style="--at:${m.part}"></b><span>${m.says}</span>`).join("");
        const words = [...box.querySelectorAll("span")], ends = [-Infinity, -Infinity], full = box.clientWidth, knob = 24 * unit();
        words.forEach((e, i) => {
          const w = e.offsetWidth, x = clamp(knob / 2 + all[i].part * (full - knob) - w / 2, -knob, full - w + knob), row = ends.findIndex(end => x > end + 6 * unit());
          e.hidden = row < 0;
          if (row >= 0) { ends[row] = x + w; e.style.left = x + "px"; e.style.top = `calc(${row} * 1.1em + .4rem)`; }
        });
        box.style.height = `calc(${ends.filter(end => end > -Infinity).length} * 1.1 * .8125rem + .5rem)`;
      };
      keep(lay);
      new ResizeObserver(redraw).observe(box);
      return box;
    }

    const showWhy = () => setTimeout(() => whyView?.scrollIntoView({ block: "nearest", behavior: glide() }), 80);
    let /** @type {HTMLElement | null} */ whyView = null;
    if (why) {
      const { asks, says } = why, small = () => narrow.matches && !at.ask;       // on a phone the question stands in the tab itself
      whyView = add(el("div", "whybody"), add(el("div", "whyhead"), say(el("p"), () => (small() ? `<b>${asks(at.now)}</b> ` : "") + (says?.(at.now) ?? "")), mark("why", ".whyhead")), picture(why, "why"));
      add(card, attr(button("whybtn", () => `<span>${asks(at.now)}</span>${icon.down}`, () => { whyOpen = !whyOpen; redraw(); if (whyOpen) showWhy(); }), "aria-expanded", () => whyOpen));
    }

    /* ---------------------------------------------------------------- the panel: controls, folds, numbers, reset */

    /** @param {string} name */
    function fold(name) {
      const list = sim.folds?.[name] ?? [], box = el("details", "grp");
      /** What is set inside, for the closed fold. */
      const inside = () => list.filter(c => typeof c === "string" || !c.when || c.when(at.now)).flatMap(c => typeof c === "string" ? c : c.of).filter(n => kind(at.vars[n]) !== "switch")
        .map(n => plain(at.show(n)) + ("unit" in at.vars[n] ? ` ${/** @type {Next.Range} */ (at.vars[n]).unit}` : "")).join(" · ");
      const [one] = list.flatMap(c => typeof c === "string" ? c : c.of), c = colourOf(one);
      add(box, say(el("summary"), () => `<span class="gname">${c ? `<b class="dot" style="background:${colour[c]}"></b>` : ""}${at.words(name).name}</span><span class="gsum">${inside()}</span>${icon.down}`), add(el("div", "gbody"), list.map(control)));
      box.addEventListener("toggle", () => {                               // an opened fold comes into view, clear of the picture
        if (!box.open) return;
        const b = box.getBoundingClientRect(), clear = narrow.matches && getComputedStyle(card).position === "sticky" ? card.getBoundingClientRect().bottom : 12, by = Math.min(b.bottom + 12 - innerHeight, b.top - clear);
        if (by > 0) scrollBy({ top: by, behavior: glide() });
      });
      return add(el("div", "grpbox"), box, mark(name));
    }
    const folds = Object.keys(sim.folds ?? {}), controls = add(el("div", "ctls pane"), sim.controls.map(control), folds.length > 0 && add(el("div", "grps"), folds.map(fold)));
    const numbers = add(el("details", "numfold"), say(el("summary"), () => `<span>${t("numbers")}</span>${icon.down}`), add(el("dl", "nums"), Object.entries(sim.numbers).map(([name, says]) => {
      const called = () => { const w = at.now.text[name]; return typeof w === "string" ? w : at.words(name).name; };
      return add(el("div"), say(el("dt"), called), say(el("dd"), () => at.covers(name) ? "?" : says(at.now)));
    })));
    const side = el("aside", "side"), numPane = add(el("div", "pane numpane"), numbers, mark("numbers")), whyPane = el("div", "pane whypane"), chalPane = el("div", "pane chalpane");
    const resetBtn = only(button("reset", () => `${icon.reset}<span>${t("reset")}</span>`, () => {
      help(false); shut();
      resume = whyOpen = false; turn = 0; tab = "controls";
      for (const d of html.querySelectorAll("details")) d.open = d === numbers && narrow.matches;
      at.reset();
    }), () => !at.ask);

    /* ---------------------------------------------------------------- Challenges */

    /** @type {{ offers: HTMLElement, run: HTMLElement, leave: HTMLElement } | null} */
    let chal = null;
    if (sim.challenges) {
      const words = () => at.words(at.ask?.id ?? "");
      /** Gives it the focus and brings it into view, clear of the picture that stays over the panel on a phone. The page stays where it is when
       *  all of it is on show already, so the browser can't do this: it would also scroll for the margins in next.css, which keep it off the edge.
       *  @param {HTMLElement | null} e */
      const turnTo = e => {
        if (!e) return;
        e.focus({ preventScroll: true });
        const b = e.getBoundingClientRect(), c = card.getBoundingClientRect(), over = narrow.matches && b.left < c.right ? c.height : 0;   // held sideways, the picture is beside it
        const part = side.contains(e) ? side.getBoundingClientRect() : null;    // in full screen the panel scrolls by itself
        const rim = e === question ? -2 : 5;                                    // the question has no letters in its first and last 2 px, a card has the focus ring round it
        if (b.top - rim >= Math.max(over, part?.top ?? 0) && b.bottom + rim <= Math.min(innerHeight, part?.bottom ?? innerHeight)) return;
        e.style.setProperty("--over", over + "px");
        e.scrollIntoView({ block: "nearest", behavior: glide() });
      };
      /** @param {string} id */
      const pose = id => { help(false); shut(); whyOpen = false; at.pose(id); show(); turnTo(question); };
      const after = () => { if (at.ask?.verdict && !at.ask.verdict.ok && why && !narrow.matches) { whyOpen = true; showWhy(); } show(); if (!again.hidden) again.focus({ preventScroll: true }); };

      const offers = add(only(el("div", "offers"), () => !at.ask), say(el("h2"), () => t("challenges")), Object.keys(sim.challenges).map(id => {
        const b = button("offer", () => `<b>${at.words(id).name}</b><span>${at.words(id).says}</span>`, () => pose(id));
        b.dataset.offer = id;
        return b;
      }));
      const question = say(el("p", "ask"), () => !at.ask ? "" : at.ask.is.kind === "reach" ? at.ask.is.says(at.ask.goal ?? 0, at.now) : words().ask);
      question.tabIndex = -1;
      const score = say(el("p", "score"), () => at.score.tries ? fill(t("score"), at.score) : "");

      const answers = only(el("div", "answers"), () => at.ask?.is.kind === "pick");
      const plainHost = { ...host, locked: () => true, helping: () => false, cueing: () => false, words: () => ({}) };
      for (let i = 0; i < 4; i++) {
        const one = () => at.ask?.answers[i], how = () => /** @type {Next.PickChallenge<Next.AnyNow, any, any> | undefined} */ (at.ask?.is.kind === "pick" ? at.ask.is : undefined);
        const says = () => { const a = one(); return a && how()?.says?.(a.is, at.now) || ""; };
        /** ok: the right one. no: the learner's, and wrong. off: neither. */
        const state = () => !at.ask?.verdict ? "" : one()?.right ? "ok" : at.ask.choice === i ? "no" : "off";
        const sign = () => state() === "ok" ? "✓" : state() === "no" ? "✗" : "";
        const drawn = only(picture({ draw: pic => { const a = one(); if (a) how()?.draw?.(pic, a.is, at.now); } }, "ans", plainHost), () => !!how()?.draw);
        const b = button("", null, () => { at.answer(i); after(); });
        add(b, say(el("em"), sign), only(say(el("span"), says), () => !!says()), drawn);
        attr(b, "aria-label", () => fill(t("answer"), { n: i + 1 }) + (says() ? ": " + plain(says()) : "") + (sign() && " " + sign()) + (state() === "no" ? " " + t("yours") : ""));
        keep(() => { b.hidden = !one(); b.className = state() + (how()?.draw ? " drawn" : ""); b.disabled = !!at.ask?.verdict; });
        add(answers, b);
      }
      const verdict = say(el("p", "verdict"), () => {
        const v = at.ask?.verdict;
        if (!v) return "";
        return v.ok ? `<b class="ok">✓ ${t("right")}</b> ${words().right ?? ""}` : `<b class="no">✗</b> ${v.idea && words().ideas?.[v.idea] || words().rule || ""}`;
      });
      verdict.setAttribute("aria-live", "polite");
      const check = only(button("go", () => t("check"), () => { at.check(); after(); }), () => at.ask?.is.kind === "reach" && !at.ask.verdict);
      const again = only(button("go", () => t("again"), () => { if (at.ask) pose(at.ask.id); }), () => !!at.ask?.verdict);
      const leave = only(button("leave", () => `${icon.shut}<span>${t("leave")}</span>`, () => {
        const id = at.ask?.id; whyOpen = false; at.leave(); show();
        turnTo(offers.querySelector(`[data-offer="${id}"]`));
      }), () => !!at.ask);
      chal = { offers: add(el("section", "chal"), offers), run: add(only(el("div", "run"), () => !!at.ask), question, score, answers, verdict, check, again), leave };
    }

    /* ---------------------------------------------------------------- the two layouts */

    const tabs = attr(el("div", "tabs"), "aria-label", () => at.now.text.title), foot = add(el("div", "sidefoot"), chal?.leave, resetBtn);
    tabs.setAttribute("role", "tablist");
    /** @type {{ [tab: string]: HTMLElement }} */
    const panes = { controls, numbers: numPane, ...why && { why: whyPane }, ...chal && { challenges: chalPane } };
    for (const [name, pane] of Object.entries(panes)) {
      const b = attr(button("", () => t(name), () => { shut(); tab = name; redraw(); }), "aria-selected", () => tab === name);
      b.setAttribute("role", "tab"); b.setAttribute("aria-controls", pane.id = "pane-" + name);
      attr(b, "tabindex", () => tab === name ? 0 : -1);
      b.onkeydown = e => { const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = [...tabs.children]; if (way) /** @type {HTMLElement} */ (all[Next.mod(all.indexOf(b) + way, all.length)]).focus(); };
      b.onfocus = () => { if (tab !== name) b.click(); };
      add(tabs, b);
    }
    const two = el("div", "two"), bench = add(el("main", "bench"), two), about = add(el("details", "about"), say(el("summary"), () => `<span>${t("about")}</span>${icon.down}`), say(el("div", "aboutbody"), () => at.now.text.about));
    add(body, add(el("div", "page"), site, titleRow, bench, about, say(el("footer", "foot"), () => t("foot"))));

    function lay() {
      const small = narrow.matches;
      shut();
      body.classList.toggle("small", small);
      numbers.open = small;
      if (small) {
        add(chalPane, chal?.offers);
        add(side, tabs, chal?.run, chalPane, controls, numPane, whyPane, foot);
        add(two, card, side);
      } else {
        for (const e of [tabs, chalPane, whyPane]) e.remove();             // only the phone's layout has these, and even an empty one takes a gap
        add(side, chal?.run, controls, numPane, foot);
        add(two, card, side);
        add(bench, chal?.offers);
      }
      redraw();
    }
    keep(() => {
      const small = narrow.matches, waits = at.now.covered;                      // Why explains what is on show, so it would give the answer away
      body.dataset.mode = at.ask?.is.kind ?? "explore";
      body.dataset.tab = tab;
      body.classList.toggle("chals", !!chal);
      if (!whyView) return;
      const home = !small ? card : at.ask?.verdict && chal ? chal.run : whyPane;
      if (whyView.parentNode !== home) add(home, whyView);
      if (waits) whyOpen = false;
      card.classList.toggle("waits", waits);
      whyView.hidden = !small && !whyOpen;
      card.classList.toggle("open", !small && whyOpen);
    });
    narrow.addEventListener("change", lay);
    document.fonts.addEventListener("loadingdone", redraw);
    lay(); show();
  }

  Next._.open = open;
})();
