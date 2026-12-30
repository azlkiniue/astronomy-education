const MoonphasesStrings = Next.strings({
  en: {
    title: "Three Views Simulator",

    // things in the picture
    sun:   { name: "Sun", help: "The Sun lights one half of Earth and one half of the Moon at any moment. Sizes and distances here are not to scale." },
    earth: { name: "Earth", help: "Earth, seen from above its north pole. It goes round the Sun once a year and turns once a day." },
    moon:  { name: "Moon", cue: "Drag the Moon", help: "The Moon goes round Earth in about four weeks, and time moves along when you drag it or press anywhere on its orbit. Earth’s shadow does not make its phases: it almost always misses the Moon." },
    eye:   { name: "", help: "This is you, somewhere in space. Drag the eye, or press anywhere in the picture, to look from another place." },

    // variables
    day:   { name: "Day of the month", now: "Day {x}", of: "{a} of {b}", help: "From one full moon to the next. It takes 28 days here, but really 29.5." },
    from:  { name: "View from", options: { earth: "Earth", sun: "Sun", space: "Space" }, says: { earth: "from Earth", sun: "from Sun", space: "from space" }, help: "Where you look from: the pink arrow starts there. From the Sun you see that every side of the Moon gets light in turn." },
    place: { name: "Your place", help: "Where you are in the picture: the first number goes from left to right, the second from bottom to top. The Sun is at 0 and 0." },
    speed: { name: "Animation speed", help: "How fast time runs, from slow (1) to fast (100). At 50, the Moon goes round once in about 10 seconds." },
    shown: { name: "Show View of Moon", help: "Hide the view to work out for yourself how the Moon looks, then show it again." },

    // views and numbers
    second:  { name: "View of Moon", help: "The Moon as it looks from where the pink arrow starts, with north up. In the real sky it can look tilted or lie on its side, as it often does from Indonesia." },
    numbers: { help: "A phase is a name for how much of the Moon’s lit half you can see: at a “quarter” you see half of it, and “gibbous” means more than half. From Earth, “waxing” means growing, “waning” shrinking, and at a “quarter” the Moon has gone one or three quarters of its way round since new moon." },
    phase: "Phase", lit: "Lit part of the disc", dayOfYear: "Day of the year",
    phases: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Third Quarter", "Waning Crescent"],
    why: { you: "You", sunlight: "Sunlight", unseen: "How can you work it out?", asks: ["Why dark?", "Why a crescent?", "Why half?", "Why more than half?", "Why full?"], help: "The Moon, enlarged and seen from above, with a pink edge round the half that faces you. Of that half, you see only the part that is lit." },

    // Challenges
    see: { name: "What will you see?", says: "The Moon’s place and yours are set. You pick how the Moon looks.", ask: "How does the Moon look from where the pink arrow starts?", right: "You see the part of the lit half that faces you.",
      ideas: {
        mirror: "That is the mirror image. The lit side is always the side towards the Sun, so check which side of the Moon the Sun is on as you look along the arrow.",
        above: "That is how the Moon looks from above, where half of it is always lit. You see only as much of the lit half as faces you.",
        dark: "That shows the lit and the dark part swapped. The bright part is the one the Sun shines on.",
        shadow: "The Moon is behind Earth, but Earth’s shadow almost always misses it. So you see the whole lit half.",
        earth: "That is how the Moon looks from Earth at this moment. You are somewhere else, so another half of the Moon faces you."
      } },
    put: { name: "Put it there", says: "Move the Moon until Earth sees the phase you are given.", ask: "Move the Moon so that Earth sees: {x}", right: "From there, that is how much of the lit half faces Earth.",
      rule: "From there, Earth sees another phase, as the view now shows. Move the Moon and check again.",
      ideas: {
        mirror: "Earth sees the same amount of light from there, but on the other side. The Moon has to be on the other side of the line through the Sun and Earth, just as far from it.",
        swap: "That is the opposite phase. A new moon is on the Sun’s side of Earth, a full moon on the far side.",
        shadow: "Behind Earth the Moon is full: its lit half faces Earth, and Earth’s shadow almost always misses it. A new moon is dark because its lit half faces away from Earth."
      } },

    about: "<p>Half of the Moon is always lit: the half that faces the Sun. The Moon’s phase is how much of that half you can see from where you are.</p><p>From Earth, the phase changes all month, because the Moon keeps moving round us. On the Sun’s side of Earth, its lit half faces away from us: new moon. On the far side we see the whole lit half: full moon. Earth’s shadow plays no part. It reaches the Moon only in a lunar eclipse, and <a href=\"../sims/mooninc.html\">Moon Inclination</a> shows why there isn’t one every month.</p><p>From another place, the same Moon on the same day shows another phase. From the Sun it is always full, and you see it turn. So no side of the Moon is always dark. But there is a side we never see from Earth, because the Moon turns once on each trip round us.</p><p>The Moon’s surface is a map by NASA’s Scientific Visualization Studio.</p>"
  },
  id: {
    title: "Simulator Tiga Pandangan",

    sun:   { name: "Matahari", help: "Setiap saat, Matahari menerangi separuh Bumi dan separuh Bulan. Ukuran dan jarak pada gambar ini tidak sesuai skala." },
    earth: { name: "Bumi", help: "Bumi dilihat dari atas kutub utaranya. Bumi mengelilingi Matahari sekali dalam setahun dan berputar pada porosnya sekali dalam sehari." },
    moon:  { name: "Bulan", cue: "Seret Bulan", help: "Bulan mengelilingi Bumi dalam waktu sekitar empat minggu, dan waktu ikut berubah saat Anda menyeret Bulan atau menekan bagian mana pun pada orbitnya. Fase Bulan bukan akibat bayangan Bumi: bayangan itu hampir tidak pernah mengenai Bulan." },
    eye:   { name: "", help: "Anda berada di sini, di suatu tempat di antariksa. Seret ikon mata ini, atau tekan di mana saja pada gambar, untuk melihat dari tempat lain." },

    day:   { name: "Hari dalam sebulan", now: "Hari ke-{x}", of: "{a} dari {b}", help: "Selang waktu dari satu purnama ke purnama berikutnya. Di sini lamanya 28 hari. Sebenarnya, selang waktu itu 29,5 hari." },
    from:  { name: "Dilihat dari", options: { earth: "Bumi", sun: "Matahari", space: "Antariksa" }, says: { earth: "dari Bumi", sun: "dari Matahari", space: "dari antariksa" }, help: "Tempat Anda berada saat melihat Bulan, yaitu pangkal panah merah muda pada gambar. Dari Matahari, terlihat bahwa semua sisi Bulan mendapat cahaya secara bergiliran." },
    place: { name: "Posisi Anda", help: "Posisi Anda pada gambar: angka pertama dari kiri ke kanan, angka kedua dari bawah ke atas. Matahari berada di posisi 0 dan 0." },
    speed: { name: "Kecepatan animasi", help: "Seberapa cepat waktu berjalan, dari lambat (1) sampai cepat (100). Pada angka 50, Bulan mengelilingi Bumi sekali dalam waktu sekitar 10 detik." },
    shown: { name: "Tampilan Bulan", help: "Sembunyikan gambar Bulan, perkirakan sendiri bentuknya, lalu tampilkan lagi." },

    second:  { name: "Tampilan Bulan", help: "Bulan dilihat dari pangkal panah merah muda, dengan arah utara di atas. Di langit yang sebenarnya, Bulan bisa tampak miring atau rebah, seperti yang sering terlihat dari Indonesia." },
    numbers: { help: "Fase menyatakan seberapa besar bagian terang Bulan yang terlihat: pada fase “separuh”, yang terlihat hanya separuhnya, dan “cembung” berarti lebih dari separuh. Dilihat dari Bumi, “awal” dalam nama fase berarti bagian yang terlihat sedang membesar, “akhir” berarti sedang mengecil, dan fase “separuh” terjadi saat Bulan sudah menempuh seperempat atau tiga perempat perjalanannya mengelilingi Bumi sejak bulan baru." },
    phase: "Fase", lit: "Bagian terang piringan Bulan", dayOfYear: "Hari dalam setahun",
    phases: ["Bulan Baru", "Sabit Awal", "Separuh Awal", "Cembung Awal", "Purnama", "Cembung Akhir", "Separuh Akhir", "Sabit Akhir"],
    why: { you: "Anda", sunlight: "Sinar Matahari", unseen: "Bagaimana memperkirakan bentuk Bulan?", asks: ["Mengapa gelap?", "Mengapa sabit?", "Mengapa separuh?", "Mengapa lebih dari separuh?", "Mengapa purnama?"], help: "Gambar Bulan yang diperbesar dan dilihat dari atas, dengan tepi merah muda pada separuh yang menghadap Anda. Dari separuh itu, hanya bagian terangnya yang terlihat." },

    see: { name: "Apa yang akan terlihat?", says: "Posisi Bulan dan posisi Anda sudah ditentukan. Pilih bentuk Bulan yang terlihat.", ask: "Seperti apa bentuk Bulan jika dilihat dari pangkal panah merah muda?", right: "Yang terlihat adalah bagian terang Bulan yang menghadap Anda.",
      ideas: {
        mirror: "Gambar itu terbalik kiri-kanan. Sisi Bulan yang terang selalu menghadap Matahari, jadi perhatikan di sebelah mana Matahari berada jika Anda memandang searah panah.",
        above: "Seperti itulah Bulan jika dilihat dari atas: separuhnya selalu terang. Dari posisi Anda, yang terlihat hanya bagian terang yang menghadap Anda.",
        dark: "Pada gambar itu, bagian terang dan bagian gelapnya tertukar. Bagian yang terang adalah bagian yang disinari Matahari.",
        shadow: "Bulan memang berada di belakang Bumi, tetapi bayangan Bumi hampir tidak pernah mengenainya. Jadi, separuh Bulan yang terang itu terlihat seluruhnya.",
        earth: "Seperti itulah Bulan jika dilihat dari Bumi pada saat yang sama. Anda berada di tempat lain, jadi separuh Bulan yang menghadap Anda pun berbeda."
      } },
    put: { name: "Tempatkan Bulan", says: "Pindahkan Bulan sampai fase yang diminta terlihat dari Bumi.", ask: "Pindahkan Bulan agar fase {x} terlihat dari Bumi.", right: "Di posisi ini, bagian terang Bulan yang menghadap Bumi memang sebesar itu.",
      rule: "Di posisi ini, yang terlihat dari Bumi adalah fase lain, seperti yang kini ditunjukkan Tampilan Bulan. Pindahkan Bulan, lalu periksa lagi.",
      ideas: {
        mirror: "Dari Bumi, besar bagian terangnya memang sudah sesuai, tetapi letaknya di sisi yang berlawanan. Bulan harus berada di seberang garis yang melalui Matahari dan Bumi, sama jauhnya dari garis itu.",
        swap: "Itu fase kebalikannya. Saat bulan baru, Bulan berada di antara Matahari dan Bumi. Saat purnama, Bumilah yang berada di antara Matahari dan Bulan.",
        shadow: "Di belakang Bumi, Bulan justru purnama: separuhnya yang terang menghadap Bumi, dan bayangan Bumi hampir tidak pernah mengenainya. Saat bulan baru, Bulan gelap karena separuhnya yang terang membelakangi Bumi."
      } },

    about: "<p>Separuh Bulan selalu terang, yaitu separuh yang menghadap Matahari. Fase Bulan menunjukkan seberapa besar bagian dari separuh itu yang terlihat dari tempat Anda.</p><p>Dilihat dari Bumi, fase Bulan terus berubah selama sebulan karena Bulan tidak berhenti mengelilingi kita. Ketika Bulan berada di antara Matahari dan Bumi, separuhnya yang terang membelakangi kita. Itulah bulan baru. Ketika Bumi berada di antara Matahari dan Bulan, separuh yang terang itu terlihat seluruhnya. Itulah purnama. Bayangan Bumi tidak berperan dalam perubahan ini. Bayangan itu baru mengenai Bulan saat terjadi gerhana Bulan, dan simulasi <a href=\"../sims/mooninc.html\">Inklinasi Bulan</a> menunjukkan mengapa gerhana itu tidak terjadi setiap bulan.</p><p>Dari tempat lain, Bulan yang sama pada hari yang sama menampakkan fase yang berbeda. Dari Matahari, Bulan selalu purnama dan terlihat berputar. Jadi, tidak ada sisi Bulan yang selalu gelap. Namun, ada sisi yang tidak pernah terlihat dari Bumi karena setiap kali mengelilingi Bumi, Bulan juga berputar sekali pada porosnya.</p><p>Gambar permukaan Bulan berasal dari peta buatan Scientific Visualization Studio NASA.</p>"
  }
});
