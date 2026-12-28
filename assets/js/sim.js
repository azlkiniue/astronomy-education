/* ===========================================================================
   sim.js — shared framework for an individual simulation page.
   ---------------------------------------------------------------------------
   A simulation file calls:

     Sim.create({
       id: "blackbody",                 // must match catalog id + file name
       width: 760, height: 460,         // logical canvas size
       strings: { en:{...}, id:{...} }, // sim-specific i18n keys
       about:   { en:"<p>…</p>", id:"<p>…</p>" },   // explainer HTML
       build: function (S) { … }        // wire controls + drawing
     });

   Inside build(S) you get a context with canvas helpers and control builders:
     S.ctx, S.W, S.H, S.clear()
     S.group(labelKey)
     S.slider({labelKey,min,max,value,step,unit,format,on}) -> {value(),set(v),input}
       cyclic: true   goes round: dragged past one end, the handle comes back in at the other
       typed: {…}     the value stands in a box that can be typed in (see typedBox below)
     S.toggle({labelKey,value,on})         -> {value(),set(b),input}
     S.select({labelKey,value,options,on}) -> {value(),set(v),input}
     S.button({labelKey,primary,on})
     S.readout({labelKey})                 -> set(text)
     S.onDraw(fn)  S.requestDraw()
     S.loop(step)  -> {play(),pause(),toggle(),playing}
     S.playPause(loop)                     -> button bound to a loop
   Depends on: i18n.js, ui.js, catalog.js
   =========================================================================== */
