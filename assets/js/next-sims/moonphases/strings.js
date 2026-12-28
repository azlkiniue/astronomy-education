const MoonphasesStrings = Next.strings({
  en: {
    title: "Three Views Simulator",

    // things in the picture
    sun:   { name: "Sun", help: "The Sun lights one half of Earth and one half of the Moon at any moment. Sizes and distances here are not to scale." },
    earth: { name: "Earth", help: "Earth, seen from above its north pole. It goes round the Sun once a year and turns once a day." },
    moon:  { name: "Moon", cue: "Drag the Moon", help: "The Moon goes round Earth in about four weeks. To move time, drag it or press anywhere on its orbit. Earth’s shadow does not make its phases: it almost always misses the Moon." },
    eye:   { name: "", help: "This is you, somewhere in space. Drag the eye, or press anywhere in the picture, to look from another place." },

    // variables
    day:   { name: "Day of the month", now: "Day {x}", of: "{a} of {b}", help: "One trip of the Moon round Earth. It takes 28 days here, but from one full moon to the next is really 29.5 days." },
    from:  { name: "View from", options: { earth: "Earth", sun: "Sun", space: "Space" }, says: { earth: "from Earth", sun: "from Sun", space: "from space" }, help: "Where you look from. The pink arrow shows it in the picture. From the Sun you see that every side of the Moon gets light in turn." },
    place: { name: "Your place", help: "Where you are in the picture. The Sun is at 0 and 0." },
    speed: { name: "Animation speed", help: "How fast time runs, from slow (1) to fast (100). At 50, the Moon goes round once in about 10 seconds." },
    shown: { name: "Show View of Moon", help: "Hide the view to work out for yourself how the Moon looks, then show it again." },

    // views and numbers
    second:  { name: "View of Moon", help: "The Moon as it looks from where the pink arrow starts, with north up. In the real sky it can look tilted or lie on its side, as it often does from Indonesia." },
    numbers: { help: "A phase is a name for how much of the Moon’s lit half you can see. “Waxing” means growing, “waning” means shrinking." },
    phase: "Phase", lit: "Lit part in view", dayOfYear: "Day of the year",
    phases: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Third Quarter", "Waning Crescent"],
    why: { you: "You", sunlight: "Sunlight", unseen: "How can you work it out?", asks: ["Why dark?", "Why a crescent?", "Why half?", "Why more than half?", "Why full?"], help: "The Moon, enlarged and seen from above. The pink edge marks the half that faces you. You see only the part that is lit and faces you." },

    // Challenges
    see: { name: "What will you see?", says: "The Moon’s place and yours are set. You pick how the Moon looks.", ask: "How does the Moon look from where the pink arrow starts?", right: "You see the part of the lit half that faces you.",
      ideas: {
        mirror: "That is the mirror image. The lit side is always the side towards the Sun, so check which side of the Moon the Sun is on.",
        above: "That is how the Moon looks from above, where half of it is always lit. You see only as much of the lit half as faces you.",
        dark: "That shows the lit and the dark part swapped. The bright part is the one the Sun shines on.",
        shadow: "The Moon is behind Earth, but Earth’s shadow almost always misses it. So you see the whole lit half.",
        earth: "That is how the Moon looks from Earth at this moment. You are somewhere else, so another half of the Moon faces you."
      } },
    put: { name: "Put it there", says: "Move the Moon until Earth sees the phase you are given.", ask: "Move the Moon so that Earth sees: {x}", right: "From there, that is how much of the lit half faces Earth.",
      rule: "From there, Earth sees another phase, as the view now shows. Move the Moon and check again.",
      ideas: {
        mirror: "Earth sees the same amount of light from there, but on the other side. The Moon has to be on the opposite side of its orbit.",
        swap: "That is the opposite phase. A new moon is on the Sun’s side of Earth, a full moon on the far side.",
        shadow: "Behind Earth the Moon is full, because Earth’s shadow almost always misses it. A new moon is dark because its lit half faces away from Earth."
      } },

    about: "<p>Half of the Moon is always lit: the half that faces the Sun. The Moon’s phase is how much of that half you can see from where you are.</p><p>From Earth, the phase changes all month, because the Moon keeps moving round us. On the Sun’s side of Earth, its lit half faces away from us: new moon. On the far side we see the whole lit half: full moon. Earth’s shadow plays no part. It reaches the Moon only in an eclipse, and <a href=\"../sims/mooninc.html\">Moon Inclination</a> shows why those are rare.</p><p>From another place, the same Moon on the same day shows another phase. From the Sun it is always full, and you see it turn. So no side of the Moon is always dark. But there is a side we never see from Earth, because the Moon turns once on each trip round us.</p><p>The Moon’s surface is a map by NASA’s Scientific Visualization Studio.</p>"
  },
  id: {
    title: "Simulator Tiga Pandangan",

    sun:   { name: "Matahari", help: "Matahari menyinari separuh Bumi dan separuh Bulan pada setiap saat. Ukuran dan jarak di sini tidak sesuai skala." },
    earth: { name: "Bumi", help: "Bumi dilihat dari atas kutub utara. Bumi mengelilingi Matahari sekali setahun dan berputar sekali sehari." },
    moon:  { name: "Bulan", cue: "Seret Bulan", help: "Bulan mengelilingi Bumi dalam waktu sekitar empat minggu. Untuk menggeser waktu, seret Bulan atau tekan di mana saja pada orbitnya. Fase Bulan tidak disebabkan oleh bayangan Bumi, yang hampir selalu meleset dari Bulan." },
    eye:   { name: "", help: "Ini Anda, di suatu tempat di antariksa. Seret matanya, atau tekan di mana saja pada gambar, untuk melihat dari tempat lain." },

    day:   { name: "Hari dalam sebulan", now: "Hari {x}", of: "{a} dari {b}", help: "Satu kali Bulan mengelilingi Bumi. Di sini lamanya 28 hari, tetapi dari purnama ke purnama sebenarnya 29,5 hari." },
    from:  { name: "Dilihat dari", options: { earth: "Bumi", sun: "Matahari", space: "Antariksa" }, says: { earth: "dari Bumi", sun: "dari Matahari", space: "dari antariksa" }, help: "Dari mana Anda melihat. Panah merah muda menunjukkannya pada gambar. Dari Matahari tampak bahwa setiap sisi Bulan mendapat giliran disinari." },
    place: { name: "Tempat Anda", help: "Tempat Anda pada gambar. Matahari berada di 0 dan 0." },
    speed: { name: "Kecepatan animasi", help: "Seberapa cepat waktu berjalan, dari lambat (1) sampai cepat (100). Pada 50, Bulan mengelilingi Bumi sekali dalam sekitar 10 detik." },
    shown: { name: "Tampilkan Bulan", help: "Sembunyikan gambarnya untuk menebak sendiri seperti apa Bulan tampak, lalu tampilkan lagi." },

    second:  { name: "Bulan tampak", help: "Bulan seperti yang terlihat dari pangkal panah merah muda, dengan utara di atas. Di langit yang sebenarnya, Bulan bisa tampak miring atau rebah, seperti yang sering terlihat dari Indonesia." },
    numbers: { help: "Fase adalah nama untuk seberapa banyak separuh terang Bulan yang tampak. “Awal” berarti sedang membesar, “akhir” berarti sedang mengecil." },
    phase: "Fase", lit: "Bagian terang yang tampak", dayOfYear: "Hari dalam setahun",
    phases: ["Bulan Baru", "Sabit Awal", "Kuartal Pertama", "Cembung Awal", "Purnama", "Cembung Akhir", "Kuartal Ketiga", "Sabit Akhir"],
    why: { you: "Anda", sunlight: "Sinar Matahari", unseen: "Bagaimana cara mengetahuinya?", asks: ["Mengapa gelap?", "Mengapa sabit?", "Mengapa separuh?", "Mengapa lebih dari separuh?", "Mengapa purnama?"], help: "Bulan, diperbesar dan dilihat dari atas. Tepi merah muda menandai separuh yang menghadap Anda. Yang tampak hanya bagian yang terang dan menghadap Anda." },

    see: { name: "Apa yang akan tampak?", says: "Tempat Bulan dan tempat Anda sudah ditentukan. Pilih seperti apa Bulan tampak.", ask: "Seperti apa Bulan tampak dari pangkal panah merah muda?", right: "Yang tampak adalah bagian terang yang menghadap Anda.",
      ideas: {
        mirror: "Itu bayangan cerminnya. Sisi yang terang selalu sisi yang menghadap Matahari, jadi periksa Matahari ada di sebelah mana Bulan.",
        above: "Itu tampilan Bulan dari atas, yang separuhnya selalu terang. Yang tampak hanya sebanyak bagian terang yang menghadap Anda.",
        dark: "Bagian terang dan gelapnya tertukar. Yang terang adalah bagian yang disinari Matahari.",
        shadow: "Bulan berada di belakang Bumi, tetapi bayangan Bumi hampir selalu meleset dari Bulan. Jadi seluruh separuh terangnya tampak.",
        earth: "Itu tampilan Bulan dari Bumi pada saat ini. Anda berada di tempat lain, jadi separuh Bulan yang menghadap Anda juga lain."
      } },
    put: { name: "Letakkan di sana", says: "Pindahkan Bulan sampai Bumi melihat fase yang diminta.", ask: "Pindahkan Bulan supaya dari Bumi tampak: {x}", right: "Dari sana, sebanyak itulah bagian terang yang menghadap Bumi.",
      rule: "Dari sana, Bumi melihat fase lain, seperti pada gambar sekarang. Pindahkan Bulan dan periksa lagi.",
      ideas: {
        mirror: "Dari sana, bagian terang yang tampak sama banyak, tetapi di sisi yang lain. Bulan harus berada di sisi orbit yang berseberangan.",
        swap: "Itu fase kebalikannya. Bulan baru berada di sisi Matahari dari Bumi, purnama di sisi seberangnya.",
        shadow: "Di belakang Bumi, Bulan justru purnama, karena bayangan Bumi hampir selalu meleset. Bulan baru gelap karena separuh terangnya membelakangi Bumi."
      } },

    about: "<p>Separuh Bulan selalu terang, yaitu separuh yang menghadap Matahari. Fase Bulan adalah seberapa banyak bagian terang itu yang tampak dari tempat Anda.</p><p>Dari Bumi, fasenya berubah sepanjang bulan karena Bulan terus bergerak mengelilingi kita. Saat Bulan berada di sisi Matahari, bagian terangnya membelakangi kita: bulan baru. Di sisi seberangnya, seluruh bagian terangnya tampak: purnama. Bayangan Bumi tidak berperan. Bulan memasukinya hanya saat gerhana, dan <a href=\"../sims/mooninc.html\">Inklinasi Bulan</a> menunjukkan mengapa gerhana jarang terjadi.</p><p>Dari tempat lain, Bulan yang sama pada hari yang sama menunjukkan fase yang lain. Dari Matahari, Bulan selalu purnama dan tampak berputar. Jadi tidak ada sisi Bulan yang selalu gelap. Yang ada adalah sisi yang tidak pernah tampak dari Bumi, karena Bulan berputar sekali pada porosnya setiap kali mengelilingi kita.</p><p>Permukaan Bulan di sini adalah peta dari Scientific Visualization Studio NASA.</p>"
  }
});
