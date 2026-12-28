/* Runs an Original rebuild's own script, unchanged, without a page (ADR 0002). A test drives it through its own controls,
   its picture and its clock, and reads what a learner would: the readouts, and everything that is drawn.

     const old = rebuild("moonphases");
     old.set("mp.speed", 80);  old.press("mp.restart");  old.run(5);        // seconds of running time
     old.pointer("pointerdown", 558, 44);                                   // the canvas's own px
     old.readouts();    // { "mp.rPhase": "Full Moon · 100%", … }
     old.drawn();       // [["arc", x, y, r, …], ["drawImage", "…/07.jpg", …], ["fillText", "Sun", x, y], …], with every turn and shift worked in

   The names are the rebuild's own label keys, and "is.power 2" for the second one with the same label. What the page around
   it would do is faked just enough to be driven: the sidebar has its elements, because some rebuilds look theirs up again,
   and the page's clock moves only in `run`. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { root, read } = require("./load.js");

/** Something that accepts any use and does nothing. What is set on it stays. */
function anything(start = {}) {
  const kept = { style: {}, dataset: {}, value: "", textContent: "", innerHTML: "", classList: { add() {}, remove() {}, toggle() {}, contains: () => false } };
  Object.defineProperties(kept, Object.getOwnPropertyDescriptors(start));                 // what is worked out when it is read stays so
  return new Proxy(function () {}, {
    has: (_, k) => k in kept,
    get: (_, k) => k in kept ? kept[k] : k === "then" ? undefined : k === Symbol.toPrimitive ? () => "" : /^querySelectorAll$|^getElementsBy/.test(String(k)) ? () => [] : k === "appendChild" ? child => child : anything(),
    set: (_, k, x) => { kept[k] = x; return true; },
    apply: () => anything(), construct: () => anything()
  });
}

