/* Runs in a sim's page before the page's own scripts, and changes nothing that a learner sees. It keeps hold of the visit, so
   that a check can ask which value a control really set. It notes what is written on a canvas. And it goes through the sim
   and measures what is on show: S33 and S38 to S41 in docs/next-gen/standard.md. Everything is in `__check`. */
"use strict";
(() => {
  const check = window.__check = { at: null, lines: null }, all = (what, from = document) => [...from.querySelectorAll(what)];
  // chance starts from the clock, so the clock stands still until the page is there: the same cases every time
  const day = 1798416000000; let there = Infinity;
  Date.now = () => day + Math.max(0, Math.round(performance.now() - there));
  addEventListener("load", () => { there = performance.now(); });

  // core.js hands over `Next`, and page.js then makes the one visit
  Object.defineProperty(window, "Next", {
    configurable: true, get: () => undefined,
    set(next) {
      Object.defineProperty(window, "Next", { value: next, writable: true, configurable: true, enumerable: true });
      const { visit } = next._;
      next._.visit = (...given) => check.at = visit(...given);
    }
  });

  const frame = () => new Promise(done => requestAnimationFrame(done));
  /** What was just done is on show. The checks ask for less motion, so nothing glides. */
  const settle = check.settle = async () => { await frame(); await frame(); };
  /** The fonts and the pictures are there. */
  check.ready = async () => { await document.fonts.ready; await new Promise(done => setTimeout(done, 250)); await settle(); };

  /* ================================================================ colours */

  const spot = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }), known = new Map();
  /** Any colour a style can give, as red, green, blue (0 to 255) and how solid it is (0 to 1). */
  function rgba(colour) {
    if (!known.has(colour)) {
      spot.clearRect(0, 0, 1, 1); spot.fillStyle = "#000"; spot.fillStyle = colour; spot.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = spot.getImageData(0, 0, 1, 1).data;
      known.set(colour, [r, g, b, a / 255]);
    }
    return known.get(colour);
  }
  const over = ([r, g, b, a], on) => [r * a + on[0] * (1 - a), g * a + on[1] * (1 - a), b * a + on[2] * (1 - a), 1];
  const linear = Float64Array.from({ length: 256 }, (_, v) => v <= 10 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const light = c => 0.2126 * linear[Math.round(c[0])] + 0.7152 * linear[Math.round(c[1])] + 0.0722 * linear[Math.round(c[2])];
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  /** The colour an element stands on, and what is over it: up to the first ancestor that hides everything behind it. In a
   *  gradient it is the place where `ink` shows worst. */
  function ground(e, ink) {
    const veils = [];
    for (let p = e; p; p = p.parentElement) {
      const style = getComputedStyle(p), stops = style.backgroundImage.match(/(?:rgba?|color)\([^()]*\)/g), plain = rgba(style.backgroundColor);
      if (stops) return { base: stops.map(rgba).reduce((a, b) => ratio(light(b), light(ink)) < ratio(light(a), light(ink)) ? b : a), veils, from: p };
      if (plain[3] > 0.995) return { base: plain, veils, from: p };
      if (plain[3] > 0) veils.unshift(plain);
    }
    return { base: rgba("#0b1020"), veils, from: document.body };
  }
  /** The contrast of `ink` with what is really behind that box, the pictures on a canvas included. A box over a picture is
   *  taken in squares, one letter or two wide, and the worst one counts: half a name over the Sun is as bad as a whole one. */
  function contrast(e, box, ink) {
    const { base, veils, from } = ground(e, ink), flat = veils.reduce((under, veil) => over(veil, under), base);
    let least = ratio(light(over(ink, flat)), light(flat));
    for (const canvas of all("canvas", from)) {
      const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
      if (!seen(canvas) || !k || e.contains(canvas)) continue;
      const x0 = Math.max(0, Math.floor((box.left - r.left) * k)), y0 = Math.max(0, Math.floor((box.top - r.top) * k));
      const w = Math.min(canvas.width, Math.ceil((box.right - r.left) * k)) - x0, h = Math.min(canvas.height, Math.ceil((box.bottom - r.top) * k)) - y0;
      if (w >= 1 && h >= 1) least = Math.min(least, squares(canvas.getContext("2d").getImageData(x0, y0, w, h), ink, base, veils));
    }
    return least;
  }
  function squares({ data, width: w, height: h }, ink, base, veils = []) {
    const wide = Math.max(1, Math.round(w / h)), parts = Array.from({ length: wide }, () => [0, 0, 0, 0, 0]);
    for (let i = 0, p = 0; p < data.length; i++, p += 4) {
      let c = over([data[p], data[p + 1], data[p + 2], data[p + 3] / 255], base);
      for (const veil of veils) c = over(veil, c);
      const part = parts[Math.min(wide - 1, Math.floor(i % w / w * wide))];
      part[0] += c[0]; part[1] += c[1]; part[2] += c[2]; part[3] += light(c); part[4]++;
    }
    return Math.min(...parts.filter(p => p[4]).map(([r, g, b, l, n]) => ratio(ink[3] > 0.995 ? light(ink) : light(over(ink, [r / n, g / n, b / n])), l / n)));
  }

  /* ================================================================ what is on a canvas */

  const pen = CanvasRenderingContext2D.prototype, { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function (kind, how) { return getContext.call(this, kind, kind === "2d" ? { ...how, willReadFrequently: true } : how); };   // read often here
  /** What each canvas has written since it was last wiped. The size is in its own px. */
  const written = new Map();
  { const wipe = pen.clearRect; pen.clearRect = function (...where) { if (where[0] <= 0 && where[1] <= 0) written.delete(this.canvas); return wipe.apply(this, where); }; }
  for (const name of ["fillText", "strokeText"]) {
    const write = pen[name];
    pen[name] = function (text, x, y, ...rest) {
      if (String(text).trim()) {
        const m = this.getTransform(), size = parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? "10") * Math.hypot(m.c, m.d), t = this.measureText(text);
        const at = [[-t.actualBoundingBoxLeft, -t.actualBoundingBoxAscent], [t.actualBoundingBoxRight, -t.actualBoundingBoxAscent], [-t.actualBoundingBoxLeft, t.actualBoundingBoxDescent], [t.actualBoundingBoxRight, t.actualBoundingBoxDescent]]
          .map(([dx, dy]) => [m.a * (x + dx) + m.c * (y + dy) + m.e, m.b * (x + dx) + m.d * (y + dy) + m.f]);
        const x0 = Math.floor(Math.min(...at.map(p => p[0]))), y0 = Math.floor(Math.min(...at.map(p => p[1]))), w = Math.ceil(Math.max(...at.map(p => p[0]))) - x0, h = Math.ceil(Math.max(...at.map(p => p[1]))) - y0;
        const style = name === "fillText" ? this.fillStyle : null, had = w > 0 && h > 0 ? this.getImageData(x0, y0, w, h) : null;      // what is behind it now
        if (!written.has(this.canvas)) written.set(this.canvas, []);
        written.get(this.canvas).push({ text: String(text), size, had, ink: typeof style === "string" ? rgba(style).map((c, i) => i === 3 ? c * this.globalAlpha : c) : null });
      }
      return write.call(this, text, x, y, ...rest);
    };
  }
  /** Every line that is drawn while `check.lines` is a list, with its contrast to what was there before. A line that fades, and
   *  one that is darker than what is behind it, such as the dark edge that keeps a mark clear of others, doesn't count. */
  for (const name of ["stroke", "strokeRect"]) {
    const draw = pen[name];
    pen[name] = function (...given) {
      const { canvas } = this;
      if (!check.lines || !canvas.isConnected || !seen(canvas) || this.globalAlpha < 1) return draw.apply(this, given);
      const { width: w, height: h } = canvas, was = this.getImageData(0, 0, w, h).data;
      draw.apply(this, given);
      const is = this.getImageData(0, 0, w, h).data, moved = new Float32Array(w * h);
      let most = 0;
      for (let i = 0, p = 0; i < moved.length; i++, p += 4) if (is[p] !== was[p] || is[p + 1] !== was[p + 1] || is[p + 2] !== was[p + 2] || is[p + 3] !== was[p + 3])
        most = Math.max(most, moved[i] = Math.hypot(is[p] * is[p + 3] - was[p] * was[p + 3], is[p + 1] * is[p + 3] - was[p + 1] * was[p + 3], is[p + 2] * is[p + 3] - was[p + 2] * was[p + 3]) + 1);
      // the line's own colour counts, not its soft edge, which is all that a thin one has. Only a gradient is read from the picture
      const plain = typeof this.strokeStyle === "string" ? rgba(this.strokeStyle) : null, { base } = ground(canvas, plain ?? rgba("#fff")), found = [];
      if (plain && plain[3] < 0.05) return;
      for (let i = 0, p = 0; i < moved.length; i++, p += 4) if (moved[i] > most * 0.8) {
        const before = over([was[p], was[p + 1], was[p + 2], was[p + 3] / 255], base), b = light(before), a = light(plain ? over(plain, before) : over([is[p], is[p + 1], is[p + 2], is[p + 3] / 255], base));
        found.push(a > b ? ratio(a, b) : Infinity);
      }
      if (found.length) check.lines.push({ what: `a line in ${plain ? this.strokeStyle : "a gradient"}`, is: found.sort((a, b) => a - b)[found.length >> 1] });
    };
  }

  /* ================================================================ what is on show */

  function seen(e) {
    const r = e.getBoundingClientRect(), shut = e.closest("details:not([open])");
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !(shut && !shut.querySelector("summary")?.contains(e));
  }
  const short = text => text.trim().replace(/\s+/g, " ").slice(0, 24);
  const called = e => `${e.closest("[class]")?.className.toString().trim() || e.tagName.toLowerCase()} "${short(e.value || (e.textContent || e.getAttribute("aria-label") || ""))}"`;
  /** Every text on show, with its box. */
  function* texts() {
    for (const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); walk.nextNode();) {
      const node = walk.currentNode, e = node.parentElement;
      if (!node.data.trim() || /^(SCRIPT|STYLE|OPTION|OPTGROUP)$/.test(e.tagName) || e.closest(".said") || !seen(e)) continue;
      const range = document.createRange(); range.selectNodeContents(node);
      yield { e, text: node.data, box: range.getBoundingClientRect() };
    }
    for (const e of all("input:not([type=range], [type=radio], [type=checkbox]), select, textarea")) if (seen(e)) yield { e, text: e.selectedOptions?.[0]?.text ?? e.value, box: e.getBoundingClientRect() };
  }
  /** A control that is switched off is dimmed on purpose. The answers of a Challenge are read after it, so they aren't left out. */
  const off = e => !e.closest(".answers") && !!(e.closest(":disabled") ?? e.closest("label")?.querySelector(":disabled"));
  /** How solid an element is, with everything it is in. */
  const solid = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); return o; };

  /** How much everything it is in makes it larger or smaller, on top of its font size. */
  function scaled(e) {
    let k = e instanceof SVGElement ? e.getScreenCTM?.()?.d ?? 1 : 1;
    for (let p = e; p instanceof HTMLElement; p = p.parentElement) {
      const { transform, scale, zoom } = getComputedStyle(p), m = transform === "none" ? null : new DOMMatrix(transform);
      if (m) k *= Math.hypot(m.c, m.d);
      if (scale && scale !== "none") k *= Number(scale.split(" ").at(-1));
      if (Number(zoom)) k *= Number(zoom);
    }
    return k;
  }
  /** Text size (S41), contrast (S38), sideways scrolling (S39), and the touch areas in the pictures (S40). */
  function look(fault) {
    for (const { e, text, box } of texts()) {
      const style = getComputedStyle(e), size = parseFloat(style.fontSize) * scaled(e);
      if (size < 11.95) fault("S41", `${size.toFixed(1)} px: ${called(e)}`);
      if (off(e)) continue;
      const [r, g, b, a] = rgba(style.color), is = contrast(e, box, [r, g, b, a * solid(e)]);
      if (is < 4.5) fault("S38", `${is.toFixed(2)}:1 "${short(text)}" in ${called(e)}`);
    }
    for (const [canvas, list] of written) {
      if (canvas.isConnected && !seen(canvas)) continue;
      const k = canvas.isConnected ? canvas.width / canvas.getBoundingClientRect().width : NaN;
      for (const { text, size, had, ink } of list) {
        if (!canvas.isConnected) { fault("S41", `"${short(text)}" is written on a canvas that isn't on the page, so nothing can tell its size`); continue; }
        if (size / k < 11.95) fault("S41", `${(size / k).toFixed(1)} px on the canvas: "${short(text)}"`);
        if (!had || !ink) continue;
        const { base, veils } = ground(canvas, ink), is = squares(had, ink, veils.reduce((under, veil) => over(veil, under), base));
        if (is < 4.5) fault("S38", `${is.toFixed(2)}:1 on the canvas: "${short(text)}"`);
      }
    }
    // marks: the signs on buttons, and the edges of what can be typed in, chosen or switched
    const marks = [...all("svg:not(.logo)").map(e => [e, getComputedStyle(e).color]), ...all("input[type=text], select, .track").map(e => [e, getComputedStyle(e).borderTopColor]), ...all("input[type=range]").map(e => [e, getComputedStyle(e).getPropertyValue("--edge")])];
    for (const [e, colour] of marks) if (colour && seen(e) && !off(e)) {
      const [r, g, b, a] = rgba(colour), is = contrast(e.parentElement, e.getBoundingClientRect(), [r, g, b, a * solid(e)]);
      if (is < 3) fault("S38", `${is.toFixed(2)}:1 the mark ${called(e.parentElement)}`);
    }
    const page = document.documentElement, wide = Math.max(page.scrollWidth, document.body.scrollWidth) - page.clientWidth;
    if (wide > 0) fault("S39", `${wide} px wider than the screen`);
    for (const e of all(".hit")) if (seen(e)) {
      const { width: w, height: h } = e.getBoundingClientRect();
      if (Math.min(w, h) < 43.9) fault("S40", `${w.toFixed()} × ${h.toFixed()} px: "${e.dataset.thing}" in the picture`);
    }
  }

  /** How far a number sticks out of the box it is typed in (S39). It tries values from one end of the variable to the other, not only
   *  the one on show, and puts that one back. A box that hasn't changed since is measured once. */
  const measured = new Set();
  function boxes(fault) {
    const { at } = check;
    for (const e of all(".typed input")) if (seen(e)) {
      const ctl = e.closest(".ctl"), name = ctl ? ctl.dataset.of.split(" ")[all(".typed input", ctl).indexOf(e)] : document.querySelector("[data-pick][aria-expanded=true]")?.dataset.pick, d = at.vars[name];
      if (!d) { fault("box", `nobody knows whose box ${called(e)} is`); continue; }
      const once = [name, at.lang, innerWidth, innerHeight, e.clientWidth, getComputedStyle(e).fontSize].join(), was = e.value;
      if (measured.has(once)) continue;
      measured.add(once);
      let most = 0, worst = "";
      for (const text of new Set(Array.from({ length: 61 }, (_, i) => Next._.plain(at.show(name, Next._.snap(d, d.min + i / 60 * (d.max - d.min))))))) {
        e.value = text;
        if (e.scrollWidth - e.clientWidth > most) { most = e.scrollWidth - e.clientWidth; worst = text; }
      }
      e.value = was;
      if (most) fault("box", `"${worst}" is ${most} px too long for the box of ${name}`);
    }
  }

  const PRESS = "button, a[href], a[aria-current], input, select, summary, textarea, [role=button]";
  /** Whose press a point is. */
  function whose(x, y) { const p = document.elementFromPoint(x, y); return p && (p.closest(PRESS) ?? p.closest("label")?.querySelector("input") ?? p); }
  /** The touch areas of everything in HTML (S40): how far a finger can be from the middle and still press it. What stays in
   *  view covers other things after a scroll, so the best of five places counts. */
  function presses(fault) {
    const own = (x, y, e) => { const on = whose(x, y); return on === e || e.contains(on); };
    for (const e of all(PRESS)) {
      if (!seen(e) || e.disabled || e.closest("[aria-hidden=true]") || getComputedStyle(e).pointerEvents === "none" || document.querySelector(".pop") && !e.closest(".pop")) continue;
      let w = 0, h = 0, free = false;
      for (const block of ["nearest", "center", "end", "start", "up"]) {
        if (!e.closest(".pop")) { e.scrollIntoView({ block: block === "up" ? "end" : block, behavior: "instant" }); if (block === "up") scrollBy({ top: 16, behavior: "instant" }); }
        // a link that wraps has a box for each line, and the middle of them all can be the text between them: its best line counts
        for (const { left, top, width, height } of e.getClientRects()) {
          const x = left + width / 2, y = top + height / 2;
          if (!width || !height || !own(x, y, e)) continue;
          free = true;
          // whole px: WebKit rounds half ones to the neighbour
          const run = (dx, dy) => { let n = 0; while (n < 60 && own(Math.floor(x) + (dx < 0 ? -1 - n : dx * n), Math.floor(y) + (dy < 0 ? -1 - n : dy * n), e)) n++; return n; };
          const wide = run(-1, 0) + run(1, 0), high = run(0, -1) + run(0, 1);
          if (Math.min(wide, high) > Math.min(w, h)) { w = wide; h = high; }
        }
        if (Math.min(w, h) >= 44) break;
      }
      if (!free) fault("S40", `${called(e)} is covered`); else if (Math.min(w, h) < 44) fault("S40", `${w} × ${h} px: ${called(e)}`);
    }
    scrollTo({ top: 0, behavior: "instant" });
  }

  /** Every text on show by the place it stands in, and what is only read aloud, such as a slider's value. A place is counted
   *  among all of its kind, hidden ones too, so it has the same name in both languages. */
  function words() {
    const PLACE = "h1, h2, p, li, dt, dd, summary, button, label, output, a, .lab, .lo, .hi, .eq, .when, .unit, .gsum, .marks span", places = new Map(), out = [];
    const put = (what, among, e, text) => out.push([`${what} ${all(among).indexOf(e) + 1}`, text.replace(/\s+/g, " ").trim()]);
    for (const { e, text } of texts()) { const place = e.closest(PLACE) ?? e; places.set(place, (places.get(place) ?? "") + text); }
    for (const [e, text] of places) { const kind = e.classList[0], tag = e.tagName.toLowerCase(); put(kind ?? tag, kind ? "." + CSS.escape(kind) : tag, e, text); }
    for (const name of ["aria-label", "aria-valuetext"]) for (const e of all(`[${name}]`)) if (seen(e)) put(name, `[${name}]`, e, e.getAttribute(name));
    for (const [canvas, list] of written) if (canvas.isConnected && seen(canvas)) for (const [i, { text }] of list.entries()) out.push([`on canvas ${all("canvas").indexOf(canvas) + 1}, text ${i + 1}`, text]);
    return out;
  }

  /* ================================================================ going through the sim */

  /** Every state a learner can bring the sim into with a press or two: each tab, fold, note, list of values and choice, Why,
   *  the menu, full screen, and each Challenge before and after an answer. Then a few places of everything that can be set.
   *  `measure: false` only goes there, to see that nothing breaks. `picture` is called in every state. */
  check.walk = async ({ measure = true, places = 6, picture = null } = {}) => {
    const { at } = check, faults = new Map(), states = {}, shown = what => all(what).filter(seen), tabs = () => shown(".tabs button");
    const see = async (name, { pressed = true } = {}) => {
      await settle();
      states[name] = null;
      await picture?.(name);
      if (!measure) return;
      const fault = (rule, what) => { const key = `${rule} ${what}`; if (!faults.has(key)) faults.set(key, { rule, what, state: name }); };
      look(fault); boxes(fault); states[name] = words();
      if (pressed) { presses(fault); await settle(); }                       // its scrolling would close what is opened next
    };
    const press = async e => { e.click(); await settle(); }, first = async () => { if (tabs().length) await press(tabs()[0]); };
    /** Whether what this button opens is open. A number in the equation that is only on or off opens nothing. */
    const open = e => e.matches("summary") ? e.parentElement.open : typeof at.vars[e.dataset.pick]?.start === "boolean" || e.getAttribute("aria-expanded") === "true";
    /** Presses each of them, looks, and presses it again. */
    const each = async (what, name) => {
      for (let i = 0; i < shown(what).length; i++) {
        await press(shown(what)[i]);
        if (!open(shown(what)[i])) throw Error(`${called(shown(what)[i])} opens nothing`);
        await see(`${name} ${i + 1}`);
        if (shown(what)[i] && open(shown(what)[i])) await press(shown(what)[i]);
      }
    };

    await see("the opening screen");
    for (const tab of tabs().slice(1)) { await press(tab); await see(`the tab ${tab.textContent}`); }
    await first();
    await each(".ctls summary", "the fold");
    await each(".whybtn", "Why");
    await each("[data-pick]", "the values of number");
    await each(".about summary", "About");
    for (const e of shown(".ctls :is([type=radio], [type=checkbox])")) if (e.isConnected && seen(e)) { await press(e); await see(`${e.closest(".ctl").dataset.of}: ${e.getAttribute("aria-label") ?? "on or off"}`); }
    await press(shown(".reset")[0]);
    await press(shown(".helpbtn")[0]); await see("help");
    await each(".hm", "the note");
    for (const tab of tabs().slice(1)) { await press(tab); await see(`help, the tab ${tab.textContent}`); await each(".pane .hm", `the note of ${tab.textContent}`); }
    await first(); await press(shown(".helpbtn")[0]);
    for (const [i, { dataset: { offer } }] of all(".offer").entries()) {
      if (tabs().length) await press(tabs().at(-1));
      await press(shown(".offer")[i]); await see(`the Challenge ${offer}`);
      await press(shown(".answers button")[0] ?? shown(".go")[0]); await see(`the Challenge ${offer}, answered`);
      if (at.ask?.verdict) await press(shown(".go")[0]);
      await press(shown(".leave")[0]);
    }
    await first();
    await each(".more", "the menu");
    if (shown(".fullbtn").length) { await press(shown(".fullbtn")[0]); await see("full screen"); await press(shown(".fullbtn")[0]); }

    // the names in the pictures move with the values, so what is behind them changes
    const random = Next.random(7), one = d => "options" in d ? d.options[Math.floor(random() * d.options.length)] : typeof d.start === "boolean" ? random() < 0.8 : (d.min ?? d.start) + random() * ((d.max ?? d.start + 100) - (d.min ?? d.start));
    const why = tabs().find(tab => tab.getAttribute("aria-controls") === "pane-why") ?? shown(".whybtn")[0];
    for (let i = 0; i < places; i++) {
      at.set(Object.fromEntries(Object.entries(at.vars).map(([name, d]) => [name, one(d)])));
      const where = JSON.stringify(at.v);
      await see(where, { pressed: false });
      if (why) { await press(why); await see(`Why, ${where}`, { pressed: false }); await press(tabs()[0] ?? why); }
    }
    await press(shown(".reset")[0]);
    return { faults: [...faults.values()], states, wide: innerWidth };
  };
  /** From here on the page never scrolls by itself. It brings Why into view 80 ms after it is opened, so a picture of the whole
   *  page would come out differently before and after that. */
  check.stay = () => { Element.prototype.scrollIntoView = window.scrollBy = () => { }; };
  /** Every option of every choice, for the comparison of pictures: once from the opening screen, and once with every number and
   *  the clock somewhere else, because a Moon that turns looks on day 0 like one that doesn't. The Why view is open. */
  check.options = async picture => {
    const { at } = check, why = () => all(".tabs button").filter(seen).find(tab => tab.getAttribute("aria-controls") === "pane-why") ?? all(".whybtn").filter(seen)[0];
    const random = Next.random(11), moved = Object.fromEntries(Object.entries(at.vars).filter(([, d]) => !("options" in d) && typeof d.start !== "boolean").map(([name, d]) => { const low = d.min ?? d.start; return [name, Next._.snap(d, low + (0.2 + 0.6 * random()) * ((d.max ?? d.start + 100) - low))]; }));
    for (const [name, d] of Object.entries(at.vars)) for (const x of "options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : []) for (const [where, numbers] of [["", {}], [", moved", moved]]) {
      at.reset(); await settle();
      at.set({ ...numbers, [name]: x }); await settle();
      const b = why(); if (b && b.getAttribute("aria-expanded") !== "true") b.click();
      await settle(); await picture(`${name}: ${x}${where}`);
      if (b?.matches(".whybtn")) b.click(); else all(".tabs button").filter(seen)[0]?.click();
    }
    at.reset(); await settle();
  };
  /** Whether the picture and the panel stay in view while the page scrolls, for as long as there is room beside the other one, and
   *  never lie over anything else. In every option, with everything in the panel open, because that is when it is longest. */
  check.stays = async () => {
    const { at } = check, card = document.querySelector(".card"), side = document.querySelector(".side"), out = new Map(), names = new Map([[card, "the picture"], [side, "the panel"]]);
    const note = (key, much, says) => { if (much > 1 && !(out.get(key)?.much >= much)) out.set(key, { much, says }); };
    const box = e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY }; };
    const sweep = state => {
      const go = y => scrollTo({ top: y, behavior: "instant" });
      go(0);
      const others = [...new Set([...all(PRESS), ...[...texts()].map(t => t.e)])].filter(e => seen(e) && !card.contains(e) && !side.contains(e)).map(e => ({ e, is: box(e) }));
      const end = Math.max(box(card).bottom, box(side).bottom), small = document.body.classList.contains("small"), last = document.documentElement.scrollHeight - innerHeight;
      // on a phone the panel scrolls under the picture, and a picture with Why in it is taller than the window
      const stay = small ? [card] : card.classList.contains("open") ? [side] : [card, side];
      for (let y = 0; ; y = Math.min(last, y + 20)) {
        go(y);
        for (const [e, name] of names) {
          const is = box(e), where = `scrolled to ${Math.round(y)} px, ${state}`;
          for (const { e: other, is: o } of others) if (Math.min(is.right, o.right) - Math.max(is.left, o.left) > 1) {
            const much = Math.min(is.bottom, o.bottom) - Math.max(is.top, o.top);
            note(name + called(other), much, `${name} lies ${Math.round(much)} px over ${called(other)}, ${where}`);
          }
          if (stay.includes(e) && is.top < y - 1) note(name, end - is.bottom, `${name} scrolls out of view with ${Math.round(end - is.bottom)} px of room left, ${where}`);
        }
        if (y >= last) break;
      }
      go(0);
    };
    for (const full of document.querySelector(".fullbtn")?.getBoundingClientRect().width ? [false, true] : [false]) {
      if (full) { document.querySelector(".fullbtn").click(); await settle(); }
      const options = Object.entries(at.vars).flatMap(([name, d]) => ("options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : []).map(x => [name, x]));
      for (const [name, x] of [["the start", ""], ...options]) {
        at.reset(); if (name in at.vars) at.set({ [name]: x }); await settle();
        for (const fold of all("details", side)) fold.open = true;
        const why = all(".whybtn").find(seen);
        for (const open of why ? [false, true] : [false]) {
          if (open) why.click();
          await settle(); sweep(`${name}${x === "" ? "" : `: ${x}`}${open ? ", Why open" : ""}${full ? ", in full screen" : ""}`);
          if (open) why.click();
        }
      }
      if (full) document.querySelector(".fullbtn").click();
    }
    at.reset(); await settle();
    return [...out.values()].map(o => o.says);
  };
  /** Whether the question is on show when a Challenge starts and after Next, and the Challenge's card after "Back to Explore". Each button
   *  is pressed with the page scrolled as little and as far as it can be pressed at all, and halfway: with everything closed, and with
   *  everything open in the option that makes the panel longest. What is on show already has to stay where it is. `full` does it in
   *  full screen. `glides` is for a page that glides: it follows it to the end, and only presses with everything open. */
  check.asks = async ({ full = false, glides = false } = {}) => {
    const { at } = check, side = document.querySelector(".side"), question = document.querySelector(".ask"), offers = all(".offer").map(e => e.dataset.offer), out = new Map();
    const card = id => document.querySelector(`[data-offer="${id}"]`), go = ([y, inner]) => { scrollTo({ top: y, behavior: "instant" }); side.scrollTo({ top: inner, behavior: "instant" }); }, place = () => [scrollY, side.scrollTop];
    /** All of it: not outside the window or the panel, and not under the picture. The first and last few px of a question have no letters
     *  in them. A card has the ring of the focus round it. */
    const shows = (e, few = 3) => {
      const r = e.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), on = y => e.contains(document.elementFromPoint(x, y)), free = y => { const p = document.elementFromPoint(x, y); return !!p && !p.closest(".card"); };
      return on((r.top + r.bottom) / 2) && (e === question ? on(r.top + few) && on(r.bottom - few) : on(r.top + 1) && on(r.bottom - 1) && free(r.top - 4) && free(r.bottom + 4));
    };
    /** Follows the page until it stands still with `e` on show, and gives how far it went beyond where it came from and where it ends. A
     *  browser moves the page by itself, to keep what is on show in its place when something is put in above it, and then a glide may
     *  never come back. On a busy machine a glide may start late, so it gets a few seconds. */
    const detour = async (from, e) => {
      const way = [];
      for (let same = 0; same < 6 || !shows(e) && way.length < 240; await frame()) { const is = place(); same = String(is) === String(way.at(-1)) ? same + 1 : 0; way.push(is); }
      const last = [document.documentElement.scrollHeight - innerHeight, side.scrollHeight - side.clientHeight], end = way.at(-1);
      return Math.max(...[0, 1].map(i => { const ends = [Math.min(from[i], last[i]), end[i]], all = way.map(is => is[i]); return Math.max(Math.max(...all) - Math.max(from[i], end[i]), Math.min(...ends) - Math.min(...all)); }));
    };
    /** The first, the middle and the last place where a button can be pressed. In full screen the panel scrolls by itself. */
    const spots = b => {
      const last = document.documentElement.scrollHeight - innerHeight, list = [];
      for (const inner of new Set([0, /auto|scroll/.test(getComputedStyle(side).overflowY) ? side.scrollHeight - side.clientHeight : 0])) {
        const good = [];
        for (let y = 0; ; y = Math.min(last, y + 20)) { go([y, inner]); const r = b.getBoundingClientRect(); if (whose(r.left + r.width / 2, r.top + r.height / 2) === b) good.push(y); if (y >= last) break; }
        if (good.length) list.push(...[...glides ? [] : [good[0]], good[good.length >> 1], good.at(-1)].map(y => [y, inner]));
      }
      if (!list.length) throw Error(`${called(b)} can't be pressed`);
      return [...new Map(list.map(spot => [String(spot), spot])).values()];
    };
    const ways = [[Element.prototype, "scrollIntoView"], [Element.prototype, "scrollBy"], [Element.prototype, "scrollTo"], [HTMLElement.prototype, "focus"], [window, "scrollBy"], [window, "scrollTo"]].map(([on, name]) => ({ on, name, own: on[name] }));
    /** Presses it from every spot, and sees whether `what` is on show then. `ready` brings back the state before the press. */
    const press = async (button, what, name, state, ready) => {
      await ready();
      for (const spot of spots(button())) {
        await ready(); go(spot); await settle();                              // only then has the browser chosen what it would keep in its place
        const from = place(), where = `pressed with ${from[1] ? `the panel scrolled to ${Math.round(from[1])} px` : `the page scrolled to ${Math.round(from[0])} px`}, ${state}`;
        let jump = 0;
        for (const { on, name, own } of ways) on[name] = function (...how) { const had = shows(what(), 1), was = place(), back = own.apply(this, how); if (had) jump += Math.abs(scrollY - was[0]) + Math.abs(side.scrollTop - was[1]); return back; };
        try { button().click(); } finally { for (const { on, name, own } of ways) on[name] = own; }
        const wrong = glides ? await detour(from, what()) : (await settle(), 0);
        const r = what().getBoundingClientRect(), much = r.top < 0 ? `${Math.round(-r.top)} px above the window` : r.bottom > innerHeight ? `${Math.round(r.bottom - innerHeight)} px below the window` : "behind the picture or the edge of the panel";
        if (!shows(what())) { out.set(name, `${name} is ${much}, ${where}`); if (glides) break; }
        else if (wrong > 1) out.set(name + " goes round", `on the way to ${name} the page goes ${Math.round(wrong)} px too far first, ${where}`);
        else if (jump > 1) out.set(name + " jumps", `${name} was on show, and still the page jumps ${Math.round(jump)} px, ${where}`);
      }
    };
    const next = () => all(".go").find(seen), leave = document.querySelector(".leave");
    const answer = async () => {
      const { setTimeout: later } = window;
      window.setTimeout = f => later(f, 0);                                  // Why comes into view a moment later: here at once
      try { (all(".answers button").find(seen) ?? next()).click(); } finally { window.setTimeout = later; }
      await new Promise(done => later(done, 5));
    };
    const fresh = async (option, open) => {
      at.leave(); at.reset(); at.set(option);
      for (const fold of all("details")) fold.open = open || fold.matches(".small .numfold");
      all(".tabs button").at(-1)?.click(); await frame();
    };
    if (full) { document.querySelector(".fullbtn").click(); await settle(); }
    let longest = {}, most = 0;
    for (const [name, d] of Object.entries(at.vars)) for (const x of "options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : []) { await fresh({ [name]: x }, true); all(".tabs button")[0]?.click(); await frame(); if (side.scrollHeight > most) { most = side.scrollHeight; longest = { [name]: x }; } }
    for (const [option, open] of glides ? [[longest, true]] : [[{}, false], [longest, true]]) for (const id of offers) {
      const state = `${glides ? "gliding, " : ""}${open ? `everything open, ${Object.entries(option).map(([name, x]) => `${name}: ${x}`)}` : "the start"}${full ? ", in full screen" : ""}`, explore = () => fresh(option, open), asked = async () => { await explore(); card(id).click(); }, answered = async () => { await asked(); await answer(); };
      await press(() => card(id), () => question, `the question of "${id}"`, state, explore);
      await press(next, () => question, `the question of "${id}" after Next`, state, answered);
      for (const [how, ready] of [...glides ? [] : [["", asked]], [" after an answer", answered]]) await press(() => leave, () => card(id), `the card of "${id}", back in Explore${how},`, state, ready);
    }
    return [...out.values()];
  };
  /** Where everything on show stands. */
  check.places = () => all("body *").filter(e => seen(e) && !e.closest(".over")).map(e => { const r = e.getBoundingClientRect(); return `${called(e)} at ${[r.left, r.top, r.width, r.height].map(Math.round).join(", ")}`; });

  /** The lines in the pictures (S38), at the start and in a few places. */
  check.faint = async () => {
    const { at } = check, random = Next.random(3), out = new Map();
    for (let i = 0; i < 4; i++) {
      if (i) at.set(Object.fromEntries(Object.entries(at.vars).filter(([, d]) => d.max !== undefined || "options" in d).map(([name, d]) => [name, "options" in d ? d.options[Math.floor(random() * d.options.length)] : d.min + random() * (d.max - d.min)])));
      for (const b of all(".whybtn")) if (seen(b) && !i) b.click();
      await settle();
      check.lines = []; document.fonts.dispatchEvent(new Event("loadingdone")); await settle();
      for (const { what, is } of check.lines) if (is < 3 && !out.has(what)) out.set(what, `${is.toFixed(2)}:1 ${what}, ${i ? `with ${JSON.stringify(at.v)}` : "at the start"}`);
      check.lines = null;
    }
    return [...out.values()];
  };

  /** Whether anything moves by itself in the second and a half after the page is there (S13). A cue on the first action may. */
  check.still = async () => {
    const { at } = check, cue = ".cue, .cue *, .cued, .cued *", out = [];
    const now = () => ({
      "a value": JSON.stringify(at.v), "a picture": all("canvas").map(c => c.toDataURL()).join(), "a text": document.body.innerText,
      "a part of the page": JSON.stringify(all("body *").filter(e => !e.matches(cue)).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }))
    });
    if (at.ask || document.body.dataset.mode !== "explore") out.push("it doesn't open in Explore");
    if (at.playing) out.push("the animation runs");
    const was = now();
    for (const ms of [100, 300, 500, 700]) { await new Promise(done => setTimeout(done, ms)); const is = now(); for (const what in was) if (is[what] !== was[what]) out.push(`${what} changes`); }
    for (const a of document.getAnimations()) if (a.playState === "running" && !a.effect?.target?.matches(cue)) out.push(`${called(a.effect.target)} is animated`);
    if (all("video, audio").some(e => !e.paused)) out.push("a film plays");
    return [...new Set(out)];
  };

  /* ================================================================ setting a value the way a learner does */

  /** The control of a variable, brought on show with at most one action. The clock's control is the time bar. */
  async function control(name) {
    const { at } = check, e = all(".ctl").find(e => e.dataset.of.split(" ").includes(name)) ?? (at.sim.time?.of === name ? document.querySelector(".timebar") : null);
    if (!e || seen(e)) return e;
    const fold = e.closest("details:not([open])");
    if (fold) { fold.querySelector("summary").click(); await settle(); return seen(e) ? e : null; }
    for (const input of all(".ctls :is([type=radio], [type=checkbox])").filter(seen)) { input.click(); await settle(); if (seen(e)) return e; at.reset(); await settle(); }
    return null;
  }
  /** Sets it on that control, and gives back what the variable then is. */
  function put(e, name, x) {
    const { at } = check, d = at.vars[name], fire = (input, ...types) => { for (const type of types) input.dispatchEvent(new Event(type, { bubbles: true })); };
    if (e.matches(".timebar")) { const bar = e.querySelector("input"), { lap } = at.sim.time; bar.value = String(x); fire(bar, "input", "change"); return lap && x !== lap ? Next.mod(at.v[name], lap) : at.v[name]; }
    if ("options" in d) {
      const list = e.querySelector("select"), i = d.options.indexOf(x);
      if (i < 0) return at.v[name];
      if (list) { list.selectedIndex = i; fire(list, "change"); } else all("input", e)[i].click();
    }
    else if (typeof d.start === "boolean") { if (at.v[name] !== x) e.querySelector("input").click(); }
    else {
      const typed = all("input[type=text]", e)[e.dataset.of.split(" ").indexOf(name)];
      typed.value = String(x).replace(".", at.lang === "id" ? "," : "."); fire(typed, "change");
    }
    return at.v[name];
  }
  /** The variables that have a box to type in. */
  check.typeable = () => all(".ctl").flatMap(e => e.dataset.of.split(" ").filter((_, i) => all("input[type=text]", e)[i]));
  /** The box of a variable, brought on show with another number in it than the one that will be typed, and what the variable has to be then. */
  check.box = async name => {
    const { at } = check, d = at.vars[name], at1 = part => Next._.snap(d, d.min + part * (d.max - d.min)), text = String(at1(0.93));
    document.activeElement?.blur();
    at.reset(); await settle(); at.set({ [name]: Number(text) });
    const want = at.v[name];
    at.reset(); await settle();
    const e = await control(name), box = e && all("input[type=text]", e)[e.dataset.of.split(" ").indexOf(name)];
    if (!box) return null;
    at.set({ [name]: at1(0.137) }); await settle();
    for (const block of ["center", "end", "start"]) {                      // clear of the picture, which stays in view on a phone
      box.scrollIntoView({ block, behavior: "instant" });
      const { left, top, width, height } = box.getBoundingClientRect();
      if (whose(left + width / 2, top + height / 2) === box) return { text, want, left, top, width, height };
    }
    throw Error(`the box of ${name} can't be pressed`);
  };
  /** Which of these values the variable can't be given. A limit may depend on another variable, so what fails from the
   *  opening screen is tried again with each of the others at its ends. */
  check.reach = async (name, values) => {
    const { at } = check, same = (a, b) => typeof a === "number" ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)) : a === b, out = [];
    at.reset(); await settle();
    const e = await control(name);
    if (!e) return [`${name} has no control that is at most one action away`];
    const others = Object.entries(at.vars).filter(([other]) => other !== name).flatMap(([other, d]) => ("options" in d ? d.options : typeof d.start === "boolean" ? [true, false] : [d.min, d.max].filter(x => x !== undefined)).map(x => ({ [other]: x })));
    for (const x of values) {
      const is = put(e, name, x);
      if (same(is, x)) continue;
      if (!others.some(other => { at.reset(); at.set(other); return same(put(e, name, x), x); })) out.push(`${name} can't be ${x}, only ${is}`);
      if (out.length > 4) return [...out, `and perhaps more values of ${name}`];
      at.reset(); await settle(); await control(name);
    }
    return out;
  };
  /** A number typed the way the page's language writes it is read as that number, and written back the same way (S33). A sim may
   *  settle on another value than the one that is set, so the two are compared after setting. */
  check.typed = async () => {
    const { at } = check, out = [], format = new Intl.NumberFormat(at.lang === "id" ? "id-ID" : "en-US", { maximumFractionDigits: 20 });
    for (const [name, d] of Object.entries(at.vars)) {
      if ("options" in d || typeof d.start === "boolean" || name === at.sim.time?.of) continue;
      at.reset(); await settle();
      const e = await control(name), typed = e && all("input[type=text]", e)[e.dataset.of.split(" ").indexOf(name)];
      if (!typed) continue;
      for (const part of [0.137, 0.5, 0.93]) {
        const x = Next._.snap(d, d.min + part * (d.max - d.min)), text = format.format(x);
        at.reset(); await settle(); await control(name); at.set({ [name]: x });
        const want = at.v[name];
        at.reset(); await settle(); await control(name);
        typed.value = text; typed.dispatchEvent(new Event("change", { bubbles: true })); await settle();
        const is = at.v[name], shows = Next._.plain(typed.value).replace("−", "-");
        if (Math.abs(is - want) > 1e-9 * Math.max(1, Math.abs(want))) out.push(`"${text}" in the box of ${name} is read as ${is}`);
        else if (!at.sim.looks?.[name]?.write && Math.abs(Number(shows.replaceAll(at.lang === "id" ? "." : ",", "").replace(",", ".")) - is) > Math.abs(is) * 0.05 + 1e-9) out.push(`the box of ${name} shows "${typed.value}" for ${is}`);
      }
    }
    at.reset(); await settle();
    return out;
  };
})();
