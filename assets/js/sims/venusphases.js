/* Phases of Venus ----------------------------------------------------------------
   Rebuild of the ClassAction "Phases of Venus" (renaissance/venusphases.swf,
   decompiled). The canvas is the SWF's whole stage, drawn with its own art and
   text; its one button is in the sidebar, where the two numbers are repeated.
     • Venus and the Earth go round the Sun counter-clockwise, seen from above: the
       Earth once in 10 s, Venus 1.63 times as fast. Each is lit on the half that
       faces the Sun, and gets a white ring when the mouse is on it.
     • Drag either one round its orbit. That pauses the animation; letting go
       carries it on if it was running.
     • drawPhasePicture: Venus through a telescope, always upright. The disc goes
       with 1/distance and is one arcminute across at its nearest; the edge of its
       lit side is half an ellipse, cos(a) wide, a being the angle at Venus between
       the Sun and the Earth.
   Flash holds a clip's _x and _y in whole twips (1/20 px) and the SWF works its
   numbers out from those, so the positions here are cut to twips as well: the
   readouts then agree with the SWF's to the last digit.                          */
Sim.create({
  id: "venusphases",
  width: 870, height: 600,
  strings: {
    en: {
      "vp.elong": "elongation", "vp.dist": "earth-venus distance",
      "vp.E": "E", "vp.W": "W", "vp.au": "AU",
      "vp.start": "start animation", "vp.stop": "stop animation", "vp.reset": "reset",
      "vp.sun": "Sun", "vp.venus": "Venus", "vp.earth": "Earth",
      "vp.scale": "1 arcminute", "vp.draggable": "venus and the earth are draggable"
    },
    id: {
      "vp.elong": "elongasi", "vp.dist": "jarak Bumi–Venus",
      "vp.E": "T", "vp.W": "B", "vp.au": "SA",
      "vp.start": "mulai animasi", "vp.stop": "hentikan animasi", "vp.reset": "atur ulang",
      "vp.sun": "Matahari", "vp.venus": "Venus", "vp.earth": "Bumi",
      "vp.scale": "1 menit busur", "vp.draggable": "Venus dan Bumi dapat diseret"
    }
  },
  about: {
    en: "<p>In the Copernican model Venus orbits closer to the Sun than Earth. As it moves, the angle between its Sun-lit hemisphere and our line of sight changes, producing <strong>phases</strong> like the Moon's.</p>" +
        "<p>When Venus is far (beyond the Sun) it appears nearly full but tiny. Near inferior conjunction (between Earth and Sun) it shows a thin crescent but looks much larger. Galileo's observation of this full range of phases was strong evidence for the heliocentric model — in Ptolemy's model Venus could never appear nearly full.</p>",
    id: "<p>Dalam model Kopernikan, Venus mengorbit lebih dekat ke Matahari. Saat bergerak, sudut antara belahan yang diterangi dan garis pandang kita berubah, menghasilkan <strong>fase</strong> seperti Bulan.</p>" +
        "<p>Saat Venus jauh (di balik Matahari) tampak hampir penuh tapi kecil. Dekat konjungsi inferior tampak sabit tipis tapi besar. Pengamatan Galileo atas rentang fase penuh ini menjadi bukti kuat model heliosentris.</p>"
  },
  build: function (S) {
    var ctx = S.ctx, t = I18N.t, TAU = Math.PI * 2, DEG = 180 / Math.PI;
    var FONT = "14px Verdana, Geneva, sans-serif";
    var SUN = { x: 282, y: 296 };                                // everything is placed from the Sun, y down
    var R = { venus: 0.723 * 252, earth: 252 };                  // venusOrbitalRadius, earthOrbitalRadius
    var TURN = { venus: 10.220506756884017, earth: TAU };        // radians in one Earth orbit
    var ORBIT_S = 10;                                            // animationRate: seconds per Earth orbit

    // the SWF's shapes 1, 5, 2, 3, 9 and 15 (tools/swf-inspect.py canvas)
    var ART = {
      orbits: { nz: false, layers: [
        [[], [[1, "#cccccc", "M128.85 -128.9Q154.95 -102.75 168.3 -71.3Q182.2 -38.55 182.2 0Q182.2 38.5 168.3 71.25Q154.95 102.7 128.85 128.8Q75.5 182.2 0 182.2Q-13.4 182.2 -26.1 180.5Q-84.95 172.7 -128.85 128.8Q-182.2 75.5 -182.2 0Q-182.2 -75.5 -128.85 -128.9Q-84.95 -172.75 -26.1 -180.55L0 -182.2Q75.5 -182.2 128.85 -128.9"]]],
        [[], [[1, "#cccccc", "M211.85 -137.4Q224.2 -118.8 232.8 -98.65Q252 -53.3 252 0Q252 27.5 246.9 52.85Q242.1 76.65 232.8 98.55L228.05 109L227 111.15L225.85 113.4Q219.6 125.65 211.85 137.3L205.85 145.95Q193.65 162.7 178.2 178.15Q104.45 252 0 252L-26.1 250.8Q-113.8 242.6 -178.25 178.15Q-252 104.4 -252 0Q-252 -104.45 -178.25 -178.25Q-113.8 -242.65 -26.1 -250.8L0 -252Q104.45 -252 178.2 -178.25Q193.65 -162.8 205.85 -146L211.85 -137.4"]]]] },
      venus: { nz: false, layers: [[[
        ["#ffffff", "M-10 0.05L-10 0Q-10 -4.15 -7.1 -7.05Q-5.7 -8.45 -4 -9.2Q-2.15 -10 0 -10Q4.15 -10 7.05 -7.05Q10 -4.15 10 0L10 0.05L-10 0.05Z"],
        ["#666666", "M10 0.05Q9.95 4.15 7.05 7.1Q4.15 10 0 10Q-2.15 10 -4 9.25Q-5.7 8.5 -7.1 7.1Q-10 4.15 -10 0.05L10 0.05Z"]], []]] },
      earth: { nz: false, layers: [[[
        ["#66ccff", "M-10.5 0Q-10.5 -4.35 -7.4 -7.4Q-4.35 -10.5 0 -10.5Q4.35 -10.5 7.45 -7.4Q10.5 -4.35 10.5 0L-10.5 0Z"],
        ["#666666", "M10.5 0Q10.5 1.75 10 3.35Q9.25 5.6 7.45 7.45Q4.35 10.5 0 10.5Q-4.35 10.5 -7.4 7.45Q-9.25 5.6 -9.95 3.35Q-10.5 1.75 -10.5 0L10.5 0Z"]], []]] },
      ring: { nz: false, layers: [[[], [[3, "#ffffff", "M7.1 -7.1Q10 -4.15 10 0Q10 4.1 7.1 7.05Q4.15 10 0 10Q-4.15 10 -7.05 7.05Q-10 4.1 -10 0Q-10 -4.15 -7.05 -7.1Q-4.15 -10.05 0 -10Q4.15 -10.05 7.1 -7.1"]]]] },
      sun: { nz: false, layers: [[[["#ffff99", "M9.9 -9.9Q14 -5.8 14 0Q14 5.8 9.9 9.9Q5.8 14 0 14Q-5.8 14 -9.9 9.9Q-14 5.8 -14 0Q-14 -5.8 -9.9 -9.9Q-5.8 -14 0 -14Q5.8 -14 9.9 -9.9Z"]], []]] },
      scale: { nz: false, layers: [[[], [[3, "#ffffff", "M334 -230.5L334 -223.5M334 -237.5L334 -230.5M534 -230.5L534 -237.5M534 -230.5L534 -223.5"], [2, "#ffffff", "M334 -230.5L534 -230.5"]]]] }
    };

    /* ---------------- the model ---------------- */
    var P = {};                                                  // where Venus and the Earth are
    function twips(v) { return Math.trunc(v * 20) / 20; }
    function put(who, a) { P[who] = { x: twips(R[who] * Math.cos(a)), y: twips(R[who] * Math.sin(a)) }; }
    function angle(p) { return Math.atan2(p.y, p.x); }

    /* d: the Earth–Venus distance; a: the angle at Venus from the Sun to the Earth, 0–360°;
       e: the elongation in degrees, below 0 when Venus is east of the Sun */
    function geometry() {
      var th = TAU * ((((angle(P.earth) - angle(P.venus)) / TAU) % 1 + 1) % 1), ct = Math.cos(th);
      var d = Math.sqrt(R.earth * R.earth + R.venus * R.venus - 2 * R.earth * R.venus * ct);
      var a = Math.acos(Math.max(-1, Math.min(1, (R.venus - R.earth * ct) / d))), e;
      if (th < Math.PI) { a = TAU - a; e = a - th - Math.PI; }
      else e = -(th - a - Math.PI);
      return { d: d, a: a, e: e * DEG };
    }
    function fixed(v, n) { var k = Math.pow(10, n); return (Math.round(v * k) / k).toFixed(n); }    // the SWF's own toFixed

    /* ---------------- the sidebar ---------------- */
    var oElong = S.readout({ labelKey: "vp.elong" }), oDist = S.readout({ labelKey: "vp.dist" });
    var loop = S.loop(function (dt) {                            // animateOnEnterFrame
      if (!dt) return;                                           // the first frame after a start: no time has passed
      put("venus", angle(P.venus) - dt / ORBIT_S * TURN.venus);
      put("earth", angle(P.earth) - dt / ORBIT_S * TURN.earth);
    });
    var button = S.button({ labelKey: "vp.start", primary: true, on: function () {
      if (loop.playing) stopAnimation(); else startAnimation();
    }});
    S.button({ labelKey: "vp.reset", on: reset });
    function startAnimation() { loop.play(); caption("vp.stop"); }
    function stopAnimation() { loop.pause(); caption("vp.start"); }
    function caption(key) { button.setAttribute("data-i18n", key); button.textContent = t(key); }
    function reset() { put("venus", 0.5); put("earth", 0); stopAnimation(); S.requestDraw(); }

    /* ---------------- dragging Venus and the Earth ---------------- */
    var drag = null, hot = null, animatingAtPause = false;       // hot: the planet wearing the ring
    function mouse(ev) {
      var r = S.canvas.getBoundingClientRect(), k = S.W / r.width;
      return { x: (ev.clientX - r.left) * k - SUN.x, y: (ev.clientY - r.top) * S.H / r.height - SUN.y, k: k };
    }
    /* the planet under the mouse: on its disc, or on the ring once that shows. A finger takes
       the nearest one within 24 screen px, since on a phone the discs are only 8 px across */
    function under(ev, finger) {
      var m = mouse(ev), found = null, least = Infinity;
      ["venus", "earth"].forEach(function (who) {
        var d = Math.hypot(m.x - P[who].x, m.y - P[who].y);
        var reach = finger ? 24 * m.k : who === hot ? 11.5 : who === "venus" ? 10 : 10.5;
        if (d <= reach && d < least) { least = d; found = who; }
      });
      return found;
    }
    function light(who) { if (who !== hot) { hot = who; S.requestDraw(); } }

    S.canvas.addEventListener("pointerdown", function (ev) {     // onPress
      var who = drag || ev.button ? null : under(ev, ev.pointerType === "touch");
      if (!who) return;
      ev.preventDefault();
      try { S.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      animatingAtPause = loop.playing;
      loop.pause();
      drag = { id: ev.pointerId, who: who, off: angle(mouse(ev)) - angle(P[who]) };
      light(who);
    });
    S.canvas.addEventListener("pointermove", function (ev) {     // the ring follows the mouse only when it moves, as in Flash
      if (!drag) { if (ev.pointerType !== "touch") light(under(ev)); return; }
      if (ev.pointerId !== drag.id) return;
      put(drag.who, angle(mouse(ev)) - drag.off);
      S.requestDraw();
    });
    function release(ev) {                                       // onRelease, onReleaseOutside
      if (!drag || ev.pointerId !== drag.id) return;
      drag = null;
      if (animatingAtPause) startAnimation(); else stopAnimation();
      light(ev.pointerType === "touch" ? null : under(ev));
    }
    S.canvas.addEventListener("pointerup", release);
    S.canvas.addEventListener("pointercancel", release);
    S.canvas.addEventListener("pointerleave", function () { if (!drag) light(null); });
    // a finger that lands on a planet drags it; anywhere else on the picture it scrolls the page
    S.canvas.addEventListener("touchstart", function (ev) {
      if (under(ev.changedTouches[0], true)) ev.preventDefault();
    }, { passive: false });

    /* ---------------- drawing ---------------- */
    S.onDraw(function () {
      var g = geometry(), f = g.a < Math.PI ? -1 : 1, edge = f * 100 * Math.cos(g.a);
      var elong = fixed(Math.abs(g.e), 1) + "° " + t(g.e < 0 ? "vp.E" : "vp.W");
      var dist = fixed(g.d / R.earth, 2) + " " + t("vp.au");
      oElong(elong); oDist(dist);

      FlashText.begin(ctx);
      ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, S.W, S.H);
      ctx.save(); ctx.translate(SUN.x, SUN.y);
      SwfShape.draw(ctx, ART.orbits);
      planet("earth"); planet("venus");
      SwfShape.draw(ctx, ART.sun);
      SwfShape.draw(ctx, ART.scale);
      text("vp.scale", 434, -248, "center", "#ffffff", "bold ");
      text("vp.sun", 11, 29, "left", "#ffff99");
      text("vp.venus", P.venus.x + 9.45, P.venus.y + 23.6, "left", "#ffffff");
      text("vp.earth", P.earth.x + 10, P.earth.y + 25, "left", "#66ccff");
      text("vp.draggable", 534.15, 276.95, "right", "#ffffff", "italic ");
      text("vp.elong", 450.95, 105, "right", "#ffffff", "", ":");
      text("vp.dist", 450.9, 137.55, "right", "#ffffff", "", ":");
      FlashText.fill(ctx, elong, 457.85, 104.98, "left");
      FlashText.fill(ctx, dist, 457.7, 137.53, "left");
      ctx.translate(434, -65);                                   // phaseMC
      ctx.scale((R.earth - R.venus) / g.d, (R.earth - R.venus) / g.d);
      side(f, edge, "#303030");
      side(-f, edge, "#ffffff");
      ctx.restore();
    });
    function text(key, x, y, align, colour, style, end) {        // static text, baseline at y
      ctx.font = (style || "") + FONT; ctx.fillStyle = colour;
      FlashText.fillStatic(ctx, t(key) + (end || ""), x, y, align);
    }
    function planet(who) {                                       // the clip's lit half is its top: turn that to the Sun
      ctx.save(); ctx.translate(P[who].x, P[who].y); ctx.rotate(angle(P[who]) - Math.PI / 2);
      if (who === hot) SwfShape.draw(ctx, ART.ring);
      SwfShape.draw(ctx, ART[who]);
      ctx.restore();
    }
    /* one side of the 100 px disc: down the limb on side f, back up the edge of the lit part, four curveTo's each */
    function side(f, edge, colour) {
      var h = Math.PI / 8, k = 100 / Math.cos(h), i;
      ctx.beginPath(); ctx.moveTo(0, -100);
      for (i = 1; i < 8; i += 2) ctx.quadraticCurveTo(f * k * Math.sin(i * h), -k * Math.cos(i * h), f * 100 * Math.sin((i + 1) * h), -100 * Math.cos((i + 1) * h));
      for (i = 7; i > 0; i -= 2) ctx.quadraticCurveTo(edge / Math.cos(h) * Math.sin(i * h), -k * Math.cos(i * h), edge * Math.sin((i - 1) * h), -100 * Math.cos((i - 1) * h));
      ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
    }

    reset();
  }
});