/** Whether an element is what one part of a selector asks for, such as `input[type=checkbox]` or `.ctl.row`. */
function fits(e, part) {
  const asked = [...part.matchAll(/^[a-z]+\d?|\.([\w-]+)|\[([\w-]+)(?:="?([^\]"]*)"?)?\]/g)];
  if (asked.map(m => m[0]).join("") !== part) throw Error(`the harness can't look for "${part}"`);
  return asked.every(([all, cls, name, x]) => {
    if (cls) return e.classList.contains(cls);
    if (!name) return e.tagName === all.toUpperCase();
    const is = e.getAttribute(name) ?? (name === "type" && "type" in e ? e.type : null);
    return is !== null && (x === undefined || String(is) === x);
  });
}
/** An element that has a place in the page: it can be put somewhere, moved and found again. It accepts any other use too. */
function element(tag, start = {}) {
  const kids = [], written = new Map(), classes = () => String(me.className).split(/\s+/).filter(Boolean);
  const under = () => kids.flatMap(kid => kid.tagName ? [kid, ...kid.under()] : []), find = selector => {
    const parts = selector.trim().split(/\s+/), last = parts.pop();
    return under().filter(e => {
      if (!fits(e, last)) return false;
      let at = e.parentNode;
      for (const part of parts.toReversed()) { while (at && !fits(at, part)) at = at.parentNode; if (!at) return false; at = at.parentNode; }
      return true;
    });
  };
  const put = (child, at = kids.length) => { child.remove?.(); kids.splice(Math.min(at, kids.length), 0, child); child.parentNode = me; return child; };
  const beside = by => { const all = me.parentNode?.children ?? []; return all[all.indexOf(me) + by] ?? null; };
  const me = anything(Object.defineProperties({
    tagName: tag.toUpperCase(), className: "", parentNode: null, children: kids, childNodes: kids, under,
    get innerHTML() { return ""; }, set innerHTML(x) { for (const kid of kids.splice(0)) kid.parentNode = null; },      // what is written in is not read
    get firstElementChild() { return kids[0] ?? null; }, get lastElementChild() { return kids.at(-1) ?? null; },
    get nextSibling() { return beside(1); }, get nextElementSibling() { return beside(1); }, get previousElementSibling() { return beside(-1); },
    appendChild: child => put(child), append: (...all) => { all.forEach(child => put(child)); }, prepend: (...all) => { all.toReversed().forEach(child => put(child, 0)); },
    insertBefore: (child, next) => { child.remove?.(); return put(child, next ? kids.indexOf(next) : kids.length); },
    remove() { const all = me.parentNode?.children; if (all) all.splice(all.indexOf(me), 1); me.parentNode = null; },
    removeChild: child => { child.remove(); return child; }, contains: e => e === me || under().includes(e),
    querySelector: selector => find(selector)[0] ?? null, querySelectorAll: find,
    closest: part => { let at = me; while (at && !fits(at, part)) at = at.parentNode; return at; },
    getAttribute: name => written.get(name) ?? null, setAttribute: (name, x) => { written.set(name, String(x)); }, removeAttribute: name => { written.delete(name); }, hasAttribute: name => written.has(name),
    classList: {
      contains: name => classes().includes(name), add: (...names) => { me.className = [...new Set([...classes(), ...names])].join(" "); }, remove: (...names) => { me.className = classes().filter(c => !names.includes(c)).join(" "); },
      toggle: (name, on = !classes().includes(name)) => { me.classList[on ? "add" : "remove"](name); return on; }
    }
  }, Object.getOwnPropertyDescriptors(start)));
  return me;
}

/** A canvas that writes down what is drawn, where it ends up on the canvas: a turn, a shift or a scale is worked in. */
function paper(log) {
  let m = [1, 0, 0, 1, 0, 0]; const saved = [], on = { font: "10px sans-serif" };
  const times = n => { const [a, b, c, d, e, f] = m, [A, B, C, D, E, F] = n; m = [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f]; };
  const at = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], size = () => Math.hypot(m[0], m[1]), turn = () => Math.atan2(m[1], m[0]);
  const does = {
    save: () => { saved.push([m, { ...on }]); }, restore: () => { if (saved.length) { const [was, had] = saved.pop(); m = was; Object.assign(on, had); } },
    translate: (x, y) => times([1, 0, 0, 1, x, y]), scale: (x, y) => times([x, 0, 0, y, 0, 0]), transform: (...n) => times(n), setTransform: (...n) => { m = n.length === 6 ? n : [1, 0, 0, 1, 0, 0]; },
    rotate: a => times([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]),
    arc: (x, y, r, a, b, back) => { log.push(["arc", ...at(x, y), r * size(), a + turn(), b + turn(), !!back, on.fillStyle]); },
    ellipse: (x, y, rx, ry, tilt, a, b, back) => { log.push(["ellipse", ...at(x, y), rx * size(), ry * size(), tilt + turn(), a, b, !!back]); },
    fill: () => { log.push(["fill", ...at(0, 0), turn(), on.fillStyle]); },
    moveTo: (x, y) => { log.push(["moveTo", ...at(x, y)]); }, lineTo: (x, y) => { log.push(["lineTo", ...at(x, y)]); },
    fillText: (s, x, y) => { log.push(["fillText", String(s), ...at(x, y)]); }, strokeText: (s, x, y) => { log.push(["strokeText", String(s), ...at(x, y)]); },
    drawImage: (image, ...where) => { log.push(["drawImage", String(image.src ?? ""), ...where]); },
    measureText: s => ({ width: String(s).length * (parseFloat(/([\d.]+)px/.exec(on.font)?.[1] ?? "10") * 0.55), actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2, fontBoundingBoxAscent: 9, fontBoundingBoxDescent: 3 }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w | 0) * Math.max(1, h | 0) * 4), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray((w * h || 1) * 4), width: w, height: h }),
    getTransform: () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }), getLineDash: () => [], createPattern: () => anything(), isPointInPath: () => false, isPointInStroke: () => false
  };
  for (const kind of ["Linear", "Radial", "Conic"]) does[`create${kind}Gradient`] = () => ({ addColorStop() {} });
  return new Proxy(on, { get: (_, k) => k in does ? does[k] : k in on ? on[k] : () => {}, set: (_, k, x) => { on[k] = x; return true; } });
}