window.Sim = (function () {
  function create(cfg) {
    if (cfg.strings) I18N.add(cfg.strings);
    document.addEventListener("DOMContentLoaded", function () { build(cfg); });
  }

  function build(cfg) {
    var refreshers = [];           // run on language change (formatted values, titles)
    var drawFn = null, drawScheduled = false;
    var playing = 0;               // running loops; each one draws every frame itself

    // ---- page scaffold ----
    document.body.prepend(UI.header());
    var main = document.createElement("main");
    main.className = "container";

    var crumb = document.createElement("div");
    crumb.className = "breadcrumb";
    crumb.innerHTML = '<a href="' + UI.root() + 'index.html" data-i18n="sim.backToCatalog"></a>';
    main.appendChild(crumb);

    var entry = (window.ANIM && ANIM.sims.find(function (s) { return s.ready === cfg.id; })) || null;
    var head = document.createElement("div");
    head.className = "sim-head";
    var h1 = document.createElement("h1");
    var lead = document.createElement("p");
    var top = el("div", "sim-top");
    top.appendChild(h1);
    if (entry) top.appendChild(UI.versions(entry, "rebuild"));
    head.appendChild(top);
    head.appendChild(lead);
    main.appendChild(head);
    refreshers.push(function () {
      var l = I18N.getLang();
      h1.textContent = entry ? entry.title[l] : (cfg.title ? cfg.title[l] : cfg.id);
      document.title = h1.textContent + " \u2014 " + I18N.t("site.title");
      // catalog descriptions are English-only for now (translated in a later pass)
      lead.textContent = entry ? entry.desc : (cfg.desc ? (cfg.desc[l] || cfg.desc.en) : "");
    });

    var layout = document.createElement("div");
    layout.className = "sim-layout";
    var stage = document.createElement("div");
    stage.className = "sim-stage";
    var canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    var controls = document.createElement("aside");
    controls.className = "sim-controls";
    layout.appendChild(stage);
    layout.appendChild(controls);
    main.appendChild(layout);

    var explain = document.createElement("section");
    explain.className = "sim-explain";
    var aboutH = document.createElement("h2");
    aboutH.setAttribute("data-i18n", "sim.aboutTitle");
    var aboutBody = document.createElement("div");
    explain.appendChild(aboutH);
    explain.appendChild(aboutBody);
    main.appendChild(explain);
    if (cfg.about) {
      refreshers.push(function () { aboutBody.innerHTML = cfg.about[I18N.getLang()] || cfg.about.en; });
    }

    document.body.appendChild(main);
    document.body.appendChild(UI.footer());

    // ---- canvas setup (HiDPI aware) ----
    var W = cfg.width || 760, H = cfg.height || 460;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // ---- shared readout grid (created lazily) ----
    var readoutGrid = null;
    function ensureReadouts() {
      if (readoutGrid) return readoutGrid;
      readoutGrid = document.createElement("div");
      readoutGrid.className = "readouts";
      controls.appendChild(readoutGrid);
      return readoutGrid;
    }

    var S = {
      canvas: canvas, ctx: ctx, W: W, H: H,
      clear: function () { ctx.clearRect(0, 0, W, H); },
      onDraw: function (fn) { drawFn = fn; },
      requestDraw: function () {
        if (drawScheduled || playing > 0) return;    // (a running loop is about to draw anyway)
        drawScheduled = true;
        requestAnimationFrame(function () { drawScheduled = false; if (drawFn) drawFn(); });
      },
      group: function (labelKey) {
        var g = document.createElement("div");
        g.className = "group-title";
        g.setAttribute("data-i18n", labelKey);
        controls.appendChild(g);
        return g;
      },
      slider: function (o) {
        var ctl = el("div", "ctl");
        var label = el("label");
        var name = el("span"); name.setAttribute("data-i18n", o.labelKey);
        var val = el("span", "val");
        label.appendChild(name); label.appendChild(val);
        var input = el("input"); input.type = "range";
        input.min = o.min; input.max = o.max; input.step = o.step != null ? o.step : 1; input.value = o.value;
        ctl.appendChild(label); ctl.appendChild(input); controls.appendChild(ctl);
        var fmt = o.format || function (v) { return round(v) + (o.unit || ""); };
        if (o.typed) return typedBox(S, o, input, val, fmt, refreshers);
        function refresh() { val.textContent = fmt(parseFloat(input.value)); }
        input.addEventListener("input", function () {
          refresh(); if (o.on) o.on(parseFloat(input.value)); S.requestDraw();
        });
        if (o.cyclic) goRound(input);
        refreshers.push(refresh); refresh();
        return { input: input, value: function () { return parseFloat(input.value); },
          set: function (v) { input.value = v; refresh(); if (o.on) o.on(parseFloat(v)); S.requestDraw(); } };
      },
      toggle: function (o) {
        var ctl = el("div", "ctl row");
        var lab = el("label", "toggle");
        var input = el("input"); input.type = "checkbox"; input.checked = !!o.value;
        var span = el("span"); span.setAttribute("data-i18n", o.labelKey);
        lab.appendChild(input); lab.appendChild(span); ctl.appendChild(lab); controls.appendChild(ctl);
        input.addEventListener("change", function () { if (o.on) o.on(input.checked); S.requestDraw(); });
        return { input: input, value: function () { return input.checked; },
          set: function (b) { input.checked = b; if (o.on) o.on(b); S.requestDraw(); } };
      },
      select: function (o) {
        var ctl = el("div", "ctl");
        var name = el("label"); name.setAttribute("data-i18n", o.labelKey);
        var sel = el("select");
        o.options.forEach(function (op) {
          var opt = el("option"); opt.value = op.v;
          if (op.labelKey) { opt.setAttribute("data-i18n", op.labelKey); opt.textContent = I18N.t(op.labelKey); }
          else opt.textContent = op.label;
          sel.appendChild(opt);
        });
        sel.value = o.value;
        ctl.appendChild(name); ctl.appendChild(sel); controls.appendChild(ctl);
        sel.addEventListener("change", function () { if (o.on) o.on(sel.value); S.requestDraw(); });
        return { input: sel, value: function () { return sel.value; },
          set: function (v) { sel.value = v; if (o.on) o.on(v); S.requestDraw(); } };
      },
      button: function (o) {
        var b = el("button", "btn" + (o.primary ? " primary" : ""));
        b.type = "button";
        if (o.labelKey) b.setAttribute("data-i18n", o.labelKey); else b.textContent = o.label || "";
        b.addEventListener("click", function () { if (o.on) o.on(b); });
        // group consecutive buttons into a row
        var last = controls.lastElementChild;
        if (last && last.classList && last.classList.contains("btn-row")) last.appendChild(b);
        else { var row = el("div", "btn-row"); row.appendChild(b); controls.appendChild(row); }
        return b;
      },
      readout: function (o) {
        var grid = ensureReadouts();
        var r = el("div", "readout");
        var k = el("div", "k"); k.setAttribute("data-i18n", o.labelKey);
        var v = el("div", "v"); v.textContent = "–";
        r.appendChild(k); r.appendChild(v); grid.appendChild(r);
        var cur = null;                  // (only a changed text touches the page)
        return function (text) { if (text !== cur) { cur = text; v.textContent = text; } };
      },
      loop: function (step) {
        var raf = null, last = 0;
        var api = {
          playing: false,
          play: function () {
            if (api.playing) return; api.playing = true; playing++; last = 0;
            raf = requestAnimationFrame(function f(ts) {
              if (!api.playing) return;
              if (!last) last = ts;
              var dt = Math.min((ts - last) / 1000, 0.05); last = ts;
              try { step(dt); if (drawFn) drawFn(); }
              catch (e) { api.pause(); throw e; }      // (a dead loop must not keep requestDraw() off)
              raf = requestAnimationFrame(f);
            });
          },
          pause: function () {
            if (api.playing) playing--;
            api.playing = false; if (raf) cancelAnimationFrame(raf);
          },
          toggle: function () { api.playing ? api.pause() : api.play(); }
        };
        return api;
      },
      playPause: function (loop) {
        var b = el("button", "btn primary");
        b.type = "button";
        function sync() { b.textContent = loop.playing ? I18N.t("sim.pause") : I18N.t("sim.play"); }
        b.addEventListener("click", function () { loop.toggle(); sync(); });
        refreshers.push(sync); sync();
        var row = el("div", "btn-row"); row.appendChild(b); controls.appendChild(row);
        return { el: b, sync: sync };
      },
      refreshers: refreshers
    };

    // language change -> re-apply text, re-run formatters, redraw
    window.addEventListener("langchange", function () {
      refreshers.forEach(function (fn) { fn(); });
      S.requestDraw();
    });

    cfg.build(S);
    refreshers.forEach(function (fn) { fn(); });
    I18N.apply(document);
    S.requestDraw();
  }

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function round(v) { return Math.round(v * 100) / 100; }

  /* A slider whose two ends are the same place. The browser's own dragging stops at the ends, so the mouse is
     followed here. (A finger keeps the browser's.) */
  function goRound(input) {
    var min = +input.min, span = input.max - min, HANDLE = 16, grab = null;
    function along(ev) {                                          // 0 .. 1 from one end of the track to the other
      var r = input.getBoundingClientRect();
      return (ev.clientX - r.left - HANDLE / 2) / (r.width - HANDLE);
    }
    function put(u) {
      var was = input.value;
      input.value = min + (u - Math.floor(u)) * span;
      if (input.value !== was) input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    function own(ev) { return ev.pointerType !== "touch" && ev.button === 0 && !input.disabled; }
    input.addEventListener("pointerdown", function (ev) {
      if (!own(ev)) return;
      var off = along(ev) - (input.value - min) / span;
      grab = Math.abs(off) * (input.offsetWidth - HANDLE) <= HANDLE / 2 ? off : 0;   // (the handle doesn't jump when it is taken)
      input.setPointerCapture(ev.pointerId);
      if (!grab) put(along(ev));
    });
    input.addEventListener("mousedown", function (ev) { if (grab !== null) { ev.preventDefault(); input.focus(); } });
    input.addEventListener("pointermove", function (ev) { if (grab !== null) put(along(ev) - grab); });
    ["pointerup", "pointercancel"].forEach(function (k) { input.addEventListener(k, function () { grab = null; }); });
    input.addEventListener("keydown", function (ev) {
      var by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key], u = (input.value - min) / span;
      if (!by || (by > 0 ? u < 1 : u > 0)) return;
      ev.preventDefault();
      put(by * input.step / span);
    });
  }

  /* What a learner typed, as a number. Flash adds up the digits, each divided by its power of ten; the sum can
     land a hair above or below the number, which decides where half a step goes: with two decimals 0.145 gives
     0.15 and 0.035 gives 0.03. */
  function typedNumber(text) {
    var m = /^([+\-]?)(\d*)\.?(\d*)$/.exec(text), sum = 0;
    if (!m || !(m[2] + m[3])) return parseFloat(text);            // (with an exponent, or not a number)
    (m[2] + m[3]).split("").forEach(function (digit, i) {
      var power = m[2].length - 1 - i;
      sum += power < 0 ? digit / Math.pow(10, -power) : digit * Math.pow(10, power);
    });
    return m[1] === "-" ? -sum : sum;
  }

  /* A slider's value as a box to type in, like the Originals' Standard Slider v6. Enter or leaving the box puts
     the number in, Esc or taking hold of the slider puts the old one back. A number beyond the slider's ends
     gives the end. The slider's option `typed` says how a number is read:
       digits: 2     it is rounded to 2 decimals, or
       sig: 3        to 3 significant digits
       from: fn      the position on the slider it belongs to, where the two differ: on a logarithmic slider the
                     position is the number's logarithm. Return NaN for a number that means nothing.
       read: fn      the number that a text means, where it isn't written as one, such as the time 12:30. Return NaN
                     for a text that means nothing.
       text: fn      what stands in the box, given the position. Without it the box holds the number that the
                     text from `format` starts with, and what follows it, such as a unit, stands beside the box.
     The slider stops only at its steps, but a typed number is kept as it is: value() and on() give its own
     position. */
  function typedBox(S, o, input, val, fmt, refreshers) {
    var how = o.typed, min = +input.min, max = +input.max, pos = parseFloat(input.value), typing = false;
    var box = el("input", "typed"), after = el("span");
    if (typeof o.value === "number") pos = o.value;
    box.type = "text"; box.autocomplete = "off"; box.maxLength = 12;
    box.inputMode = how.read || min < 0 && !how.from ? "text" : "decimal";    // (a phone's number pad may have no minus)
    [box, input].forEach(function (e) { e.setAttribute("data-i18n-attr", "aria-label:" + o.labelKey); });
    val.appendChild(box); val.appendChild(after);

    function refresh() {
      var all = String(fmt(pos)), m = /^([-+\u2212]?\d[\d.,]*(?:e[-+]?\d+)?)([^]*)$/i.exec(all);
      if (!typing) box.value = how.text ? how.text(pos) : m ? m[1] : all;
      after.textContent = m && !how.text ? m[2] : "";
    }
    function rounded(n) {
      if (how.digits != null) return Math.round(n / Math.pow(10, -how.digits)) / Math.pow(10, how.digits);
      if (how.sig && n) {
        var power = 1 + Math.floor(Math.log(Math.abs(n)) / Math.LN10) - how.sig;
        return +(Math.round(n / Math.pow(10, power)) + "e" + power);
      }
      return n;
    }
    function put(p, told) {                                       // (the sim hears of it first: a text may tell of its values)
      pos = Math.min(max, Math.max(min, p));
      if (+input.value !== pos) input.value = pos;
      if (o.on) o.on(told);
      refresh();
      S.requestDraw();
    }
    function still() { typing = false; box.classList.remove("typing"); }
    function enter() {                                            // (not a number: the old one goes in again)
      var n = how.read ? how.read(box.value.trim()) : typedNumber(box.value), p;
      still();
      if (isFinite(n)) { n = rounded(n); p = how.from ? how.from(n) : n; }
      if (p == null || isNaN(p)) refresh(); else { p = Math.min(max, Math.max(min, p)); put(p, p); }
    }
    box.addEventListener("input", function () {
      var clean = how.read ? box.value : box.value.replace(/,/g, ".").replace(/\u2212/g, "-").replace(/[^0-9.Ee+\-]/g, "");
      if (clean !== box.value) box.value = clean;
      typing = true; box.classList.add("typing");
    });
    box.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && typing) enter();
      else if (ev.key === "Escape") { still(); refresh(); }
    });
    box.addEventListener("blur", function (ev) {
      if (!typing) return;
      if (ev.relatedTarget === input) { still(); refresh(); } else enter();
    });
    input.addEventListener("input", function () { still(); put(+input.value, +input.value); });
    if (o.cyclic) goRound(input);
    new MutationObserver(function () { box.disabled = input.disabled; })
      .observe(input, { attributes: true, attributeFilter: ["disabled"] });

    refreshers.push(refresh); refresh();
    return { input: input, value: function () { return pos; },
      set: function (v) { put(+v, parseFloat(v)); } };
  }

  return { create: create };
})();
