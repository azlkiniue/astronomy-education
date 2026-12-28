/* Distance Modulus Explorer ---------------------------------------------------
   Faithful rebuild of the ClassAction "Distance Modulus Explorer" (stellarmag.swf):
     • a logarithmic distance line (Earth at the left; tick marks at 10, 100, 1000 pc)
       with a sliding marker at the current distance,
     • the colour-coded distance-modulus equation
            m − M  =  −5 + 5·log₁₀(d)            (d in parsecs)
       shown both as the magnitude difference and as the distance form, plus the
       distance echoed in light-years,
     • three sliders — m (red), M (yellow), d (blue) — and a Lock m / Lock M / Lock d
       choice: the locked quantity is held while the other two stay tied by the law.
   The Original's numbers: d 1 .. 1000 pc, whole, on a log scale; m and M to 0.1, and
   their sliders' ends move with the lock (changeRange), so that d always stays inside
   its range: lock m: M from m − 10 to m + 5; lock M: m from M − 5 to M + 10; lock d:
   m from µ − 8 to µ + 18. The star shrinks and pales as M grows (changeStar).
   One departure: the Original opens with 5 − 5 = 0 at 1 pc, which is false. Here m
   starts at 0, so the equation holds from the start.                                */
Sim.create({
  id: "stellarmag",
  width: 760, height: 450,
  strings: {
    en: {
      "dm.app": "apparent  m", "dm.abs": "absolute  M", "dm.dist": "distance  d",
      "dm.lock": "Hold fixed", "dm.lm": "apparent m", "dm.lM": "absolute M", "dm.ld": "distance d",
      "dm.rmu": "modulus  m − M", "dm.rd": "distance d", "dm.rly": "in light-years", "dm.rbright": "appears"
    },
    id: {
      "dm.app": "semu  m", "dm.abs": "mutlak  M", "dm.dist": "jarak  d",
      "dm.lock": "Tahan tetap", "dm.lm": "semu m", "dm.lM": "mutlak M", "dm.ld": "jarak d",
      "dm.rmu": "modulus  m − M", "dm.rd": "jarak d", "dm.rly": "dalam tahun cahaya", "dm.rbright": "tampak"
    }
  },
  about: {
    en: "<p><strong>To find a magnitude</strong> (m or M): set the distance d first and hold it fixed, then set the slider of the magnitude you know. <strong>To find the distance</strong>: hold d fixed at any value and set the absolute magnitude M; then hold M fixed and set the apparent magnitude m. You can also set the distance by dragging the star in the diagram.</p>" +
        "<p>How bright a star <em>looks</em> (apparent magnitude m) depends on how bright it truly <em>is</em> (absolute magnitude M — what it would look like from 10 parsecs) and how far away it sits. The <strong>distance modulus</strong> ties them together:</p>" +
        "<p style='text-align:center'><strong>m − M = 5·log₁₀(d) − 5</strong>,&nbsp; d in parsecs.</p>" +
        "<p>At 10 pc the two magnitudes are equal (m − M = 0). Every factor of 10 farther adds 5 to the modulus, dimming the star by 5 magnitudes. Pick which quantity to <strong>hold fixed</strong>, then move either of the other two — the third follows the law so the equation always balances.</p>",
    id: "<p><strong>Untuk mencari magnitudo</strong> (m atau M): atur dulu jarak d dan tahan tetap, lalu atur penggeser magnitudo yang Anda ketahui. <strong>Untuk mencari jarak</strong>: tahan d tetap pada nilai berapa pun dan atur magnitudo mutlak M; lalu tahan M tetap dan atur magnitudo semu m. Jarak juga dapat diatur dengan menyeret bintang di diagram.</p>" +
        "<p>Seberapa terang bintang <em>terlihat</em> (magnitudo semu m) bergantung pada seberapa terang sebenarnya (magnitudo mutlak M — tampak dari 10 parsek) dan jaraknya. <strong>Modulus jarak</strong> mengikatnya:</p>" +
        "<p style='text-align:center'><strong>m − M = 5·log₁₀(d) − 5</strong>,&nbsp; d dalam parsek.</p>" +
        "<p>Pada 10 pc kedua magnitudo sama (m − M = 0). Setiap kelipatan 10 lebih jauh menambah 5 pada modulus, meredupkan bintang 5 magnitudo. Pilih besaran yang <strong>ditahan tetap</strong>, lalu geser salah satu dari dua lainnya — yang ketiga mengikuti hukum agar persamaan selalu seimbang.</p>"
  },
  build: function (S) {
    var COL = { m: "#ff6b6b", M: "#ffd23f", d: "#5a9cff" };
    var P = { m: 0, M: 5, d: 1 };
    var lockVar = "M";
    var busy = false;

    function mu(d) { return 5 * Math.log10(d) - 5; }
    function tenth(v) { return Math.round(10 * v) / 10; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function solve(what) {                                    // the one that follows, from the other two
      if (what === "d") P.d = clamp(Math.pow(10, (P.m - P.M + 5) / 5), 1, 1000);
      else if (what === "m") P.m = tenth(P.M + mu(P.d));
      else P.M = tenth(P.m - mu(P.d));
    }
    function ranges() {                                       // the ends of the two magnitude sliders
      var lo = mu(1), hi = mu(1000), at = mu(P.d);
      if (lockVar === "m") return { m: [-13, 28], M: [P.m - hi, P.m - lo] };
      if (lockVar === "M") return { m: [P.M + lo, P.M + hi], M: [-8, 18] };
      return { m: [at - 8, at + 18], M: [-8, 18] };
    }

    /* ---------- controls ---------- */
    S.group("dm.app");
    var mC = S.slider({ labelKey: "dm.app", min: 0, max: 15, step: 0.1, value: P.m, format: function (v) { return v.toFixed(1); },
      on: function (v) { if (busy) return; P.m = v; changed("m"); } });
    S.group("dm.abs");
    var MC = S.slider({ labelKey: "dm.abs", min: -8, max: 18, step: 0.1, value: P.M, format: function (v) { return v.toFixed(1); },
      on: function (v) { if (busy) return; P.M = v; changed("M"); } });
    S.group("dm.dist");
    var dC = S.slider({ labelKey: "dm.dist", min: Math.log10(1), max: 3, step: 0.001, value: Math.log10(P.d),
      format: function () { return whole(P.d) + " pc"; }, on: function (v) { if (busy) return; P.d = Math.round(Math.pow(10, v)); changed("d"); } });

    S.group("dm.lock");
    var lockSel = S.select({ labelKey: "dm.lock", value: "M", options: [
      { v: "m", labelKey: "dm.lm" }, { v: "M", labelKey: "dm.lM" }, { v: "d", labelKey: "dm.ld" }
    ], on: function (v) { lockVar = v; applyLock(); } });

    var oMu = S.readout({ labelKey: "dm.rmu" });
    var oD = S.readout({ labelKey: "dm.rd" });
    var oLy = S.readout({ labelKey: "dm.rly" });
    var oBr = S.readout({ labelKey: "dm.rbright" });

    // when the user moves a free slider, the OTHER free one follows the law
    function changed(which) {
      if (which === lockVar) return;
      solve(["m", "M", "d"].filter(function (v) { return v !== which && v !== lockVar; })[0]);
      upd();
    }
    function show() {                                         // the three sliders, ends first
      var R = ranges();
      busy = true;
      [[mC, "m"], [MC, "M"]].forEach(function (c) {
        c[0].input.min = tenth(R[c[1]][0]); c[0].input.max = tenth(R[c[1]][1]); c[0].set(P[c[1]]);
      });
      dC.set(Math.log10(P.d));
      busy = false;
    }
    function applyLock() {
      mC.input.disabled = (lockVar === "m");
      MC.input.disabled = (lockVar === "M");
      dC.input.disabled = (lockVar === "d");
      [mC, MC, dC].forEach(function (c) { c.input.style.opacity = c.input.disabled ? 0.4 : 1; });
      var M = clamp(P.M, ranges().M[0], ranges().M[1]);      // (a lock can move M's ends past where it stands)
      if (tenth(M) !== P.M) { P.M = tenth(M); solve(lockVar === "M" ? "d" : "m"); }
      upd();
    }

    function whole(v) { return String(Math.round(v)); }
    function mag(v) { return String(tenth(v)).replace("-", "−"); }                     // no trailing zero
    function fmtPc(d) { return d < 10 ? tenth(d) + " pc" : whole(d) + " pc"; }         // (the sidebar shows tenths up close)
    function fmtLy(d) { return whole(d * 3.2616344375571) + " ly"; }

    function upd() {
      var m = P.m - P.M;
      show();
      oMu(mag(m));
      oD(fmtPc(P.d));
      oLy(fmtLy(P.d));
      oBr(m > 0.05 ? (m.toFixed(1) + " mag fainter") : (m < -0.05 ? (Math.abs(m).toFixed(1) + " mag brighter") : "as bright (10 pc)"));
      S.requestDraw();
    }
    S.refreshers.push(upd);

    /* ---------- drawing ---------- */
    var SCALE = { x: 62, y: 92, w: 650 }, EARTH = 42;   // distance line: 1 pc at x, 1000 pc at x + w
    S.onDraw(function () {
      var ctx = S.ctx; S.clear();
      panel(ctx, { x: 10, y: 8, w: 740, h: 434 }, "");
      distanceLine(ctx);
      equation(ctx);
    });

    function xForD(d) { return SCALE.x + Math.log10(d) / 3 * SCALE.w; }

    /* the star can be dragged to set the distance, unless that is held */
    var dragging = false;
    function at(e) { var b = S.canvas.getBoundingClientRect(); return { x: (e.clientX - b.left) * S.W / b.width, y: (e.clientY - b.top) * S.H / b.height }; }
    function onStar(p) { return lockVar !== "d" && Math.hypot(p.x - xForD(P.d), p.y - SCALE.y) < 20; }
    S.canvas.addEventListener("pointerdown", function (e) {
      if (!onStar(at(e))) return;
      dragging = true; S.canvas.setPointerCapture(e.pointerId); e.preventDefault();
    });
    S.canvas.addEventListener("pointermove", function (e) {
      var p = at(e);
      if (!dragging) { S.canvas.style.cursor = onStar(p) ? "grab" : ""; return; }
      P.d = Math.round(Math.pow(10, 3 * clamp((p.x - SCALE.x) / SCALE.w, 0, 1)));
      changed("d");
    });
    ["pointerup", "pointercancel"].forEach(function (k) { S.canvas.addEventListener(k, function () { dragging = false; }); });

    function distanceLine(ctx) {
      var y = SCALE.y;
      // axis
      ctx.strokeStyle = "#3a4a72"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(EARTH, y); ctx.lineTo(SCALE.x + SCALE.w, y); ctx.stroke();
      // the distance at which a star's two magnitudes are equal
      ctx.beginPath(); ctx.arc(EARTH, y, xForD(10) - EARTH, -0.28, 0.28); ctx.stroke();
      // Earth
      var g = ctx.createRadialGradient(EARTH - 5, y - 5, 2, EARTH, y, 18);
      g.addColorStop(0, "#9fd0ff"); g.addColorStop(1, "#2a5fa0");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(EARTH, y, 18, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = "#7d8cb0"; ctx.font = "11px system-ui"; ctx.textAlign = "center"; ctx.fillText("Earth", EARTH, y + 34);
      // ticks
      [10, 100, 1000].forEach(function (dd) {
        var xx = xForD(dd); ctx.strokeStyle = "#3a4a72"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, y - 7); ctx.lineTo(xx, y + 7); ctx.stroke();
        ctx.fillStyle = "#9fb0d0"; ctx.font = "12px system-ui"; ctx.textAlign = "center"; ctx.fillText(dd + " pc", xx - (dd === 10 ? 24 : 0), y + 24);
      });
      // the star, larger and brighter the smaller its absolute magnitude
      var mx = xForD(P.d), size = 1.2 - 0.2 * (P.M + 8) / 26;
      ctx.save(); ctx.globalAlpha = 1 - 0.3 * (P.M + 8) / 26; ctx.fillStyle = "#fff8e0";
      star(ctx, mx, y, 13 * size); ctx.restore();
      ctx.fillStyle = COL.d; ctx.font = "700 12px system-ui"; ctx.textAlign = "center"; ctx.fillText(whole(P.d) + " pc", Math.min(mx, S.W - 40), y - 26);
    }

    function equation(ctx) {
      var x, y = 190;
      // line 1:  m − M = (value)
      x = seg(ctx, 50, y, mag(P.m), COL.m, 30, true);
      x = seg(ctx, x + 12, y, "−", "#9fb0d0", 30);
      if (P.M < 0) x = seg(ctx, x + 12, y, "(", "#9fb0d0", 30) - 12;
      x = seg(ctx, x + 12, y, mag(P.M), COL.M, 30, true);
      if (P.M < 0) x = seg(ctx, x, y, ")", "#9fb0d0", 30);
      x = seg(ctx, x + 16, y, "=", "#9fb0d0", 30);
      x = seg(ctx, x + 16, y, mag(P.m - P.M), "#eef2fb", 30, true);
      // line 2:  = −5 + 5 log10( d ) pc
      y = 256; x = 50;
      x = seg(ctx, x, y, "=  −5 + 5 log", "#cfd8ee", 26);
      ctx.font = "16px system-ui"; ctx.fillStyle = "#cfd8ee"; ctx.fillText("10", x + 1, y + 6); x += ctx.measureText("10").width + 4;
      x = seg(ctx, x, y, "(", "#9fb0d0", 26);
      x = seg(ctx, x + 2, y, whole(P.d) + " pc", COL.d, 26, true);
      x = seg(ctx, x + 2, y, ")", "#9fb0d0", 26);
      // line 3:  ( X ly )
      y = 304; seg(ctx, 70, y, "=  " + fmtLy(P.d) + " from Earth", "#9fb0d0", 18);
      // hint about lock
      ctx.fillStyle = "#7d8cb0"; ctx.font = "12px system-ui"; ctx.textAlign = "left";
      ctx.fillText("holding " + ({ m: "apparent m", M: "absolute M", d: "distance d" }[lockVar]) + " fixed — move the other two", 50, 360);
      // colour key
      var ky = 396;
      keySwatch(ctx, 50, ky, COL.m, "m  apparent magnitude");
      keySwatch(ctx, 290, ky, COL.M, "M  absolute magnitude");
      keySwatch(ctx, 540, ky, COL.d, "d  distance");
    }
    function keySwatch(ctx, x, y, col, label) {
      ctx.fillStyle = col; ctx.fillRect(x, y - 9, 12, 12);
      ctx.fillStyle = "#cfd8ee"; ctx.font = "12px system-ui"; ctx.textAlign = "left"; ctx.fillText(label, x + 18, y);
    }
    function seg(ctx, x, y, s, col, sz, bold) { ctx.fillStyle = col; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.font = (bold ? "700 " : "") + sz + "px system-ui"; ctx.fillText(s, x, y); return x + ctx.measureText(s).width; }
    function star(ctx, x, y, r) {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; ctx[i ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
      ctx.closePath(); ctx.fill();
    }
    function panel(ctx, r, title) {
      roundRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.fillStyle = "#0e1530"; ctx.fill();
      ctx.strokeStyle = "#2c3a66"; ctx.lineWidth = 1; ctx.stroke();
      if (title) { ctx.fillStyle = "#6ea8fe"; ctx.font = "700 12px system-ui"; ctx.textAlign = "left"; ctx.fillText(title, r.x + 14, r.y + 20); }
    }
    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    applyLock();
    upd();
  }
});
