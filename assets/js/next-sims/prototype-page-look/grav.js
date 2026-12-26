/* PROTOTYPE, throwaway. The content: Gravity Algebra. The model and both challenges are gravalgebra's own
   (assets/js/sims/gravalgebra.js); what is new is that every word, number and touch area is HTML. */
"use strict";
P.sims.gravalgebra = th => {
  const { el, say, add, btn, live, update, t, v, sub, sup, frac, small, M1, M2, R, Pic, drag, choice, openPop, closePop, clamp, rgba, opt } = P;
  P.words({
    en: { title: "Gravity Algebra", before: "Before", after: "After", m1: "Mass " + M1, m2: "Mass " + M2, r: "Distance " + R, times: "times", cueDrag: "Drag " + M2, cueTap: "Tap a number",
      ratio: v("F′") + " ÷ " + v("F"), dec: "as a decimal", becomes: "the force becomes", same: "unchanged", up: "{x} times as strong", dn: "{x} as strong",
      saySame: "The force is unchanged.", sayUp: "The force becomes {x} times as strong.", sayDn: "The force drops to {x} of what it was.",
      why: "Why?", whyX: "Why {x}?", whyT: "How the force builds up", bodies: "The two bodies", eqT: "Newton’s law, before and after", stepB: "Step back", stepF: "Step forward",
      predict: "Predict the change", target: "Hit the target", predictS: "Predict", targetS: "Target", predictD: "The numbers are set. You say what the force does.", targetD: "Find the numbers that give a chosen force.",
      q: "How strong is " + v("F′") + " now?", right: "Right.", nextQ: "Next question", nextT: "New target", leave: "Back to Explore", score: "{a} of {b} right",
      tq: "Make " + v("F′") + " = {x} " + v("F"), ways: "Ways found: {a} of {b}", hit: "On target. There is another way.", hitAll: "On target. You found every way.",
      w_square: "That uses the distance only once. " + R + " is squared, so its factor counts twice.",
      w_dist: "That makes the force grow with distance. " + R + sup(2) + " is in the denominator, so farther apart means weaker.",
      w_flip: "That is the answer upside down: how many times stronger " + v("F") + " is than " + v("F′") + ".",
      w_mass: "That squares a mass too. Only the distance is squared.", w_one: "That leaves out one of the masses. Both multiply the force.",
      w_gen: "Multiply the two mass factors, then divide by the distance factor twice.",
      h_eq: v("F′") + " is the force after your changes. Each coloured number multiplies the quantity beside it.",
      h_bodies: "Two bodies pulling on each other. The more mass, the bigger the ball. Dashed outlines show how things were before.",
      h_r: R + " is the distance between the centres of the two bodies.", h_m: "Mass is how much matter a body has. The force is proportional to each mass.",
      h_line: "Each hop multiplies or divides the force. The scale is logarithmic: equal factors are equal steps, and each mark is 3 times the last.",
      h_num: "The new force divided by the old one, exactly and as a decimal.",
      aboutText: "<p>You rarely need the value of <i class=v>G</i> to reason about gravity. Newton’s law says how the force <em>scales</em>: double one mass and the force doubles; double both and it is four times as strong.</p><p>Distance works the other way, and twice over, because it is squared in the denominator. Twice as far apart, the force drops to a quarter. Three times as far, it drops to a ninth.</p><p>To combine changes, multiply their effects. Triple " + M1 + " and double " + R + ", and the force becomes 3 ÷ 2 ÷ 2, or three quarters of what it was.</p>" },
    id: { title: "Aljabar Gravitasi", before: "Sebelum", after: "Sesudah", m1: "Massa " + M1, m2: "Massa " + M2, r: "Jarak " + R, times: "kali", cueDrag: "Seret " + M2, cueTap: "Ketuk angkanya",
      ratio: v("F′") + " ÷ " + v("F"), dec: "dalam desimal", becomes: "gayanya menjadi", same: "tidak berubah", up: "{x} kali semula", dn: "{x} kali semula",
      saySame: "Gayanya tidak berubah.", sayUp: "Gayanya menjadi {x} kali semula.", sayDn: "Gayanya turun menjadi {x} dari semula.",
      why: "Mengapa?", whyX: "Mengapa {x}?", whyT: "Bagaimana gayanya terbentuk", bodies: "Kedua benda", eqT: "Hukum Newton, sebelum dan sesudah", stepB: "Mundur selangkah", stepF: "Maju selangkah",
      predict: "Tebak perubahannya", target: "Kenai sasaran", predictS: "Tebak", targetS: "Sasaran", predictD: "Angkanya sudah diatur. Anda yang menebak gayanya.", targetD: "Temukan angka yang menghasilkan gaya tertentu.",
      q: "Seberapa kuat " + v("F′") + " sekarang?", right: "Benar.", nextQ: "Soal berikutnya", nextT: "Sasaran baru", leave: "Kembali menjelajah", score: "{a} dari {b} benar",
      tq: "Buat " + v("F′") + " = {x} " + v("F"), ways: "Cara ditemukan: {a} dari {b}", hit: "Tepat sasaran. Masih ada cara lain.", hitAll: "Tepat sasaran. Semua cara sudah Anda temukan.",
      w_square: "Itu memakai jaraknya satu kali saja. " + R + " dikuadratkan, jadi faktornya dihitung dua kali.",
      w_dist: "Itu membuat gayanya menguat ketika jaraknya bertambah. " + R + sup(2) + " ada di penyebut, jadi makin jauh makin lemah.",
      w_flip: "Itu jawabannya, tetapi terbalik: berapa kali " + v("F") + " lebih kuat daripada " + v("F′") + ".",
      w_mass: "Itu ikut mengkuadratkan massa. Hanya jarak yang dikuadratkan.", w_one: "Itu melewatkan salah satu massa. Keduanya mengalikan gaya.",
      w_gen: "Kalikan kedua faktor massa, lalu bagi dua kali dengan faktor jarak.",
      h_eq: v("F′") + " adalah gaya setelah perubahan Anda. Tiap angka berwarna mengalikan besaran di sebelahnya.",
      h_bodies: "Dua benda yang saling menarik. Makin besar massanya, makin besar bolanya. Garis putus-putus menunjukkan keadaan sebelumnya.",
      h_r: R + " adalah jarak antara pusat kedua benda.", h_m: "Massa adalah banyaknya materi dalam suatu benda. Gayanya sebanding dengan tiap massa.",
      h_line: "Tiap lompatan mengalikan atau membagi gaya. Skalanya logaritmik: faktor yang sama berarti langkah yang sama panjang, dan tiap tanda 3 kali tanda sebelumnya.",
      h_num: "Gaya baru dibagi gaya semula, dalam pecahan dan dalam desimal.",
      aboutText: "<p>Anda jarang memerlukan nilai <i class=v>G</i> untuk menalar gravitasi. Hukum Newton menyatakan bagaimana gaya itu <em>berskala</em>: gandakan satu massa dan gayanya menjadi dua kali; gandakan keduanya dan gayanya menjadi empat kali semula.</p><p>Jarak bekerja sebaliknya, dan dihitung dua kali, karena dikuadratkan di penyebut. Dua kali lebih jauh, gayanya turun menjadi seperempat. Tiga kali lebih jauh, menjadi sepersembilan.</p><p>Untuk menggabungkan perubahan, kalikan pengaruhnya. Jika " + M1 + " menjadi tiga kali dan " + R + " dua kali, gayanya menjadi 3 ÷ 2 ÷ 2, atau tiga perempat dari semula.</p>" }
  });

  /* ---------- the calculation, exact as in the Original: 2^p2 · 3^p3 ---------- */
  const C = [{ p3: -1, p2: 0, x: 1 / 3, n: 1, d: 3 }, { p3: 0, p2: -1, x: .5, n: 1, d: 2 }, { p3: 0, p2: 0, x: 1, n: 1, d: 1 }, { p3: 0, p2: 1, x: 2, n: 2, d: 1 }, { p3: 1, p2: 0, x: 3, n: 3, d: 1 }];
  const KEYS = ["m1", "m2", "r"], col = { m1: th.m1, m2: th.m2, r: th.r }, sel = { m1: 2, m2: 2, r: 2 };
  const exp = s => ({ p2: C[s.m1].p2 + C[s.m2].p2 - 2 * C[s.r].p2, p3: C[s.m1].p3 + C[s.m2].p3 - 2 * C[s.r].p3 });
  const fr = e => ({ n: 2 ** Math.max(0, e.p2) * 3 ** Math.max(0, e.p3), d: 2 ** Math.max(0, -e.p2) * 3 ** Math.max(0, -e.p3) });
  const val = e => 2 ** e.p2 * 3 ** e.p3, same = (a, b) => a.p2 === b.p2 && a.p3 === b.p3;
  const show = f => f.d === 1 ? String(f.n) : small(f.n, f.d), plain = f => f.d === 1 ? String(f.n) : f.n + "/" + f.d;
  const ALL = [], TARGETS = [];
  C.forEach((_, i) => C.forEach((_, j) => C.forEach((_, k) => { const e = exp({ m1: i, m2: j, r: k }); ALL.push(e); if (!TARGETS.some(x => same(x, e))) TARGETS.push(e); })));

  /* ---------- state ---------- */
  let mode = "explore", touched = false, shown = 99, stepped = false;
  const quiz = { opts: [], done: false, pick: -1, right: 0, total: 0, last: "" }, targ = { e: null, ways: 0, found: {}, n: 0, hit: false };
  let seed = opt.state ? 5 : 0; const rnd = n => { if (!seed) return Math.floor(Math.random() * n); seed = seed * 16807 % 2147483647; return seed % n; };
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hidden = () => mode === "predict" && !quiz.done, locked = () => mode === "predict";
  const E = () => exp(sel), F = () => fr(E());
  function changed() {
    touched = touched || KEYS.some(k => sel[k] !== 2); stepped = false;
    if (mode === "target" && targ.e) { targ.hit = same(E(), targ.e); const k = KEYS.map(k => sel[k]).join(); if (targ.hit && !targ.found[k]) { targ.found[k] = 1; targ.n++; } }
    shown = P.calm.matches || document.hidden || opt.state ? 99 : 0; update(); go();
  }
  const set = (k, i) => { if (locked() || sel[k] === i) return; sel[k] = i; changed(); };
  const reset = () => { mode = "explore"; KEYS.forEach(k => sel[k] = 2); changed(); touched = false; G.onreset && G.onreset(); update(); };
  function question() {
    const n = 1 + Math.min(2, Math.floor(quiz.right / 2)); let s, k, g = 0;
    do { s = { m1: 2, m2: 2, r: 2 }; mix(KEYS.slice()).slice(0, n).forEach(q => s[q] = [0, 1, 3, 4][rnd(4)]); k = KEYS.map(q => s[q]).join(); } while (k === quiz.last && g++ < 20);
    if (opt.state === "predict" || opt.state === "wrong") if (!quiz.total) s = { m1: 4, m2: 2, r: 3 };
    quiz.last = k; Object.assign(sel, s); quiz.done = false; quiz.pick = -1;
    const a = C[s.m1], b = C[s.m2], c = C[s.r], e = exp(s), slips = [], near = [], put = (l, p2, p3, why) => l.push({ e: { p2, p3 }, why });
    if (c.x !== 1) { put(slips, a.p2 + b.p2 - c.p2, a.p3 + b.p3 - c.p3, "square"); put(slips, a.p2 + b.p2 + 2 * c.p2, a.p3 + b.p3 + 2 * c.p3, "dist"); }
    if (e.p2 || e.p3) put(slips, -e.p2, -e.p3, "flip");
    if (a.x !== 1 || b.x !== 1) put(slips, 2 * (a.p2 + b.p2) - 2 * c.p2, 2 * (a.p3 + b.p3) - 2 * c.p3, "mass");
    if (a.x !== 1 && b.x !== 1) { put(slips, a.p2 - 2 * c.p2, a.p3 - 2 * c.p3, "one"); put(slips, b.p2 - 2 * c.p2, b.p3 - 2 * c.p3, "one"); }
    [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]].forEach(d => put(near, e.p2 + d[0], e.p3 + d[1], "gen"));
    const out = [], had = { [e.p2 + "," + e.p3]: 1 };
    [...mix(slips), ...mix(near)].forEach(o => { const id = o.e.p2 + "," + o.e.p3, x = val(o.e); if (out.length > 2 || had[id] || x > 81.5 || x < 1 / 81.5) return; had[id] = 1; out.push(o); });
    out.push({ e, why: "ok" }); quiz.opts = out.sort((x, y) => val(x.e) - val(y.e)); changed();
  }
  function answer(i) { if (quiz.done) return; quiz.done = true; quiz.pick = i; quiz.total++; if (quiz.opts[i].why === "ok") quiz.right++; G.onanswer && G.onanswer(); changed(); }
  function newTarget() { const cur = E(); let e, g = 0; do { e = TARGETS[rnd(TARGETS.length)]; } while ((same(e, cur) || targ.e && same(e, targ.e)) && g++ < 60); if (opt.state === "target") e = { p2: -2, p3: 0 };
    Object.assign(targ, { e, ways: ALL.filter(x => same(x, e)).length, found: {}, n: 0, hit: false }); changed(); }
  function setMode(m) { closePop(); mode = m; if (m === "predict") question(); else { KEYS.forEach(k => sel[k] = 2); if (m === "target") newTarget(); else changed(); } G.onmode && G.onmode(m); update(); }

  /* ---------- the equation ---------- */
  const picker = (from, k, above) => locked() ? null : openPop(from, "picker " + k, b => { b.setAttribute("role", "group"); b.setAttribute("aria-label", t(k).replace(/<[^>]+>/g, "")); add(b, C.map((c, i) => { const x = btn(sel[k] === i ? "on" : "", null, () => { set(k, i); closePop(true); }); x.innerHTML = show(c); x.setAttribute("aria-label", plain(c)); return x; })); }, above);
  function chip(k) { const b = btn("chip " + k, () => `<span>${show(C[sel[k]])}</span>`, () => { const p = picker(b, k); p && p.querySelector(".on").focus({ preventScroll: true }); });
    live(() => { b.setAttribute("aria-label", t(k).replace(/<[^>]+>/g, "") + " × " + plain(C[sel[k]])); b.disabled = locked(); }); b.setAttribute("aria-expanded", "false"); return b; }
  const eqBefore = () => el("div", "eq eq-before", `${v("F")}<span class="op">=</span>${frac(`<span>${v("G")}</span><span>${M1}</span><span>${M2}</span>`, `<span>${R}${sup(2)}</span>`)}`);
  function eqAfter() {
    const e = el("div", "eq eq-after"), f = el("span", "frac"), n = el("span"), d = el("span"), res = el("span", "res");
    const g = (k, sym) => { const s = el("span", "term"); add(s, chip(k), el("span", "", sym)); return s; };
    add(n, el("span", "", v("G")), g("m1", M1), g("m2", M2)); add(d, el("span", "par", "("), g("r", R), el("span", "par", ")" + sup(2))); add(f, n, d);
    say(res, () => hidden() ? `<span class="what">?</span>${v("F")}` : (F().d === 1 ? `<span>${F().n}</span>` : frac(F().n, F().d)) + v("F"));
    add(e, el("span", "", v("F′")), el("span", "op", "="), f, el("span", "op", "="), res); e.setAttribute("role", "group"); live(() => e.setAttribute("aria-label", t("eqT"))); return e;
  }

  /* ---------- the two bodies ---------- */
  const disp = { a: 1, b: 1, x: 1, lr: 0, show: 1 }; let held = null, raf = 0, last = 0;
  const goal = () => ({ a: Math.cbrt(C[sel.m1].x), b: Math.cbrt(C[sel.m2].x), x: C[sel.r].x, lr: hidden() ? 0 : Math.log(val(E())), show: hidden() ? 0 : 1 });
  const HOP = .42;
  function go() {
    if (P.calm.matches || document.hidden || opt.state) { Object.assign(disp, goal()); shown = 99; pics.forEach(p => p.draw()); return; }
    if (raf) return; last = 0;
    raf = requestAnimationFrame(function f(ts) {
      const dt = last ? Math.min(.05, (ts - last) / 1000) : .016, g = goal(), k = 1 - Math.exp(-dt * 11); last = ts; let more = !!held;
      for (const n in g) { if (n === "x" && held && held.moved) continue; const d = g[n] - disp[n]; if (Math.abs(d) < 1e-3) disp[n] = g[n]; else { disp[n] += d * k; more = true; } }
      if (shown < hops().length && !stepped) { shown = Math.min(hops().length, shown + dt / HOP); more = true; }
      pics.forEach(p => p.draw()); raf = more ? requestAnimationFrame(f) : 0;
    });
  }
  const pics = [];
  function arrow(ctx, x, y, dir, len, c, wd, dash, u) {
    const hd = Math.min(11 * u, Math.max(5 * u, len * .55)), xe = x + dir * len; ctx.save(); ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = wd; ctx.lineCap = dash ? "butt" : "round";
    if (dash) ctx.setLineDash([5 * u, 4 * u]); if (len > hd * .7) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(xe - dir * hd * .8, y); ctx.stroke(); } ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(xe, y); ctx.lineTo(xe - dir * hd, y - hd * .5); ctx.lineTo(xe - dir * hd, y + hd * .5); ctx.closePath(); dash ? (ctx.lineWidth = 1.4 * u, ctx.stroke()) : ctx.fill(); ctx.restore(); return xe;
  }
  function scene() {
    const p = Pic("scene", p => {
      const { ctx, w, h, u } = p, thin = w < 560 * u, lab = (thin ? 8 : 56) * u, big = 1.442;
      let RP = (w - 16 * u - 2 * lab) / (3 + 2 * big / 8.7), r0 = Math.max(9 * u, Math.min(RP / 8.7, th.maxBody * u, (h - 126 * u) / (2 * big))), side = r0 * big + 8 * u + lab, X1 = side; RP = (w - 2 * side) / 3;
      const lane = 13 * u, gap = 17 * u, rm = r0 * big, need = 2 * (rm + lane + gap + 8 * u) + 26 * u + 24 * u, top = Math.max(0, (h - need) / 2) + rm + lane + gap + 8 * u;
      const CY = top, RY = CY + rm + lane + gap + 8 * u + 26 * u, a = r0 * disp.a, b = r0 * disp.b, x1 = X1, x2 = X1 + RP * disp.x, moved = KEYS.some(k => sel[k] !== 2);
      th.sky && th.sky(ctx, w, h, u);
      // the ruler
      ctx.lineCap = "butt"; ctx.strokeStyle = th.rule; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(X1, RY); ctx.lineTo(X1 + 3 * RP, RY); ctx.stroke();
      C.forEach((c, i) => { const x = X1 + RP * c.x, on = i === sel.r; ctx.fillStyle = on ? th.r : th.rule; ctx.fillRect(x - u, RY - 6 * u, 2 * u, 12 * u); if (c.x >= 1 || on) p.put("tk" + i, (c.x === 1 ? "" : show(c)) + R, x, RY + 9 * u, "tick" + (on ? " on" : ""), .5, 0); });
      ctx.strokeStyle = th.r; ctx.lineWidth = 3.5 * u; ctx.beginPath(); ctx.moveTo(x1, RY); ctx.lineTo(x2, RY); ctx.stroke(); ctx.fillStyle = th.r; ctx.fillRect(x1 - 1.25 * u, RY - 8 * u, 2.5 * u, 16 * u); ctx.fillRect(x2 - 1.25 * u, RY - 8 * u, 2.5 * u, 16 * u);
      // dropped lines tie each centre to the ruler
      ctx.strokeStyle = th.rule; ctx.lineWidth = u; ctx.setLineDash([2 * u, 4 * u]);[x1, x2].forEach((x, i) => { ctx.beginPath(); ctx.moveTo(x, CY + (i ? b : a) + 2 * u); ctx.lineTo(x, RY - 9 * u); ctx.stroke(); }); ctx.setLineDash([]);
      // bodies, and how they were before
      th.body(ctx, x1, CY, a, "m1", u); th.body(ctx, x2, CY, b, "m2", u);
      if (moved) { ctx.strokeStyle = th.ghost; ctx.lineWidth = 1.4 * u; ctx.setLineDash([4 * u, 4 * u]);[X1, X1 + RP].forEach(x => { ctx.beginPath(); ctx.arc(x, CY, r0, 0, 7); ctx.stroke(); }); ctx.setLineDash([]); }
      if (held) { ctx.strokeStyle = th.m2; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(x2, CY, b + 6 * u, 0, 7); ctx.stroke(); }
      const cue = !touched && !held && mode === "explore" && th.cue === "drag";
      if (thin) { p.put("l1", show(C[sel.m1]) + M1, x1, CY + a + 5 * u, "mlab m1", .5, 0); if (!held) p.put("l2", show(C[sel.m2]) + M2, x2, CY - b - 5 * u, "mlab m2", .5, 1); }
      else { p.put("l1", show(C[sel.m1]) + M1, x1 - a - 9 * u, CY, "mlab m1", 1); p.put("l2", show(C[sel.m2]) + M2, x2 + b + 9 * u, CY, "mlab m2", 0); }
      // the pulls: always the same length on both
      const L0 = clamp(RP * .26, 26 * u, 64 * u), cap = Math.max(60 * u, Math.min(6.4 * L0, w - x1 - 40 * u, x2 - 30 * u)), L = L0 * Math.exp(disp.lr), cut = L > cap, len = Math.min(L, cap);
      const yA = CY - a - lane, yB = CY + b + lane;
      if (!hidden()) {
        ctx.globalAlpha = disp.show;
        [[x1, yA, 1, "A"], [x2, yB, -1, "B"]].forEach(([x, y, d, n]) => {
          const xe = arrow(ctx, x, y, d, len, th.res, 3.2 * u, false, u);
          if (cut) { const m = x + d * len * .46; ctx.clearRect(m - 17 * u, y - 7 * u, 34 * u, 14 * u); th.patch && th.patch(ctx, m - 17 * u, y - 7 * u, 34 * u, 14 * u); p.put("x" + n, "×" + show(F()), m, y, "cut"); }
          p.put("f" + n, v("F′"), xe + d * 6 * u, y, "flab", d > 0 ? 0 : 1); p.root.style.setProperty("--fade", disp.show);
        }); ctx.globalAlpha = 1;
      } else { p.put("fA", v("F′") + " = ?", x1, yA, "flab ask", 0); p.put("fB", v("F′") + " = ?", x2, yB, "flab ask", 1); }
      if (moved) { const g1 = arrow(ctx, X1, yA - gap, 1, L0, th.ghost, 1.6 * u, true, u), gy = Math.abs(x2 - X1 - RP) < 46 * u ? yB + gap : CY + r0 + lane, g2 = arrow(ctx, X1 + RP, gy, -1, L0, th.ghost, 1.6 * u, true, u); p.put("g1", v("F"), g1 + 6 * u, yA - gap, "flab was", 0); p.put("g2", v("F"), g2 - 6 * u, gy, "flab was", 1); }
      if (P.helping && th.marks) { /* the "?" stands where the name was */ } else if (!held) p.put("span", (sel.r === 2 ? "" : show(C[sel.r])) + R, (x1 + x2) / 2, RY - 15 * u, "span");
      else p.put("bub", (sel.r === 2 ? "" : show(C[sel.r])) + R, x2, CY - b - 16 * u, "bub", .5, 1);
      // the first action
      if (cue) p.put("cue", P.icon.stepL + `<span>${t("cueDrag")}</span>` + P.icon.stepR, x2 + b + (thin ? 10 : 64) * u, CY, "cue", 0, .5);
      if (th.marks) { p.mark("hb", "h_bodies", x1, CY); p.mark("hr", "h_r", (x1 + x2) / 2, RY - 18 * u); }
      // touch areas: each body with its label, and the whole ruler
      if (locked()) return; const mid = (x1 + x2) / 2, l = x1 - a - lab - 4 * u, r = x2 + b + lab + 4 * u, hh = Math.max(44, 2 * rm + 14 * u);
      p.hit("rule", w / 2, RY + 6 * u, w, 44 * u, () => { const b = btn("rulehit"); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); const at = e => { const q = p.root.getBoundingClientRect(), x = (e.clientX - q.left - p.g.X1) / p.g.RP; let n = 0; C.forEach((c, i) => { if (Math.abs(c.x - x) < Math.abs(C[n].x - x)) n = i; }); set("r", n); }; drag(b, { down: at, move: at }); return b; });
      p.g = { X1, RP };
      p.hit("m1", (l + mid) / 2, CY, mid - l, hh, () => { const b = btn("body1", null, () => picker(b, "m1", true)); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); return b; });
      p.hit("m2", (mid + r) / 2, CY, r - mid, hh, () => { const b = btn("body2"); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); drag(b, {
        down: e => { held = { moved: false, off: e.clientX - p.root.getBoundingClientRect().left - (p.g.X1 + p.g.RP * disp.x) }; closePop(); go(); p.draw(); },
        move: e => { held.moved = true; const x = clamp((e.clientX - p.root.getBoundingClientRect().left - held.off - p.g.X1) / p.g.RP, 1 / 3, 3); disp.x = x; let n = 0; C.forEach((c, i) => { if (Math.abs(c.x - x) < Math.abs(C[n].x - x)) n = i; }); if (n !== sel.r) set("r", n); else p.draw(); },
        up: (e, m) => { held = null; if (!m) picker(b, "m2", true); go(); p.draw(); } }); return b; });
    }); pics.push(p); return p.root;
  }

  /* ---------- the Why view: the answer built hop by hop on a log line ---------- */
  function hops() { const a = C[sel.m1], b = C[sel.m2], c = C[sel.r], out = []; let x = 1; const put = (f, k, s) => { out.push({ a: x, b: x * f, k, s, l: f > 1 ? "×" + Math.round(f) : "÷" + Math.round(1 / f) }); x *= f; };
    if (a.x !== 1) put(a.x, "m1", -1); if (b.x !== 1) put(b.x, "m2", -1); if (c.x !== 1) { put(1 / c.x, "r", 1); put(1 / c.x, "r", 1); } return out; }
  function why() {
    const p = Pic("why", p => {
      const { ctx, w, h, u } = p, x0 = 26 * u, x1 = w - 26 * u, LY = h * .5, H = hidden() ? [] : hops(), wrong = mode === "predict" && quiz.done && quiz.opts[quiz.pick].why !== "ok" ? quiz.opts[quiz.pick] : null,
        reach = hidden() ? 4 : Math.max(2, ...[...H.map(q => q.b), wrong && val(wrong.e), mode === "target" && targ.e && val(targ.e)].filter(Boolean).map(v => Math.ceil(Math.abs(Math.log(v) / Math.log(3)) - 1e-6))), L = Math.log(3) * Math.min(4, reach), X = x => x0 + (Math.log(x) + L) / (2 * L) * (x1 - x0), n = Math.min(shown, H.length), bar = 13 * u, big = Math.min(h * .5 - bar - 20 * u, 40 * u);
      ctx.fillStyle = th.track; ctx.beginPath(); ctx.roundRect(x0 - 20 * u, LY - bar, x1 - x0 + 40 * u, 2 * bar, bar); ctx.fill(); if (th.trackLine) { ctx.strokeStyle = th.trackLine; ctx.lineWidth = u; ctx.stroke(); }
      // the markers first: the answer's stays put, close neighbours step aside, and the first hop leaves from the marker "1"
      const now = n <= 0 ? 1 : n >= H.length ? (H.length ? H[H.length - 1].b : 1) : H[Math.ceil(n) - 1].b, pins = [];
      if (wrong) pins.push([val(wrong.e), "✗ " + show(fr(wrong.e)), "mine"]);
      if (!hidden()) pins.push([now, show(n >= H.length ? F() : near(now)), n >= H.length ? "ans" : "ans mid"]); if (!pins.some(q => Math.abs(q[0] - 1) < 1e-9)) pins.push([1, "1", "one"]);
      const px = pins.map(q => X(q[0])), half = pins.map(q => ({ o: 12, a: 17, m: 24 })[q[2][0]] * u), ord = pins.map((_, i) => i).sort((a, b) => px[a] - px[b]), mid = Math.max(0, ord.findIndex(i => pins[i][2].startsWith("ans")));
      for (let k = mid + 1; k < ord.length; k++) { const i = ord[k], j = ord[k - 1]; px[i] = Math.max(px[i], px[j] + half[i] + half[j]); } for (let k = mid - 1; k >= 0; k--) { const i = ord[k], j = ord[k + 1]; px[i] = Math.min(px[i], px[j] - half[i] - half[j]); }
      const one = pins.findIndex(q => Math.abs(q[0] - 1) < 1e-9);
      for (let i = -4; i <= 4; i++) { const x = 3 ** i, at = X(x); if (!i || at < x0 - u || at > x1 + u || px.some((q, j) => Math.abs(q - at) < half[j] + 11 * u)) continue; p.put("t" + i, i < 0 ? small(1, 3 ** -i) : String(x), at, LY, "lt"); }
      H.forEach((q, i) => { q.xa = i ? X(q.a) : px[one]; q.xb = X(q.b); q.h = clamp(Math.abs(q.xb - q.xa) * .5, 14 * u, big); for (let j = 0; j < i; j++) { const g = H[j]; if (g.s === q.s && Math.min(Math.max(g.xa, g.xb), Math.max(q.xa, q.xb)) - Math.max(Math.min(g.xa, g.xb), Math.min(q.xa, q.xb)) > 2) { g.h = big; q.h = big * .55; } } });
      const at = (q, s) => { const y0 = LY + q.s * (bar + 1), k = 1 - s; return [k * k * q.xa + 2 * k * s * (q.xa + q.xb) / 2 + s * s * q.xb, y0 + q.s * 4 * q.h * k * s]; };
      H.forEach((q, i) => { const s = clamp(n - i, 0, 1), c = col[q.k]; if (s <= 0) return; ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = 2.6 * u; ctx.beginPath(); for (let m = 0; m <= 26; m++) { const [x, y] = at(q, s * m / 26); m ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        const e = at(q, s), f = at(q, Math.max(0, s - .09)), an = Math.atan2(e[1] - f[1], e[0] - f[0]); ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[0] - 10 * u * Math.cos(an - .45), e[1] - 10 * u * Math.sin(an - .45)); ctx.lineTo(e[0] - 10 * u * Math.cos(an + .45), e[1] - 10 * u * Math.sin(an + .45)); ctx.fill();
        if (s > .5) { const m = at(q, .5), o = H[i - 1], side = o && o.s === q.s && Math.abs((o.xa + o.xb) / 2 - m[0]) < 30 * u; p.put("hop" + i, q.l, m[0] + (side ? Math.sign(q.xb - q.xa) * 7 * u : 0), m[1] + q.s * 3 * u, "hop " + q.k, side ? (q.xb > q.xa ? .2 : .8) : o === undefined && H[1] && H[1].s === q.s && Math.abs((H[1].xa + H[1].xb) / 2 - m[0]) < 30 * u ? (q.xb > q.xa ? .8 : .2) : .5, q.s < 0 ? 1 : 0); } });
      pins.forEach((q, i) => p.put("pin" + q[2][0], q[1], px[i], LY, "pin " + q[2]));
      if (mode === "target" && targ.e) { const x = X(val(targ.e)); ctx.fillStyle = targ.hit ? th.right : th.goal; ctx.fillRect(x - 1.5 * u, LY - bar - 30 * u, 3 * u, 30 * u); p.put("flag", (targ.hit ? "✓ " : "◎ ") + show(fr(targ.e)), x, LY - bar - 30 * u, "flag" + (targ.hit ? " hit" : ""), x > w * .8 ? 1 : 0, .3); }
    }); pics.push(p); return p.root;
  }
  const near = x => { let b = { n: 1, d: 1 }; for (const e of [...TARGETS, ...ALL]) if (Math.abs(val(e) / x - 1) < 1e-6) b = fr(e); if (Math.abs(b.n / b.d / x - 1) > 1e-6) { b = x < 1 ? { n: 1, d: Math.round(1 / x) } : { n: Math.round(x), d: 1 }; if (Math.abs(b.n / b.d / x - 1) > 1e-6) b = { n: Math.round(x * 4), d: 4 }; } return b; };
  function steps() {                                              // the build-up can be stepped, one hop at a time
    const d = el("div", "steps"), at = () => Math.min(hops().length, Math.round(shown)), to = n => { stepped = true; shown = clamp(n, 0, hops().length); update(); };
    const a = btn("", () => P.icon.stepL, () => to(at() - 1)), b = btn("", () => P.icon.stepR, () => to(at() + 1)), dots = say(el("span", "dots"), () => hidden() ? "" : hops().map((q, i) => `<i class="${q.k} ${i < at() ? "on" : ""}"></i>`).join(""));
    live(() => { a.setAttribute("aria-label", t("stepB")); b.setAttribute("aria-label", t("stepF")); const n = hidden() ? 0 : hops().length; d.hidden = !n; a.disabled = at() <= 0; b.disabled = at() >= n; }); add(d, a, dots, b); return d;
  }

  /* ---------- controls, numbers, challenges ---------- */
  const cells = k => choice({ name: () => t(k), cls: k, options: C.map(c => ({ html: () => show(c), say: () => "× " + plain(c) })), get: () => sel[k], set: i => set(k, i), off: locked });
  const x = () => show(F()), sentence = () => hidden() ? t("q") : val(E()) === 1 ? t("saySame") : t(val(E()) > 1 ? "sayUp" : "sayDn", { x: x() });
  const verdict = () => hidden() ? "?" : val(E()) === 1 ? t("same") : t(val(E()) > 1 ? "up" : "dn", { x: x() });
  function numbers() { const d = el("dl", "nums");[["ratio", () => hidden() ? "?" : x()], ["dec", () => hidden() ? "?" : P.nf(val(E()))], ["becomes", verdict]].forEach(([k, f]) => { const r = el("div"); add(r, say(el("dt"), () => t(k)), say(el("dd"), f)); add(d, r); }); return d; }
  const ch = {
    prompt: () => say(el("p", "ask"), () => mode === "target" ? t("tq", { x: targ.e ? show(fr(targ.e)) : "" }) : t("q")),
    answers: () => { const g = el("div", "answers"); for (let i = 0; i < 4; i++) { const b = btn("", () => { const o = quiz.opts[i]; if (!o) return ""; const m = !quiz.done ? "" : o.why === "ok" ? `<em>✓</em>` : quiz.pick === i ? `<em>✗</em>` : ""; return m + `<span>${show(fr(o.e))}</span>` + v("F"); }, () => answer(i)); live(() => { const o = quiz.opts[i]; b.className = !quiz.done || !o ? "" : o.why === "ok" ? "ok" : quiz.pick === i ? "no" : "off"; b.disabled = quiz.done; }); add(g, b); } live(() => { g.hidden = mode !== "predict"; }); return g; },
    feedback: () => { const f = say(el("p", "fb"), () => { if (mode === "predict" && quiz.done) { const w = quiz.opts[quiz.pick].why; return w === "ok" ? `<b class="ok">✓ ${t("right")}</b>` : `<b class="no">✗</b> ${t("w_" + w)}`; } if (mode === "target" && targ.hit) return `<b class="ok">✓</b> ${t(targ.n >= targ.ways ? "hitAll" : "hit")}`; return ""; }); f.setAttribute("aria-live", "polite"); return f; },
    next: cls => { const b = btn(cls || "go", () => t(mode === "target" ? "nextT" : "nextQ"), () => mode === "target" ? newTarget() : question()); live(() => { b.hidden = !(mode === "target" || quiz.done); }); return b; },
    score: () => say(el("p", "score"), () => mode === "target" ? t("ways", { a: targ.n, b: targ.ways }) : quiz.total ? t("score", { a: quiz.right, b: quiz.total }) : "")
  };
  const G = {
    id: "gravalgebra", states: [["", "Opening"], ["changed", "One change"], ["help", "Help"], ["note", "Help, one note open"], ["why", "Why, 1 change"], ["why3", "Why, 2 changes"], ["numbers", "Numbers"], ["predict", "Challenge"], ["wrong", "Wrong answer"], ["target", "Target"], ["about", "About"]], set, reset, setMode, get mode() { return mode; }, get touched() { return touched; }, get quiz() { return quiz; }, hidden, locked,
    eqBefore, eqAfter, scene, why, steps, cells, numbers, sentence, verdict, ch, x, picker,
    whyLabel: () => hidden() || val(E()) === 1 ? t("why") : t("whyX", { x: x() }),
    controls: KEYS.map(k => ({ id: k, name: () => t(k), value: () => "×" + show(C[sel[k]]), node: () => cells(k), help: k === "r" ? "h_r" : "h_m" })),
    challenges: [{ id: "predict", name: () => t("predict"), short: () => t("predictS"), says: () => t("predictD") }, { id: "target", name: () => t("target"), short: () => t("targetS"), says: () => t("targetD") }],
    start() { const s = opt.state; if (s === "changed" || s === "why" || s === "numbers") set("r", 3); if (s === "why3") { sel.m1 = 4; sel.r = 3; changed(); } if (s === "predict" || s === "wrong") setMode("predict"); if (s === "wrong") answer(["square", "flip", "mass", "dist"].map(w => quiz.opts.findIndex(o => o.why === w)).find(i => i >= 0)); if (s === "target") setMode("target"); go(); }
  };
  return G;
};
