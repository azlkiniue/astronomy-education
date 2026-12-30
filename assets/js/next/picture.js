/* The Next-gen framework, second part: a picture. The canvas draws the shapes. Every word and every touch area is HTML
   laid over it and moved in the same frame, so the two never come apart.
   A sim draws through `pic`, which next.d.ts describes. The page hands in what a picture needs from it: a Host, in inner.d.ts. */
"use strict";
(() => {
  const { clamp, colour, fit } = Next._, TAU = Math.PI * 2;
  /** The smallest touch area, in px at normal size (S40). */
  const TOUCH = 44;
  /** How fast something glides: the part of the way that is left shrinks by a factor e in 1/GLIDE seconds. */
  const GLIDE = 11;
  /** The fastest a name goes round its thing, in px in a second: slow enough for an eye to follow. */
  const WALK = 260;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /** @type {typeof Next._.el} */
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const calm = () => reduced.matches || document.hidden;
  const root = new URL("../../../", /** @type {HTMLScriptElement} */ (document.currentScript).src).href;

  /* ---------------------------------------------------------------- photographs */

  /** @type {Map<string, HTMLImageElement>} */
  const photos = new Map();
  /** @type {Set<() => void>} */
  const redraws = new Set();
  /** @type {typeof Next._.photo} */
  function photo(path) {
    let image = photos.get(path);
    if (!image) {
      photos.set(path, image = new Image());
      image.onload = () => redraws.forEach(f => f());
      image.src = path.startsWith("data:") ? path : root + path;
    }
    return image.complete && image.naturalWidth ? image : null;
  }

  /* ---------------------------------------------------------------- one picture */

  /** @typedef {{ x: number, y: number, r: number, how: Next.Place, is: Next.Thing<any, any, any> }} Placed */
  /** @typedef {{ w: number, h: number }} Half  half the size of a text, in px */
  /** @typedef {{ x: number, y: number } & Half} Box */
  /** @typedef {{ name: string, html: string, x: number, y: number, r: number, to: number, half: Half }} Name */
  /** @typedef {{ button: HTMLElement, x: number, y: number }} Sign */

  /** @type {typeof Next._.Picture} */
  function Picture(view, host, cls = "") {
    const box = el("div", "pic " + cls), canvas = el("canvas"), over = el("div", "over");
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    canvas.setAttribute("aria-hidden", "true");
    box.append(canvas, over);
    /** @type {{ [name: string]: Next.Thing<any, any, any> }} */
    const things = view.things ?? {};

    /** Where the sim's own units are in px. @type {ReturnType<typeof fit>} */
    let area = null;
    let held = "", drawn = 0, time = 0, holding = { id: -1, letGo() {} };
    /** @type {Map<string, Placed>} */ let placed = new Map();

    /* ---------- the HTML over the canvas: made once, then moved ---------- */

    /** Every piece by its key, with what it shows now. @type {Map<string, { e: HTMLElement, html: string, cls: string }>} */
    const pieces = new Map();
    /** The pieces that this frame uses. The others are hidden. @type {Set<HTMLElement>} */
    let used = new Set();
    /** Puts a text with its middle at (x, y).
     *  @param {string} key @param {string} html @param {number} x @param {number} y @param {string} cls */
    function piece(key, html, x, y, cls) {
      let p = pieces.get(key);
      if (!p) { pieces.set(key, p = { e: el("div"), html: "", cls: "" }); over.append(p.e); }
      if (p.html !== html) p.e.innerHTML = p.html = html;
      if (p.cls !== cls) p.e.className = p.cls = cls;
      p.e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(-50%,-50%)`;
      p.e.hidden = false;
      used.add(p.e);
      return p.e;
    }
    /** Half the size of a text. Measured once for each text, not in every frame. @type {Map<string, Half>} */
    const sizes = new Map();
    /** @param {string} key @param {string} html @param {string} cls @returns {Half} */
    function measure(key, html, cls) {
      const id = [cls, html, pic.u, document.fonts.status].join("|");
      let half = sizes.get(id);
      if (!half) {
        const e = piece(key, html, 0, 0, cls);
        if (sizes.size > 600) sizes.clear();                               // a number that runs would fill it up
        sizes.set(id, half = { w: e.offsetWidth / 2, h: e.offsetHeight / 2 });
      }
      return half;
    }
    /** @param {Box} b @param {number} [gap] */
    const inside = (b, gap = 2) => ({ ...b, x: clamp(b.x, Math.min(b.w + gap, pic.w / 2), Math.max(pic.w - b.w - gap, pic.w / 2)), y: clamp(b.y, b.h + gap, Math.max(pic.h - b.h - gap, b.h + gap)) });

    /* ---------- what the sim draws with ---------- */

    /** @type {Map<string, { x: number, drawn: number }>} */
    const eased = new Map();
    /** The words of this frame. @type {Name[]} */ let names = [];
    /** The "?" signs of this frame. @type {Sign[]} */ let signs = [];
    /** What a name has to keep clear of, apart from things and other names. @type {Box[]} */ let taken = [];
    let labels = 0, step = 0;

    /** @type {{ -readonly [K in keyof Next.Pic]: Next.Pic[K] }} */
    const pic = {
      ctx, w: 0, h: 0, u: 1, k: 1, colour,
      at: (x, y) => area ? { x: area.x + x * area.kx, y: area.y + y * area.ky } : { x, y },
      label(text, x, y, { kind = "name", align = "centre", valign = "middle", colour: c = kind === "axis" ? "quiet" : "ink" } = {}) {
        const key = "label " + labels++, cls = "lab " + kind, half = measure(key, text, cls);
        const b = inside({ x: x + { left: 1, centre: 0, right: -1 }[align] * half.w, y: y + { top: 1, middle: 0, bottom: -1 }[valign] * half.h, ...half }, 0);
        piece(key, text, b.x, b.y, cls).style.color = colour[c];
      },
      ease(name, to) {
        const e = eased.get(name);
        if (!e || calm() || !Number.isFinite(e.x)) { eased.set(name, { x: to, drawn }); return to; }
        if (e.drawn !== drawn) { e.x += (to - e.x) * (1 - Math.exp(-step * GLIDE)); e.drawn = drawn; }
        if (Math.abs(to - e.x) < 1e-3) e.x = to; else host.redraw();
        return e.x;
      },
      place(name, x, y, how = {}) {
        const is = things[name] ?? {}, words = host.words(name), r = how.r ?? 0, { u } = pic;
        placed.set(name, { x, y, r, how, is });
        const cued = !!is.first && host.cueing(), dragged = held === name;
        if (cued || dragged) {
          ctx.save();
          ctx.strokeStyle = colour.ink; ctx.lineWidth = 2 * u;
          ctx.beginPath(); ctx.arc(x, y, r + 5 * u, 0, TAU); ctx.stroke();
          ctx.restore();
        }
        if (host.helping()) {
          if (!words.help) return;
          const away = r < 16 * u ? r + 14 * u : 0, [sx, sy] = how.side ?? [0, 1], l = Math.hypot(sx, sy) || 1;
          signs.push({ button: sign(name), x: x + sx / l * away, y: y + sy / l * away });
        }
        else if (dragged && is.says) bubble(is.says(host.now()), x, y, r);
        else if (cued && words.cue) cue(words.cue, x, y, r);
        else {
          const html = how.name ?? words.name, [sx, sy] = how.side ?? [0, 1];
          if (html) names.push({ name, html, x, y, r, to: Math.atan2(sy, sx), half: measure("name " + name, html, "lab name") });
        }
      }
    };

    /** What a drag changes, above the finger. Without room there it goes beside the finger, never under it (S44).
     *  @param {string} html @param {number} x @param {number} y @param {number} r */
    function bubble(html, x, y, r) {
      const half = measure("bub", html, "lab bub"), away = r + 26 * pic.u, high = y - away - 2 * half.h > 2;
      const side = x > pic.w / 2 ? -1 : 1, b = inside(high ? { x, y: y - away - half.h, ...half } : { x: x + side * (away + half.w), y, ...half }, 4);
      piece("bub", html, b.x, b.y, "lab bub");
    }
    /** The words of the first action, above the thing or else below it. Names keep clear of them.
     *  @param {string} html @param {number} x @param {number} y @param {number} r */
    function cue(html, x, y, r) {
      const half = measure("cue", html, "lab cue"), away = r + 12 * pic.u + half.h, high = y - away - half.h > 2;
      const b = inside({ x, y: high ? y - away : y + away, ...half }, 4);
      piece("cue", html, b.x, b.y, "lab cue");
      taken.push(b);
    }

    /* ---------- names ---------- */

    /** Where each name stands now: how far it is turned from the side the sim asked for. @type {Map<string, { turn: number, goal: number, drawn: number }>} */
    const turns = new Map();
    const TURNS = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI];

    /** The name's box when it is turned that far. @param {Name} n @param {number} turn @returns {Box} */
    function boxAt(n, turn) {
      const c = Math.cos(n.to + turn), s = Math.sin(n.to + turn), away = n.r + 4 * pic.u + Math.abs(c) * n.half.w + Math.abs(s) * n.half.h;
      return inside({ x: n.x + c * away, y: n.y + s * away, ...n.half });
    }
    /** How many px of the box are covered, with `gap` px to spare. @param {Box} b @param {number} gap @param {Box[]} others */
    function covered(b, gap, others) {
      let n = 0;
      for (const p of placed.values()) {
        const x = Math.max(0, Math.abs(p.x - b.x) - b.w), y = Math.max(0, Math.abs(p.y - b.y) - b.h);
        n += Math.max(0, p.r + gap - Math.hypot(x, y));
      }
      for (const o of others) n += Math.max(0, Math.min(o.w + b.w + gap - Math.abs(o.x - b.x), o.h + b.h + gap - Math.abs(o.y - b.y)));
      return n;
    }
    /** A name keeps its place until something covers it, and goes back only when its own side is well clear. It glides
     *  round its thing and never jumps, so the learner's eye can follow it. */
    function writeNames() {
      const done = taken.slice(), { u } = pic;
      for (const n of names) {
        let t = turns.get(n.name);
        const first = !t || t.drawn < drawn - 1;
        if (!t) turns.set(n.name, t = { turn: 0, goal: 0, drawn });
        const now = first ? Infinity : covered(boxAt(n, t.goal), 1, done);
        if (now > 0.5 || t.goal && covered(boxAt(n, 0), 9 * u, done) < 0.5) {
          let least = now - 2 * u;                                          // a change has to be worth it
          for (const turn of TURNS) {
            const c = covered(boxAt(n, turn), first ? 1 : 5 * u, done);
            if (c < least) { least = c; t.goal = turn; }
            if (c < 0.5) break;
          }
        }
        // the short way round
        const left = Next.mod(t.goal - t.turn + Math.PI, TAU) - Math.PI;
        if (first || calm() || Math.abs(left) < 0.01) t.turn = t.goal; else {
          const most = step * WALK * u / (n.r + n.half.w);
          t.turn += clamp(left * (1 - Math.exp(-step * GLIDE)), -most, most);
          host.redraw();
        }
        t.drawn = drawn;
        const b = boxAt(n, t.turn);
        piece("name " + n.name, n.html, b.x, b.y, "lab name");
        done.push(b);
      }
    }

    /* ---------- help ---------- */

    /** @type {Map<string, HTMLElement>} */
    const buttons = new Map();
    /** @param {string} name */
    function sign(name) {
      let b = buttons.get(name);
      if (!b) { buttons.set(name, b = host.helpButton(name)); b.classList.add("onpic"); over.append(b); }
      b.hidden = false;
      used.add(b);
      return b;
    }
    /** The "?" signs never stand closer together than one touch area. */
    function spreadSigns() {
      const least = TOUCH * pic.u;
      /** @param {Sign} s */
      const keep = s => { s.x = clamp(s.x, least / 2, pic.w - least / 2); s.y = clamp(s.y, least / 2, pic.h - least / 2); };
      signs.forEach(keep);
      for (let i = 0; i < 40; i++) for (const a of signs) for (const b of signs) {
        if (a === b) continue;
        let x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y);
        if (d >= least) continue;
        if (d < 1) { x = 0; y = d = 1; }
        const q = (least - d) / 2 / d;
        a.x -= x * q; a.y -= y * q; b.x += x * q; b.y += y * q;
        keep(a); keep(b);
      }
      for (const { button, x, y } of signs) { button.style.left = Math.round(x) + "px"; button.style.top = Math.round(y) + "px"; }
    }

    /* ---------- touch ---------- */

    /** The touch areas as elements. They catch nothing themselves: they show a check where the areas are. @type {Map<string, HTMLElement>} */
    const areas = new Map();
    /** @param {Placed} p */
    const works = p => !!(p.is.drag || p.is.opens);
    /** @param {Placed} p */
    const reach = p => ({ w: Math.max(TOUCH * pic.u, p.how.w ?? 2 * p.r), h: Math.max(TOUCH * pic.u, p.how.h ?? 2 * p.r) });
    const live = () => !host.locked() && !host.helping();

    function showAreas() {
      for (const [name, p] of placed) {
        if (!works(p)) continue;
        let e = areas.get(name);
        if (!e) { areas.set(name, e = el("div", "hit")); e.dataset.thing = name; e.setAttribute("aria-hidden", "true"); over.append(e); }
        if (!live()) continue;
        const { w, h } = reach(p);
        e.style.cssText = `left:${(p.x - w / 2).toFixed(1)}px;top:${(p.y - h / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
        e.hidden = false;
        used.add(e);
      }
    }

    /** Which thing gets a press: the nearest one in reach, then an orbit, then a thing that can go anywhere.
     *  `off` is where on the thing the finger is. After a jump, the thing is under the finger.
     *  @param {number} x @param {number} y @returns {{ name: string, is: Next.Thing<any, any, any>, off: [number, number], jump: boolean } | null} */
    function nearest(x, y) {
      if (!live()) return null;
      const all = [...placed].filter(([, p]) => works(p));
      let best = null, least = Infinity;
      for (const [name, p] of all) {
        const { w, h } = reach(p), dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
        if (Math.abs(dx) > w / 2 || Math.abs(dy) > h / 2 || d >= least) continue;
        least = d; best = { name, is: p.is, off: /** @type {[number, number]} */ ([dx, dy]), jump: false };
      }
      if (best) return best;
      for (const [name, p] of all) {
        if (!p.how.ring || !p.is.drag) continue;
        const { ring } = p.how, d = Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.r);
        if (d > TOUCH / 2 * pic.u || d >= least) continue;
        least = d; best = { name, is: p.is, off: /** @type {[number, number]} */ ([0, 0]), jump: true };
      }
      if (best) return best;
      const free = all.find(([, p]) => p.how.anywhere && p.is.drag);
      return free ? { name: free[0], is: free[1].is, off: [0, 0], jump: true } : null;
    }

    /** @param {{ clientX: number, clientY: number }} e @returns {[number, number]} */
    const here = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    /** From px to the sim's own units. @param {number} x @param {number} y @returns {[number, number]} */
    const back = (x, y) => area ? [(x - area.x) / area.kx, (y - area.y) / area.ky] : [x, y];
    /** @param {Event} e */
    const onButton = e => !!/** @type {Element} */ (e.target).closest("button");

    // a finger on a thing never scrolls the page; a finger beside it does
    over.addEventListener("touchstart", e => { if (held || !onButton(e) && nearest(...here(e.changedTouches[0]))) e.preventDefault(); }, { passive: false });
    over.addEventListener("pointermove", e => {
      if (held || e.pointerType !== "mouse") return;
      const n = nearest(...here(e));
      over.style.cursor = !n ? "" : n.is.drag ? "grab" : "pointer";
    });
    over.addEventListener("pointerdown", e => {
      if (e.button || onButton(e)) return;
      if (held && e.pointerId === holding.id) holding.letGo();        // the same finger is down again, so its "up" got lost
      if (held) return;
      const n = nearest(...here(e));
      if (!n) return;
      e.preventDefault();
      over.setPointerCapture(e.pointerId);
      const { name, is, off } = n, [x0, y0] = here(e);
      let moved = false;
      /** What the drag changes with the finger there. @param {number} x @param {number} y */
      const to = (x, y) => is.drag?.(...back(x - off[0], y - off[1]), host.now()) ?? {};
      /** @param {PointerEvent} e */
      const drag = e => {
        const [x, y] = here(e);
        if (!is.drag || !moved && !n.jump && Math.hypot(x - x0, y - y0) < 4) return;
        moved = true;
        host.change(to(x, y));
      };
      /** @param {PointerEvent} e */
      const move = e => { if (e.pointerId === id) drag(e); };
      const ends = /** @type {const} */ (["pointerup", "pointercancel", "lostpointercapture"]);
      const letGo = () => {
        over.removeEventListener("pointermove", move);
        for (const k of ends) over.removeEventListener(k, end);
        held = ""; over.style.cursor = "";
        if (is.drag) host.held(false);
      };
      /** @param {PointerEvent} e */
      const end = e => {
        if (e.pointerId !== id) return;
        letGo();
        if (!moved && is.opens && e.type === "pointerup") host.open(is.opens, areas.get(name) ?? over);
      };
      const id = e.pointerId;
      over.addEventListener("pointermove", move);
      for (const k of ends) over.addEventListener(k, end);
      holding = { id, letGo };
      if (is.drag) { held = name; over.style.cursor = "grabbing"; host.held(true, to(x0, y0)); }
      if (n.jump) drag(e);
    });
    // with help open, a press anywhere in the picture goes to the nearest "?"
    over.addEventListener("click", e => {
      if (!host.helping() || onButton(e)) return;
      const [x, y] = here(e), near = signs.map(s => ({ s, d: Math.hypot(s.x - x, s.y - y) })).sort((a, b) => a.d - b.d)[0];
      if (near && near.d < 2 * TOUCH * pic.u) { e.stopPropagation(); near.s.button.click(); }
    });

    /* ---------- one frame ---------- */

    function frame() {
      pic.w = box.clientWidth; pic.h = box.clientHeight;
      if (pic.w < 20 || pic.h < 20) return;
      const now = performance.now(), sharp = Math.min(devicePixelRatio || 1, 3), w = Math.round(pic.w * sharp), h = Math.round(pic.h * sharp);
      step = Math.min(0.05, (now - time) / 1000); time = now; drawn++;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
      ctx.clearRect(0, 0, pic.w, pic.h);
      pic.u = unit();
      area = fit(view, pic.w, pic.h, pic.u);
      pic.k = area?.k ?? 1;
      placed = new Map(); used = new Set(); names = []; signs = []; taken = []; labels = 0;
      view.draw(pic, host.now());
      writeNames(); spreadSigns(); showAreas();
      for (const e of [...[...pieces.values()].map(p => p.e), ...buttons.values(), ...areas.values()]) if (!used.has(e)) e.hidden = true;
    }

    redraws.add(host.redraw);
    new ResizeObserver(() => host.redraw()).observe(box);
    return { root: box, pic, frame };
  }

  Object.assign(Next._, { el, root, unit, calm, photo, Picture });
})();