/** @param {string} id @param {"en" | "id"} [lang] */
function rebuild(id, lang = "en") {
  const log = [], controls = {}, readouts = {}, loops = [], heard = {}, words = { en: {}, id: {} };
  let config = null, draw = () => {}, clock = 0, ids = 0;                                    // the clock is the page's, in ms
  /** What waits for the next frame, for its time, and for the moment the code that runs now is done. */
  const frames = new Map(), timers = new Map(), soon = [];
  const settle = () => { while (soon.length) soon.shift()(); }, wait = every => (f, ms = 0, ...given) => { timers.set(++ids, { f: () => f(...given), at: clock + ms, every: every && Math.max(1, ms) }); return ids; };
  const listen = (name, f) => { (heard[name] ??= []).push(f); }, ctx = paper(log);
  const canvas = element("canvas", { getContext: () => ctx, addEventListener: listen, setPointerCapture() {}, releasePointerCapture() {} });
  const make = (tag, cls, kids = [], start) => { const e = element(tag, start); e.className = cls; e.append(...kids); return e; };
  // as sim.js builds it
  const sidebar = make("aside", "sim-controls"), layout = make("div", "sim-layout", [make("div", "sim-stage", [canvas]), sidebar]), body = make("body", "", [make("main", "container", [layout])]);
  const page = vm.createContext({
    console, setTimeout: wait(false), clearTimeout: n => { timers.delete(n); }, setInterval: wait(true), clearInterval: n => { timers.delete(n); }, performance: { now: () => clock },
    requestAnimationFrame: f => { frames.set(++ids, f); return ids; }, cancelAnimationFrame: n => { frames.delete(n); },
    MessageChannel: function () { const port = other => ({ onmessage: null, postMessage: data => { soon.push(() => this[other].onmessage?.({ data })); } }); this.port1 = port("port2"); this.port2 = port("port1"); },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { language: lang, userAgent: "node" }, location: { protocol: "https:", href: "https://x/", search: "", hash: "" },
    devicePixelRatio: 1, innerWidth: 1200, innerHeight: 800, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => anything(),
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, fetch: async file => { const bytes = fs.readFileSync(path.join(root, "sims", file)); return { ok: true, status: 200, arrayBuffer: async () => Uint8Array.from(bytes).buffer }; }, Response, Blob, DecompressionStream, TextDecoder, XMLHttpRequest: function () { return anything(); }, Path2D: function () { return anything(); }, DOMMatrix: function () { return anything(); },
    Image: function () { let src = ""; const image = anything({ complete: true, naturalWidth: 100, naturalHeight: 100, width: 100, height: 100, onload: null, get src() { return src; }, set src(x) { src = x; soon.push(() => image.onload?.()); } }); return image; },
    document: anything({ createElement: tag => { const sheet = paper([]); return element(tag, tag === "canvas" ? { getContext: () => sheet } : {}); }, body, querySelector: body.querySelector, querySelectorAll: body.querySelectorAll, readyState: "complete" }),
    I18N: { add: more => { for (const l of ["en", "id"]) Object.assign(words[l], more[l]); }, t: key => words[lang][key] ?? key, apply() {}, getLang: () => lang, setLang() {}, SUPPORTED: ["en", "id"] },
    UI: anything(), Sim: { create(c) { config = c; if (c.strings) page.I18N.add(c.strings); } }
  });
  page.window = page.self = page;
  // chance is the same every time
  vm.runInContext("{ let s = 12345; Math.random = () => (s = s * 16807 % 2147483647, (s - 1) / 2147483646); }", page);
  for (const [, file] of read(`sims/${id}.html`).matchAll(/<script src="\.\.\/([^"?]+)/g))
    if (!/\/(i18n|ui|catalog-data|sim)\.js$/.test(file)) vm.runInContext(read(file), page, { filename: file });
  if (!config) throw Error(`${id} made no sim`);
  const W = config.width ?? 760, H = config.height ?? 460;
  Object.assign(canvas, { width: W, height: H, clientWidth: W, clientHeight: H, getBoundingClientRect: () => ({ left: 0, top: 0, right: W, bottom: H, width: W, height: H, x: 0, y: 0 }) });

  /** A name that isn't taken yet: a rebuild with two lamps has "is.power" and "is.power 2", in the order of its page. */
  const own = (list, name) => { let n = 1, is = name; while (is in list) is = `${name} ${++n}`; return is; };
  /** A control and its element, which keep one value between them: a rebuild may set either. */
  const control = (kind, o, start, tidy, [tag, key, more], ...kids) => {
    let v = tidy(start);
    const put = x => { v = tidy(x); o.on?.(v); }, input = element(tag, Object.defineProperties({ ...more }, { [key]: { get: () => key === "value" ? String(v) : v, set: x => { v = tidy(x); }, enumerable: true, configurable: true } }));
    controls[own(controls, o.labelKey ?? o.label)] = { kind, start, min: o.min, max: o.max, step: o.step ?? 1, options: o.options?.map(x => x.v), put, value: () => v };
    input.append(...kids);
    return { input, value: () => v, set: x => { v = tidy(x); o.on?.(x); } };
  };
  const label = (tag, key, cls = "") => { const e = make(tag, cls); if (key) e.setAttribute("data-i18n", key); return e; }, row = (...kids) => { sidebar.append(make("div", "btn-row", kids)); };
  const refreshers = [], button = () => make("button", "btn", [], { type: "button" });
  let grid = null;
  config.build({
    canvas, ctx, W, H, clear() {}, requestDraw() {}, refreshers, onDraw: f => { draw = f; }, group: key => sidebar.appendChild(label("div", key, "group-title")),
    slider(o) {
      const step = o.step ?? 1, tidy = x => { const at = Math.min(+o.max, Math.max(+o.min, +x)); return step === "any" ? at : Number(Math.min(+o.max, +o.min + Math.round((at - o.min) / step) * step).toPrecision(15)); };      // 40.8, as a browser has it, and not 40.80000000000001
      const c = control("slider", o, +o.value, tidy, ["input", "value", { type: "range", min: o.min, max: o.max, step }]);
      sidebar.append(make("div", "ctl", [make("label", "", [label("span", o.labelKey), make("span", "val")]), c.input]));
      return c;
    },
    toggle(o) {
      const { input, value, set } = control("toggle", o, !!o.value, Boolean, ["input", "checked", { type: "checkbox" }]);
      sidebar.append(make("div", "ctl row", [make("label", "toggle", [input, label("span", o.labelKey)])]));
      return { value, set };
    },
    select(o) {
      const { input, value, set } = control("select", o, o.value, String, ["select", "value", {}], ...o.options.map(x => Object.assign(label("option", x.labelKey), { value: String(x.v) })));
      sidebar.append(make("div", "ctl", [label("label", o.labelKey), input]));
      return { value, set };
    },
    button(o) {
      const b = button(), last = sidebar.lastElementChild;
      if (o.labelKey) b.setAttribute("data-i18n", o.labelKey);
      if (last?.classList.contains("btn-row")) last.append(b); else row(b);
      controls[own(controls, o.labelKey ?? o.label)] = { kind: "button", put: () => o.on?.(b) };
      return b;
    },
    readout(o) {
      const says = make("div", "v"), name = own(readouts, o.labelKey);
      if (!grid) sidebar.append(grid = make("div", "readouts"));
      grid.append(make("div", "readout", [label("div", o.labelKey, "k"), says]));
      readouts[name] = "–";
      return text => { readouts[name] = says.textContent = String(text); };
    },
    loop: step => { const loop = { playing: false, play() { loop.playing = true; }, pause() { loop.playing = false; }, toggle() { loop.playing = !loop.playing; }, step }; loops.push(loop); return loop; },
    playPause: loop => { const el = button(); row(el); controls.play = { kind: "play", put: () => loop.toggle() }; return { el, sync() {} }; }
  });
  for (const f of refreshers) f();
  settle();                                                                                 // the pictures are there, and what was put off a moment is done
  const known = name => controls[name] ?? (() => { throw Error(`${id} has no control "${name}", only ${Object.keys(controls).join(", ")}`); })();
  return {
    controls, words: words[lang], W, H,
    set: (name, value) => known(name).put(value), press: name => known(name).put(),
    /** Waits for the data files that the rebuild reads. Only a few have any: `await old.loaded()` right after `rebuild(id)`. */
    async loaded() { for (let i = 0; i < 500 && page.__simBusy > 0; i++) await new Promise(done => setTimeout(done, 10)); settle(); if (page.__simBusy > 0) throw Error(`${id} still waits for its data`); },
    /** Whether anything moves: a loop of the page's, or one of its own. */
    playing: () => loops.some(loop => loop.playing) || frames.size > 0,
    /** Lets the clock run, in steps of at most a twentieth of a second, as the page does. A rebuild that isn't playing stands still. */
    run(seconds) {
      for (let left = seconds; left > 1e-12; left -= 0.05) {
        const step = Math.min(left, 0.05), due = [...frames.keys()];
        clock += step * 1000;
        for (const loop of loops) if (loop.playing) loop.step(step);
        for (const [n, timer] of timers) if (timer.at <= clock) { if (timer.every) timer.at += timer.every; else timers.delete(n); timer.f(); }
        for (const n of due) { const f = frames.get(n); frames.delete(n); f?.(clock); }           // one may call off another
        settle();
      }
    },
    pointer(name, x, y, more) { for (const f of heard[name] ?? []) f({ type: name, clientX: x, clientY: y, offsetX: x, offsetY: y, pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, isPrimary: true, preventDefault() {}, stopPropagation() {}, ...more }); },
    readouts: () => ({ ...readouts }),
    drawn() { log.length = 0; draw(); return log.map(x => [...x]); }
  };
}
module.exports = { rebuild };
