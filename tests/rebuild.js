/* Runs an Original rebuild's own script, unchanged, without a page (ADR 0002). A test drives it through its own controls,
   its picture and its clock, and reads what a learner would: the readouts, and everything that is drawn.

     const old = rebuild("moonphases");
     old.set("mp.speed", 80);  old.press("mp.restart");  old.run(5);        // seconds of running time
     old.pointer("pointerdown", 558, 44);                                   // the canvas's own px
     old.readouts();    // { "mp.rPhase": "Full Moon · 100%", … }
     old.drawn();       // [["arc", x, y, r, …], ["drawImage", "…/07.jpg", …], ["fillText", "Sun", x, y], …], with every turn and shift worked in

   The names are the rebuild's own label keys. What the page around it would do is faked just enough to be driven. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { root, read } = require("./load.js");

/** Something that accepts any use and does nothing. What is set on it stays. */
function anything(start = {}) {
  const kept = { style: {}, dataset: {}, value: "", textContent: "", innerHTML: "", classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, ...start };
  return new Proxy(function () {}, {
    get: (_, k) => k in kept ? kept[k] : k === "then" ? undefined : k === Symbol.toPrimitive ? () => "" : /^querySelectorAll$|^getElementsBy/.test(String(k)) ? () => [] : k === "appendChild" ? child => child : anything(),
    set: (_, k, x) => { kept[k] = x; return true; },
    apply: () => anything(), construct: () => anything()
  });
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
    getTransform: () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }), getLineDash: () => [], isPointInPath: () => false, isPointInStroke: () => false
  };
  for (const kind of ["Linear", "Radial", "Conic"]) does[`create${kind}Gradient`] = () => ({ addColorStop() {} });
  return new Proxy(on, { get: (_, k) => k in does ? does[k] : k in on ? on[k] : () => {}, set: (_, k, x) => { on[k] = x; return true; } });
}

/** @param {string} id @param {"en" | "id"} [lang] */
function rebuild(id, lang = "en") {
  const log = [], controls = {}, readouts = {}, loops = [], heard = {}, words = { en: {}, id: {} };
  let config = null, draw = () => {};
  const listen = (name, f) => { (heard[name] ??= []).push(f); }, ctx = paper(log);
  const canvas = anything({ getContext: () => ctx, addEventListener: listen, setPointerCapture() {}, releasePointerCapture() {} });
  const page = vm.createContext({
    console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { language: lang, userAgent: "node" }, location: { protocol: "https:", href: "https://x/", search: "", hash: "" },
    devicePixelRatio: 1, innerWidth: 1200, innerHeight: 800, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => anything(),
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, fetch: () => new Promise(() => {}), XMLHttpRequest: function () { return anything(); }, Path2D: function () { return anything(); },
    Image: function () { return anything({ complete: true, naturalWidth: 100, naturalHeight: 100, width: 100, height: 100 }); },
    document: anything({ createElement: tag => anything(tag === "canvas" ? { getContext: () => paper([]) } : {}), readyState: "complete" }),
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
  Object.assign(canvas, { width: W, height: H, getBoundingClientRect: () => ({ left: 0, top: 0, right: W, bottom: H, width: W, height: H, x: 0, y: 0 }) });

  const control = (kind, o, start, tidy = x => x) => {
    let v = start;
    const put = x => { v = tidy(x); o.on?.(v); };
    controls[o.labelKey ?? o.label] = { kind, start, min: o.min, max: o.max, step: o.step ?? 1, options: o.options?.map(x => x.v), put, value: () => v };
    return { input: anything(), value: () => v, set: x => { v = tidy(x); o.on?.(x); } };
  };
  config.build({
    canvas, ctx, W, H, clear() {}, requestDraw() {}, refreshers: [], onDraw: f => { draw = f; }, group: () => anything(),
    slider: o => control("slider", o, +o.value, x => { const step = o.step ?? 1, at = Math.min(+o.max, Math.max(+o.min, +x)); return Math.min(+o.max, +o.min + Math.round((at - o.min) / step) * step); }),
    toggle: o => control("toggle", o, !!o.value, Boolean), select: o => control("select", o, o.value, String),
    button: o => { controls[o.labelKey ?? o.label] = { kind: "button", put: () => o.on?.(anything()) }; return anything(); },
    readout: o => { readouts[o.labelKey] = "–"; return text => { readouts[o.labelKey] = String(text); }; },
    loop: step => { const loop = { playing: false, play() { loop.playing = true; }, pause() { loop.playing = false; }, toggle() { loop.playing = !loop.playing; }, step }; loops.push(loop); return loop; },
    playPause: loop => { controls.play = { kind: "play", put: () => loop.toggle() }; return { el: anything(), sync() {} }; }
  });
  const known = name => controls[name] ?? (() => { throw Error(`${id} has no control "${name}", only ${Object.keys(controls).join(", ")}`); })();
  return {
    controls, words: words[lang], W, H,
    set: (name, value) => known(name).put(value), press: name => known(name).put(),
    playing: () => loops.some(loop => loop.playing),
    /** Lets the clock run, in steps of at most a twentieth of a second, as the page does. A rebuild that isn't playing stands still. */
    run(seconds) { for (let left = seconds; left > 1e-12; left -= 0.05) for (const loop of loops) if (loop.playing) loop.step(Math.min(left, 0.05)); },
    pointer(name, x, y, more) { for (const f of heard[name] ?? []) f({ type: name, clientX: x, clientY: y, offsetX: x, offsetY: y, pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, isPrimary: true, preventDefault() {}, stopPropagation() {}, ...more }); },
    readouts: () => ({ ...readouts }),
    drawn() { log.length = 0; draw(); return log.map(x => [...x]); }
  };
}
module.exports = { rebuild };
