/* Moon Phases and the Sun ---------------------------------------------------------
   Faithful rebuild of the ClassAction "moonphases.swf" (animClass / MoonRotator,
   decompiled). The Earth carries the Moon round the Sun while the Moon circles the
   Earth, and the panel shows the Moon as it would look from three places: from the
   Earth, from the Sun, and from a fixed point out in space.

   From the Earth the panel is the original's moonPhaseSymbol: its own near-side
   photograph, which never turns, under the terminator mask it draws at 70 % dark.
   Its phase follows the Moon's angle round the Earth alone, so the half Moon comes on
   day 7. From the Sun or from space it is the original's MoonRotator instead — the
   59-frame rotation sequence, extracted to JPEGs — and from space the phase is worked
   out from where the Sun, the Moon and the observer are drawn.

   The Moon's angle accumulates without resetting, exactly as the SWF's moon clip
   does, and the Earth's orbital angle follows from it as earth._time/365 − 27.6,
   so 28 days of Moon carry the Earth 27.6° and it comes full circle in a year. */
Sim.create({
  id: "moonphases",
  width: 780, height: 600,
  strings: {
    en: {
      "mp.view": "View", "mp.persp": "Perspective", "mp.earth": "From Earth", "mp.sun": "From Sun",
      "mp.space": "From Space", "mp.speed": "Animation speed", "mp.restart": "Restart",
      "mp.moon": "show the Moon's view", "mp.title": "View of Moon",
      "mp.rPhase": "phase", "mp.rDay": "day of the cycle", "mp.rYear": "day of the year",
      "mp.rAngle": "Sun–Moon angle",
      "mp.hint": "Run the animation and watch the same Moon look different from each vantage point.",
      "mp.new": "New Moon", "mp.wxc": "Waxing Crescent", "mp.fq": "First Quarter",
      "mp.wxg": "Waxing Gibbous", "mp.full": "Full Moon", "mp.wng": "Waning Gibbous",
      "mp.tq": "Third Quarter", "mp.wnc": "Waning Crescent",
      "mp.sunL": "Sun", "mp.earthL": "Earth", "mp.moonL": "Moon", "mp.obs": "observer in space"
    },
    id: {
      "mp.view": "Tampilan", "mp.persp": "Sudut pandang", "mp.earth": "Dari Bumi", "mp.sun": "Dari Matahari",
      "mp.space": "Dari Antariksa", "mp.speed": "Kecepatan animasi", "mp.restart": "Ulang",
      "mp.moon": "tampilkan pemandangan Bulan", "mp.title": "Pemandangan Bulan",
      "mp.rPhase": "fase", "mp.rDay": "hari dalam siklus", "mp.rYear": "hari dalam setahun",
      "mp.rAngle": "sudut Matahari–Bulan",
      "mp.hint": "Jalankan animasi dan amati Bulan yang sama tampak berbeda dari tiap titik pandang.",
      "mp.new": "Bulan Baru", "mp.wxc": "Sabit Awal", "mp.fq": "Kuartal Pertama",
      "mp.wxg": "Cembung Awal", "mp.full": "Purnama", "mp.wng": "Cembung Akhir",
      "mp.tq": "Kuartal Ketiga", "mp.wnc": "Sabit Akhir",
      "mp.sunL": "Matahari", "mp.earthL": "Bumi", "mp.moonL": "Bulan", "mp.obs": "pengamat di antariksa"
    }
  },
  about: {
    en: "<p>Half the Moon is always lit — the half facing the Sun. Phases are simply how much of that lit half happens to point our way, and that depends on where the Moon sits in its month-long circuit of the Earth. New moon is the Moon between us and the Sun, full moon is the Moon opposite the Sun.</p>" +
        "<p>Switch the viewpoint and the same instant looks completely different. From the Sun the Moon is <em>always</em> full: the Sun only ever sees the face it lights. From a point out in space you see a phase somewhere between the two, changing as the whole system swings past you through the year.</p>" +
        "<p>Watch the Moon's surface as well as its phase. From the Earth the same features stay put — the Moon keeps one face towards us, because it turns once on its axis in exactly the time it takes to orbit. From the Sun or from space that face rotates slowly out of view, which is how you can tell the Moon really is spinning.</p>",
    id: "<p>Separuh Bulan selalu terang — separuh yang menghadap Matahari. Fase hanyalah soal seberapa banyak bagian terang itu kebetulan menghadap kita, dan itu bergantung pada kedudukan Bulan dalam peredarannya sebulan mengelilingi Bumi. Bulan baru terjadi saat Bulan berada di antara kita dan Matahari, purnama saat Bulan berseberangan dengan Matahari.</p>" +
        "<p>Ganti titik pandang dan saat yang sama tampak sama sekali berbeda. Dari Matahari, Bulan <em>selalu</em> purnama: Matahari hanya pernah melihat sisi yang disinarinya. Dari suatu titik di antariksa Anda melihat fase di antara keduanya, yang berubah saat seluruh sistem berayun melewati Anda sepanjang tahun.</p>" +
        "<p>Perhatikan pula permukaannya, bukan hanya fasenya. Dari Bumi, kenampakannya tetap — Bulan selalu menghadapkan satu wajah kepada kita karena ia berputar sekali pada porosnya persis selama satu kali mengorbit. Dari Matahari atau dari antariksa, wajah itu perlahan berputar keluar pandangan, dan dari situlah terlihat bahwa Bulan memang berotasi.</p>"
  },
  build: function (S) {
    var TAU = Math.PI * 2, RAD = Math.PI / 180, DEG = 180 / Math.PI;
    var FONT = "Verdana, Geneva, sans-serif";
    var BOX = { x: 8, y: 8, w: 592, h: 584 };              // the SWF's 600 × 600 scene box
    var SUN = { x: BOX.x + BOX.w / 2, y: BOX.y + BOX.h / 2 };   // the Sun sits at its centre
    var R_EARTH_ORBIT = 203, R_MOON_ORBIT = 61;
    var SPACE = { x: SUN.x + 260, y: SUN.y - 260 };        // spaceArrow, which starts at (260, −260)…
    var REACH = 280;                                       // …and can be dragged this far from the Sun, across and up and down
    var PANEL = { x: 612, y: 40, w: 160, h: 214 };
    var DISC = { x: 692, y: 154, r: 71 };                  // MoonRotator radius 71
    var FRAMES = 59, DARK = 0.7;                           // the sequence, and its 70 % dark mask
    var DAYS_PER_CYCLE = 28, DAYS_PER_YEAR = 365;          // earth._time = moonTime × 28

    var ORBIT_S = 510;                                     // moon._speed = 510 000 ms: one orbit takes 510 s ÷ the speed
    var EARTH_R = 14.8, EARTH_ART = {nz:false, layers:[[[[{t:"r",m:[0.150589,0.0,0.0,0.150589,27.15,13.0],s:[[0,"#d2dbed"],[0.6431,"#6986c3"],[1,"#003a94"]]},"M-75.2 -31.8Q-81.6 -16.6 -81.6 0Q-81.6 16.6 -75.2 31.8Q-69 46.45 -57.7 57.7Q-46.45 69 -31.8 75.2Q-16.65 81.6 -0.05 81.6Q16.55 81.6 31.75 75.2Q46.4 69 57.7 57.7Q69 46.45 75.2 31.8Q81.6 16.6 81.6 0Q81.6 -16.6 75.2 -31.8Q69 -46.4 57.7 -57.7Q46.4 -69 31.75 -75.2Q16.55 -81.6 -0.05 -81.6Q-16.65 -81.6 -31.8 -75.2Q-46.45 -69 -57.7 -57.7Q-69 -46.4 -75.2 -31.8Z"]],[]],[[[{t:"l",m:[0.04631,0.0065,0.008713,-0.061966,-41.45,-17.05],s:[[0,"#598452"],[1,"#f7fdf4"]]},"M-66.8 16.4Q-65.35 17.75 -63.6 17.95Q-61.75 18.15 -61 19.8Q-60.45 20.95 -60.2 23.55L-59.8 27.95Q-59.35 30.45 -58.2 31.8Q-55.7 34.75 -54.6 29.55Q-53.6 24.75 -54.6 19.2Q-55.25 15.6 -53.55 13.6L-52.25 11.9Q-51.6 10.7 -51.6 8.95Q-51.6 5.65 -48.15 6.5L-44.5 7.7L-40.2 8.95Q-36.35 9.7 -35.85 6.35Q-35.65 5.15 -35.8 2.8L-36 -1.2Q-36 -2.1 -38.1 -2.25Q-39.9 -2.35 -39.6 -2.7Q-51.3 -2.4 -53.4 -0.6Q-55.05 0.8 -58.65 1Q-62.35 1.2 -63 -0.3Q-63.7 -1.9 -59.4 -7.3Q-55.05 -12.7 -51.3 -14.7Q-48.2 -16.35 -48.1 -13.15L-48.3 -10.25L-48.3 -7.8Q-47.7 -5.4 -37.5 -7.2Q-36.55 -8.25 -32.1 -8.25Q-27 -8.2 -25.2 -9Q-23.3 -9.85 -21.8 -9.35Q-20.45 -8.95 -20 -7.8Q-19.6 -6.65 -20.4 -5.8Q-21.3 -4.8 -23.4 -4.8Q-25.45 -4.8 -26 -3.45Q-26.4 -2.5 -26.15 -0.25Q-25.9 2.6 -26 3.55Q-26.2 5.6 -27.6 6.55Q-29.4 7.85 -30.75 10.65Q-31.85 13.05 -34.8 14.35Q-38.7 16.1 -39.8 19.35Q-40.85 22.4 -39 25.2Q-38.15 26.45 -37.35 26.4Q-36.8 26.35 -35.6 25.4Q-32.25 22.8 -29.1 22.5Q-24.45 22.05 -21.15 20.7Q-18.55 19.6 -13.2 16.15Q-9.3 13.65 -8.5 10.45L-7.7 6.7Q-7.1 3.95 -6 1.2Q-4.7 -2.15 -4.65 -2.6L-5.55 -2.7Q-9.2 -1.4 -12.3 -4.8Q-15.4 -8.25 -15.05 -11.7Q-14.95 -13.1 -15.15 -13.6Q-15.6 -14.4 -17.4 -15L-20.55 -15.4L-22.8 -14.65Q-25.8 -13.4 -30 -14.7Q-32.7 -15.55 -33.2 -16.6Q-33.6 -17.4 -32.7 -18.7L-30.85 -21.1Q-29.8 -22.7 -30 -24Q-30.2 -25.45 -29.5 -26L-27.5 -26.5Q-22.85 -26.7 -21 -27.6Q-19.95 -28.25 -20.4 -28.6L-22.4 -29.2Q-27.65 -30.2 -29.7 -31.2Q-31.45 -32.05 -31.75 -32.8Q-32.05 -33.5 -31.25 -34.4L-29 -36.45Q-27.05 -38.15 -25.8 -39.6Q-22 -42.6 -17.7 -43.8L-10.5 -45.3Q-7.5 -46.05 -8.5 -50.55Q-8.8 -52 -9.85 -54.85L-11.4 -59.4Q-12.4 -62.8 -15.45 -60.55L-17.45 -59Q-18.4 -58.45 -18.6 -59.4Q-18.9 -60.8 -16.35 -62.8Q-15.4 -63.5 -15.4 -63.85Q-15.35 -64.4 -16.8 -64.8Q-17.75 -65.55 -18.75 -64.8Q-20 -63.85 -23.4 -59.4Q-24.55 -54.85 -30.95 -52.5Q-32.95 -51.75 -36.8 -50.8L-42.6 -49.2Q-47 -47.75 -52.05 -48L-56.25 -48.35L-60.6 -48.6Q-66.6 -48.6 -67.2 -46.2Q-76.8 -31.55 -79.55 -18.8Q-82.75 -2 -80.8 9.95Q-79.4 10.05 -78.6 10.7L-77.5 11.95Q-76.45 13.25 -73.8 11.95L-70.95 11.8Q-70.1 12.25 -68.9 13.8L-66.8 16.4Z"]],[]],[[[{t:"r",m:[0.107117,0.0,0.0,0.107147,26.85,6.55],s:[[0,"#ffffff"],[1,"#598452"]]},"M12.55 69.3Q11.75 70 8.3 69.35Q4.95 68.8 3.85 69.9Q1.75 72 -10.2 72.3Q-10.85 73.55 -15.25 73.8L-22.8 74.1Q-26.05 74.5 -26 75.45Q-25.95 76.05 -24 77.7Q-21.5 79.8 -7.5 81.3Q3.3 82.2 16.75 79.8Q20.8 79.1 27.6 76.7Q34.4 74.35 38.05 72.3Q43.85 69.4 50.55 64.05Q57.3 58.6 61.8 53.1Q65.85 48.55 70 41.9Q74.35 35 75.9 30.3Q80.1 21.4 81.5 3.45Q81.7 -3.1 80.5 -11.95Q79.4 -20.1 78 -24.6Q77.15 -29.1 72.8 -37.2Q68.7 -44.85 67.2 -45.6Q66.6 -45.9 66.45 -45.6L66.25 -44.6Q66 -42.65 64.2 -42L62.55 -41.9Q62.15 -42.15 62.05 -43.15L61.95 -45.5L61.5 -48.6Q61.1 -50.1 60.2 -50.6L58.25 -50.95Q55 -50.95 53.4 -52.8Q51.65 -54.85 50.65 -54.5Q49.7 -54.1 48.6 -55.5Q47.4 -57 44.95 -57.15Q42.85 -57.3 42.55 -58.8Q42.25 -60.25 43.55 -61.15L44.05 -61.75L43.15 -63Q42.3 -63.85 41.75 -63.85L40.8 -63.2Q38.7 -60.6 37.75 -60Q35.45 -58.55 36.15 -56.8Q36.75 -55.25 39.25 -54Q40.3 -53.45 40.8 -52.4Q41.25 -51.4 41.05 -50.5Q40.85 -49.55 40.2 -49.35Q39.4 -49.15 38.35 -50.1Q36.95 -51.35 33.1 -52.15Q29.45 -52.85 27.85 -54.6Q26.1 -56.55 23.35 -56.55L21.1 -56.45L18.85 -56.7Q16.95 -57.25 18.9 -58.1L23.65 -59.7Q27.2 -61 25.75 -65.4Q25.3 -66.7 23.15 -66.1Q21.15 -65.5 18.55 -63.6Q17 -62.5 16.6 -60.7Q16.5 -60.2 16.2 -60.1L14.65 -60.3L11.15 -60.65L6.55 -59.4Q4.15 -58.8 2.5 -57Q1.15 -55.5 -0.65 -55.5Q-4.25 -55.5 -6.65 -53.7Q-3.95 -51.3 -0.95 -50.7Q0.35 -50.45 2.85 -48.1Q5.05 -46.05 6.85 -46.2Q9.85 -46.5 11.4 -46.15Q13.55 -45.65 14.35 -43.8Q15.8 -40.5 16.85 -39.3Q18.8 -36.9 21.55 -37.5Q24.2 -38.05 25 -34.6L25.75 -27.9Q26.1 -25.6 27.8 -24.1L28.35 -23.5L27.55 -23.4Q25.9 -23.4 25.25 -21.9Q24.6 -20.55 25.15 -19.5L25.95 -14.15Q26.6 -9.9 27.85 -10.8Q29.25 -11.8 30.35 -10.1L32.35 -5.1Q33.15 -2.9 31.2 -1.9L30.3 -1.2Q30.15 -0.8 31.15 0Q36.55 4.3 33.55 5.95Q32.45 6.6 31.75 11.15Q30.9 16.8 29.95 18.85Q28.5 21.95 27.8 21.95L26.5 21.45L24.25 20.1Q21.95 18.8 20.75 19.1L14.95 20.1Q11 20.45 9.8 26.75L9.05 31.05Q8.6 33 7.75 33Q5.9 33 4.05 36.6Q2.35 39.85 2.35 42Q2.35 43.75 4.95 44Q7.45 44.3 9.55 42.9Q10.45 44.7 8.95 45.9L6.2 47.75Q4.95 48.8 6.85 49.2Q8.8 49.6 10.8 48.15L14.95 44.4Q17.15 42.4 16.85 41.3L14.65 38.7Q13.3 37.15 14.3 35.25L17.05 30.9Q17.75 29.7 17.95 30.15L18.1 32.15Q18.3 36.4 20.05 37.2Q22.1 38.1 21.5 40.45L20.05 45.3Q19.45 48.9 11.35 48.6Q12.05 49.25 11.85 49.55Q11.7 49.8 10.7 50.1Q7.4 51.2 5.65 52.5Q3.3 54.3 2.65 53.9L1.7 53.05Q0.85 52.35 -0.35 51.9Q-1.75 51.35 -2.1 51L-2.35 50.15Q-2.15 47.95 -3.05 45.9Q-3.75 44.25 -4.4 44.05Q-4.85 43.9 -5.5 44.65L-6.75 46.1Q-7.55 46.9 -8.4 46.8Q-10.2 46.6 -12.75 50.1Q-13.7 51.4 -13.95 52.2Q-14.25 53.05 -13.5 52.5Q-12.45 51.75 -11.3 53Q-9.95 54.45 -8.4 54Q-6.75 53.5 -6.35 54.5Q-5.5 56.8 -4.55 57.9L-2.05 60.8Q-2 61.5 -5.45 61.5Q-8.85 61.5 -11.15 63.35Q-12.65 64.6 -14.4 67.5Q-15.45 69.25 -13.85 69.4Q-10.9 69.75 -10.2 70.2L-6.25 70Q-4.95 70.25 -3.95 70.8Q7.15 62.4 11.65 63.3Q14.45 63.85 16.1 65.45L18.25 67.8L20 67.9Q21.1 67.6 22 66.9Q22.95 66.15 22.9 65.45Q22.8 64.6 21.25 64.2Q17.8 63.25 15.1 61.7Q12.4 60.15 15.25 60.6Q26.1 62.25 25.75 64.5Q25.55 65.85 27.85 65.85Q30.2 65.85 29.95 64.5Q29.8 63.55 28.25 62.95L27.5 62.6Q27.35 62.4 27.85 62.1L29.8 60.95Q30.9 60.6 32.65 61.2L35.75 61.8Q37.1 61.95 37.75 62.4Q38.15 62.7 38.55 61.95L39.25 60.25Q40.3 57.8 41.65 58.8Q42.95 59.75 45.6 57.8Q46.15 57.4 46.6 57.15L45.9 58.8Q44.25 61.9 42.45 63.35Q41.2 64.4 38.35 65.7Q37.1 66.25 33.55 66.6Q30.6 66.9 28.75 68.4Q26.8 70 25.8 70.25L21.25 71.4Q18.2 72.4 15.55 70.45L13.9 69.25L12.55 69.3Z"]],[]]]};   // the SWF's Earth (shape 208, 81.6 px)

    var moonAngle = 0, perspective = "earth", speed = 50, showMoon = true, playing = false;
    var nearSide = new Image();                            // moonPhaseImage: the face we always see
    nearSide.onload = function () { S.requestDraw(); };
    nearSide.src = "../assets/img/sims/moon-near.jpg";
    var frames = [], loaded = 0;
    for (var i = 0; i < FRAMES; i++) {
      var im = new Image();
      im.onload = function () { loaded++; S.requestDraw(); };
      im.src = "../assets/img/sims/moon-seq/" + (i < 10 ? "0" : "") + i + ".jpg";
      frames.push(im);
    }

    S.group("mp.view");
    var hint = document.createElement("p");
    hint.className = "sim-note"; hint.setAttribute("data-i18n", "mp.hint");
    S.canvas.parentNode.parentNode.querySelector(".sim-controls").appendChild(hint);
    S.select({
      labelKey: "mp.persp", value: "earth",
      options: [{ v: "earth", labelKey: "mp.earth" }, { v: "sun", labelKey: "mp.sun" }, { v: "space", labelKey: "mp.space" }],
      on: function (v) { perspective = v; upd(); }     // the readouts follow the vantage point
    });
    S.toggle({ labelKey: "mp.moon", value: true, on: function (v) { showMoon = v; S.requestDraw(); } });
    // the SWF's moon clip just keeps adding to its angle, so the Earth carries on round
    var loop = S.loop(function (dt) { moonAngle += 360 * speed / ORBIT_S * dt; upd(); });
    var pp = S.playPause(loop);
    S.slider({
      labelKey: "mp.speed", min: 1, max: 100, value: 50, step: 1,
      on: function (v) { speed = v; }
    });
    S.button({ labelKey: "mp.restart", on: function () { loop.pause(); pp.sync(); moonAngle = 0; upd(); } });
    var outPhase = S.readout({ labelKey: "mp.rPhase" });
    var outDay = S.readout({ labelKey: "mp.rDay" });
    var outYear = S.readout({ labelKey: "mp.rYear" });
    var outAngle = S.readout({ labelKey: "mp.rAngle" });

    /* ---- the geometry the SWF computes each frame ---- */
    function state() {
      var m = moonAngle;                                   // the Moon's angle round the Earth
      // earth._time = (360 − frame) × 28 and angle = earth._time/365 − 27.6, so the Earth loses
      // 27.6° a cycle and closes its orbit after a year; both bodies run anticlockwise on
      // screen, starting with the Moon at full
      var earthDeg = m === 0 ? 0 : (360 - m) * DAYS_PER_CYCLE / DAYS_PER_YEAR - 27.6;
      var eA = earthDeg * RAD;
      var earth = { x: SUN.x + R_EARTH_ORBIT * Math.cos(eA), y: SUN.y + R_EARTH_ORBIT * Math.sin(eA) };
      var mA = (earthDeg - m) * RAD;                       // the Moon's direction, in the same frame
      var moon = { x: earth.x + R_MOON_ORBIT * Math.cos(mA), y: earth.y + R_MOON_ORBIT * Math.sin(mA) };
      return { m: m, earthDeg: earthDeg, earth: earth, moon: moon, mA: mA, eA: eA };
    }
    // the phase angle at the Moon between the Sun and whoever is looking
    function phaseAngleFrom(st, obs) {
      var sx = SUN.x - st.moon.x, sy = SUN.y - st.moon.y;
      var ox = obs.x - st.moon.x, oy = obs.y - st.moon.y;
      var a = Math.atan2(sy, sx) - Math.atan2(oy, ox);
      return ((a % TAU) + TAU) % TAU;
    }
    function view() {
      var st = state();
      if (perspective === "earth")                          // earthView.setPhase(180 + _revAngle); tidally locked: always the same face
        return { phase: ((st.m % 360) + 360) % 360 * RAD, lon: 0, st: st };
      if (perspective === "sun")                            // the Sun only ever sees the face it lights
        return { phase: 0, lon: 45 + st.m, st: st };
      var ang = phaseAngleFrom(st, SPACE);                  // an observer out in space
      // deg(angAM0 + _angMES) + 45, with y up: the observer's direction from the Moon, and the Moon's from the Earth
      var lon = Math.atan2(st.moon.y - SPACE.y, SPACE.x - st.moon.x) * DEG + (st.m + 180) % 360 + 45;
      return { phase: ang, lon: lon, st: st };
    }
    // moonPhaseSymbol.getNameFromAngle, on its own phase scale (0 new, 180 full) with the
    // original's 12-hour tolerance: tol = 12 × 360 / (29.5 × 24) degrees
    var PHASE_TOL = 12 * 360 / (29.5 * 24);
    function phaseName(a) {
      var p = (((a * DEG + 180) % 360) + 360) % 360, tol = PHASE_TOL;
      if (p <= tol) return I18N.t("mp.new");
      if (p < 90 - tol) return I18N.t("mp.wxc");
      if (p <= 90 + tol) return I18N.t("mp.fq");
      if (p < 180 - tol) return I18N.t("mp.wxg");
      if (p <= 180 + tol) return I18N.t("mp.full");
      if (p < 270 - tol) return I18N.t("mp.wng");
      if (p <= 270 + tol) return I18N.t("mp.tq");
      if (p < 360 - tol) return I18N.t("mp.wnc");
      return I18N.t("mp.new");
    }
    function upd() {
      var v = view(), f = (1 + Math.cos(v.phase)) / 2;
      outPhase(phaseName(v.phase) + " · " + Math.round(f * 100) + "%");
      var days = moonAngle / 360 * DAYS_PER_CYCLE;
      outDay((days % DAYS_PER_CYCLE).toFixed(1) + " / " + DAYS_PER_CYCLE);
      outYear((days % DAYS_PER_YEAR).toFixed(0) + " / " + DAYS_PER_YEAR);
      outAngle(Math.round(v.phase * DEG) + "°");
      S.requestDraw();
    }
    S.refreshers.push(upd);

    /* ================================= drawing ================================= */
    S.onDraw(function () {
      var ctx = S.ctx, t = I18N.t.bind(I18N), v = view(), st = v.st;
      S.clear();
      ctx.fillStyle = "#f2f2f2"; ctx.fillRect(0, 0, S.W, S.H);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
      ctx.strokeStyle = "#999999"; ctx.lineWidth = 1;
      ctx.strokeRect(BOX.x + 0.5, BOX.y + 0.5, BOX.w - 1, BOX.h - 1);

      ctx.save();
      ctx.beginPath(); ctx.rect(BOX.x, BOX.y, BOX.w, BOX.h); ctx.clip();
      var g = ctx.createRadialGradient(SUN.x, SUN.y, 2, SUN.x, SUN.y, 34);   // the Sun
      g.addColorStop(0, "#fff8d0"); g.addColorStop(0.45, "#ffd23c");
      g.addColorStop(0.75, "rgba(255,190,40,0.5)"); g.addColorStop(1, "rgba(255,180,30,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(SUN.x, SUN.y, 34, 0, TAU); ctx.fill();
      ctx.fillStyle = "#f5c53a"; ctx.beginPath(); ctx.arc(SUN.x, SUN.y, 19, 0, TAU); ctx.fill();
      label(ctx, t("mp.sunL"), SUN.x, SUN.y + 34);

      earth(ctx, st);                                                        // the Earth, half in night
      body(ctx, st.moon, 5.5, "#d8d8d8", "#4a4a4a", st.eA);                  // the Moon, lit from the same side as the Earth (visMoon)
      label(ctx, t("mp.earthL"), st.earth.x, st.earth.y + 19);
      label(ctx, t("mp.moonL"), st.moon.x, st.moon.y + 16);

      if (perspective === "space") {                                          // the observer
        ctx.fillStyle = "#cc3333";
        ctx.beginPath(); ctx.arc(SPACE.x, SPACE.y, 4, 0, TAU); ctx.fill();
        label(ctx, t("mp.obs"), SPACE.x, SPACE.y + 16);
      }
      arrow(ctx, st, v);
      ctx.restore();

      ctx.fillStyle = "#fafafa"; ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      ctx.strokeStyle = "#999999"; ctx.strokeRect(PANEL.x + 0.5, PANEL.y + 0.5, PANEL.w - 1, PANEL.h - 1);
      ctx.fillStyle = "#333333"; ctx.font = "13px " + FONT;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(t("mp.title"), PANEL.x + PANEL.w / 2, PANEL.y + 8);
      if (showMoon) moonDisc(ctx, v);
    });

    /* ---- dragging the observer: spaceArrow's onPress, onMouseMove and onRelease. Pressing the arrow
            changes nothing; the next move puts its start where the pointer is ---- */
    var held = null;
    function mouse(ev) {
      var r = S.canvas.getBoundingClientRect(), k = S.W / r.width;
      return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * S.H / r.height, k: k };
    }
    function onArrow(ev, finger) {                         // on the SWF's arrow, which is 100 px long; a finger within 24 screen px
      if (perspective !== "space") return false;
      var p = mouse(ev), st = state(), a = Math.atan2(st.moon.y - SPACE.y, st.moon.x - SPACE.x);
      var dx = p.x - SPACE.x, dy = p.y - SPACE.y, along = Math.max(0, Math.min(100, dx * Math.cos(a) + dy * Math.sin(a)));
      return Math.hypot(dx - along * Math.cos(a), dy - along * Math.sin(a)) <= (finger ? 24 * p.k : 7);
    }
    S.canvas.addEventListener("pointerdown", function (ev) {
      if (held || ev.button || !onArrow(ev, ev.pointerType === "touch")) return;
      ev.preventDefault();
      try { S.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      held = { id: ev.pointerId };
    });
    S.canvas.addEventListener("pointermove", function (ev) {
      if (!held) { S.canvas.style.cursor = onArrow(ev) ? "pointer" : ""; return; }
      if (ev.pointerId !== held.id) return;
      var p = mouse(ev);
      SPACE.x = SUN.x + Math.max(-REACH, Math.min(REACH, p.x - SUN.x));
      SPACE.y = SUN.y + Math.max(-REACH, Math.min(REACH, p.y - SUN.y));
      upd();
    });
    function release(ev) { if (held && ev.pointerId === held.id) held = null; }
    S.canvas.addEventListener("pointerup", release);
    S.canvas.addEventListener("pointercancel", release);
    // a finger that lands on the arrow drags it; anywhere else on the picture it scrolls the page
    S.canvas.addEventListener("touchstart", function (ev) {
      if (onArrow(ev.changedTouches[0], true)) ev.preventDefault();
    }, { passive: false });

    // the viewing direction: from the Earth, the Sun, or the observer
    function arrow(ctx, st, v) {
      var from = perspective === "earth" ? st.earth : perspective === "sun" ? SUN : SPACE;
      var a = Math.atan2(st.moon.y - from.y, st.moon.x - from.x);
      var d = Math.hypot(st.moon.x - from.x, st.moon.y - from.y);
      var r0 = perspective === "earth" ? 0 : perspective === "sun" ? 22 : 8;
      ctx.strokeStyle = "#333333"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x + r0 * Math.cos(a), from.y + r0 * Math.sin(a));
      ctx.lineTo(from.x + (d - 9) * Math.cos(a), from.y + (d - 9) * Math.sin(a));
      ctx.stroke();
      ctx.save();
      ctx.translate(from.x + (d - 8) * Math.cos(a), from.y + (d - 8) * Math.sin(a));
      ctx.rotate(a);
      ctx.fillStyle = "#333333";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7, -3.2); ctx.lineTo(-7, 3.2);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // the SWF's globe: it turns 28 times for one orbit of the Moon (rotateEarth((360 − frame) × 28)) on top of
    // myAnim's own turn round the Sun, under a night side drawn at 45 %
    function earth(ctx, st) {
      ctx.save();
      ctx.translate(st.earth.x, st.earth.y);
      ctx.save();
      ctx.rotate(st.eA - DAYS_PER_CYCLE * st.m * RAD);
      ctx.scale(EARTH_R / 81.6, EARTH_R / 81.6);
      SwfShape.draw(ctx, EARTH_ART);
      ctx.restore();
      ctx.rotate(st.eA);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath(); ctx.arc(0, 0, EARTH_R, -Math.PI / 2, Math.PI / 2); ctx.fill();
      ctx.restore();
    }
    function body(ctx, p, r, lit, dark, a) {               // a disc with its night side towards a
      ctx.fillStyle = lit;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, a - Math.PI / 2, a + Math.PI / 2); ctx.fill();
      ctx.strokeStyle = "#333333"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    }
    function label(ctx, text, x, y) {                      // kept clear of the scene box's edges
      ctx.fillStyle = "#555555"; ctx.font = "11px " + FONT;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      var half = ctx.measureText(text).width / 2 + 4;
      ctx.fillText(text,
        Math.max(BOX.x + half, Math.min(BOX.x + BOX.w - half, x)),
        Math.min(y, BOX.y + BOX.h - 15));
    }
    // from the Earth, moonPhaseSymbol's fixed near-side photograph; from the Sun or from
    // space, the MoonRotator frame for this longitude — then the terminator mask over it
    function moonDisc(ctx, v) {
      var im;
      if (perspective === "earth") im = nearSide;
      else {
        var idx = Math.floor((((v.lon % 360) + 360) % 360) / 360 * FRAMES) % FRAMES;
        im = frames[idx];
      }
      ctx.fillStyle = "#000000";
      ctx.fillRect(DISC.x - DISC.r - 4, DISC.y - DISC.r - 4, 2 * DISC.r + 8, 2 * DISC.r + 8);
      ctx.save();
      ctx.beginPath(); ctx.arc(DISC.x, DISC.y, DISC.r, 0, TAU); ctx.clip();
      if (im && im.complete && im.naturalWidth)
        ctx.drawImage(im, DISC.x - DISC.r, DISC.y - DISC.r, 2 * DISC.r, 2 * DISC.r);
      // the SWF's mask runs on its own phase scale (0 new, 180 full), which is 180 + our
      // Sun–Moon–observer angle, so the terminator is drawn from the negative of ours
      var angle = ((-v.phase % TAU) + TAU) % TAU;
      var sign = angle < Math.PI ? -1 : 1;
      var s = DISC.r * Math.cos(angle);
      ctx.fillStyle = "rgba(0,0,0," + DARK + ")";
      ctx.beginPath();
      ctx.arc(DISC.x, DISC.y, DISC.r, -Math.PI / 2, Math.PI / 2, sign < 0);
      ctx.ellipse(DISC.x, DISC.y, Math.abs(s), DISC.r, 0, Math.PI / 2, -Math.PI / 2, sign * s > 0);
      ctx.fill();
      ctx.restore();
    }

    upd();
  }
});
