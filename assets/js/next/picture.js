/* PROTOTYPE. A picture: shapes on a canvas, and over it, in the same frame, every word and touch area in HTML. */
"use strict";
(() => {
  const { clamp } = Next._, C = Next.colour, TAU = Math.PI * 2;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const TOUCH = 44;

  /* page: what the picture needs from the page: now(), words(name), helping(), change(c, thing), held(name|""), open(name, from), helpButton(name) */
  Next._.Picture = function (view, page, cls = "") {
    const root = el("div", "pic " + cls), cv = el("canvas"), over = el("div", "over"), ctx = cv.getContext("2d"), things = view.things || {};
    cv.setAttribute("aria-hidden", "true"); root.append(cv, over);
    const eased = new Map(), calm = matchMedia("(prefers-reduced-motion: reduce)"); let frames = 0; const labels = [], names = [], asks = []; const tags = new Map(), hits = new Map(), marks = new Map(), sizes = new Map(); let used = 0, placed = new Map(), held = "", area = null, seen = new Set();

    const put = (e, html, x, y, cls, ax, ay) => {
      if (e.__s !== html) e.innerHTML = e.__s = html; if (e.__c !== cls) e.className = e.__c = cls;
      e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(${-ax * 100}%,${-ay * 100}%)`; if (e.hidden) e.hidden = false; return e;
    };
    const tag = (key, html, x, y, cls, ax = .5, ay = .5) => { let e = tags.get(key); if (!e) { e = el("div"); over.append(e); tags.set(key, e); } seen.add(e); return put(e, html, x, y, "lab " + cls, ax, ay); };
    const size = (key, html, cls) => {                                                                // measured once for each text, not in every frame
      const id = key + "|" + html + "|" + pic.u + "|" + document.fonts.status; let z = sizes.get(id);
      if (!z) { const e = tag(key, html, -999, -999, cls); z = { w: e.offsetWidth / 2, h: e.offsetHeight / 2 }; sizes.set(id, z); } return z;
    };

    const pic = {
      ctx, w: 0, h: 0, u: 1, k: 1, colour: C,
      at: (x, y) => area ? { x: area.X + x * area.kx, y: area.Y + y * area.ky } : { x, y },
      label(html, x, y, how = {}) {
        let e = labels[used]; if (!e) { e = el("div"); over.append(e); labels.push(e); } used++;
        put(e, html, x, y, "lab " + (how.kind || "name"), { left: 0, centre: .5, right: 1 }[how.align || "centre"], { top: 0, middle: .5, bottom: 1 }[how.valign || "middle"]); e.style.color = C[how.colour || "ink"];
      },
      ease(name, to) {
        let e = eased.get(name); if (!e) eased.set(name, e = { x: to, t: 0 }); if (calm.matches || document.hidden) return e.x = to;
        const t = performance.now(), dt = Math.min(.05, (t - e.t) / 1000 || 0); if (e.t && e.f !== frames) e.x += (to - e.x) * (1 - Math.exp(-dt * 11)); e.t = t; e.f = frames;
        if (Math.abs(to - e.x) < 1e-3) { e.x = to; e.t = 0; } else page.redraw(); if (!e.t && e.x !== to) e.t = t; return e.x;
      },
      place(name, x, y, how = {}) {
        const t = things[name] || {}, now = page.now(), words = page.words(name), u = pic.u, r = how.r || 0, side = how.side || [0, 1], l = Math.hypot(...side) || 1, dx = side[0] / l, dy = side[1] / l;
        placed.set(name, { x, y, r, how, t });
        const cue = t.first && page.cueing(), isHeld = held === name;
        if (cue || isHeld) { ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(x, y, r + 5 * u, 0, TAU); ctx.stroke(); ctx.restore(); }
        if (isHeld && t.says) { const s = t.says(now), z = size("bub", s, "bub"); tag("bub", s, clamp(x, z.w + 4, pic.w - z.w - 4), Math.max(2 * z.h + 2, y - r - 26 * u), "bub", .5, 1); }
        else if (page.helping()) {
          if (!words.help) return; let b = marks.get(name); if (!b) { b = page.helpButton(name, "hm onpic"); over.append(b); marks.set(name, b); }
          const q = r < 16 * u ? r + 14 * u : 0; seen.add(b); b.hidden = false; asks.push({ b, x: x + dx * q, y: y + dy * q });
        } else if (cue) { const z = size("cue", words.cue, "cue"); tag("cue", words.cue, clamp(x, z.w + 4, pic.w - z.w - 4), Math.max(2 * z.h + 2, y - r - 12 * u), "cue", .5, 1); }
        else {
          const s = how.name ?? words.name; if (s) names.push({ key: "n:" + name, name, s, x, y, r, to: Math.atan2(dy, dx), z: size("n:" + name, s, "name") });
        }
      },
      /* called by the page, once a frame */
      frame() {
        pic.w = root.clientWidth; pic.h = root.clientHeight; if (pic.w < 20 || pic.h < 20) return;
        const d = Math.min(devicePixelRatio || 1, 3), W = Math.round(pic.w * d), H = Math.round(pic.h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, pic.w, pic.h); pic.u = unit();
        if (view.area && view.area.stretch) { const { x: [x0, x1], y: [y0, y1], inset } = view.area, [t, r, b, l] = inset ? inset(pic.w, pic.h, pic.u) : [0, 0, 0, 0], kx = (pic.w - l - r) / (x1 - x0), ky = (pic.h - t - b) / (y1 - y0); area = { kx, ky, X: l - x0 * kx, Y: t - y0 * ky }; pic.k = Math.min(Math.abs(kx), Math.abs(ky)); }
        else if (view.area) { const { x: [x0, x1], y: [y0, y1] } = view.area, k = Math.min(pic.w / Math.abs(x1 - x0), pic.h / Math.abs(y1 - y0)), kx = k * Math.sign(x1 - x0), ky = k * Math.sign(y1 - y0); area = { kx, ky, X: pic.w / 2 - (x0 + x1) / 2 * kx, Y: pic.h / 2 - (y0 + y1) / 2 * ky }; pic.k = k; }
        frames++; used = 0; placed = new Map(); seen = new Set(); names.length = asks.length = 0; view.draw(pic, page.now()); write(); spread();
        for (let i = used; i < labels.length; i++) labels[i].hidden = true;
        for (const e of [...tags.values(), ...marks.values()]) if (!seen.has(e)) e.hidden = true;
        const live = !page.locked() && !page.helping();
        for (const [name, p] of placed) if (p.t.drag || p.t.opens) {
          let e = hits.get(name); if (!e) { e = el("div", "hit"); e.dataset.thing = name; e.setAttribute("aria-hidden", "true"); over.append(e); hits.set(name, e); }
          const b = box(p); e.hidden = !live; e.style.cssText = `left:${(p.x - b.w / 2).toFixed(1)}px;top:${(p.y - b.h / 2).toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px`;
        }
        hits.forEach((e, name) => { if (!placed.has(name)) e.hidden = true; });
      }
    };
    /* names: each on the side the sim asked for, or the nearest side where it covers no other thing and no other name */
    function write() {
      const done = [], u = pic.u;
      for (const n of names) {
        let best = null;
        for (const turn of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) {
          const c = Math.cos(n.to + turn), d = Math.sin(n.to + turn), q = n.r + 4 * u + Math.abs(c) * n.z.w + Math.abs(d) * n.z.h, a = clamp(n.x + c * q, n.z.w + 2, pic.w - n.z.w - 2), b = clamp(n.y + d * q, n.z.h + 1, pic.h - n.z.h - 1); let hit = 0;
          for (const [, p] of placed) { const gx = Math.max(0, Math.abs(p.x - a) - n.z.w), gy = Math.max(0, Math.abs(p.y - b) - n.z.h); hit += Math.max(0, p.r + 1 - Math.hypot(gx, gy)); }
          for (const o of done) hit += Math.max(0, Math.min(o.z.w + n.z.w - Math.abs(o.a - a), o.z.h + n.z.h - Math.abs(o.b - b)));
          if (!best || hit < best.hit - .5) best = { hit, a, b }; if (hit < .5) break;
        }
        done.push({ ...n, ...best }); tag(n.key, n.s, best.a, best.b, "name");
      }
    }
    /* the "?" signs: never closer together than one touch area */
    function spread() {
      const m = TOUCH * pic.u, keep = q => { q.x = clamp(q.x, m / 2, pic.w - m / 2); q.y = clamp(q.y, m / 2, pic.h - m / 2); }; asks.forEach(keep);
      for (let i = 0; i < 40; i++) for (const a of asks) for (const b of asks) { if (a === b) continue; let x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y); if (d >= m) continue; if (d < 1) { x = 0; y = d = 1; } const q = (m - d) / 2 / d; a.x -= x * q; a.y -= y * q; b.x += x * q; b.y += y * q; keep(a); keep(b); }
      for (const q of asks) { q.b.style.left = q.x.toFixed(1) + "px"; q.b.style.top = q.y.toFixed(1) + "px"; }
    }
    // with help open, a press anywhere in the picture goes to the nearest "?"
    over.addEventListener("click", e => { if (!page.helping() || e.target.closest("button")) return; const [x, y] = here(e); let n = null, d0 = 2 * TOUCH * pic.u; for (const q of asks) { const d = Math.hypot(q.x - x, q.y - y); if (d < d0) { d0 = d; n = q; } } if (n) { e.stopPropagation(); n.b.click(); } });
    const box = p => ({ w: Math.max(TOUCH * pic.u, p.how.w || 2 * p.r), h: Math.max(TOUCH * pic.u, p.how.h || 2 * p.r) });

    /* which thing gets a touch: the nearest one whose area it is in; then an orbit; then whatever takes the whole picture */
    function nearest(x, y) {
      let best = null, d0 = Infinity; const live = [...placed].filter(([, p]) => p.t.drag || p.t.opens); if (page.locked() || page.helping()) return null;
      for (const [name, p] of live) { const b = box(p), d = Math.hypot(x - p.x, y - p.y); if (Math.abs(x - p.x) <= b.w / 2 && Math.abs(y - p.y) <= b.h / 2 && d < d0) { d0 = d; best = { name, p, off: [x - p.x, y - p.y] }; } }
      if (best) return best;
      for (const [name, p] of live) if (p.how.ring) { const g = p.how.ring, d = Math.abs(Math.hypot(x - g.x, y - g.y) - g.r); if (d <= TOUCH / 2 * pic.u && d < d0) { d0 = d; best = { name, p, off: [0, 0], jump: true }; } }
      if (best) return best;
      for (const [name, p] of live) if (p.how.anywhere) return { name, p, off: [0, 0], jump: true };
      return null;
    }
    const here = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const back = (x, y) => area ? [(x - area.X) / area.kx, (y - area.Y) / area.ky] : [x, y];
    // a finger on a thing never scrolls the page; a finger beside it does
    over.addEventListener("touchstart", e => { if (!e.target.closest("button") && nearest(...here(e.changedTouches[0]))) e.preventDefault(); }, { passive: false });
    over.addEventListener("pointermove", e => { if (!held && e.pointerType === "mouse") { const n = nearest(...here(e)); over.style.cursor = n ? (n.p.t.drag ? "grab" : "pointer") : ""; } });
    over.addEventListener("pointerdown", e => {
      if (e.target.closest("button") || held || e.button) return; const n = nearest(...here(e)); if (!n) return; e.preventDefault(); over.setPointerCapture(e.pointerId);
      const { t } = n.p, [x0, y0] = here(e); let moved = false;
      const go = ev => { const [x, y] = here(ev), c = t.drag(...back(x - n.off[0], y - n.off[1]), page.now()); page.change(c, n.name); };
      if (t.drag) { held = n.name; over.style.cursor = "grabbing"; page.held(n.name); if (n.jump) { moved = true; go(e); } }
      const mv = ev => { if (ev.pointerId !== e.pointerId || !t.drag) return; const [x, y] = here(ev); if (!moved && Math.hypot(x - x0, y - y0) < 4) return; moved = true; go(ev); };
      const up = ev => { if (ev.pointerId !== e.pointerId) return; for (const k of ["pointermove", "pointerup", "pointercancel"]) over.removeEventListener(k, k === "pointermove" ? mv : up); held = ""; over.style.cursor = ""; page.held(""); if (!moved && t.opens && ev.type === "pointerup") page.open(t.opens, hits.get(n.name)); };
      over.addEventListener("pointermove", mv); over.addEventListener("pointerup", up); over.addEventListener("pointercancel", up);
    });
    new ResizeObserver(() => page.redraw()).observe(root);
    return { root, frame: pic.frame, pic, nearest };
  };
  Next._.el = el; Next._.unit = unit;
})();
