const MoonphasesStrings = Next.strings({
  en: {
    title: "Three Views Simulator",

    // things in the picture
    sun:   { name: "Sun", help: "The Sun lights one half of Earth and one half of the Moon at any moment. Sizes and distances here are not to scale." },
    earth: { name: "Earth", help: "Earth, seen from above its north pole. It goes round the Sun once a year and turns once a day." },
    moon:  { name: "Moon", cue: "Drag the Moon", help: "The Moon goes round Earth in about four weeks. Drag it, or press anywhere on its orbit, to move time." },
    eye:   { name: "", help: "This is you, somewhere in space. Drag the eye, or press anywhere in the picture, to look from another place." },

    // variables
    day:   { name: "Day of the month", now: "Day {x}", of: "{a} of {b}", help: "One trip of the Moon round Earth, 28 days here. Press Play, or drag the knob to any day." },
    from:  { name: "View from", options: { earth: "Earth", sun: "Sun", space: "Space" }, says: { earth: "from Earth", sun: "from Sun", space: "from space" }, help: "Where you look from. The pink arrow shows it in the picture. From space, you choose the place yourself." },
    place: { name: "Your place", help: "Where you are in the picture. The Sun is at 0 and 0." },
    speed: { name: "Speed", help: "How fast time runs. At 50, the Moon goes round once in about 10 seconds." },
    shown: { name: "View of Moon", help: "Hide the view to work out for yourself how the Moon looks, then show it again." },

    // views and numbers
    second:  { name: "View of Moon", help: "The Moon as it looks from where the pink arrow starts. The dark part is drawn faintly so you can still make it out." },
    numbers: { help: "A phase is a name for how much of the Moon’s lit half you can see. “Waxing” means growing, “waning” means shrinking." },
    phase: "Phase", lit: "Lit part in view", dayOfYear: "Day of the year",
    phases: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Third Quarter", "Waning Crescent"],
    why: { you: "You", sunlight: "Sunlight", asks: ["Why dark?", "Why a crescent?", "Why half?", "Why more than half?", "Why full?"], help: "The Moon, enlarged and seen from above. The Sun lights one half. The pink edge marks the half that faces you. You see only the part that is both." },

    // Challenges
    see: { name: "What will you see?", says: "The Moon’s place is set. You pick how it looks from Earth.", ask: "How does the Moon look from Earth now?", right: "You see the part of the lit half that faces you.",
      ideas: {
        mirror: "That is the mirror image. The lit side is always the side towards the Sun, so check which side of the Moon the Sun is on.",
        above: "That is how the Moon looks from above, where half of it is always lit. From Earth you see only the part that faces you.",
        dark: "That shows the lit and the dark part swapped. The bright part is the one the Sun shines on."
      } },
    put: { name: "Put it there", says: "Move the Moon until Earth sees the phase you are given.", ask: "Move the Moon so that Earth sees: {x}", right: "The view shows it.",
      rule: "From there, Earth sees another phase, as the view now shows. Move the Moon and check again.",
      ideas: { mirror: "Earth sees the same amount of light from there, but on the other side. The Moon has to be on the opposite side of its orbit.", swap: "That is the opposite phase. A new moon is on the Sun’s side of Earth, a full moon on the far side." } },

    about: "<p>Half of the Moon is always lit: the half that faces the Sun. The Moon’s phase is how much of that lit half you can see from where you are.</p><p>From Earth, the view changes all month, because the Moon keeps moving round us. When it is on the Sun’s side, its lit half faces away from us: new moon. When it is on the far side, we see the whole lit half: full moon. Earth’s shadow plays no part. The Moon meets it only in an eclipse.</p><p>From the Sun, the Moon is always full, because the Sun only ever sees what it lights. From a place in space, the same Moon on the same day shows yet another phase.</p><p>From Earth you always see the same side, because the Moon turns once on each trip round us. From the Sun or from space you see it turn.</p>"
  },
  id: {
    title: "Simulator Tiga Pandangan",

    sun:   { name: "Matahari", help: "Matahari menyinari separuh Bumi dan separuh Bulan pada setiap saat. Ukuran dan jarak di sini tidak sesuai skala." },
    earth: { name: "Bumi", help: "Bumi dilihat dari atas kutub utara. Bumi mengelilingi Matahari sekali setahun dan berputar sekali sehari." },
    moon:  { name: "Bulan", cue: "Seret Bulan", help: "Bulan mengelilingi Bumi dalam waktu sekitar empat minggu. Seret Bulan, atau tekan di mana saja pada orbitnya, untuk menggeser waktu." },
    eye:   { name: "", help: "Ini Anda, di suatu tempat di antariksa. Seret matanya, atau tekan di mana saja pada gambar, untuk melihat dari tempat lain." },

    day:   { name: "Hari dalam sebulan", now: "Hari {x}", of: "{a} dari {b}", help: "Satu kali Bulan mengelilingi Bumi, di sini 28 hari. Tekan Putar, atau seret tombol gesernya ke hari mana pun." },
    from:  { name: "Dilihat dari", options: { earth: "Bumi", sun: "Matahari", space: "Antariksa" }, says: { earth: "dari Bumi", sun: "dari Matahari", space: "dari antariksa" }, help: "Dari mana Anda melihat. Panah merah muda menunjukkannya pada gambar. Dari antariksa, Anda sendiri yang memilih tempatnya." },
    place: { name: "Tempat Anda", help: "Tempat Anda pada gambar. Matahari berada di 0 dan 0." },
    speed: { name: "Kecepatan", help: "Seberapa cepat waktu berjalan. Pada 50, Bulan mengelilingi Bumi sekali dalam sekitar 10 detik." },
    shown: { name: "Gambar Bulan", help: "Sembunyikan gambarnya untuk menebak sendiri seperti apa Bulan tampak, lalu tampilkan lagi." },

    second:  { name: "Bulan tampak", help: "Bulan seperti yang terlihat dari pangkal panah merah muda. Bagian gelapnya digambar samar supaya tetap terlihat." },
    numbers: { help: "Fase adalah nama untuk seberapa banyak separuh terang Bulan yang tampak. “Awal” berarti sedang membesar, “akhir” berarti sedang mengecil." },
    phase: "Fase", lit: "Bagian terang yang tampak", dayOfYear: "Hari dalam setahun",
    phases: ["Bulan Baru", "Sabit Awal", "Kuartal Pertama", "Cembung Awal", "Purnama", "Cembung Akhir", "Kuartal Ketiga", "Sabit Akhir"],
    why: { you: "Anda", sunlight: "Sinar Matahari", asks: ["Mengapa gelap?", "Mengapa sabit?", "Mengapa separuh?", "Mengapa lebih dari separuh?", "Mengapa purnama?"], help: "Bulan, diperbesar dan dilihat dari atas. Matahari menyinari separuhnya. Tepi merah muda menandai separuh yang menghadap Anda. Yang Anda lihat hanya bagian yang termasuk keduanya." },

    see: { name: "Apa yang akan tampak?", says: "Tempat Bulan sudah ditentukan. Pilih seperti apa Bulan tampak dari Bumi.", ask: "Seperti apa Bulan tampak dari Bumi sekarang?", right: "Yang tampak adalah bagian terang yang menghadap Anda.",
      ideas: {
        mirror: "Itu bayangan cerminnya. Sisi yang terang selalu sisi yang menghadap Matahari, jadi periksa Matahari ada di sebelah mana Bulan.",
        above: "Itu tampilan Bulan dari atas, yang separuhnya selalu terang. Dari Bumi, Anda hanya melihat bagian yang menghadap Anda.",
        dark: "Bagian terang dan gelapnya tertukar. Yang terang adalah bagian yang disinari Matahari."
      } },
    put: { name: "Letakkan di sana", says: "Pindahkan Bulan sampai Bumi melihat fase yang diminta.", ask: "Pindahkan Bulan supaya dari Bumi tampak: {x}", right: "Gambarnya menunjukkan fase itu.",
      rule: "Dari sana, Bumi melihat fase lain, seperti pada gambar sekarang. Pindahkan Bulan dan periksa lagi.",
      ideas: { mirror: "Dari sana, bagian terang yang tampak sama banyak, tetapi di sisi yang lain. Bulan harus berada di sisi orbit yang berseberangan.", swap: "Itu fase kebalikannya. Bulan baru berada di sisi Matahari dari Bumi, purnama di sisi seberangnya." } },

    about: "<p>Separuh Bulan selalu terang, yaitu separuh yang menghadap Matahari. Fase Bulan adalah seberapa banyak bagian terang itu yang tampak dari tempat Anda.</p><p>Dari Bumi, tampilannya berubah sepanjang bulan karena Bulan terus bergerak mengelilingi kita. Saat Bulan berada di sisi Matahari, bagian terangnya membelakangi kita: bulan baru. Saat berada di sisi seberang, seluruh bagian terangnya tampak: purnama. Bayangan Bumi tidak berperan. Bulan hanya memasukinya saat gerhana.</p><p>Dari Matahari, Bulan selalu tampak purnama, karena Matahari hanya melihat bagian yang disinarinya. Dari suatu tempat di antariksa, Bulan yang sama pada hari yang sama menunjukkan fase yang lain lagi.</p><p>Dari Bumi selalu tampak sisi yang sama, karena Bulan berputar sekali pada porosnya setiap kali mengelilingi kita. Dari Matahari atau dari antariksa, Bulan tampak berputar.</p>"
  }
});
