/* PROTOTYPE, throwaway. The pilot's content: Three Views Simulator (moonphases). The geometry and the photographs are the
   Original's own, with the four fixes the pilot's ticket lists. New here: the drawing, the words over it, a Moon you can
   drag, and the time bar. What dragging a body should do is for the Family pattern to settle; this only tries it. */
"use strict";
P.sims.moonphases = th => {
  const { el, say, add, btn, live, update, t, Pic, drag, choice, slider, toggle, closePop, clamp, opt, icon } = P, TAU = Math.PI * 2, RAD = Math.PI / 180;
  P.words({
    en: { title: "Three Views Simulator", sun: "Sun", earth: "Earth", moon: "Moon", cueMoon: "Drag the Moon",
      from: "View from", f_earth: "Earth", f_sun: "Sun", f_space: "Space", place: "Your place", across: "Your place, left to right", up: "Your place, bottom to top", speed: "Speed", shownName: "View of Moon",
      view: "View of Moon", v_earth: "from Earth", v_sun: "from Sun", v_space: "from space", hid: "Hidden", day: "Day {x}", time: "Day of the month", restart: "Back to the start",
      n_phase: "Phase", n_lit: "Lit part in view", n_day: "Day of the month", n_year: "Day of the year", of: "{a} of {b}",
      ph0: "New Moon", ph1: "Waxing Crescent", ph2: "First Quarter", ph3: "Waxing Gibbous", ph4: "Full Moon", ph5: "Waning Gibbous", ph6: "Third Quarter", ph7: "Waning Crescent",
      h_sun: "The Sun lights one half of Earth and one half of the Moon at any moment. Sizes and distances here are not to scale.",
      h_earth: "Earth, seen from above its north pole. It goes round the Sun once a year and turns once a day.",
      h_moon: "The Moon goes round Earth in about four weeks. Drag it to move time.",
      h_obs: "This is you, somewhere in space. Drag the eye, or press anywhere in the picture, to look from another place.",
      h_view: "The Moon as it looks from where the pink arrow starts. The dark part is drawn faintly so you can still make it out.",
      h_time: "One trip of the Moon round Earth, 28 days here. Press Play, or drag the knob to any day.",
      h_from: "Where you look from. The pink arrow shows it in the picture. From space, you choose the place yourself.",
      h_place: "Where you are in the picture. The Sun is at 0 and 0.",
      h_speed: "How fast time runs. At 50, the Moon goes round once in about 10 seconds.",
      h_shown: "Hide the view to work out for yourself how the Moon looks, then show it again.",
      h_num: "A phase is a name for how much of the Moon’s lit half you can see. “Waxing” means growing, “waning” means shrinking.",
      aboutText: "<p>Half of the Moon is always lit: the half that faces the Sun. The Moon’s phase is how much of that lit half you can see from where you are.</p><p>From Earth, the view changes all month, because the Moon keeps moving round us. When it is on the Sun’s side, its lit half faces away from us: new moon. When it is on the far side, we see the whole lit half: full moon. Earth’s shadow plays no part. The Moon meets it only in an eclipse.</p><p>From the Sun, the Moon is always full, because the Sun only ever sees what it lights. From a place in space, the same Moon on the same day shows yet another phase.</p><p>Look at the surface too. From Earth you always see the same face, because the Moon turns once on its axis in the time it takes to go round us.</p>" },
    id: { title: "Simulator Tiga Pandangan", sun: "Matahari", earth: "Bumi", moon: "Bulan", cueMoon: "Seret Bulan",
      from: "Dilihat dari", f_earth: "Bumi", f_sun: "Matahari", f_space: "Antariksa", place: "Tempat Anda", across: "Tempat Anda, kiri ke kanan", up: "Tempat Anda, bawah ke atas", speed: "Kecepatan", shownName: "Gambar Bulan",
      view: "Bulan tampak", v_earth: "dari Bumi", v_sun: "dari Matahari", v_space: "dari antariksa", hid: "Tersembunyi", day: "Hari {x}", time: "Hari dalam sebulan", restart: "Kembali ke awal",
      n_phase: "Fase", n_lit: "Bagian terang yang tampak", n_day: "Hari dalam sebulan", n_year: "Hari dalam setahun", of: "{a} dari {b}",
      ph0: "Bulan Baru", ph1: "Sabit Awal", ph2: "Kuartal Pertama", ph3: "Cembung Awal", ph4: "Purnama", ph5: "Cembung Akhir", ph6: "Kuartal Ketiga", ph7: "Sabit Akhir",
      h_sun: "Matahari menyinari separuh Bumi dan separuh Bulan pada setiap saat. Ukuran dan jarak di sini tidak sesuai skala.",
      h_earth: "Bumi dilihat dari atas kutub utara. Bumi mengelilingi Matahari sekali setahun dan berputar sekali sehari.",
      h_moon: "Bulan mengelilingi Bumi dalam waktu sekitar empat minggu. Seret Bulan untuk menggeser waktu.",
      h_obs: "Ini Anda, di suatu tempat di antariksa. Seret matanya, atau tekan di mana saja pada gambar, untuk melihat dari tempat lain.",
      h_view: "Bulan seperti yang terlihat dari pangkal panah merah muda. Bagian gelapnya digambar samar supaya tetap terlihat.",
      h_time: "Satu kali Bulan mengelilingi Bumi, di sini 28 hari. Tekan Putar, atau seret tombol gesernya ke hari mana pun.",
      h_from: "Dari mana Anda melihat. Panah merah muda menunjukkannya pada gambar. Dari antariksa, Anda sendiri yang memilih tempatnya.",
      h_place: "Tempat Anda pada gambar. Matahari berada di 0 dan 0.",
      h_speed: "Seberapa cepat waktu berjalan. Pada 50, Bulan mengelilingi Bumi sekali dalam sekitar 10 detik.",
      h_shown: "Sembunyikan gambarnya untuk menebak sendiri seperti apa Bulan tampak, lalu tampilkan lagi.",
      h_num: "Fase adalah nama untuk seberapa banyak separuh terang Bulan yang tampak. “Awal” berarti sedang membesar, “akhir” berarti sedang mengecil.",
      aboutText: "<p>Separuh Bulan selalu terang, yaitu separuh yang menghadap Matahari. Fase Bulan adalah seberapa banyak bagian terang itu yang tampak dari tempat Anda.</p><p>Dari Bumi, tampilannya berubah sepanjang bulan karena Bulan terus bergerak mengelilingi kita. Saat Bulan berada di sisi Matahari, bagian terangnya membelakangi kita: bulan baru. Saat berada di sisi seberang, seluruh bagian terangnya tampak: purnama. Bayangan Bumi tidak berperan. Bulan hanya memasukinya saat gerhana.</p><p>Dari Matahari, Bulan selalu tampak purnama, karena Matahari hanya melihat bagian yang disinarinya. Dari suatu tempat di antariksa, Bulan yang sama pada hari yang sama menunjukkan fase yang lain lagi.</p><p>Perhatikan juga permukaannya. Dari Bumi Anda selalu melihat wajah yang sama, karena Bulan berputar sekali pada porosnya dalam waktu yang sama dengan sekali mengelilingi kita.</p>" }
  });

  /* ---------- the geometry, in the Original's units: the Sun at (0, 0), y pointing down ---------- */
  const RE = 203, RM = 61, LAP = 28, YEAR = 365, FAR = 280, FROM = ["earth", "sun", "space"], SUN = { x: 0, y: 0 }, mod = (a, n) => ((a % n) + n) % n;
  let m = 0, from = "earth", speed = 50, shown = true, playing = false, touched = false, held = "", obs = { x: 260, y: -260 };
  const earthAt = () => m === 0 ? 0 : (360 - m) * LAP / YEAR - 27.6;                    // degrees; one lap of the Moon carries Earth 27.6
  const sky = () => { const a = earthAt() * RAD, b = a - m * RAD, e = { x: RE * Math.cos(a), y: RE * Math.sin(a) }; return { a, b, e, q: { x: e.x + RM * Math.cos(b), y: e.y + RM * Math.sin(b) } }; };
  const eye = s => from === "earth" ? s.e : from === "sun" ? SUN : obs;
  const angle = (s, o) => mod(Math.atan2(-s.q.y, -s.q.x) - Math.atan2(o.y - s.q.y, o.x - s.q.x), TAU);   // at the Moon, between the Sun and whoever looks
  function seen() {
    const s = sky(); if (from === "earth") return { a: angle(s, s.e), pic: -1 };
    const lon = from === "sun" ? 45 + m : Math.atan2(s.q.y - obs.y, s.q.x - obs.x) / RAD + m + 45;
    return { a: from === "sun" ? 0 : angle(s, obs), pic: mod(Math.round(lon / 360 * 59), 59) };
  }
  const TOL = 12 * 360 / (29.5 * 24), day = () => mod(m, 360) / 360 * LAP;
  function phase() { const p = mod(seen().a / RAD + 180, 360); for (let i = 0; i < 8; i++) { const c = i / 2 * 90; if (i % 2 === 0 && Math.abs(p - c) <= TOL) return i; if (i % 2 && p > (i - 1) * 45 + TOL && p < (i + 1) * 45 - TOL) return i; } return 0; }
  // turn the Moon until it stands in the direction of (x, y); Earth moves along, so go round a few times
  const towards = (x, y) => { for (let i = 0; i < 4; i++) { const s = sky(), d = mod((s.b - Math.atan2(y - s.e.y, x - s.e.x)) / RAD + 180, 360) - 180; m += d / (1 + LAP / YEAR); } };

  /* ---------- the clock ---------- */
  let raf = 0, last = 0;
  function run() { if (raf || !playing) return; last = 0; raf = requestAnimationFrame(function f(ts) { if (!playing) { raf = 0; return; } const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; m += 360 * speed / 510 * dt; update(); raf = requestAnimationFrame(f); }); }
  const play = () => { playing = true; touched = true; run(); update(); }, pause = () => { playing = false; update(); };
  const reset = () => { m = 0; from = "earth"; speed = 50; shown = true; playing = false; touched = false; obs = { x: 260, y: -260 }; G.onreset && G.onreset(); update(); };

  /* ---------- the drawings other sims will share: the Sun, Earth from above its pole, the Moon ---------- */
  const disc = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const night = (ctx, x, y, r, away, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, away - Math.PI / 2, away + Math.PI / 2); ctx.fill(); };
  function drawSun(ctx, x, y, r) { const g = ctx.createRadialGradient(x, y, r * .85, x, y, r * 2.3); g.addColorStop(0, "rgba(255,219,92,.45)"); g.addColorStop(1, "rgba(255,219,92,0)"); disc(ctx, x, y, r * 2.3, g); disc(ctx, x, y, r, "#ffdb5c"); }
  function drawEarth(ctx, x, y, r, spin, away) {
    disc(ctx, x, y, r, "#3f86d0"); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const c = Math.cos(spin), s = Math.sin(spin);
    ctx.beginPath(); EARTH.landPath(ctx, (a, b, z) => ({ x: x + r * (a * c - b * s), y: y - r * (a * s + b * c), z }), r, x, y); ctx.fillStyle = "#a4dc96"; ctx.fill("evenodd");
    night(ctx, x, y, r + 1, away, "rgba(6,10,26,.74)"); ctx.restore(); ctx.strokeStyle = "rgba(170,200,240,.75)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  function drawMoon(ctx, x, y, r, away) { disc(ctx, x, y, r, "#e3e7f0"); night(ctx, x, y, r, away, "#39425c"); ctx.strokeStyle = "rgba(200,208,228,.9)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }

  /* ---------- the Main picture: the Sun in the middle, Earth going round it, the Moon going round Earth ---------- */
  const sizes = {};
  function scene() {
    const p = Pic("scene", p => {
      const { ctx, w, h, u } = p, k = Math.min(w, h) / (2 * 296), X = w / 2, Y = h / 2, at = q => [X + q.x * k, Y + q.y * k], s = sky(), [ex, ey] = at(s.e), [mx, my] = at(s.q), [ox, oy] = at(obs);
      const rs = Math.max(13 * u, 28 * k), re = Math.max(8.5 * u, 19 * k), rm = Math.max(5.5 * u, 9.500 * k), dx = Math.cos(s.b), dy = Math.sin(s.b); p.g = { X, Y, k };
      ctx.strokeStyle = th.rule; ctx.lineWidth = 1.25 * u; for (const [x, y, r] of [[X, Y, RE * k], [ex, ey, RM * k]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
      drawSun(ctx, X, Y, rs); drawEarth(ctx, ex, ey, re, 28 * m * RAD, s.a); drawMoon(ctx, mx, my, rm, Math.atan2(s.q.y, s.q.x));
      // where you look from, and towards what
      const [fx, fy] = at(eye(s)), d = Math.hypot(mx - fx, my - fy), vx = (mx - fx) / d, vy = (my - fy) / d, a0 = from === "space" ? 15 * u : 0, a1 = d - rm - 3 * u, hd = Math.min(9 * u, (a1 - a0) * .5);
      if (a1 > a0 + 4 * u) for (const [c, x] of [["#0b1020", 5.5], [th.goal, 2.5]]) {
        ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = x * u; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(fx + vx * a0, fy + vy * a0); ctx.lineTo(fx + vx * (a1 - hd), fy + vy * (a1 - hd)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx + vx * a1, fy + vy * a1); for (const q of [1, -1]) ctx.lineTo(fx + vx * (a1 - hd) - q * vy * hd * .5, fy + vy * (a1 - hd) + q * vx * hd * .5); ctx.closePath(); ctx.fill(); if (x > 3) ctx.stroke(); if (from !== "space") { ctx.beginPath(); ctx.arc(fx, fy, x * 1.15 * u, 0, TAU); ctx.fill(); }
      }
      // names: Earth's on the side away from the Moon, the Moon's on the side away from Earth, so they never meet
      const tag = (id, txt, x, y, r, dx, dy) => {
        const e = p.put(id, txt, -999, -999, "name"), key = txt + u + document.fonts.status, z = sizes[id] && sizes[id].key === key ? sizes[id] : (sizes[id] = { key, w: e.offsetWidth / 2, h: e.offsetHeight / 2 }), q = r + 4 * u + Math.abs(dx) * z.w + Math.abs(dy) * z.h;
        let a = clamp(x + dx * q, z.w + 2, w - z.w - 2), b = clamp(y + dy * q, z.h + 1, h - z.h - 1); if (Math.abs(a - x) < z.w + r && Math.abs(b - y) < z.h + r) b = y + r + z.h + 2 * u; p.put(id, txt, a, b, "name");
      };
      const cue = !touched && !playing && !held; let lx = dx + vx, ly = dy + vy, l = Math.hypot(lx, ly); if (l < .15) { lx = -dy; ly = dx; l = 1; }
      if (!P.helping) { tag("sun", t("sun"), X, Y, rs, 0, 1); tag("earth", t("earth"), ex, ey, re, -dx, -dy); if (!cue && held !== "moon") tag("moon", t("moon"), mx, my, rm, lx / l, ly / l); }
      if (cue || held === "moon") { ctx.strokeStyle = "#eef2fb"; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(mx, my, rm + 5 * u, 0, TAU); ctx.stroke(); }
      if (held === "moon") p.put("bub", t("day", { x: Math.floor(day()) }), clamp(mx, 34 * u, w - 34 * u), Math.max(26 * u, my - rm - 26 * u), "bub ink", .5, 1);
      if (cue && !P.helping) { const e = p.put("cue", t("cueMoon"), -999, -999, "cue"), hw = e.offsetWidth / 2; p.put("cue", t("cueMoon"), clamp(mx, hw + 4, w - hw - 4), my - rm - 12 * u, "cue", .5, 1); }
      // what help explains
      p.mark("h1", "h_sun", X, Y); p.mark("h2", "h_earth", ex - dx * (re + 14 * u), ey - dy * (re + 14 * u)); p.mark("h3", "h_moon", clamp(mx + dx * (rm + 14 * u), 22 * u, w - 22 * u), my + dy * (rm + 14 * u)); if (from === "space") p.mark("h4", "h_obs", ox, oy);
      // touch areas
      const here = e => { const r = p.root.getBoundingClientRect(); return [(e.clientX - r.left - p.g.X) / p.g.k, (e.clientY - r.top - p.g.Y) / p.g.k]; };
      const mute = b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); return b; }, go = e => { const [x, y] = here(e); obs = { x: clamp(x, -FAR, FAR), y: clamp(y, -FAR, FAR) }; update(); };
      if (from === "space") {
        p.hit("hit-sky", w / 2, h / 2, w, h, () => { const b = mute(btn("skyhit")); drag(b, { down: go, move: go }); return b; });
        p.hit("hit-obs", ox, oy, 44, 44, () => { const b = mute(btn("obs", () => `<span>${icon.eye}</span>`)); drag(b, { move: go }); return b; });
      }
      p.hit("hit-moon", mx, my, 48, 48, () => { const b = mute(btn("moonhit")); drag(b, { down: () => { held = "moon"; closePop(); pause(); }, move: e => { touched = true; towards(...here(e)); update(); }, up: () => { held = ""; update(); } }); return b; });
    });
    return p.root;
  }

  /* ---------- the second view: the Moon as it looks from there ---------- */
  const load = src => { const i = new Image(); i.onload = () => update(); i.src = src; return i; }, near = load("../assets/img/sims/moon-near.jpg"); let film = null;
  const frames = () => film || (film = Array.from({ length: 59 }, (_, i) => load(`../assets/img/sims/moon-seq/${String(i).padStart(2, "0")}.jpg`)));
  function look() {
    const p = Pic("disc", p => {
      const { ctx, w, h, u } = p, r = Math.min(w, h) / 2 - 2 * u, x = w / 2, y = h / 2;
      if (!shown) { ctx.strokeStyle = th.ghost; ctx.lineWidth = 1.5 * u; ctx.setLineDash([5 * u, 5 * u]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); p.put("hid", t("hid"), x, y, "name"); return; }
      const v = seen(), im = v.pic < 0 ? near : frames()[v.pic], [f, cx, cy] = v.pic < 0 ? [.452, .5, .502] : [.466, .503, .5];
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); if (im.complete && im.naturalWidth) { const W = r / f; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, x - cx * W, y - cy * W, W, W); }
      const a = mod(-v.a, TAU), sg = a < Math.PI ? -1 : 1, q = r * Math.cos(a); ctx.fillStyle = "rgba(4,7,16,.74)"; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, sg < 0); ctx.ellipse(x, y, Math.abs(q), r, 0, Math.PI / 2, -Math.PI / 2, sg * q > 0); ctx.fill(); ctx.restore();
    });
    return p.root;
  }

  const pct = x => P.fixed(x * 100, 0) + (P.lang === "id" ? "%" : "%");
  function numbers() { const d = el("dl", "nums");[["n_phase", () => shown ? t("ph" + phase()) : "?"], ["n_lit", () => shown ? pct((1 + Math.cos(seen().a)) / 2) : "?"], ["n_day", () => t("of", { a: P.fixed(day(), 1), b: LAP })], ["n_year", () => t("of", { a: P.fixed(Math.floor(mod(m / 360 * LAP, YEAR)), 0), b: YEAR })]].forEach(([k, f]) => add(d, add(el("div"), say(el("dt"), () => t(k)), say(el("dd"), f)))); return d; }
  const G = {
    id: "moonphases", mode: "explore", quiz: {}, reset, scene, numbers, challenges: [],
    states: [["", "Opening"], ["day", "Another day"], ["play", "Playing"], ["space", "From space"], ["sun", "From the Sun"], ["help", "Help"], ["note", "Help, one note open"], ["numbers", "Numbers"], ["hidden", "View hidden"], ["about", "About"]],
    second: { title: () => t("view"), sub: () => icon.eye + `<span>${t("v_" + from)}</span>`, node: look, help: "h_view" },
    time: { get playing() { return playing; }, play, pause, restart: () => { m = 0; pause(); }, min: 0, max: LAP, step: .25, get: day, set: d => { playing = false; touched = true; m += (d - day()) / LAP * 360; update(); }, name: () => t("time"), label: () => t("day", { x: Math.floor(day()) }), restartName: () => t("restart"), help: "h_time" },
    controls: [
      { id: "from", name: () => t("from"), help: "h_from", node: () => choice({ name: () => t("from"), cls: "words", options: FROM.map(k => ({ html: () => t("f_" + k) })), get: () => FROM.indexOf(from), set: i => { from = FROM[i]; update(); } }) },
      { id: "place", when: () => from === "space", name: () => t("place"), help: "h_place", node: () => add(el("div", "pair"),
        slider({ name: () => t("across"), mark: icon.across, min: -FAR, max: FAR, step: 1, get: () => Math.round(obs.x), set: x => { obs = { x, y: obs.y }; update(); } }),
        slider({ name: () => t("up"), mark: icon.upDown, min: -FAR, max: FAR, step: 1, get: () => Math.round(-obs.y), set: y => { obs = { x: obs.x, y: -y }; update(); } })) },
      { id: "speed", name: () => t("speed"), help: "h_speed", node: () => slider({ name: () => t("speed"), min: 1, max: 100, step: 1, get: () => speed, set: v => { speed = v; update(); } }) },
      { id: "shown", bare: true, help: "h_shown", node: () => toggle({ name: () => t("shownName"), get: () => shown, set: v => { shown = v; update(); } }) }
    ],
    start() { const s = opt.state; if (s && !["about", "help", "note"].includes(s)) { m = 360 * 5.5 / LAP; touched = true; } if (s === "space" || s === "sun") from = s; if (s === "hidden") shown = false; if (s === "play") play(); }
  };
  return G;
};
