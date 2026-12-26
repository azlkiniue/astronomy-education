/* PROTOTYPE, throwaway. Map ticket "What does a Next-gen sim page look like?"
   What the three layouts share: settings from the address, words, numbers, maths, pictures, controls, help.
   None of this is production code; the real framework is a ticket of its own. */
"use strict";
window.__errs = []; addEventListener("error", e => __errs.push(e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno));   // read by the side-by-side page
const P = (() => {
  const q = new URLSearchParams(location.search || location.hash.slice(1));
  const opt = {
    variant: (q.get("variant") || "D").toUpperCase(), sim: q.get("sim") || "gravalgebra", title: q.get("title") || "",
    state: q.get("state") || "", bar: q.get("bar") !== "0"
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- words and numbers ---------- */
  let lang = q.get("lang");
  try { lang = lang || localStorage.getItem("lang"); } catch (e) { /* no storage from disk: fine */ }
  if (lang !== "id" && lang !== "en") lang = (navigator.language || "en").toLowerCase().startsWith("id") ? "id" : "en";
  const dict = { en: {}, id: {} };
  const words = o => { for (const l in o) Object.assign(dict[l], o[l]); };
  const t = (k, v) => { let s = dict[lang][k] ?? dict.en[k] ?? k; if (v) for (const n in v) s = s.replaceAll("{" + n + "}", v[n]); return s; };
  const sign = s => /[1-9]/.test(s) ? s.replace("-", "−") : s.replace("-", "");       // a real minus sign, and never "−0"
  const nf = (v, digits = 4) => sign(v.toLocaleString(lang === "id" ? "id-ID" : "en-US", { maximumSignificantDigits: digits }));
  const fixed = (v, d) => sign(v.toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  // a typed number is read the way the page writes it: "1,5" in Indonesian, "1.5" in English
  const readNum = s => { s = String(s).trim().replace("−", "-"); s = lang === "id" ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""); return s === "" || isNaN(+s) ? null : +s; };

  /* ---------- everything on the page follows one state ---------- */
  const subs = [];
  const live = f => { subs.push(f); f(); return f; };
  const update = () => subs.forEach(f => f());
  const setLang = l => { lang = l; document.documentElement.lang = l; try { localStorage.setItem("lang", l); } catch (e) { } update(); };

  /* ---------- small DOM helpers ---------- */
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const say = (node, f) => { live(() => { const s = f(); if (node.__s !== s) node.innerHTML = node.__s = s; }); return node; };
  const add = (parent, ...kids) => { kids.flat().forEach(k => k && parent.append(k)); return parent; };
  const btn = (cls, f, on) => { const b = el("button", cls); b.type = "button"; if (f) say(b, f); if (on) b.addEventListener("click", on); return b; };

  /* ---------- maths, set in HTML ---------- */
  const v = s => `<i class="v">${s}</i>`, sub = n => `<sub>${n}</sub>`, sup = n => `<sup>${n}</sup>`;
  const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  const small = (n, d) => `<span class="sf"><b>${n}</b><b>${d}</b></span>`;     // a stacked fraction the size of a digit
  const M1 = v("M") + sub(1), M2 = v("M") + sub(2), R = v("R");

  const helping = () => document.body.classList.contains("helping");
  /* ---------- a picture: canvas for shapes, HTML over it for words and touch areas ---------- */
  function Pic(cls, draw) {
    const root = el("div", "pic " + cls), cv = el("canvas"), over = el("div", "over"), ctx = cv.getContext("2d");
    cv.setAttribute("aria-hidden", "true"); add(root, cv, over);
    const pool = new Map(); let seen = new Set();
    const p = {
      root, ctx, w: 0, h: 0, u: 1,
      put(id, html, x, y, cls, ax = .5, ay = .5) {               // a label, held at (x, y) by the point (ax, ay) of its own box
        let e = pool.get(id); if (!e) { e = el("div"); over.append(e); pool.set(id, e); }
        seen.add(id); if (e.__s !== html) e.innerHTML = e.__s = html;
        e.className = "lab " + (cls || ""); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${-ax * 100}%,${-ay * 100}%)`;
        e.hidden = false; return e;
      },
      hit(id, x, y, w, h, make) {                                // a touch area, at least 44 × 44
        let e = pool.get(id); if (!e) { e = make(); e.classList.add("hit"); over.append(e); pool.set(id, e); }
        seen.add(id); w = Math.max(44, w); h = Math.max(44, h);
        e.style.cssText = `left:${(x - w / 2).toFixed(1)}px;top:${(y - h / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
        e.hidden = false; return e;
      },
      mark(id, key, x, y) {                                      // a "?" on a part of the picture, only while help is on
        if (!helping()) return; let e = pool.get(id); if (!e) { e = helpButton(key, "hm onpic"); over.append(e); pool.set(id, e); }
        seen.add(id); e.style.left = x.toFixed(1) + "px"; e.style.top = y.toFixed(1) + "px"; e.hidden = false;
      },
      draw() {
        if (p.w < 40 || p.h < 40) return;
        const d = Math.min(devicePixelRatio || 1, 3), W = Math.round(p.w * d), H = Math.round(p.h * d);
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, p.w, p.h);
        p.u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
        seen = new Set(); draw(p); pool.forEach((e, id) => { if (!seen.has(id)) e.hidden = true; });
      }
    };
    const fit = () => { p.w = root.clientWidth; p.h = root.clientHeight; p.draw(); }; new ResizeObserver(() => requestAnimationFrame(fit)).observe(root);
    subs.push(p.draw);
    return p;
  }
  // press, move, let go; the page never scrolls while a finger is on it
  function drag(e, on) {
    e.style.touchAction = "none";
    e.addEventListener("pointerdown", ev => {
      ev.preventDefault(); e.setPointerCapture(ev.pointerId); let moved = false; const x0 = ev.clientX, y0 = ev.clientY;
      on.down && on.down(ev);
      const mv = m => { if (!moved && Math.hypot(m.clientX - x0, m.clientY - y0) < 4) return; moved = true; on.move && on.move(m); };
      const up = m => { e.removeEventListener("pointermove", mv); e.removeEventListener("pointerup", up); e.removeEventListener("pointercancel", up); on.up && on.up(m, moved); };
      e.addEventListener("pointermove", mv); e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up);
    });
  }

  /* ---------- controls ---------- */
  let uid = 0;
  // every value on show: five cells for five values
  function choice({ name, cls, options, get, set, off }) {
    const box = el("div", "choice " + (cls || "")), id = "c" + (++uid);
    box.setAttribute("role", "radiogroup"); live(() => box.setAttribute("aria-label", name().replace(/<[^>]+>/g, "")));
    options.forEach((o, i) => {
      const l = el("label"), r = el("input"), s = el("span");
      r.type = "radio"; r.name = id; r.value = i; say(s, () => o.html ? o.html() : o); add(l, r, s); add(box, l);
      r.addEventListener("change", () => set(i));
      live(() => { r.checked = get() === i; r.disabled = !!(off && off()); if (o.say) r.setAttribute("aria-label", o.say()); });
    });
    return box;
  }
  // a slider with its range written at both ends and a box that takes a typed number; log: true spreads small and large values evenly
  function slider({ name, unit, min, max, step, digits = 0, show, log, get, set, cls, mark }) {
    const out = show || (x => fixed(x, digits)), to = x => log ? Math.log10(x) : x, from = x => log ? 10 ** x : x;
    const box = el("div", "slide " + (cls || "")), r = el("input"), n = el("input"), lo = el("span", "lo"), hi = el("span", "hi");
    r.type = "range"; r.min = to(min); r.max = to(max); r.step = log ? .001 : step; n.type = "text"; n.inputMode = "decimal"; n.autocomplete = "off";
    live(() => {
      r.value = to(get()); r.setAttribute("aria-label", name()); r.setAttribute("aria-valuetext", out(get())); n.setAttribute("aria-label", name());
      if (document.activeElement !== n) n.value = out(get());
      lo.textContent = out(min); hi.textContent = out(max); n.style.minWidth = Math.max(out(min).length, out(max).length) * .58 + .95 + "rem";
      r.style.setProperty("--p", (to(get()) - to(min)) / (to(max) - to(min)) * 100 + "%");
    });
    r.addEventListener("input", () => set(from(+r.value)));
    if (log) r.addEventListener("keydown", e => {                 // a key press always changes the number on show, however it is rounded
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault();
      const x = get(), was = out(x); for (let i = 1; i < 500; i++) { const y = Math.min(max, Math.max(min, from(to(x) + d * i * .002))); if (out(y) !== was || y === min || y === max) return set(y); }
    });
    const take = () => { const x = readNum(n.value); if (x != null) set(Math.min(max, Math.max(min, x))); n.value = out(get()); };
    n.addEventListener("change", take); n.addEventListener("keydown", e => { if (e.key === "Enter") { take(); n.blur(); } });
    const row = el("div", "slide-row"); const f = el("label", "typed"); add(f, n, unit ? say(el("span"), unit) : null);
    add(row, mark ? el("span", "dir", mark) : null, lo, r, hi); add(box, row, f);
    return box;
  }
  // a list to pick from, for more choices than fit as cells
  function list({ name, groups, get, set }) {
    const box = el("div", "list"), s = el("select"), row = ([v, n]) => `<option value="${v}">${n}</option>`;
    live(() => { s.setAttribute("aria-label", name()); const h = groups().map(([g, o]) => g ? `<optgroup label="${g}">${o.map(row).join("")}</optgroup>` : o.map(row).join("")).join(""); if (s.__h !== h) s.innerHTML = s.__h = h; s.value = get(); });
    s.addEventListener("change", () => set(s.value)); add(box, s, el("span", "chev", icon.down)); return box;
  }
  function toggle({ name, get, set }) {
    const l = el("label", "toggle"), i = el("input"), s = el("span", "track"), n = say(el("span", "tname"), name);
    i.type = "checkbox"; i.setAttribute("role", "switch"); i.addEventListener("change", () => set(i.checked)); live(() => { i.checked = get(); });
    add(l, i, s, n); return l;
  }

  /* ---------- things that open beside what was pressed: the value picker and the help ---------- */
  let pop = null;
  function closePop(focus) { if (!pop) return; const p = pop; pop = null; p.box.remove(); p.from.setAttribute("aria-expanded", "false"); if (focus) p.from.focus(); }
  function openPop(from, cls, fill, above, part) {
    const again = pop && pop.from === from; closePop(); if (again) return null;
    const box = el("div", "pop " + cls); fill(box); document.body.append(box);
    from.setAttribute("aria-expanded", "true"); pop = { box, from };
    const f = from.getBoundingClientRect(), o = (part || from).getBoundingClientRect(), a = { left: f.left, width: f.width, top: Math.min(f.top, o.top), bottom: Math.max(f.bottom, o.bottom) }, b = box.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
    const x = Math.max(10, Math.min(vw - b.width - 10, a.left + a.width / 2 - b.width / 2));
    let y = above ? a.top - b.height - 12 : a.bottom + 12, up = !!above;
    if (!above && y + b.height > vh - 10) { y = a.top - b.height - 12; up = true; } if (up && y < 6) { y = a.bottom + 12; up = false; }
    box.style.left = x + "px"; box.style.top = y + "px"; box.style.setProperty("--tail", (a.left + a.width / 2 - x) + "px"); box.classList.toggle("up", up);
    return box;
  }
  addEventListener("pointerdown", e => { if (pop && !pop.box.contains(e.target) && !pop.from.contains(e.target)) closePop(); }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") closePop(true); });
  addEventListener("scroll", () => closePop(), { passive: true, capture: true }); addEventListener("resize", () => closePop());
  function helpButton(textKey, cls, part) {
    const b = btn("help " + (cls || ""), () => `<span aria-hidden="true">?</span>`, () => openPop(b, "note", x => { x.innerHTML = `<p>${t(textKey)}</p>`; }, false, part && part()));
    live(() => b.setAttribute("aria-label", t("help"))); b.dataset.help = textKey; return b;
  }

  /* ---------- the parts of the page every layout places for itself ---------- */
  words({
    en: { site: "Astronomy Education", back: "All simulations", topics: "Topics", all: "All 126", next: "Next-gen", rebuild: "Rebuild", original: "Original (Flash)", version: "Version", lang: "Language",
      full: "Full screen", unfull: "Leave full screen", reset: "Reset", help: "Help", about: "About this simulation", menu: "More", numbers: "Numbers", controls: "Controls", challenges: "Challenges", explore: "Explore", close: "Close",
      play: "Play", pause: "Pause", foot: "Educational recreation inspired by the UNL Astronomy Education Group (NAAP & ClassAction). Not affiliated with UNL." },
    id: { site: "Astronomy Education", back: "Semua simulasi", topics: "Topik", all: "Semua 126", next: "Baru", rebuild: "Lama", original: "Awal (Flash)", version: "Versi", lang: "Bahasa",
      full: "Layar penuh", unfull: "Keluar dari layar penuh", reset: "Setel ulang", help: "Bantuan", about: "Tentang simulasi ini", menu: "Lainnya", numbers: "Angka", controls: "Kontrol", challenges: "Tantangan", explore: "Jelajahi", close: "Tutup",
      play: "Putar", pause: "Jeda", foot: "Karya edukatif yang terinspirasi dari UNL Astronomy Education Group (NAAP & ClassAction). Tidak berafiliasi dengan UNL." }
  });
  const icon = {
    full: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
    back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 8 12l6.500 7"/></svg>`,
    more: `<svg viewBox="0 0 24 24" aria-hidden="true" class="dots"><circle cx="5" cy="12" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="19" cy="12" r="1.800"/></svg>`,
    down: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg>`,
    shut: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    reset: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 9A7.500 7.500 0 1 1 4.500 13M5 4.500V9h4.500"/></svg>`,
    play: `<svg viewBox="0 0 24 24" aria-hidden="true" class="solid"><path d="M7 4.500v15l12.500-7.500z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" aria-hidden="true" class="solid"><path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg>`,
    start: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.500v13"/><path d="M18.500 5.500v13L9 12z" fill="currentColor"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3.200" fill="currentColor" stroke="none"/></svg>`,
    across: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>`,
    upDown: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></svg>`,
    stepL: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6 9 12l6 6"/></svg>`, stepR: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`,
    logo: `<svg class="logo" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#ffd166"/><ellipse cx="24" cy="24" rx="21" ry="8" stroke="#6ea8fe" stroke-width="2.500" transform="rotate(-25 24 24)"/><circle cx="42" cy="13" r="2.800" fill="#b692ff"/></svg>`
  };
  const page = {
    versions(cls) {                                              // what it offers is settled (issue 6): the three versions, same tab
      const n = el("nav", "versions " + (cls || "")); live(() => n.setAttribute("aria-label", t("version")));
      const a = (k, href) => { const x = say(el("a"), () => t(k)); if (href) x.href = href; else { x.setAttribute("aria-current", "page"); x.tabIndex = 0; } return x; };
      const slug = opt.sim; add(n, a("next"), a("rebuild", `../sims/${slug}.html`), a("original", `../play.html?a=${slug}`)); return n;
    },
    lang(cls) {
      const g = el("div", "langs " + (cls || "")); g.setAttribute("role", "group"); live(() => g.setAttribute("aria-label", t("lang")));
      ["en", "id"].forEach(l => { const b = btn("", () => l.toUpperCase(), () => setLang(l)); live(() => b.setAttribute("aria-pressed", lang === l)); add(g, b); }); return g;
    },
    back(cls, withWord) { const a = say(el("a", "back " + (cls || "")), () => icon.back + (withWord ? `<span>${t("back")}</span>` : "")); a.href = "../index.html"; live(() => a.setAttribute("aria-label", t("back"))); return a; },
    full(target, cls, withWord) {                                // iPhone's Safari can't put a page in full screen, so there it fills the window
      let on = false;
      const b = btn("full " + (cls || ""), () => icon.full + (withWord ? `<span>${t(on ? "unfull" : "full")}</span>` : ""), async () => {
        on = !on; const T = target();
        try { if (on && T.requestFullscreen) await T.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* fills the window instead */ }
        apply();
      });
      function apply() { document.body.classList.toggle("fs", on); scale(); b.setAttribute("aria-pressed", on); update(); dispatchEvent(new Event("resize")); }
      function scale() { document.documentElement.style.fontSize = on ? Math.max(16, Math.min(34, 16 * Math.min(innerWidth / 1180, innerHeight / 700))) + "px" : ""; }
      addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && on) { on = false; apply(); } }); addEventListener("resize", () => { if (on) scale(); });
      live(() => b.setAttribute("aria-label", t(on ? "unfull" : "full"))); return b;
    },
    about(html, cls) { const d = el("details", "about " + (cls || "")), s = say(el("summary"), () => `<span>${t("about")}</span>` + icon.down); add(d, s, say(el("div", "about-body"), html)); if (opt.state === "about") d.open = true; return d; },
    foot() { return say(el("footer", "foot"), () => t("foot")); }
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  return { opt, calm, words, t, nf, fixed, get lang() { return lang; }, setLang, live, update, el, say, add, btn, v, sub, sup, frac, small, M1, M2, R, Pic, drag, choice, slider, list, toggle, openPop, closePop, helpButton, page, icon, clamp, rgba, get helping() { return helping(); }, get popOpen() { return !!pop; }, sims: {}, variants: {} };
})();
