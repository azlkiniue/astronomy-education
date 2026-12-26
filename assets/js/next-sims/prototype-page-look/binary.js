/* PROTOTYPE, throwaway. The busiest of the 104 sims, to see whether the page holds it: 18 controls, a graph, and a third view.
   Eclipsing Binary Simulator (eclipsing-binary). The model and its limits are borrowed from the rebuild, which has them from
   the Original; the drawing is rough. What is tried here: few controls open and the rest in folds that show their values while
   closed, a graph as the second view, and a third view behind a switch on the second. */
"use strict";
P.sims["eclipsing-binary"] = th => {
  const { el, say, add, btn, update, t, Pic, drag, choice, slider, toggle, list, closePop, clamp, opt, icon, fixed, rgba } = P, TAU = Math.PI * 2, RAD = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n;
  P.words({
    en: { title: "Eclipsing Binary Simulator", star: "Star {x}", cueStar: "Drag a star", seen: "Seen from Earth", turn: "Drag to turn the view", earth: "Earth", periodIs: "System period: {x} days", days: "{x} days",
      view2: "Second view", lc: "Light curve", hr: "HR diagram", flux: "Normalized visual flux", phase: "Phase", phaseIs: "Phase {x}", tk: "Temperature (K)", lumi: "Luminosity (L☉)",
      preset: "Preset", p_none: "Your own settings", p_ex: "Examples", p_real: "Real systems", match: "Set to match",
      e1: "Equal stars", e2: "Total eclipse", e3: "Uneven depths", e4: "Different masses", e5: "Oval orbit, equal masses", e6: "Oval orbit, different masses", e7: "Tilt a close pair", e8: "Tilt a wide pair",
      incl: "Inclination", mass: "Mass", rad: "Radius", temp: "Temperature", system: "System", sep: "Separation", ecc: "Eccentricity", lon: "Longitude", pic: "Animation and view", speed: "Speed", lock: "Lock on view from Earth", paths: "Orbital paths", plane: "Orbital plane", curve: "Light curve", track: "Main sequence track",
      n_per: "System period", n_ph: "Phase", n_fl: "Normalized visual flux", n_l1: "Luminosity, star 1", n_l2: "Luminosity, star 2",
      h_stars: "Two stars circling their common centre of mass. Drag a star to move it along its orbit.",
      h_curve: "How bright the pair looks together. 1 is the light with nothing covered. Press anywhere to go to that moment.",
      h_hr: "Each star by its temperature and its true brightness. Drag a dot to change that star.",
      h_time: "One trip round the orbit, from 0 to 1. Phase 0 is when star 2 passes in front of star 1.",
      h_preset: "Ready-made pairs. Each example shows one idea. The real systems come with their measured light, drawn as grey dots.",
      h_incl: "The tilt of the orbit. At 90° you see it edge-on and the stars cover each other. Tilt it enough and the dips disappear.",
      h_star: "Open this to change the star. Its values show here while it is closed.",
      h_mass: "How much matter the star has, compared with the Sun. The heavier star moves less.",
      h_rad: "The star’s size, compared with the Sun’s. A bigger star covers more, and for longer.",
      h_temp: "How hot the surface is. A hotter star shines more from each bit of surface, so covering it makes the deeper dip.",
      h_sys: "The orbit itself: how far apart the stars are, how oval the orbit is, and which way it points.",
      h_sep: "The average distance between the stars, in Sun radii. Farther apart, a trip takes longer and the dips get narrower.",
      h_ecc: "How oval the orbits are. 0 is a circle. In an oval orbit the two dips are no longer evenly spaced.",
      h_lon: "Which way the oval orbit points, seen from Earth. For a circle it changes nothing in the light.",
      h_pic: "How fast the animation runs, and what the pictures show.",
      h_speed: "How fast time runs.", h_lock: "Switch this off to turn the view yourself. The pink arrow then points to Earth.", h_paths: "The line each star follows.", h_plane: "The flat surface both orbits lie in.",
      h_lc: "Hide the curve to guess its shape first, then show it again.", h_track: "The line on the HR diagram where ordinary stars lie.",
      h_num: "The system period is the time for one trip round. Flux is the light that reaches you, as a share of the most the pair can give.",
      aboutText: "<p>Two stars orbit their common centre of mass. If our line of sight lies near their orbital plane, each star in turn passes in front of the other, and for a while we get less light. A pair like this is an eclipsing binary.</p><p>The light curve shows two dips in every orbit. The deeper one comes when the hotter star is covered, because each bit of its surface gives more light. How deep, how wide and how far apart the dips are tells us the sizes, temperatures and orbit of stars that we only see as a single point.</p><p>Pick a real system under Preset to see its measured light as grey dots, then change the stars and the orbit until the curve runs through them.</p>" },
    id: { title: "Simulator Biner Gerhana", star: "Bintang {x}", cueStar: "Seret bintang", seen: "Dilihat dari Bumi", turn: "Seret untuk memutar", earth: "Bumi", periodIs: "Periode sistem: {x} hari", days: "{x} hari",
      view2: "Pandangan kedua", lc: "Kurva cahaya", hr: "Diagram HR", flux: "Fluks visual ternormalisasi", phase: "Fase", phaseIs: "Fase {x}", tk: "Suhu (K)", lumi: "Luminositas (L☉)",
      preset: "Preset", p_none: "Atur sendiri", p_ex: "Contoh", p_real: "Sistem nyata", match: "Samakan",
      e1: "Bintang kembar", e2: "Gerhana total", e3: "Kedalaman berbeda", e4: "Massa berbeda", e5: "Orbit lonjong, massa sama", e6: "Orbit lonjong, massa berbeda", e7: "Miringkan pasangan rapat", e8: "Miringkan pasangan renggang",
      incl: "Inklinasi", mass: "Massa", rad: "Radius", temp: "Suhu", system: "Sistem", sep: "Jarak pisah", ecc: "Eksentrisitas", lon: "Bujur", pic: "Animasi dan tampilan", speed: "Kecepatan", lock: "Kunci pandangan dari Bumi", paths: "Lintasan orbit", plane: "Bidang orbit", curve: "Kurva cahaya", track: "Jalur deret utama",
      n_per: "Periode sistem", n_ph: "Fase", n_fl: "Fluks visual ternormalisasi", n_l1: "Luminositas, bintang 1", n_l2: "Luminositas, bintang 2",
      h_stars: "Dua bintang yang mengitari pusat massa bersama. Seret salah satu bintang untuk menggesernya di sepanjang orbitnya.",
      h_curve: "Seberapa terang pasangan ini bila dilihat bersama. 1 berarti tidak ada yang tertutup. Tekan di mana saja untuk pindah ke saat itu.",
      h_hr: "Setiap bintang menurut suhu dan kecerlangan aslinya. Seret titiknya untuk mengubah bintang itu.",
      h_time: "Satu putaran orbit, dari 0 sampai 1. Fase 0 adalah saat bintang 2 lewat di depan bintang 1.",
      h_preset: "Pasangan siap pakai. Setiap contoh menunjukkan satu gagasan. Sistem nyata disertai hasil pengukuran cahayanya, berupa titik abu-abu.",
      h_incl: "Kemiringan orbit. Pada 90° Anda melihatnya dari samping dan kedua bintang saling menutupi. Bila cukup miring, lekukannya hilang.",
      h_star: "Buka untuk mengubah bintang ini. Nilainya tampak di sini selama tertutup.",
      h_mass: "Seberapa banyak materi bintang ini dibanding Matahari. Bintang yang lebih berat bergerak lebih sedikit.",
      h_rad: "Ukuran bintang dibanding Matahari. Bintang yang lebih besar menutupi lebih banyak dan lebih lama.",
      h_temp: "Seberapa panas permukaannya. Setiap bagian permukaan bintang yang lebih panas bersinar lebih terang, jadi lekukannya lebih dalam saat bintang itu tertutup.",
      h_sys: "Orbitnya sendiri: seberapa jauh jarak kedua bintang, seberapa lonjong orbitnya, dan ke mana arahnya.",
      h_sep: "Jarak rata-rata kedua bintang, dalam radius Matahari. Makin jauh, satu putaran makin lama dan lekukannya makin sempit.",
      h_ecc: "Seberapa lonjong orbitnya. 0 berarti lingkaran. Pada orbit lonjong, jarak kedua lekukan tidak lagi sama.",
      h_lon: "Ke mana orbit lonjong itu mengarah bila dilihat dari Bumi. Untuk lingkaran, ini tidak mengubah cahayanya.",
      h_pic: "Seberapa cepat animasinya berjalan, dan apa yang ditampilkan pada gambar.",
      h_speed: "Seberapa cepat waktu berjalan.", h_lock: "Matikan untuk memutar sendiri pandangannya. Panah merah muda lalu menunjuk ke Bumi.", h_paths: "Garis yang dilalui setiap bintang.", h_plane: "Bidang datar tempat kedua orbit berada.",
      h_lc: "Sembunyikan kurvanya untuk menebak bentuknya dulu, lalu tampilkan lagi.", h_track: "Garis pada diagram HR tempat bintang-bintang biasa berada.",
      h_num: "Periode sistem adalah waktu untuk satu putaran. Fluks adalah cahaya yang sampai kepada Anda, dibandingkan dengan cahaya terbanyak dari pasangan ini.",
      aboutText: "<p>Dua bintang mengitari pusat massa bersama. Bila garis pandang kita dekat dengan bidang orbitnya, kedua bintang bergantian lewat di depan yang lain, dan untuk sementara cahaya yang kita terima berkurang. Pasangan seperti ini disebut biner gerhana.</p><p>Kurva cahayanya punya dua lekukan pada setiap putaran. Lekukan yang lebih dalam terjadi saat bintang yang lebih panas tertutup, karena setiap bagian permukaannya bersinar lebih terang. Dari dalam, lebar, dan jarak kedua lekukan itu kita bisa mengetahui ukuran, suhu, dan orbit bintang yang hanya tampak sebagai satu titik.</p><p>Pilih sistem nyata pada Preset untuk melihat hasil pengukuran cahayanya sebagai titik abu-abu, lalu ubah bintang dan orbitnya sampai kurvanya melewati titik-titik itu.</p>" }
  });

  /* ---------- state, and the model as the rebuild has it ---------- */
  const N = 300, first = () => ({ s: [null, { m: 1, r: 1.5, t: 8700 }, { m: 1, r: 1.5, t: 5000 }], a: 10, e: .3, lon: 150, inc: 80, phase: .7, speed: 41, locked: true, paths: true, plane: true, curve: true, track: false, preset: -1, tab: 0, th: 0, ph: 0 });
  let S = first(), playing = false, touched = false, held = "", memo = "", F = [], ci = 0;
  const sig = (v, n) => fixed(v, Math.max(0, n - 1 - Math.floor(Math.log10(v) + 1e-9))), cut = (v, n) => +v.toPrecision(n);
  const lum = i => S.s[i].r ** 2 * (S.s[i].t / 5808.27928) ** 4, radOf = (T, L) => 33736108.23 * Math.sqrt(L) / (T * T), period = () => .115496 * Math.sqrt(S.a ** 3 / (S.s[1].m + S.s[2].m));
  const kepler = (M, e) => { let E = M + e * Math.sin(M), p; do { p = E; E = M + e * Math.sin(p); } while (Math.abs(E - p) > 1e-4); return E; };
  const orbit = (M, e) => { const n = 2 * Math.atan(Math.sqrt((1 + e) / (1 - e)) * Math.tan(kepler(M, e) / 2)), r = (1 - e * e) / (1 + e * Math.cos(n)); return [r * Math.cos(n), r * Math.sin(n)]; };
  const lens = (d, a, b) => { if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2; const p = Math.acos((d * d + a * a - b * b) / (2 * d * a)), q = Math.acos((d * d + b * b - a * a) / (2 * d * b)); return a * a * (p - Math.sin(2 * p) / 2) + b * b * (q - Math.sin(2 * q) / 2); };
  const bc = T => { const l = Math.log10(T), c = l > 3.9 ? [-100139.4991, 116264.1842, -53931.97541, 12495.04227, -1445.868048, 66.84924471] : l < 3.7 ? [-13884.14899, 8595.127427, -488.3425525, -627.0092238, 137.4608131, -7.549572042] : [1439.981506, -151.9002581, -995.1089203, 582.5176671, -123.3293641, 9.160761128]; return c.reduceRight((s, k) => s * l + k, 0); };
  function model() {
    const A = S.s[1], B = S.s[2], key = [A.r, B.r, A.t, B.t, S.a, S.e, S.lon, S.inc].join(); if (key === memo) return; memo = key;
    const lt = (90 - S.lon) * RAD, lp = (90 - S.inc) * RAD, C = Math.cos(lt), D = Math.sin(lt), at = M => { const [x, y] = orbit(M, S.e), q = S.a * (C * x + D * y); return [S.a * (C * y - D * x), q * Math.sin(lp), q * Math.cos(lp)]; };
    const w = T => T ** 4 * 10 ** (bc(T) / 2.5), f1 = w(A.t), f2 = w(B.t), all = Math.PI * (A.r ** 2 * f1 + B.r ** 2 * f2); let best = 1e99, c = 0; F = [];
    for (let i = 0; i < N; i++) { const [x, y, z] = at(i * TAU / N), d = Math.hypot(x, y); if (z > 0 && d < best) { best = d; c = i; } F.push(1 - lens(d, A.r, B.r) * (z < 0 ? f2 : f1) / all); }
    ci = c; for (let i = 1; i < 40; i++) { const q = c - 1 + i / 20, [x, y] = at(q * TAU / N), d = Math.hypot(x, y); if (d < best) { best = d; ci = q; } }
  }
  const fluxAt = p => { const x = mod(p * N + ci, N), i = Math.floor(x), f = x - i; return F[i] * (1 - f) + F[(i + 1) % N] * f; };
  const LIM = { m: [.1, 85], r: [.1, 50], t: [3000, 45000], a: [.5, 60], e: [0, .6] };
  const setStar = (i, k, v) => { const o = S.s[3 - i], s = S.s[i], [lo, hi] = LIM[k]; v = clamp(v, lo, hi); if (k === "r") v = clamp(v, radOf(s.t, .001), Math.min(radOf(s.t, 1e6), S.a * (1 - S.e) - o.r)); s[k] = cut(v, k === "t" ? 3 : 2); update(); };
  const setA = v => { S.a = Math.max(+v.toFixed(2), +((S.s[1].r + S.s[2].r) / (1 - S.e)).toFixed(2)); update(); }, setE = v => { S.e = Math.min(+v.toFixed(2), Math.floor((1 - (S.s[1].r + S.s[2].r) / S.a) * 100) / 100); update(); };
  const setTL = (i, T, L) => { const s = S.s[i]; T = clamp(T, ...LIM.t); L = clamp(L, .001, 1e6); s.t = cut(T, 3); s.r = cut(clamp(radOf(T, L), .1, Math.min(50, S.a * (1 - S.e) - S.s[3 - i].r)), 3); update(); };

  /* ---------- presets: the Original's eight examples and its nine real systems with complete parameters ---------- */
  const ex = (r1, r2, t1, m1, e, a) => ({ i: 90, w: 0, e, a, m1, m2: 1, r1: a * r1, r2: a * r2, t1, t2: 6000 }), SIX = 1 / 6;
  const PRE = [ex(SIX, SIX, 6000, 1, 0, 6), ex(2 * SIX, SIX, 6000, 1, 0, 6), ex(SIX, SIX, 8000, 1, 0, 6), ex(SIX, SIX, 6000, 2, 0, 6), ex(SIX, SIX, 6000, 1, .4, 6), ex(SIX, SIX, 6000, 2, .4, 6), ex(.5, SIX, 6000, 3, 0, 6), ex(.12, .04, 6000, 3, 0, 25)];
  [["KP Aql", 0, 0, 90, 7400, 7400, .128, .134, 13.61, 1.48, 1.5], ["EW Ori", .068, 314, 89.65, 5781, 5970, .0536, .0561, 19.5, 1.02, 1.05], ["FL Lyr", 0, 0, 86.3, 5297, 6152, .105, .14, 8.87, .87, 1.11], ["EK Cep", .109, 49.8, 89.16, 5689, 8995, .0791, .095, 16.58, 1.11, 2.02], ["TW Cas", 0, 0, 74.7, 5400, 10500, .3182, .25, 8.17, 1.08, 2.51], ["AD Her", 0, 0, 84.1, 3900, 8610, .312003, .085041, 26.14, .62, 1.89], ["AW UMa", 0, 0, 78.3, 7022, 7175, .275627, .660024, 2.81, .11, 1.43], ["AW Lac", 0, 0, 78.9, 17300, 20500, .497003, .497003, 10.65, 6.22, 6.22], ["DM Del", 0, 0, 87.4, 5200, 8770, .293378, .528004, 5.07, .5, 1.94]]
    .forEach(([name, e, w, i, t2, t1, r2, r1, a, m2, m1]) => PRE.push({ name, e, w, i, t1, t2, r1: a * r1, r2: a * r2, a, m1, m2 }));
  const apply = k => { const p = PRE[k]; S.preset = k; if (!p) return update(); S.s = [null, { m: p.m1, r: cut(p.r1, 4), t: p.t1 }, { m: p.m2, r: cut(p.r2, 4), t: p.t2 }]; S.a = p.a; S.e = p.e; S.lon = p.w; S.inc = p.i; update(); };
  const same = () => { const p = PRE[S.preset]; return !p || [S.s[1].m === p.m1, S.s[2].m === p.m2, S.s[1].r === cut(p.r1, 4), S.s[2].r === cut(p.r2, 4), S.s[1].t === p.t1, S.s[2].t === p.t2, S.a === p.a, S.e === p.e, S.lon === p.w, S.inc === p.i].every(Boolean); };
  const ATLAS = ["V885 Cyg", "V541 Cyg", "V526 Sgr", "V478 Cyg", "V477 Cyg", "V459 Cas", "V442 Cyg", "V380 Cyg", "V364 Lac", "UZ Dra", "TX UMa", "TW Cas", "TT Lyr", "T LMi", "SW Cyg", "SW CMa", "RZ Cas", "RX Ari", "RT CrB", "RS Ind", "NN Cep", "MR Cyg", "KP Aql", "IQ Per", "IM Aur", "HS Aur", "GG Ori", "FS Mon", "FL Lyr", "EW Ori", "EK Cep", "EF Dra", "DM Del", "DI Her", "CW CMa", "CD Tau", "BP Vul", "AY Cam", "AW UMa", "AW Lac"];
  const data = new Image(); data.onload = () => update(); data.src = "../assets/img/sims/eclipsing-binary-data.webp"; const dots = {};
  const measured = () => { const p = PRE[S.preset], k = p && p.name ? ATLAS.indexOf(p.name) : -1; if (k < 0 || !data.naturalWidth) return null; if (!dots[k]) { const c = dots[k] = el("canvas"); c.width = 320; c.height = 220; const x = c.getContext("2d"); x.drawImage(data, k % 8 * 320, Math.floor(k / 8) * 220, 320, 220, 0, 0, 320, 220); for (const [op, c] of [["destination-over", "#fff"], ["difference", "#fff"], ["multiply", "#aab6d3"]]) { x.globalCompositeOperation = op; x.fillStyle = c; x.fillRect(0, 0, 320, 220); } } return dots[k]; };

  /* ---------- the clock ---------- */
  let raf = 0, last = 0; const rate = () => 2e-5 * 50 ** ((S.speed - 1) / 99);          // orbits per millisecond, the Original's range
  function run() { if (raf || !playing) return; last = 0; raf = requestAnimationFrame(function f(ts) { if (!playing) { raf = 0; return; } const dt = last ? Math.min(50, ts - last) : 0; last = ts; S.phase = mod(S.phase + dt * rate(), 1); update(); raf = requestAnimationFrame(f); }); }
  const play = () => { playing = true; touched = true; run(); update(); }, pause = () => { playing = false; update(); }, go = p => { playing = false; touched = true; S.phase = mod(p, 1); update(); };

  /* ---------- the Main picture: both stars, as seen from Earth ---------- */
  const tint = T => { T = clamp(T, 1000, 40000); const l = Math.log10(T), a = l * l, b = a * l; return [22686.34 - l * 15082.5276 + a * 3375.33383 - b * 252.407385, T > 6500 ? 13836.236 - l * 9069.07821 + a * 2015.25476 - b * 149.776697 : -811.649915 + l * 36.9736595 + a * 160.786168 - b * 25.5757366, -11545.343 + l * 8529.65817 - a * 2150.1986 + b * 190.030657].map(v => Math.round(clamp(v, 0, 255))); };
  const mix = (c, d, k) => `rgb(${c.map((v, i) => Math.round(v + (d[i] - v) * k)).join()})`;
  function orb(ctx, x, y, r, T) { const c = tint(T), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mix(c, [255, 255, 255], .55)); g.addColorStop(.6, mix(c, [255, 255, 255], .12)); g.addColorStop(1, mix(c, [30, 26, 40], .32)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  function geom(w, h, u) {
    const [, A, B] = S.s, e = S.e, mt = A.m + B.m, a1 = S.a * B.m / mt, a2 = S.a * A.m / mt; if (S.locked) { S.th = 90 - S.lon; S.ph = 90 - S.inc; }
    const T = S.th * RAD, Q = S.ph * RAD, sn = Math.abs(Math.sin(Q)), far = Math.max(a1 * (1 + e) + A.r, a2 * (1 + e) + B.r), big = Math.max(A.r, B.r), k = Math.min((w / 2 - 16 * u) / far, (h / 2 - 24 * u) / (far * sn + big * (1 - sn)));
    const to = (x, y, z = 0) => { const q = x * Math.cos(T) + y * Math.sin(T); return [k * (y * Math.cos(T) - x * Math.sin(T)), k * (q * Math.sin(Q) - z * Math.cos(Q)), k * (q * Math.cos(Q) + z * Math.sin(Q))]; };
    return { a1, a2, k, T, Q, far, to, at: (i, p) => { const [x, y] = orbit(mod(p + ci / N, 1) * TAU, e); return i === 1 ? to(-a1 * x, -a1 * y) : to(a2 * x, a2 * y); } };
  }
  function scene() {
    const p = Pic("scene", p => {
      model(); const { ctx, w, h, u } = p, g = geom(w, h, u), X = w / 2, Y = h / 2, pos = [null, g.at(1, S.phase), g.at(2, S.phase)], R = [0, g.k * S.s[1].r, g.k * S.s[2].r], order = pos[1][2] > pos[2][2] ? [2, 1] : [1, 2], sq = Math.sqrt(1 - S.e ** 2), C = [0, th.m1, th.m2]; p.g = g;
      const flat = () => { ctx.save(); ctx.translate(X, Y); ctx.transform(-Math.sin(g.T), Math.cos(g.T) * Math.sin(g.Q), Math.cos(g.T), Math.sin(g.T) * Math.sin(g.Q), 0, 0); };
      order.forEach(i => orb(ctx, X + pos[i][0], Y + pos[i][1], R[i], S.s[i].t));
      if (S.plane) {
        const [, A, B] = S.s, x0 = -Math.max(g.a2 * (1 + S.e) + 1.75 * B.r, g.a1 * (1 - S.e) + 1.75 * A.r), x1 = Math.max(g.a1 * (1 + S.e) + 1.75 * A.r, g.a2 * (1 - S.e) + 1.75 * B.r), y1 = Math.max(g.a1 * sq + 1.75 * A.r, g.a2 * sq + 1.75 * B.r), st = (x1 - x0) / 10;
        ctx.beginPath(); flat(); ctx.rect(g.k * x0, -g.k * y1, g.k * (x1 - x0), 2 * g.k * y1); ctx.restore(); ctx.fillStyle = "rgba(120,140,196,.24)"; ctx.fill();
        ctx.beginPath(); flat(); for (let x = x0 + st; x < x1 - st / 2; x += st) { ctx.moveTo(g.k * x, -g.k * y1); ctx.lineTo(g.k * x, g.k * y1); } for (let y = st; y < y1; y += st) for (const q of [y, -y]) { ctx.moveTo(g.k * x0, g.k * q); ctx.lineTo(g.k * x1, g.k * q); } ctx.restore(); ctx.strokeStyle = "rgba(150,170,220,.2)"; ctx.lineWidth = u; ctx.stroke();
      }
      if (S.paths) [[g.a1, 1], [g.a2, -1]].forEach(([a, d], i) => { ctx.beginPath(); flat(); ctx.ellipse(d * g.k * a * S.e, 0, g.k * a, g.k * a * sq, 0, 0, TAU); ctx.restore(); ctx.strokeStyle = rgba(C[i + 1], .85); ctx.lineWidth = 1.5 * u; ctx.stroke(); });
      if (S.plane || S.paths) order.forEach(i => { const x = X + pos[i][0], y = Y + pos[i][1], q = Math.sin(g.Q); ctx.save(); ctx.beginPath(); if (q >= 0) ctx.arc(x, y, R[i], Math.PI, 0); else ctx.arc(x, y, R[i], 0, Math.PI); ctx.ellipse(x, y, R[i], R[i] * Math.abs(q), 0, q >= 0 ? 0 : Math.PI, q >= 0 ? Math.PI : TAU); ctx.clip(); orb(ctx, x, y, R[i], S.s[i].t); ctx.restore(); });
      if (!S.locked) {                                             // where Earth is, once you no longer look from there
        const a = (90 - S.lon) * RAD, b = (90 - S.inc) * RAD, L = g.far, [x0, y0] = g.to(L * Math.cos(a) * Math.cos(b), L * Math.sin(a) * Math.cos(b), L * Math.sin(b)), f = Math.min(1, (w / 2 - 58 * u) / Math.abs(x0 || 1e-9), (h / 2 - 44 * u) / Math.abs(y0 || 1e-9)), x = x0 * f, y = y0 * f, d = Math.hypot(x, y);
        if (d > 12 * u) { ctx.strokeStyle = ctx.fillStyle = th.goal; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + x, Y + y); ctx.stroke(); const n = [x / d, y / d]; ctx.beginPath(); ctx.moveTo(X + x + n[0] * 6 * u, Y + y + n[1] * 6 * u); for (const q of [1, -1]) ctx.lineTo(X + x - n[0] * 5 * u - q * n[1] * 5 * u, Y + y - n[1] * 5 * u + q * n[0] * 5 * u); ctx.fill(); p.put("toE", t("earth"), X + x + n[0] * 24 * u, Y + y + n[1] * 18 * u, "name pink"); }
      }
      const cue = !touched && !playing && !held;
      p.put("seen", icon.eye + `<span>${t(S.locked ? "seen" : "turn")}</span>`, 12 * u, 10 * u, "vfrom", 0, 0); p.put("per", t("periodIs", { x: sig(period(), 3) }), w - 12 * u, h - 10 * u, "axis", 1, 1);
      if (!P.helping) [1, 2].forEach(i => p.put("n" + i, t("star", { x: i }), clamp(X + pos[i][0], 30 * u, w - 30 * u), Y + pos[i][1] + (i === 1 ? -1 : 1) * (R[i] + 11 * u), "name s" + i));
      if (held) { const i = +held; ctx.strokeStyle = "#eef2fb"; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(X + pos[i][0], Y + pos[i][1], R[i] + 4 * u, 0, TAU); ctx.stroke(); }
      if (cue && !P.helping) p.put("cue", t("cueStar"), X + pos[1][0], Y + pos[1][1] - R[1] - 24 * u, "cue", clamp(pos[1][0] / w + .5, .25, .75), 1);
      p.mark("h1", "h_stars", X + pos[order[1]][0], Y + pos[order[1]][1]);
      const mute = b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); return b; }, here = e => { const r = p.root.getBoundingClientRect(); return [e.clientX - r.left - p.w / 2, e.clientY - r.top - p.h / 2]; };
      if (!S.locked) p.hit("hit-sky", w / 2, h / 2, w, h, () => { const b = mute(btn("skyhit turn")); let o; drag(b, { down: e => { o = [e.clientX, e.clientY, S.th, S.ph]; }, move: e => { S.th = o[2] - (e.clientX - o[0]) / 5; S.ph = clamp(o[3] + (e.clientY - o[1]) / 5, -90, 90); update(); } }); return b; });
      order.forEach(i => p.hit("hit-" + i, X + pos[i][0], Y + pos[i][1], 2 * R[i], 2 * R[i], () => { const b = mute(btn("moonhit star" + i)); let o; drag(b, {
        down: e => { held = "" + i; closePop(); pause(); const [x, y] = here(e), q = p.g.at(i, S.phase); o = [x - q[0], y - q[1]]; },
        move: e => { touched = true; const [x, y] = here(e); let best = 1e99, z = S.phase; for (let j = -40; j <= 40; j++) { const f = mod(S.phase + j / 200, 1), q = p.g.at(i, f), d = (q[0] + o[0] - x) ** 2 + (q[1] + o[1] - y) ** 2 + (j * .8) ** 2; if (d < best) { best = d; z = f; } } S.phase = z; update(); },
        up: () => { held = ""; update(); } }); return b; }));
    });
    return p.root;
  }

  /* ---------- the second view: the light curve, or the HR diagram ---------- */
  const line = (ctx, x0, y0, x1, y1) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  function light(p) {
    model(); const { ctx, w, h, u } = p, L = 42 * u, T = 30 * u, W = w - L - 14 * u, H = h - T - 28 * u, xAt = q => L + W * mod(q + .5, 1), yAt = f => T + H * (1 - f), few = H < 130 * u;
    ctx.lineWidth = u; ctx.strokeStyle = "rgba(100,116,166,.45)"; (few ? [0, .5, 1] : [0, .25, .5, .75, 1]).forEach(f => { line(ctx, L, yAt(f), L + W, yAt(f)); p.put("y" + f, fixed(f, few || f === 0 || f === 1 || f === .5 ? 1 : 2), L - 8 * u, yAt(f), "axis", 1, .5); });
    const each = W < 170 * u ? 5 : W < 290 * u ? 2 : 1; for (let i = 0; i < 10; i++) { const x = L + W * i / 10, q = mod(i + 5, 10) / 10; ctx.strokeStyle = th.rule; line(ctx, x, T + H, x, T + H + 5 * u); if (i % each === 0 && W * (1 - i / 10) > 56 * u) p.put("x" + i, fixed(q, 1), x, T + H + 9 * u, "axis", .5, 0); } p.put("xt", t("phase"), L + W, T + H + 9 * u, "axis", 1, 0); ctx.strokeStyle = th.rule; line(ctx, L, T + H, L + W, T + H);
    p.put("yt", t("flux"), W < 170 * u ? 6 * u : L, T - 12 * u, "axis", 0, 1);
    const m = measured(); if (m) { ctx.save(); ctx.beginPath(); ctx.rect(L, T - 10 * u, W, H + 10 * u); ctx.clip(); ctx.fillStyle = "#070b18"; ctx.fill(); ctx.imageSmoothingQuality = "high"; ctx.globalCompositeOperation = "lighter"; [-.5, .5, -.5, .5].forEach(k => ctx.drawImage(m, L + W * k, T + H - H * 1.1, W, H * 1.1)); ctx.restore(); }
    if (S.curve) { ctx.strokeStyle = th.res; ctx.lineWidth = 2.5 * u; ctx.lineJoin = "round"; ctx.beginPath(); for (let i = 0; i <= 600; i++) { const x = L + W * i / 600, y = yAt(fluxAt(i / 600 + .5)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    const x = xAt(S.phase), y = yAt(fluxAt(S.phase)); ctx.strokeStyle = "#eef2fb"; ctx.lineWidth = 1.5 * u; line(ctx, x, T - 6 * u, x, T + H);
    if (S.curve) for (const [c, r] of [["#0b1020", 7.5], [th.res, 5.5]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * u, 0, TAU); ctx.fill(); }
    p.mark("h2", "h_curve", L + W - 14 * u, T + H * .45);
    p.at = e => { const r = p.root.getBoundingClientRect(); go((e.clientX - r.left - L) / W + .5); };
    p.hit("hit-lc", L + W / 2, T + H / 2, W, H, () => { const b = btn("skyhit curve"); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); drag(b, { down: e => p.at(e), move: e => p.at(e) }); return b; });
  }
  const TRACK = "0,189.44;30,168.73;60,151.1;90,135.61;120,121.34;150,107.39;180,92.82;210,76.71;240,58.14;270,36.2;300,9.95".split(";").map(q => q.split(",").map(Number));
  function hr(p) {
    const { ctx, w, h, u } = p, L = 48 * u, T = 30 * u, W = w - L - 16 * u, H = h - T - 28 * u, xAt = v => L + W * (1 - Math.log(v / 3000) / Math.log(15)), yAt = l => T + H * (1 - (Math.log10(l) + 3) / 9);
    ctx.lineWidth = u; (H < 100 * u ? [-2, 2, 6] : [-2, 0, 2, 4, 6]).forEach(k => { ctx.strokeStyle = "rgba(100,116,166,.45)"; line(ctx, L, yAt(10 ** k), L + W, yAt(10 ** k)); p.put("l" + k, k === 0 ? "1" : `10${P.sup(k < 0 ? "−" + -k : k)}`, L - 8 * u, yAt(10 ** k), "axis", 1, .5); });
    [40000, 20000, 10000, 5000, 3000].forEach(v => { ctx.strokeStyle = th.rule; line(ctx, xAt(v), T + H, xAt(v), T + H + 5 * u); if (W > { 20000: 230, 10000: 150, 5000: 340 }[v] * u || v === 40000 || v === 3000) p.put("t" + v, fixed(v, 0) + " K", xAt(v), T + H + 9 * u, "axis", v === 3000 ? .8 : .5, 0); }); ctx.strokeStyle = th.rule; line(ctx, L, T + H, L + W, T + H); line(ctx, L, T, L, T + H);
    p.put("yt2", t("lumi"), W < 170 * u ? 6 * u : L, T - 12 * u, "axis", 0, 1);
    if (S.track) { ctx.strokeStyle = th.ghost; ctx.lineWidth = 2 * u; ctx.beginPath(); TRACK.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](L + W * x / 300, T + H * (1 - y / 200))); ctx.stroke(); }
    [1, 2].forEach(i => {
      const x = xAt(S.s[i].t), y = yAt(lum(i)); ctx.fillStyle = i === 1 ? th.m1 : th.m2; ctx.beginPath(); ctx.arc(x, y, 7 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = "#0b1020"; ctx.lineWidth = 2 * u; ctx.stroke(); { const side = Math.sign(x - xAt(S.s[3 - i].t)) || (i === 1 ? -1 : 1); p.put("d" + i, t("star", { x: i }), clamp(x + side * 24 * u, L + 32 * u, w - 34 * u), y - 18 * u, "name s" + i, .5, .5); }
      p["at" + i] = e => { const r = p.root.getBoundingClientRect(); setTL(i, 3000 * 15 ** (1 - (e.clientX - r.left - L) / W), 10 ** (9 * (1 - (e.clientY - r.top - T) / H) - 3)); };
      p.hit("hit-d" + i, x, y, 44, 44, () => { const b = btn("moonhit dot" + i); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); drag(b, { move: e => p["at" + i](e) }); return b; });
    });
    p.mark("h3", "h_hr", L + W - 14 * u, T + 16 * u);
  }

  /* ---------- the parts it hands to the page ---------- */
  const two = (k, i, unit, n) => ({ id: k + i, name: () => t({ m: "mass", r: "rad", t: "temp" }[k]) + ` <span class="unit">${unit}</span>`, help: { m: "h_mass", r: "h_rad", t: "h_temp" }[k], node: () => slider({ name: () => t({ m: "mass", r: "rad", t: "temp" }[k]) + ", " + t("star", { x: i }), min: LIM[k][0], max: LIM[k][1], log: true, show: v => sig(v, n), get: () => S.s[i][k], set: v => setStar(i, k, v) }) });
  const starGroup = i => ({ id: "star" + i, name: () => `<i class="dot s${i}"></i>${t("star", { x: i })}`, sum: () => `${sig(S.s[i].m, 2)} M☉ · ${sig(S.s[i].r, 2)} R☉ · ${sig(S.s[i].t, 3)} K`, help: "h_star", controls: [two("m", i, "M☉", 2), two("r", i, "R☉", 2), two("t", i, "K", 3)] });
  const onoff = (k, help) => ({ id: k, bare: true, help, node: () => toggle({ name: () => t(k), get: () => S[k === "lock" ? "locked" : k], set: v => { S[k === "lock" ? "locked" : k] = v; update(); } }) });
  const G = {
    id: "eclipsing-binary", mode: "explore", quiz: {}, scene, challenges: [], note: "h_curve",
    reset: () => { S = first(); playing = false; touched = false; G.onreset && G.onreset(); update(); },
    states: [["", "Opening"], ["star", "Star 1 open"], ["system", "System open"], ["real", "A real system"], ["hr", "HR diagram"], ["turned", "View turned"], ["play", "Playing"], ["help", "Help"], ["note", "Help, one note open"], ["numbers", "Numbers"], ["about", "About"]],
    second: { graph: true, title: () => t("view2"), tabs: ["lc", "hr"].map(k => () => t(k)), tab: () => S.tab, pick: i => { S.tab = i; update(); }, node: () => Pic("graph", p => S.tab ? hr(p) : light(p)).root },
    time: { get playing() { return playing; }, play, pause, min: 0, max: 1, step: .01, get: () => S.phase, set: go, name: () => t("phase"), label: () => t("phaseIs", { x: fixed(Math.floor(S.phase * 100) / 100, 2) }), help: "h_time" },
    controls: [
      { id: "preset", name: () => t("preset"), help: "h_preset", node: () => { const b = btn("match", () => t("match"), () => apply(S.preset)); P.live(() => { b.hidden = same(); }); return add(el("div", "listrow"), list({ name: () => t("preset"), groups: () => [["", [[-1, t("p_none")]]], [t("p_ex"), PRE.slice(0, 8).map((_, i) => [i, `${i + 1}. ${t("e" + (i + 1))}`])], [t("p_real"), PRE.slice(8).map((q, i) => [i + 8, q.name])]], get: () => S.preset, set: v => apply(+v) }), b); } },
      { id: "incl", name: () => t("incl") + ` <span class="unit">°</span>`, help: "h_incl", node: () => slider({ name: () => t("incl"), min: 0, max: 90, step: .1, show: v => fixed(v, v % 1 ? 1 : 0), get: () => S.inc, set: v => { S.inc = +v.toFixed(2); update(); } }) }
    ],
    groups: [starGroup(1), starGroup(2),
      { id: "system", name: () => t("system"), sum: () => `${fixed(S.a, 1)} R☉ · ${fixed(S.e, 2)} · ${fixed(S.lon, 0)}°`, help: "h_sys", controls: [
        { id: "a", name: () => t("sep") + ` <span class="unit">R☉</span>`, help: "h_sep", node: () => slider({ name: () => t("sep"), min: .5, max: 60, log: true, show: v => sig(v, v < 1 ? 2 : 3), get: () => S.a, set: setA }) },
        { id: "e", name: () => t("ecc"), help: "h_ecc", node: () => slider({ name: () => t("ecc"), min: 0, max: .6, step: .01, show: v => v ? fixed(v, 2) : "0", get: () => S.e, set: setE }) },
        { id: "lon", name: () => t("lon") + ` <span class="unit">°</span>`, help: "h_lon", node: () => slider({ name: () => t("lon"), min: 0, max: 360, step: 1, show: v => fixed(v, v % 1 ? 1 : 0), get: () => S.lon, set: v => { S.lon = +v.toFixed(1); update(); } }) }] },
      { id: "pic", name: () => t("pic"), sum: () => "", help: "h_pic", controls: [
        { id: "speed", name: () => t("speed"), help: "h_speed", node: () => slider({ name: () => t("speed"), min: 1, max: 100, step: 1, get: () => S.speed, set: v => { S.speed = v; update(); } }) },
        onoff("lock", "h_lock"), onoff("paths", "h_paths"), onoff("plane", "h_plane"), onoff("curve", "h_lc"), onoff("track", "h_track")] }],
    numbers() { model(); const d = el("dl", "nums"); [["n_per", () => t("days", { x: sig(period(), 3) })], ["n_ph", () => fixed(S.phase, 2)], ["n_fl", () => { model(); return fixed(fluxAt(S.phase), 2); }], ["n_l1", () => sig(lum(1), 3) + " L☉"], ["n_l2", () => sig(lum(2), 3) + " L☉"]].forEach(([k, f]) => add(d, add(el("div"), say(el("dt"), () => t(k)), say(el("dd"), f)))); return d; },
    start() { const s = opt.state; if (["star", "system", "hr", "turned", "real"].includes(s)) touched = true; if (s === "star") { S.s[1].t = 12000; S.phase = 0; } if (s === "system") { S.e = .5; S.phase = .95; } if (s === "hr") { S.tab = 1; S.track = true; } if (s === "real") { apply(11); S.phase = .02; } if (s === "turned") { S.locked = false; S.th = 20; S.ph = 38; } if (s === "play") play(); this.open = { star: "star1", system: "system", turned: "pic", hr: "star2" }[s]; }
  };
  return G;
};
