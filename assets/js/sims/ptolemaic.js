/* Ptolemaic System Simulator --------------------------------------------------
   Rebuild of the NAAP Original "ptolemaic.swf" (version ptolemaic023), written
   from its decompiled ActionScript: PtolemaicSystemClass (the model and the Orbit
   View), ZodiacStripClass, NewSunClass and the script of the main timeline.

   The model. The Earth stands still. A planet rides a small circle, the epicycle,
   whose centre rides a large one, the deferent. The deferent's centre lies off the
   Earth in the direction of the apogee, and the equant lies twice as far out on
   the same line. Two angles run with time:
     • the Sun's, 0.0172025806756283 rad a day
     • the planet's own ("anomaly"), motion rate × 1° a day
   and which circle each one drives depends on the planet type:
     • superior   the epicycle's centre moves uniformly about the equant at the
                  planet's rate, and the arm from it to the planet points where the
                  Sun does
     • inferior   the two swap: the centre follows the Sun, the arm the planet
   The Sun is drawn on a circle of its own, outside the orbits, because only its
   direction means anything. Preset values are Ptolemy's own; Mercury is left out.

   What it shows, all of it on the canvas:
     • Orbit View     the two circles, the zodiac around them, four optional lines,
                      and the planet's path: 20 pieces that fade out one by one over
                      the path duration, sampled every 1.5 days. The Sun can be
                      dragged, and the planet follows.
     • Zodiac Strip   where the Sun (S) and the planet (P) stand along the zodiac,
                      Aries on the right, with a trail that is darkest where the
                      planet moved slowest.
     • Key            five icons; clicking one shows its explanation.
   The Original's sliders, boxes, checkboxes, lists and buttons are HTML controls in
   the sidebar, its help and about texts are below the sim, and the Key, which stood
   beside the strip under the two control panels, sits below it at full width.

   Quirks kept from the Original: a preset only applies when OK is pressed; "store"
   keeps the parameters as the sliders show them, rounded; changing anything clears
   the path, and draws a bright line from where the planet was to where it is.     */
Sim.create({
  id: "ptolemaic",
  width: 632, height: 798,
  strings: {
    en: {
      "pt.params": "Planetary Parameters", "pt.presets": "presets", "pt.ok": "OK",
      "pt.venus": "Venus", "pt.mars": "Mars", "pt.jupiter": "Jupiter", "pt.saturn": "Saturn",
      "pt.epi": "epicycle size", "pt.ecc": "eccentricity", "pt.motion": "motion rate", "pt.apogee": "apogee angle",
      "pt.type": "planet type", "pt.superior": "superior", "pt.inferior": "inferior",
      "pt.memory": "Memory", "pt.store": "store", "pt.recall": "recall",
      "pt.controls": "Controls and Settings", "pt.start": "start animation", "pt.pause": "pause animation",
      "pt.rate": "animation rate", "pt.perSec": "days/s", "pt.path": "path duration", "pt.yr": "yr",
      "pt.deferent": "show deferent", "pt.epicycle": "show epicycle",
      "pt.planetVec": "show planet vector", "pt.equantVec": "show equant vector",
      "pt.sunLine": "show earth-sun line", "pt.epiLine": "show epicycle-planet line",
      "pt.reset": "reset",
      "pt.orbitView": "Orbit View", "pt.strip": "Zodiac Strip", "pt.key": "Key",
      "pt.S": "S", "pt.P": "P",
      "pt.hint1": "click on icon to", "pt.hint2": "see explanation",
      "pt.k1": "The earth. In Ptolemy's model the earth is stationary at the center.",
      "pt.k2": "The planet, which in this model orbits the earth using a circle on circle construction. The large circle is the deferent and the small one is the epicycle.",
      "pt.k3": "The sun. Note that this icon indicates the sun's direction with respect to the earth, not its absolute position in space.",
      "pt.k4": "The center of the deferent (the larger circle on which the epicycle moves).",
      "pt.k5": "The equant, which is the center of uniform motion of the epicycle around the deferent."
    },
    id: {
      "pt.params": "Parameter Planet", "pt.presets": "preset", "pt.ok": "OK",
      "pt.venus": "Venus", "pt.mars": "Mars", "pt.jupiter": "Jupiter", "pt.saturn": "Saturnus",
      "pt.epi": "ukuran episiklus", "pt.ecc": "eksentrisitas", "pt.motion": "laju gerak", "pt.apogee": "sudut apogee",
      "pt.type": "jenis planet", "pt.superior": "superior", "pt.inferior": "inferior",
      "pt.memory": "Memori", "pt.store": "simpan", "pt.recall": "panggil",
      "pt.controls": "Kontrol dan Pengaturan", "pt.start": "mulai animasi", "pt.pause": "jeda animasi",
      "pt.rate": "laju animasi", "pt.perSec": "hari/dtk", "pt.path": "durasi lintasan", "pt.yr": "thn",
      "pt.deferent": "tampilkan deferen", "pt.epicycle": "tampilkan episiklus",
      "pt.planetVec": "tampilkan vektor planet", "pt.equantVec": "tampilkan vektor ekuan",
      "pt.sunLine": "tampilkan garis bumi-matahari", "pt.epiLine": "tampilkan garis episiklus-planet",
      "pt.reset": "atur ulang",
      "pt.orbitView": "Tampilan Orbit", "pt.strip": "Jalur Zodiak", "pt.key": "Keterangan",
      "pt.S": "M", "pt.P": "P",
      "pt.hint1": "klik ikon untuk", "pt.hint2": "melihat penjelasan",
      "pt.k1": "Bumi. Dalam model Ptolemaeus, bumi diam di pusat.",
      "pt.k2": "Planet, yang dalam model ini mengitari bumi dengan susunan lingkaran di atas lingkaran. Lingkaran yang besar adalah deferen dan yang kecil adalah episiklus.",
      "pt.k3": "Matahari. Perhatikan bahwa ikon ini menunjukkan arah matahari dilihat dari bumi, bukan letaknya yang sebenarnya di ruang angkasa.",
      "pt.k4": "Pusat deferen (lingkaran besar tempat episiklus bergerak).",
      "pt.k5": "Ekuan, yaitu pusat gerak seragam episiklus di sepanjang deferen."
    }
  },
  about: {
    en: "<h3>Ptolemy's model</h3>" +
        "<p>This simulator shows how Ptolemy's geocentric model accounts for the movements of the planets. In this model the Sun, the Moon and the planets orbit a stationary Earth. A planet's path is a circle on a circle: the planet moves on a circle called the <em>epicycle</em>, which in turn moves on a larger circle called the <em>deferent</em>.</p>" +
        "<p>The key idea behind the model is that uniform circular motion is enough to account for the planets' motions. Still, it took some complications to reach the accuracy Ptolemy wanted. First, the deferent does not have to be exactly centered on the Earth. Second, the center of the epicycle's uniform motion, a point called the <em>equant</em>, does not have to be at the center of the deferent. In practice Ptolemy placed the equant twice as far from the Earth as the center of the deferent.</p>" +
        "<h3>What the panels show</h3>" +
        "<p>The <strong>Orbit View</strong> shows the model itself. The <strong>Zodiac Strip</strong> below it shows where the Sun (S) and the planet (P) would appear along the zodiac to an observer on the Earth. The zodiac is the part of the sky where the Sun and the planets are found, and its constellations are represented by their traditional symbols. The shaded trail on the strip shows where the planet has been. It is darkest where the planet moved slowest, and older parts fade.</p>" +
        "<p>These are the symbols in the Orbit View. Clicking one in the <strong>Key</strong> shows the same explanation.</p>" +
        "<ul>" +
        "<li><strong>Blue dot:</strong> the Earth. In Ptolemy's model it is stationary at the center.</li>" +
        "<li><strong>Red dot:</strong> the planet, which orbits the Earth on a circle on a circle. The large circle is the deferent and the small one is the epicycle.</li>" +
        "<li><strong>Yellow disk:</strong> the Sun. It shows the Sun's direction as seen from the Earth, not its actual position in space.</li>" +
        "<li><strong>Purple dot:</strong> the center of the deferent, the larger circle on which the epicycle moves.</li>" +
        "<li><strong>Green cross:</strong> the equant, the center of the epicycle's uniform motion around the deferent.</li>" +
        "</ul>" +
        "<h3>What you can change</h3>" +
        "<p>The sliders under <strong>Planetary Parameters</strong> adjust the model. You can also load Ptolemy's own values for a planet: choose it under <em>presets</em> and press <em>OK</em>. Mercury is left out because it needs additional complications to account for its precession. <strong>Controls and Settings</strong> sets the model in motion and controls which features are shown. You can also drag the Sun around the Earth, and the planet follows.</p>" +
        "<p>Try <em>show earth-sun line</em>. For a superior planet, the line from the epicycle's center to the planet always stays parallel to it, and the planet loops backward when it is opposite the Sun. For an inferior planet, the line from the equant to the epicycle's center stays parallel to it instead.</p>" +
        "<h3>About the original</h3>" +
        "<p>The original Flash simulator (version ptolemaic023, 8 October 2008) is part of the Solar System Models Module of the Nebraska Astronomy Applet Project. Supporting materials and more astronomy education resources are at <a href=\"https://astro.unl.edu/\" target=\"_blank\" rel=\"noopener\">astro.unl.edu</a>. Funding for that work was provided by NSF grants #0231270 and/or #0404988. Its authors permit the use of their file for noncommercial purposes as long as it remains unmodified.</p>",
    id: "<h3>Model Ptolemaeus</h3>" +
        "<p>Simulator ini menunjukkan bagaimana model geosentris Ptolemaeus menjelaskan gerak planet-planet. Dalam model ini Matahari, Bulan, dan planet-planet mengitari Bumi yang diam. Lintasan sebuah planet berupa lingkaran di atas lingkaran: planet bergerak pada lingkaran yang disebut <em>episiklus</em>, dan episiklus itu bergerak pada lingkaran yang lebih besar, yang disebut <em>deferen</em>.</p>" +
        "<p>Gagasan utama di balik model ini adalah bahwa gerak melingkar seragam sudah cukup untuk menjelaskan gerak planet-planet. Meski begitu, perlu beberapa kerumitan untuk mencapai ketelitian yang diinginkan Ptolemaeus. Pertama, deferen tidak harus berpusat tepat di Bumi. Kedua, pusat gerak seragam episiklus, yaitu titik yang disebut <em>ekuan</em>, tidak harus berada di pusat deferen. Dalam praktiknya, Ptolemaeus menempatkan ekuan dua kali lebih jauh dari Bumi daripada pusat deferen.</p>" +
        "<h3>Isi setiap panel</h3>" +
        "<p><strong>Tampilan Orbit</strong> memperlihatkan modelnya. <strong>Jalur Zodiak</strong> di bawahnya menunjukkan di mana Matahari (M) dan planet (P) akan tampak di sepanjang zodiak bagi pengamat di Bumi. Zodiak adalah bagian langit tempat Matahari dan planet-planet berada, dan rasi-rasinya dilambangkan dengan simbol tradisionalnya. Jejak berbayang pada jalur itu menunjukkan tempat-tempat yang sudah dilewati planet. Warnanya paling gelap di tempat planet bergerak paling lambat, dan bagian yang lama memudar.</p>" +
        "<p>Berikut simbol-simbol pada Tampilan Orbit. Mengeklik salah satunya di panel <strong>Keterangan</strong> memunculkan penjelasan yang sama.</p>" +
        "<ul>" +
        "<li><strong>Titik biru:</strong> Bumi. Dalam model Ptolemaeus, Bumi diam di pusat.</li>" +
        "<li><strong>Titik merah:</strong> planet, yang mengitari Bumi pada lingkaran di atas lingkaran. Lingkaran yang besar adalah deferen dan yang kecil adalah episiklus.</li>" +
        "<li><strong>Cakram kuning:</strong> Matahari. Simbol ini menunjukkan arah Matahari dilihat dari Bumi, bukan letaknya yang sebenarnya di ruang angkasa.</li>" +
        "<li><strong>Titik ungu:</strong> pusat deferen, lingkaran besar tempat episiklus bergerak.</li>" +
        "<li><strong>Tanda tambah hijau:</strong> ekuan, pusat gerak seragam episiklus di sepanjang deferen.</li>" +
        "</ul>" +
        "<h3>Yang bisa Anda ubah</h3>" +
        "<p>Penggeser di bagian <strong>Parameter Planet</strong> mengatur modelnya. Anda juga bisa memuat nilai-nilai yang dipakai Ptolemaeus sendiri untuk sebuah planet: pilih planetnya di daftar <em>preset</em>, lalu tekan <em>OK</em>. Merkurius tidak disertakan karena memerlukan kerumitan tambahan untuk menjelaskan presesinya. Bagian <strong>Kontrol dan Pengaturan</strong> menjalankan model dan mengatur apa saja yang ditampilkan. Anda juga bisa menyeret Matahari mengelilingi Bumi, dan planet akan mengikutinya.</p>" +
        "<p>Coba <em>tampilkan garis bumi-matahari</em>. Untuk planet superior, garis dari pusat episiklus ke planet selalu sejajar dengan garis itu, dan planet bergerak mundur membentuk simpul saat berseberangan dengan Matahari. Untuk planet inferior, yang selalu sejajar dengannya adalah garis dari ekuan ke pusat episiklus.</p>" +
        "<h3>Tentang versi aslinya</h3>" +
        "<p>Simulator Flash aslinya (versi ptolemaic023, 8 Oktober 2008) adalah bagian dari Solar System Models Module milik Nebraska Astronomy Applet Project. Materi pendukung dan sumber belajar astronomi lainnya tersedia di <a href=\"https://astro.unl.edu/\" target=\"_blank\" rel=\"noopener\">astro.unl.edu</a>. Pendanaannya berasal dari hibah NSF #0231270 dan/atau #0404988. Pembuatnya mengizinkan berkas mereka digunakan untuk tujuan nonkomersial selama berkas itu tidak diubah.</p>"
  },
  build: function (S) {
    var TAU = Math.PI * 2, D2R = 0.017453292519943295;
    var FONT = "Verdana, Geneva, sans-serif", ASC = 1.0059;      // Verdana's ascent, in ems
    function t(key) { return I18N.t(key); }

    /* ---- art from the SWF (swf-inspect.py canvas / glyphs), px about each clip's origin ---- */
    var ART = {
      // the deferent and the epicycle, radius 100
      circle: { nz: false, layers: [[[], [[0.05, "#666666", "M0 -100Q41.4 -100 70.7 -70.7Q100 -41.45 100 0Q100 41.45 70.7 70.7Q41.4 100 0 100Q-41.45 100 -70.7 70.7Q-100 41.45 -100 0Q-100 -41.45 -70.7 -70.7Q-41.45 -100 0 -100"]]]] },
      sun: { nz: false, layers: [[[["#ffcc00", "M2.55 -1.3Q3.15 -0.7 3.15 0.15Q3.15 1 2.55 1.55Q2 2.15 1.15 2.15Q0.3 2.15 -0.3 1.55Q-0.85 1 -0.85 0.15Q-0.85 -0.7 -0.3 -1.3Q0.3 -1.85 1.15 -1.85Q2 -1.85 2.55 -1.3Z"], [{ t: "r", m: [0.008591,0,0,0.008591,0,0], s: [[0,"#fed55a"],[1,"#febe01"]] }, "M7 0.6Q6.8 3.1 5 4.95Q2.9 7 0 7Q-2.9 7 -4.95 4.95Q-7 2.9 -7 0Q-7 -2.9 -4.95 -4.95Q-2.9 -7 0 -7Q2.9 -7 5 -4.95Q6.8 -3.1 7 -0.6L7 0.6ZM3.15 0.15Q3.15 -0.7 2.55 -1.3Q2 -1.85 1.15 -1.85Q0.3 -1.85 -0.3 -1.3Q-0.85 -0.7 -0.85 0.15Q-0.85 1 -0.3 1.55Q0.3 2.15 1.15 2.15Q2 2.15 2.55 1.55Q3.15 1 3.15 0.15Z"]], [[1, "#ffcc00", "M7 -0.6L7 0.6Q6.8 2.7 5.25 4.25Q3.5 6 1 6Q-1.5 6 -3.25 4.25Q-5 2.5 -5 0Q-5 -2.5 -3.25 -4.25Q-1.5 -6 1 -6Q3.5 -6 5.25 -4.25Q6.8 -2.7 7 -0.6"]]]] },
      // its ring while the pointer is on it
      sunHover: { nz: false, layers: [[[], [[1, "#989898", "M4.95 -4.95Q7 -2.85 7 0Q7 2.9 4.95 4.95Q2.9 7 0 7Q-2.85 7 -4.95 4.95Q-7 2.9 -7 0Q-7 -2.85 -4.95 -4.95Q-2.85 -7 0 -7Q2.9 -7 4.95 -4.95"]]]] },
      planet: { nz: false, layers: [[[["#ff6666", "M2.15 -2.1Q3 -1.25 3 0Q3 1.05 2.4 1.85L2.15 2.15Q1.25 3 0 3Q-1.25 3 -2.1 2.15L-2.35 1.85Q-3 1.05 -3 0Q-3 -1.25 -2.1 -2.1Q-1.25 -3 0 -3Q1.25 -3 2.15 -2.1Z"]], [[1, "#000000", "M2.15 -2.1Q3 -1.25 3 0Q3 1.05 2.4 1.85L2.15 2.15Q1.25 3 0 3Q-1.25 3 -2.1 2.15L-2.35 1.85Q-3 1.05 -3 0Q-3 -1.25 -2.1 -2.1Q-1.25 -3 0 -3Q1.25 -3 2.15 -2.1"]]]] },
      // the deferent's centre
      center: { nz: false, layers: [[[["#9966ff", "M1.6 -1.6Q2.25 -0.95 2.25 0Q2.25 0.95 1.6 1.6Q0.95 2.25 0 2.25Q-0.95 2.25 -1.6 1.6Q-2.25 0.95 -2.25 0Q-2.25 -0.95 -1.6 -1.6Q-0.95 -2.25 0 -2.25Q0.95 -2.25 1.6 -1.6Z"]], []]] },
      equant: { nz: false, layers: [[[], [[1.5, "#00cc33", "M4 0L0 0L0 4M-4 0L0 0L0 -4"]]]] },
      earth: { nz: false, layers: [[[["#0099ff", "M2.15 -2.1Q3 -1.25 3 0Q3 1.05 2.4 1.85L2.15 2.15Q1.25 3 0 3Q-1.25 3 -2.1 2.15L-2.35 1.85Q-3 1.05 -3 0Q-3 -1.25 -2.1 -2.1Q-1.25 -3 0 -3Q1.25 -3 2.15 -2.1Z"]], [[1, "#000000", "M2.15 -2.1Q3 -1.25 3 0Q3 1.05 2.4 1.85L2.15 2.15Q1.25 3 0 3Q-1.25 3 -2.1 2.15L-2.35 1.85Q-3 1.05 -3 0Q-3 -1.25 -2.1 -2.1Q-1.25 -3 0 -3Q1.25 -3 2.15 -2.1"]]]] },
      // the Key's Sun, drawn 225 px to the right of its origin
      sunIcon: { nz: false, layers: [[[[{ t: "r", m: [0.008591,0,0,0.008591,225,0], s: [[0,"#fed55a"],[1,"#febe01"]] }, "M230 -4.95Q232 -2.9 232 0Q232 2.9 230 4.95L229.75 5.2Q227.75 7 225 7Q222.1 7 220.05 4.95Q218 2.9 218 0Q218 -2.9 220.05 -4.95Q222.1 -7 225 -7Q227.75 -7 229.75 -5.15L230 -4.95Z"]], []]] },
      // a tab of the Key
      tab: { nz: false, layers: [[[["#ffffff", "M-15 9.05L-15 -15.95L15 -15.95L15 9.05L15 15.95L-15 15.95L-15 9.05Z"]], [[1, "#666666", "M-15 9.05L-15 -15.95L15 -15.95L15 9.05"]]]] }
    };
    /* the zodiac font's twelve signs, at 51.2 px: name, advance, outline */
    var SIGNS = [
      { name: "Aries", adv: 59.25, d: "M27.25 9.7L27.25 6.75Q27.25 -0.1 25.85 -8.65Q24.45 -17.15 22.5 -22.5Q18.2 -33.9 13.5 -33.9Q11.5 -33.9 10.2 -32.1Q8.9 -30.3 8.9 -27.25Q8.9 -23.2 11.6 -18.15L7.1 -18.15Q4.25 -23.3 4.25 -27.65Q4.25 -32.15 6.9 -35.15Q9.55 -38.2 13.55 -38.2Q19.95 -38.2 24.3 -29.85Q28.65 -21.45 29.75 -8.05L29.4 -8.05Q30.3 -21.2 34.75 -29.7Q39.2 -38.2 45.65 -38.2Q49.65 -38.2 52.3 -35.2Q54.9 -32.2 54.9 -27.7Q54.9 -23.35 52.1 -18.15L47.55 -18.15Q50.25 -23.6 50.25 -27.45Q50.25 -30.55 49 -32.35Q47.7 -34.2 45.65 -34.2Q41.1 -34.2 37 -23.6Q34.85 -18.1 33.4 -9.3Q31.9 -0.45 31.9 6.9L31.9 9.7L27.25 9.7" },
      { name: "Taurus", adv: 54.05, d: "M19.6 -19.45Q17.45 -20.05 15.85 -21.55Q14.3 -23.1 12.45 -26.4L11 -29Q8.5 -33.55 5.4 -33.55L4.25 -33.55L4.25 -37.25L6.55 -37.25Q11.65 -37.25 15.65 -30.3L17.05 -27.1Q19.55 -23.5 21.6 -22.2Q23.65 -20.95 27 -20.95Q30.35 -20.95 32.4 -22.2Q34.45 -23.5 37.05 -27.1L38.35 -30.3Q42.4 -37.25 47.4 -37.25L49.75 -37.25L49.75 -33.55L48.6 -33.55Q45.5 -33.55 42.95 -29L41.5 -26.4Q39.7 -23.1 38.1 -21.55Q36.55 -20.05 34.4 -19.45Q38.4 -17.55 40.75 -13.85Q43.1 -10.1 43.1 -5.65Q43.1 0.8 38.3 5.55Q33.5 10.3 27 10.3Q20.5 10.3 15.7 5.55Q10.9 0.8 10.9 -5.65Q10.9 -10.1 13.25 -13.85Q15.6 -17.55 19.6 -19.45L19.6 -19.45M27 5.65Q31.75 5.65 35.1 2.35Q38.45 -0.95 38.45 -5.6Q38.45 -10.3 35.1 -13.6Q31.75 -16.9 27 -16.9Q22.25 -16.9 18.9 -13.6Q15.55 -10.3 15.55 -5.6Q15.55 -0.9 18.9 2.35Q22.25 5.65 27 5.65L27 5.65" },
      { name: "Gemini", adv: 49.4, d: "M4.25 2.45L4.25 -1.45Q9.75 -2.9 13.65 -3.4L13.65 -33.7Q9.35 -34.15 4.25 -35.6L4.25 -39.5Q12.95 -37.25 24.75 -37.25Q36.5 -37.25 45.25 -39.5L45.25 -35.6Q40.1 -34.15 35.85 -33.7L35.85 -3.4L45.25 -1.45L45.25 2.45Q35.35 0 24.75 0Q14.1 0 4.25 2.45L4.25 2.45M18.3 -3.65L24.75 -4L31.2 -3.65L31.2 -33.45L24.75 -33.25L18.3 -33.45L18.3 -3.65" },
      { name: "Cancer", adv: 55.9, d: "M4.25 -5.05L4.25 -9.8Q16.25 -4.65 26.8 -4.65Q33.65 -4.65 37.6 -6Q35 -7 33.55 -9.25Q32.1 -11.5 32.1 -14.55Q32.1 -18.55 34.95 -21.4Q37.85 -24.25 41.85 -24.25Q45.85 -24.25 48.7 -21.4Q51.55 -18.55 51.55 -14.55Q51.55 -8.25 44 -4.1Q36.4 0 25.1 0Q15.35 0 4.25 -5.05L4.25 -5.05M35.55 -14.5Q35.55 -11.95 37.4 -10.1Q39.25 -8.25 41.85 -8.25Q44.5 -8.25 46.3 -10.05Q48.1 -11.85 48.1 -14.45Q48.1 -17.1 46.3 -19Q44.45 -20.85 41.85 -20.85Q39.25 -20.85 37.4 -19Q35.55 -17.15 35.55 -14.5L35.55 -14.5M51.55 -32.15L51.55 -27.4Q39.5 -32.6 29 -32.6Q22.15 -32.6 18.2 -31.25Q20.8 -30.25 22.25 -28Q23.75 -25.7 23.75 -22.7Q23.75 -18.7 20.85 -15.85Q18 -12.95 13.95 -12.95Q9.9 -12.95 7.1 -15.8Q4.25 -18.65 4.25 -22.65Q4.25 -29 11.85 -33.15Q19.4 -37.25 30.7 -37.25Q40.45 -37.25 51.55 -32.15L51.55 -32.15M20.3 -22.7Q20.3 -25.3 18.4 -27.15Q16.5 -29 13.9 -29Q11.3 -29 9.5 -27.2Q7.7 -25.4 7.7 -22.75Q7.7 -20.1 9.55 -18.25Q11.35 -16.4 13.95 -16.4Q16.6 -16.4 18.45 -18.25Q20.3 -20.1 20.3 -22.7L20.3 -22.7" },
      { name: "Leo", adv: 48.25, d: "M44.05 5.95Q39.5 10.3 35.4 10.3Q31.8 10.3 29.35 7.9Q26.95 5.5 26.95 2Q26.95 -2.5 31.6 -12.35L33.95 -17.35Q36.6 -23.05 36.6 -26.55Q36.6 -30.95 34.05 -33.6Q31.5 -36.25 27.35 -36.25Q23.4 -36.25 21 -33.9Q18.6 -31.6 18.6 -27.75Q18.6 -24.1 20.95 -19.25L21.9 -17.25Q24.35 -12.2 24.35 -9.8Q24.35 -5.85 21.35 -2.9Q18.35 0 14.3 0Q10.1 0 7.2 -2.9Q4.25 -5.85 4.25 -10.05Q4.25 -14.1 7.15 -17.05Q10.05 -20 14.05 -20L16.6 -19.5Q13.95 -23.95 13.95 -27.95Q13.95 -33.25 17.75 -36.8Q21.55 -40.3 27.3 -40.3Q33.6 -40.3 37.45 -36.55Q41.25 -32.85 41.25 -26.75Q41.25 -23.75 40.65 -21.55Q40 -19.35 37.7 -14.45L36 -10.75Q31.55 -1.1 31.55 1.65Q31.55 3.6 32.65 4.8Q33.8 6 35.5 6Q37.9 6 41.45 3.05L44.05 5.95M8 -10.05Q8 -7.35 9.8 -5.5Q11.55 -3.7 14.15 -3.7Q16.7 -3.7 18.5 -5.55Q20.3 -7.4 20.3 -10Q20.3 -12.65 18.5 -14.45Q16.7 -16.3 14.1 -16.3Q11.6 -16.3 9.8 -14.45Q8 -12.65 8 -10.05L8 -10.05" },
      { name: "Virgo", adv: 47.85, d: "M11.9 -23.2L11.9 0L7.25 0L7.25 -26.85Q7.25 -32.15 4.25 -37.3L8.85 -37.3Q11.15 -34.15 11.6 -30.1Q12.8 -34.4 15.4 -37.25L19.4 -37.95Q22.15 -34.5 22.5 -29.6Q23.1 -33.25 26.45 -37.25L30.45 -37.95Q33.7 -33.5 33.7 -28.4L33.7 -22Q34.2 -25.85 35.95 -28.4L39.5 -29.6Q43.65 -23.25 43.65 -16.5Q43.65 -11.15 41.3 -6.4Q38.95 -1.7 34.4 2.15Q34.8 4.95 38.15 9.7L33.1 9.7Q31.35 7.45 30.35 4.5Q27.4 6.4 21.8 7.2L21.8 3.2Q26.75 2.15 29.4 0.6Q29.05 -1.4 29.05 -3.85L29.05 -25.9Q29.05 -31.15 27.9 -33.55Q24.6 -29.7 22.8 -22.35L22.8 0L18.15 0L18.15 -24.7Q18.15 -31.3 17 -33.55Q13.75 -29.45 11.9 -23.2L11.9 -23.2M33.7 -1.95Q35.9 -4.95 37.45 -8.6Q39 -12.2 39 -16.3Q39 -20.55 37.5 -24.25Q35.4 -21.2 33.7 -15.75L33.7 -1.95" },
      { name: "Libra", adv: 48.5, d: "M4.25 -3.6L4.25 -8.25L44.3 -8.25L44.3 -3.6L4.25 -3.6M20.7 -18.65L20.7 -14.5L4.25 -14.5L4.25 -19.15L15.1 -19.15Q12.15 -21.45 12.15 -25.4Q12.15 -30.25 15.75 -33.75Q19.3 -37.25 24.3 -37.25Q29.25 -37.25 32.85 -33.75Q36.45 -30.25 36.45 -25.4Q36.45 -21.45 33.5 -19.15L44.3 -19.15L44.3 -14.5L27.85 -14.5L27.85 -18.65Q31.8 -21.2 31.8 -25.2Q31.8 -28.25 29.55 -30.4Q27.35 -32.6 24.3 -32.6Q21.2 -32.6 19 -30.45Q16.8 -28.25 16.8 -25.2Q16.8 -21.2 20.7 -18.65L20.7 -18.65" },
      { name: "Scorpius", adv: 52.55, d: "M7.35 0L7.35 -26.35Q7.35 -32.65 4.25 -37.25L8.95 -37.25Q11.2 -33.8 11.65 -30.1Q12.75 -34.15 15.45 -37.2L19.45 -37.95Q22.2 -34.8 22.6 -29.75Q23.25 -33.3 26.45 -37.2L30.5 -37.95Q33.75 -33.65 33.75 -28.1L33.75 -5.5Q33.75 -1.95 33.95 -0.8Q34.2 0.35 34.95 1.2Q36.35 2.65 39.8 2.65L41.5 2.65L41.5 -1L48.25 4.7L41.5 10.2L41.5 6.65L38.65 6.65Q33.7 6.65 31.4 4Q29.1 1.35 29.1 -4.35L29.1 -26.2Q29.1 -31.55 27.95 -33.6Q24.4 -29.2 22.85 -22.35L22.85 0L18.2 0L18.2 -24.9Q18.2 -31.35 17.05 -33.6Q13.7 -29.5 12 -23.15L12 0L7.35 0" },
      { name: "Sagittarius", adv: 47.6, d: "M40.85 -35.6L43.4 -16.9L38.9 -16.25L37.1 -29.25L21.65 -13.4L29.35 -5.7L26.25 -2.65L18.55 -10.35L7.25 0.9L4.25 -2.1L15.55 -13.35L7.85 -21.05L10.9 -24.1L18.6 -16.4L34.45 -31.9L21.45 -33.7L22.1 -38.2L40.85 -35.6" },
      { name: "Capricorn", adv: 56.2, d: "M13.15 -10.75L13.15 -12.5Q13.15 -16 11.95 -22.35Q10.7 -28.75 9.7 -30.7Q8.35 -33.25 5.45 -33.25L4.25 -33.25L4.25 -37.3L7.5 -37.3Q11.6 -37.3 12.85 -34.3Q15 -30.35 16 -22.35Q17.5 -31.3 22.5 -37.25L27.85 -38.2Q29.85 -33.85 31 -25.8L31.65 -21.45L32.1 -18.05L32.8 -12.45Q35.9 -19.15 42.4 -19.15Q46.3 -19.15 49.1 -16.45Q51.85 -13.75 51.85 -9.9Q51.85 -5.75 49.05 -2.9Q46.25 0 42.25 0Q36.85 0 33.4 -4Q30.85 3.05 28.65 5.15Q26.45 7.25 21.35 7.25L17.55 7.25L17.55 3.25L19.6 3.25Q24.05 3.25 25.7 1.45Q27.35 -0.3 30 -7.95Q28.8 -10 28.4 -11.45Q28 -12.95 27.45 -17.6L26.5 -24.8Q25.6 -31.55 24.75 -33.8Q22.25 -30.4 20 -24.2Q17.8 -18.05 17.8 -13.2L17.8 -10.75L13.15 -10.75M34.55 -7.7Q38.2 -3.7 41.95 -3.7Q44.45 -3.7 46.15 -5.45Q47.8 -7.2 47.8 -9.85Q47.8 -12.15 46.25 -13.8Q44.65 -15.4 42.4 -15.4Q37.4 -15.4 34.55 -7.7L34.55 -7.7" },
      { name: "Aquarius", adv: 54.6, d: "M4.25 -6.15L18.6 -15.5L21.6 -8.55L32.15 -15.5L35.05 -8.55L45.6 -15.5L50.25 -4.5L46.65 -3L43.75 -9.95L33.2 -3L30.25 -9.95L19.75 -3L16.8 -9.95L6.3 -3L4.25 -6.15M4.3 -24.9L18.65 -34.25L21.6 -27.3L32.15 -34.25L35.1 -27.3L45.65 -34.25L50.3 -23.25L46.65 -21.75L43.8 -28.75L33.2 -21.75L30.25 -28.75L19.75 -21.75L16.8 -28.75L6.3 -21.75L4.3 -24.9" },
      { name: "Pisces", adv: 40, d: "M16.9 -17.55Q16.9 -13.45 14.8 -8.4Q12.65 -3.3 8.95 0.9L4.25 0.9Q12.25 -8.2 12.25 -17.55L4.55 -17.55L4.55 -21.25L12.25 -21.25Q11.8 -29.25 4.25 -38.2L8.75 -38.2Q15.9 -30.55 16.85 -21.25L23.4 -21.25Q24.35 -30.55 31.5 -38.2L36 -38.2Q28.45 -29.25 28 -21.25L35.7 -21.25L35.7 -17.55L28 -17.55Q28 -8.2 36 0.9L31.25 0.9Q27.55 -3.3 25.45 -8.35Q23.35 -13.45 23.35 -17.55L16.9 -17.55" }
    ];
    SIGNS.forEach(function (s) { s.path = new Path2D(s.d); });

    /* ---- layout, in canvas px: the SWF's stage without its 30 px title bar ---- */
    var ORBIT = { x: 7, y: 7, w: 618, h: 575, key: "pt.orbitView" };
    var STRIP = { x: 7, y: 589, w: 618, h: 84, key: "pt.strip" };
    var KEY = { x: 7, y: 680, w: 618, h: 111, key: "pt.key" };
    var EARTH = { x: 315.9, y: 300.9 };                          // sysMC; the model's origin
    var ZODIAC = { x: 15.9, y: 640.9, w: 600 };                  // zodiacMC
    var TAB = { x: KEY.x + 45.45, y: KEY.y + 45.75, step: 35.85 }; // the first of five
    var BOX = { x: KEY.x + 17.9, y: KEY.y + 54.8, w: 580.9, h: 44 };
    var ICONS = [["earth", -0.35, -3], ["planet", -0.1, -3.5], ["sunIcon", -225.11, -3.35], ["center", -0.4, -3.1], ["equant", 0.25, -2.75]];

    /* =============================== the model =============================== */
    var PRESETS = {                                               // Ptolemy's own values
      Venus: { epicycle: 0.719444, eccentricity: 0.020833, apogee: 46.167, motion: 1.6021, type: "inferior" },
      Mars: { epicycle: 0.658333, eccentricity: 0.1, apogee: 106.667, motion: 0.52406, type: "superior" },
      Jupiter: { epicycle: 0.191667, eccentricity: 0.045833, apogee: 152.15, motion: 0.0831224, type: "superior" },
      Saturn: { epicycle: 0.108333, eccentricity: 0.056944, apogee: 224.167, motion: 0.0334883, type: "superior" }
    };
    var R = 100;                                                  // the deferent's radius, px
    var SUN_R = 225, SUN_RATE = 0.0172025806756283;               // px; rad a day
    var PIECES = 20, SAMPLE = 1.5, YEAR = 365.24667;              // pieces of path; days
    // lengths in px about the Earth, x to the right and y up; angles in radians; time in days
    var epicycleR = 0, eccentricity = 0, apogee = 0, motion = 0, superior = true, pathDays = 0;
    var time = 0, anomaly = 0, sunAngle = 0;
    var deferent = { x: 0, y: 0 }, equant = { x: 0, y: 0 }, equantAngle = 0, equantDist = 0;
    var epicycle = { x: 0, y: 0 }, planet = { x: 0, y: 0 }, sun = { x: 0, y: 0 }, longitude = 0;   // y down, as drawn

    /* where the epicycle's centre and the planet are at the two angles */
    function locate(anom, sunA) {
      var alpha = (superior ? anom : sunA) - equantAngle;         // seen from the equant
      var q = Math.max(-1, Math.min(1, equantDist / R * Math.sin(Math.PI - alpha)));
      var angle = equantAngle + (alpha - Math.asin(q));           // seen from the deferent's centre
      var arm = superior ? sunA : anom;
      var ex = deferent.x + R * Math.cos(angle), ey = -(deferent.y + R * Math.sin(angle));
      return { ex: ex, ey: ey, px: ex + epicycleR * Math.cos(arm), py: ey - epicycleR * Math.sin(arm) };
    }
    function update() {
      var p = locate(anomaly, sunAngle);
      epicycle.x = p.ex; epicycle.y = p.ey; planet.x = p.px; planet.y = p.py;
      sun.x = SUN_R * Math.cos(sunAngle); sun.y = -SUN_R * Math.sin(sunAngle);
      longitude = Math.atan2(planet.y, planet.x);
    }
    function placePoints() {
      deferent.x = eccentricity * Math.cos(apogee); deferent.y = eccentricity * Math.sin(apogee);
      equant.x = 2 * deferent.x; equant.y = 2 * deferent.y;
      var dx = equant.x - deferent.x, dy = equant.y - deferent.y;
      equantAngle = Math.atan2(dy, dx); equantDist = Math.sqrt(dx * dx + dy * dy);
    }

    /* ---- the path: PIECES polylines, the newest at full strength ---- */
    var pieces = [], piece = 0, pieceDays = 0;                    // piece: the newest one
    var tip = null, tipLine = false;                              // where the last sample was; is it joined to the planet?
    var sampledTo = 0, sampledAnomaly = 0, sampledSun = 0, longitudes = [];
    /* ---- the strip's trail: PIECES lists of [from, to, colour], and one from the last sample to now ---- */
    var trail = [], trailPiece = 0, trailDays = 0, trailX = null, trailColor = null, trailNow = [];
    var stripSun = 0, stripPlanet = 0;

    function clearPath() {
      pieces = []; trail = [];
      for (var i = 0; i < PIECES; i++) { pieces.push([]); trail.push([]); }
      piece = 0; pieceDays = 0; tipLine = false;
      tip = { x: planet.x, y: planet.y };                         // (the position before any change)
      pieces[0].push(tip);
      sampledTo = time; sampledAnomaly = anomaly; sampledSun = sunAngle;
      trailPiece = 0; trailDays = 0; trailX = null; trailNow = [];
    }
    function updatePath() {
      var perPiece = pathDays / PIECES, n = Math.floor((time - sampledTo) / SAMPLE);
      longitudes = [];
      for (var i = 0; i < n; i++) {
        sampledAnomaly += SAMPLE * motion; sampledSun += SAMPLE * SUN_RATE;
        pieceDays += SAMPLE;
        if (pieceDays > perPiece) {                               // on to the next piece: the oldest one
          pieceDays %= perPiece;
          piece = (piece + 1) % PIECES;
          pieces[piece] = [tip];
        }
        var p = locate(sampledAnomaly, sampledSun);
        longitudes.push(Math.atan2(p.py, p.px));
        tip = { x: p.px, y: p.py };
        pieces[piece].push(tip);
      }
      sampledTo += n * SAMPLE;
      tipLine = true;
    }

    function wrap(v, n) { return ((v % n) + n) % n; }
    function stripX(lon) { return wrap(lon * (ZODIAC.w / TAU), ZODIAC.w); }
    function band(list, last, now, color) {                       // (a step across the strip's ends is two bands)
      if (now > ZODIAC.w - 150 && last < 150) list.push([0, last, color], [now, ZODIAC.w, color]);
      else if (now < 150 && last > ZODIAC.w - 150) list.push([0, now, color], [last, ZODIAC.w, color]);
      else list.push([Math.min(last, now), Math.max(last, now), color]);
    }
    function updateStrip() {
      stripSun = stripX(-sunAngle);
      stripPlanet = stripX(longitude);
      if (trailX === null) trailX = stripPlanet;
      longitudes.forEach(function (lon) {
        trailDays += SAMPLE;
        if (trailDays > pathDays / PIECES) {
          trailDays %= pathDays / PIECES;
          trailPiece = (trailPiece + 1) % PIECES;
          trail[trailPiece] = [];
        }
        var x = stripX(lon), dx = wrap(x - trailX, ZODIAC.w);
        if (dx > ZODIAC.w / 2) dx = ZODIAC.w - dx;
        var c = Math.floor(216 - 112 * Math.max(0, 1 - dx / 3));  // the slower, the darker
        trailColor = "rgb(" + (21 + c) + "," + c + "," + c + ")";
        band(trail[trailPiece], trailX, x, trailColor);
        trailX = x;
      });
      trailNow = [];
      if (trailColor) band(trailNow, trailX, stripPlanet, trailColor);
    }

    function updateAll() { update(); updatePath(); updateStrip(); S.requestDraw(); }
    function advance(days) {
      time += days; anomaly += motion * days; sunAngle += SUN_RATE * days;
      updateAll();
    }
    /* every setter clears the path first, while the planet still stands where it was */
    function setEpicycle(v) { epicycleR = v * R; clearPath(); update(); }
    function setEccentricity(v) { eccentricity = Math.min(v * R, 0.6 * R); placePoints(); clearPath(); update(); }
    function setApogee(deg) { apogee = deg * D2R; placePoints(); clearPath(); update(); }
    function setMotion(deg) { motion = deg * D2R; clearPath(); }
    function setType(type) { superior = type === "superior"; clearPath(); }
    function setPathTime(years) { pathDays = years * YEAR; clearPath(); }
    function setSunAngle(a) { sunAngle = wrap(a, TAU); clearPath(); updateAll(); }

    /* For tests only: what the picture is drawn from, which no control or label shows
       (docs/adr/0002). Px about the Earth with y down, days, radians. */
    this.readModel = function () {
      return { days: time, sunAngle: sunAngle, anomaly: anomaly, superior: superior, epicycleRadius: epicycleR, deferentRadius: R,
        sun: { x: sun.x, y: sun.y }, planet: { x: planet.x, y: planet.y }, epicycle: { x: epicycle.x, y: epicycle.y },
        deferent: { x: deferent.x, y: -deferent.y }, equant: { x: equant.x, y: -equant.y },
        planetLongitude: longitude, stripSun: stripSun, stripPlanet: stripPlanet,
        path: pieces.map(function (p) { return p.slice(); }), newestPiece: piece,
        trail: trail.map(function (b) { return b.slice(); }), newestTrail: trailPiece };
    };

    /* =============================== the sidebar =============================== */
    var aside = S.canvas.closest(".sim-layout").querySelector(".sim-controls"), syncing = false;
    function enable(button, on) {                                 // (the page has no look of its own for a disabled button)
      button.disabled = !on;
      button.style.opacity = on ? "" : "0.45"; button.style.cursor = on ? "" : "default";
    }

    /* Flash reads a typed number by adding up its digits, each divided by its power of ten. The sum can land a
       hair above or below the number, which decides where half a step goes: 0.145 gives 0.15, 0.035 gives 0.03. */
    function typedNumber(text) {
      var m = /^([+\-]?)(\d*)\.?(\d*)$/.exec(text), sum = 0;
      if (!m || !(m[2] + m[3])) return parseFloat(text);          // (with an exponent, or not a number)
      (m[2] + m[3]).split("").forEach(function (digit, i) {
        var power = m[2].length - 1 - i;
        sum += power < 0 ? digit / Math.pow(10, -power) : digit * Math.pow(10, power);
      });
      return m[1] === "-" ? -sum : sum;
    }

    /* one of the four parameters: a slider with a box to type in, both holding the value
       rounded to `digits` decimals (Standard Slider v6) */
    function parameter(key, min, max, digits, start, change) {
      var step = Math.pow(10, -digits), value = rounded(start), typing = false;
      function rounded(v) { return step * Math.round(Math.min(max, Math.max(min, v)) / step); }
      function shown() { return value.toFixed(digits); }
      var ctl = S.slider({ labelKey: key, min: min, max: max, step: step, value: value, format: shown,
        on: function (v) { if (syncing) return; set(v); change(value); } });
      ctl.input.setAttribute("data-i18n-attr", "aria-label:" + key);
      var box = document.createElement("input");
      box.type = "text"; box.inputMode = "decimal"; box.maxLength = 5; box.autocomplete = "off";
      box.style.cssText = "width:5.6em;padding:4px 8px;text-align:center;font:.82rem var(--mono);color:var(--accent-warm);" +
        "background:var(--bg);border:1px solid var(--border);border-radius:8px";
      var row = ctl.input.parentNode.querySelector("label");
      row.style.alignItems = "center";
      row.replaceChild(box, row.querySelector(".val"));           // (inside the label, so the name is the box's too)
      function set(v) {
        value = rounded(v);
        syncing = true; ctl.set(value); syncing = false;
        typing = false; box.style.fontStyle = "normal"; box.value = shown();
      }
      function enter() {                                          // (not a number: the old value goes in again)
        var v = typedNumber(box.value);
        set(isFinite(v) ? v : value);
        change(value);
      }
      box.addEventListener("input", function () {
        box.value = box.value.replace(/,/g, ".").replace(/[^0-9.Ee+\-]/g, "");
        typing = true; box.style.fontStyle = "italic";
      });
      box.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && typing) enter();
        else if (ev.key === "Escape") set(value);
      });
      box.addEventListener("blur", function (ev) {
        if (!typing) return;
        if (ev.relatedTarget === ctl.input) set(value); else enter();   // (reaching for the slider drops what was typed)
      });
      return { value: function () { return value; }, set: set };
    }
    function changed(setter) {                                    // what a learner's own change does
      return function (v) { setter(v); enable(okBtn, true); updateAll(); };
    }

    S.group("pt.params");
    var presetCtl = S.select({ labelKey: "pt.presets", value: "Mars",
      options: Object.keys(PRESETS).map(function (n) { return { v: n, labelKey: "pt." + n.toLowerCase() }; }),
      on: function () { enable(okBtn, true); } });
    var presetBox = aside.lastElementChild;
    var okBtn = S.button({ labelKey: "pt.ok", on: function () { applyPreset(); } });
    (function () {                                                // the list and its OK button on one line
      var row = document.createElement("div"), list = presetBox.querySelector("select"), was = okBtn.parentNode;
      row.style.cssText = "display:flex;gap:10px";
      list.style.flex = "1";
      list.setAttribute("data-i18n-attr", "aria-label:pt.presets");
      row.appendChild(list); row.appendChild(okBtn);
      presetBox.appendChild(row); was.remove();
    })();
    var mars = PRESETS.Mars;                                      // the one it opens with
    var epicycleCtl = parameter("pt.epi", 0, 0.75, 2, mars.epicycle, changed(setEpicycle));
    var eccentricityCtl = parameter("pt.ecc", 0, 0.2, 2, mars.eccentricity, changed(setEccentricity));
    var motionCtl = parameter("pt.motion", 0.01, 4.5, 2, mars.motion, changed(setMotion));
    var apogeeCtl = parameter("pt.apogee", 0, 360, 1, mars.apogee, changed(setApogee));

    /* the planet type is a pair of radio buttons */
    var typeBox = document.createElement("div"), typeName = document.createElement("label"), typeRow = document.createElement("div");
    typeBox.className = "ctl"; typeName.setAttribute("data-i18n", "pt.type");
    typeRow.style.cssText = "display:flex;gap:22px";
    typeRow.setAttribute("role", "radiogroup"); typeRow.setAttribute("data-i18n-attr", "aria-label:pt.type");
    typeBox.appendChild(typeName); typeBox.appendChild(typeRow); aside.appendChild(typeBox);
    function typeButton(type) {
      var ctl = S.toggle({ labelKey: "pt." + type, value: type === mars.type, on: function (v) { if (v && !syncing) changed(setType)(type); } });
      var row = aside.lastElementChild, input = row.querySelector("input");
      input.type = "radio"; input.name = "pt-planet-type";
      typeRow.appendChild(row);
      return ctl;
    }
    var superiorCtl = typeButton("superior"), inferiorCtl = typeButton("inferior");
    function showType(type) {
      syncing = true; superiorCtl.set(type === "superior"); inferiorCtl.set(type === "inferior"); syncing = false;
    }

    S.group("pt.memory");
    var memory = null;
    S.button({ labelKey: "pt.store", on: function () { store(); } });
    var recallBtn = S.button({ labelKey: "pt.recall", on: function () { recall(); } });

    S.group("pt.controls");
    var rate = 100;                                               // days a second
    var loop = S.loop(function (dt) { advance(rate * dt); });
    var animateBtn = S.button({ labelKey: "pt.start", primary: true, on: function () { animate(!loop.playing); } });
    var rateCtl = S.slider({ labelKey: "pt.rate", min: 1, max: 500, step: 0.1, value: 100,
      format: function (v) { return v.toFixed(1) + " " + t("pt.perSec"); }, on: function (v) { rate = v; } });
    var show = {};
    var showCtls = [["deferent", "pt.deferent", true], ["epicycle", "pt.epicycle", true], ["planetVec", "pt.planetVec", false],
      ["equantVec", "pt.equantVec", false], ["sunLine", "pt.sunLine", false], ["epiLine", "pt.epiLine", false]].map(function (c) {
      show[c[0]] = c[2];
      var ctl = S.toggle({ labelKey: c[1], value: c[2], on: function (v) { show[c[0]] = v; } });
      return { reset: function () { ctl.set(c[2]); } };
    });
    var pathCtl = S.slider({ labelKey: "pt.path", min: 0.3, max: 10, step: 0.01, value: 2.5,
      format: function (v) { return v.toFixed(2) + " " + t("pt.yr"); }, on: function (v) { setPathTime(v); } });
    S.button({ labelKey: "pt.reset", on: function () { onReset(); } });

    function animate(on) {
      if (on) loop.play(); else loop.pause();
      var key = on ? "pt.pause" : "pt.start";
      animateBtn.setAttribute("data-i18n", key); animateBtn.textContent = t(key);
    }
    function load(p) {                                            // a preset or the memory, in the Original's order
      setEpicycle(p.epicycle); setEccentricity(p.eccentricity); setApogee(p.apogee); setMotion(p.motion); setType(p.type);
      updateAll();
      showType(p.type);
      epicycleCtl.set(p.epicycle); eccentricityCtl.set(p.eccentricity); motionCtl.set(p.motion); apogeeCtl.set(p.apogee);
    }
    function applyPreset() { load(PRESETS[presetCtl.value()]); enable(okBtn, false); }
    function store() {
      memory = { epicycle: epicycleCtl.value(), eccentricity: eccentricityCtl.value(), apogee: apogeeCtl.value(), motion: motionCtl.value(),
        type: superior ? "superior" : "inferior", anomaly: anomaly, sunAngle: sunAngle };
      enable(recallBtn, true);
    }
    function recall() {
      animate(false);
      anomaly = memory.anomaly; sunAngle = memory.sunAngle;
      load(memory);
      enable(okBtn, true);
    }
    function onReset() {
      animate(false);
      enable(recallBtn, false);
      anomaly = 0; sunAngle = 0;
      presetCtl.set("Mars"); applyPreset();
      rateCtl.set(100); pathCtl.set(2.5);
      showCtls.forEach(function (c) { c.reset(); });
      S.requestDraw();
    }

    /* =============================== the canvas =============================== */
    // (the arrow stays an arrow over the Sun and the tabs: the Original switches Flash's hand off for both)
    var tab = 0, sunHover = false, drag = null;                   // drag: how far the Sun's angle is from the pointer's
    function at(ev) {
      var r = S.canvas.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * S.W / r.width, y: (ev.clientY - r.top) * S.H / r.height, px: S.W / r.width };
    }
    function pointerAngle(p) { return Math.atan2(-(p.y - EARTH.y), p.x - EARTH.x); }
    function onSun(p, touch) {                                    // (a finger gets 22 screen px around the Sun)
      return Math.hypot(p.x - EARTH.x - sun.x, p.y - EARTH.y - sun.y) <= (touch ? Math.max(14, 22 * p.px) : 7.5);
    }
    function tabAt(p, touch) {
      var i = Math.round((p.x - TAB.x) / TAB.step);
      if (i < 0 || i > 4 || Math.abs(p.x - TAB.x - i * TAB.step) > (touch ? TAB.step / 2 : 15)) return -1;
      return p.y >= TAB.y - (touch ? 26 : 16) && p.y <= TAB.y + 16 ? i : -1;
    }
    S.canvas.addEventListener("pointerdown", function (ev) {
      var p = at(ev), touch = ev.pointerType === "touch";
      if (ev.button > 0) return;
      if (onSun(p, touch)) {
        drag = pointerAngle(p) - sunAngle;
        sunHover = true;
        try { S.canvas.setPointerCapture(ev.pointerId); } catch (e) { /* no live pointer */ }
        ev.preventDefault(); S.requestDraw();
        return;
      }
      var i = tabAt(p, touch);
      if (i >= 0) { tab = i; S.requestDraw(); }
    });
    S.canvas.addEventListener("pointermove", function (ev) {
      var p = at(ev), touch = ev.pointerType === "touch";
      if (drag !== null) { setSunAngle(pointerAngle(p) - drag); return; }
      if (touch) return;
      var over = onSun(p, false);
      if (over !== sunHover) { sunHover = over; S.requestDraw(); }
    });
    function release(ev) {
      if (drag === null) return;
      drag = null;
      sunHover = ev.pointerType !== "touch" && onSun(at(ev), false);
      S.requestDraw();
    }
    S.canvas.addEventListener("pointerup", release);
    S.canvas.addEventListener("pointercancel", release);
    S.canvas.addEventListener("pointerleave", function () { if (drag === null && sunHover) { sunHover = false; S.requestDraw(); } });
    // a finger on the Sun drags it; anywhere else it still scrolls the page
    S.canvas.addEventListener("touchstart", function (ev) { if (onSun(at(ev.touches[0]), true)) ev.preventDefault(); }, { passive: false });

    /* =============================== drawing =============================== */
    function font(ctx, px, style) { ctx.font = (style ? style + " " : "") + px + "px " + FONT; }
    function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    function stamp(ctx, spec, x, y, scale) {
      ctx.save(); ctx.translate(x, y); if (scale !== undefined) ctx.scale(scale, scale);
      SwfShape.draw(ctx, spec); ctx.restore();
    }

    /* Panel Background: #fafafa with a #666666 border, a 14 px title and a #cccccc rule */
    function panel(ctx, b) {
      ctx.fillStyle = "#fafafa"; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = "#666666"; ctx.lineWidth = 1; ctx.strokeRect(b.x, b.y, b.w, b.h);
      font(ctx, 14); ctx.fillStyle = "#333333";
      var title = t(b.key);
      FlashText.fill(ctx, title, b.x + 5, b.y + 18.08, "left");
      ctx.strokeStyle = "#cccccc"; ctx.lineCap = "round";
      line(ctx, b.x + 10 + FlashText.textWidth(ctx, title), b.y + 14.44, b.x + b.w - 5, b.y + 14.44);
    }

    /* Zodiac Symbol: a 25 px sign over its name in 12 px bold, scaled as one */
    function sign(ctx, s, x, y, scale, symbolAlpha, nameAlpha) {
      var k = 25 / 51.2, w = Math.floor(s.adv * k * 20) / 20;
      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
      ctx.fillStyle = "#000000";
      ctx.globalAlpha = nameAlpha; font(ctx, 12, "bold");
      FlashText.fill(ctx, s.name, 0, 9.95 + ASC * 12, "center");
      ctx.globalAlpha = symbolAlpha;
      ctx.translate(0.1 - w / 2, -21.5 + 46.05 * k); ctx.scale(k, k);
      ctx.fill(s.path, "evenodd");
      ctx.restore();
    }

    /* the fading path, and the bright line from its last sample to the planet */
    function drawPath(ctx) {
      ctx.lineWidth = 1; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "#ff6666";
      for (var i = 0; i < PIECES; i++) {
        var p = pieces[i];
        if (p.length < 2) continue;
        ctx.globalAlpha = (wrap(i - piece - 1, PIECES) + 1) / PIECES;
        ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y);
        for (var j = 1; j < p.length; j++) ctx.lineTo(p[j].x, p[j].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (tipLine && (tip.x !== planet.x || tip.y !== planet.y)) { ctx.strokeStyle = "#ff0000"; line(ctx, tip.x, tip.y, planet.x, planet.y); }
    }

    function drawOrbits(ctx) {
      var i, a;
      ctx.save(); ctx.translate(EARTH.x, EARTH.y);
      ctx.strokeStyle = "#000000"; ctx.lineWidth = 1; ctx.lineCap = "round";
      for (i = 0; i < 12; i++) {
        a = i * 30 * D2R; line(ctx, 250 * Math.cos(a), -250 * Math.sin(a), 270 * Math.cos(a), -270 * Math.sin(a));
        a = (15 + i * 30) * D2R; sign(ctx, SIGNS[i], 260 * Math.cos(a), -260 * Math.sin(a), 0.7, 1, 1);
      }
      ctx.strokeStyle = "#a0a0a0"; ctx.lineWidth = 1; ctx.lineCap = "round";
      if (show.equantVec) line(ctx, equant.x, -equant.y, epicycle.x, epicycle.y);
      if (show.planetVec) line(ctx, 0, 0, 250 * Math.cos(longitude), 250 * Math.sin(longitude));
      if (show.epiLine) line(ctx, epicycle.x, epicycle.y, planet.x, planet.y);
      if (show.sunLine) line(ctx, 0, 0, sun.x, sun.y);
      stamp(ctx, ART.sun, sun.x, sun.y); if (sunHover) stamp(ctx, ART.sunHover, sun.x, sun.y);
      if (show.deferent) stamp(ctx, ART.circle, deferent.x, -deferent.y, R / 100);
      stamp(ctx, ART.earth, 0, 0);
      stamp(ctx, ART.center, deferent.x, -deferent.y);
      if (show.epicycle && epicycleR > 0) stamp(ctx, ART.circle, epicycle.x, epicycle.y, epicycleR / 100);
      stamp(ctx, ART.planet, planet.x, planet.y);
      stamp(ctx, ART.equant, equant.x, -equant.y);
      drawPath(ctx);
      ctx.restore();
    }

    /* the strip: the Sun's bar, the signs, the trail over them, the planet's bar on top */
    function bar(ctx, x, label, color, squash) {
      ctx.save(); ctx.translate(x, 0); ctx.scale(1, squash);
      ctx.fillStyle = color; ctx.fillRect(-1.3, -11, 2.6, 22);
      font(ctx, 12, "bold"); FlashText.fill(ctx, label, 0, -31.05 + ASC * 12, "center");
      ctx.restore();
    }
    function drawStrip(ctx) {
      var i, m;
      ctx.save(); ctx.translate(ZODIAC.x, ZODIAC.y);
      bar(ctx, stripSun, t("pt.S"), "#febe01", 0.72728);
      for (i = 0; i < 12; i++) sign(ctx, SIGNS[i], ZODIAC.w - (15 + i * 30) * 5 / 3, 4, 0.65, 0.4, 0.65);
      // neighbouring bands meet on whole device pixels, or a pale seam shows between them
      m = ctx.getTransform();
      function edge(x) { return (Math.round(m.a * x + m.e) - m.e) / m.a; }
      function bands(list) {
        for (var j = 0; j < list.length; j++) {
          var x = edge(list[j][0]), w = edge(list[j][1]) - x;
          if (w > 0) { ctx.fillStyle = list[j][2]; ctx.fillRect(x, -10, w, 20); }
        }
      }
      for (i = 0; i < PIECES; i++) { ctx.globalAlpha = (5 + wrap(i - trailPiece - 1, PIECES) * 50 / PIECES) / 100; bands(trail[i]); }
      ctx.globalAlpha = 0.55; bands(trailNow);
      ctx.globalAlpha = 1;
      bar(ctx, stripPlanet, t("pt.P"), "#ff6666", 1);
      ctx.restore();
    }

    /* the Key: five tabs, the chosen one over the box's edge, and its text in the box */
    function paragraph(ctx, text, x, y, width, lead) {
      var row = "", words = text.split(" ");
      words.forEach(function (w, i) {
        var next = row ? row + " " + w : w;
        if (row && FlashText.width(ctx, next) > width) { FlashText.fill(ctx, row, x, y, "left"); y += lead; next = w; }
        row = next;
        if (i === words.length - 1) FlashText.fill(ctx, row, x, y, "left");
      });
    }
    function drawKey(ctx) {
      var i;
      for (i = 4; i >= 0; i--) if (i !== tab) stamp(ctx, ART.tab, TAB.x + i * TAB.step, TAB.y);
      font(ctx, 12); ctx.fillStyle = "#000000";
      paragraph(ctx, t("pt.k" + (tab + 1)), KEY.x + 23, KEY.y + 60.05 + ASC * 12, BOX.w - 8, 16.59);
      ctx.strokeStyle = "#666666"; ctx.lineWidth = 1; ctx.lineJoin = "round"; ctx.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
      stamp(ctx, ART.tab, TAB.x + tab * TAB.step, TAB.y);
      font(ctx, 8, "italic"); ctx.fillStyle = "#000000";
      FlashText.fillStatic(ctx, t("pt.hint1"), KEY.x + 216.25, KEY.y + 37.55, "left");
      FlashText.fillStatic(ctx, t("pt.hint2"), KEY.x + 216.25, KEY.y + 49.55, "left");
      ICONS.forEach(function (c, n) { stamp(ctx, ART[c[0]], TAB.x + n * TAB.step + c[1], TAB.y + c[2]); });
    }

    S.onDraw(function () {
      var ctx = S.ctx;
      FlashText.begin(ctx); ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#cccccc"; ctx.fillRect(0, 0, S.W, S.H);
      panel(ctx, ORBIT); panel(ctx, STRIP); panel(ctx, KEY);
      drawStrip(ctx); drawOrbits(ctx); drawKey(ctx);
    });

    onReset();
  }
});
