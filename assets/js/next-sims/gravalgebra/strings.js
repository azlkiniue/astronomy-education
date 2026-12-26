const GravalgebraStrings = Next.strings({
  en: {
    title: "Gravity Algebra", before: "Before", after: "After", same: "unchanged", up: "{x} times as strong", down: "{x} as strong",
    m1: { name: "Mass <i class=v>M</i><sub>1</sub>", help: "How many times its old mass the first body has now." },
    m2: { name: "Mass <i class=v>M</i><sub>2</sub>", cue: "Drag <i class=v>M</i><sub>2</sub>", help: "How many times its old mass the second body has now. Drag it to change the distance." },
    r:  { name: "Distance <i class=v>R</i>", help: "How many times the old distance the bodies are apart now." },
    ruler: { name: "" },
    equation: { help: "The same law twice: before, and after you change something. Press a coloured number to choose another." },
    numbers: { help: "The new force compared with the old one, written three ways." },
    ratio: "<i class=v>F′</i> ÷ <i class=v>F</i>", decimal: "as a decimal", becomes: "the force becomes",
    why: { ask: "Why {x}?", plain: "Why?", says: "Each factor moves the force along this line. The distance counts twice.", help: "Doubling moves the force one way, halving the other. The distance is squared, so it makes two hops." },
    predict: { name: "Predict the change", says: "The numbers are set. You say what the force does.", ask: "How strong is <i class=v>F′</i> now?", right: "The distance counts twice, each mass once.",
      ideas: {
        square: "That uses the distance only once. <i class=v>R</i> is squared, so its factor counts twice.",
        dist: "That makes the force grow with distance. <i class=v>R</i> is below the line, so farther apart means weaker.",
        flip: "That is the answer upside down: how many times stronger <i class=v>F</i> is than <i class=v>F′</i>.",
        mass: "That squares the masses too. Only the distance is squared.",
        near: "Work it out one factor at a time: multiply by each mass, then divide by the distance twice."
      } },
    target: { name: "Hit the target", says: "Find the numbers that give a chosen force.", ask: "Make <i class=v>F′</i> = {x} <i class=v>F</i>", right: "Is there another way?", rule: "Not yet. The equation shows what you have now.", ideas: { flip: "That is the target upside down. A larger distance makes the force weaker." } },
    about: "<p>Two masses pull on each other with a force that grows with each mass and shrinks with the square of the distance. So doubling one mass doubles the force, and doubling the distance cuts it to a quarter.</p>"
  },
  id: {
    title: "Aljabar Gravitasi", before: "Sebelum", after: "Sesudah", same: "tidak berubah", up: "{x} kali lebih kuat", down: "{x} dari semula",
    m1: { name: "Massa <i class=v>M</i><sub>1</sub>", help: "Berapa kali massa semula benda pertama sekarang." },
    m2: { name: "Massa <i class=v>M</i><sub>2</sub>", cue: "Seret <i class=v>M</i><sub>2</sub>", help: "Berapa kali massa semula benda kedua sekarang. Seret bendanya untuk mengubah jarak." },
    r:  { name: "Jarak <i class=v>R</i>", help: "Berapa kali jarak semula kedua benda terpisah sekarang." },
    ruler: { name: "" },
    equation: { help: "Hukum yang sama dua kali: sebelum dan sesudah Anda mengubah sesuatu. Tekan angka berwarna untuk memilih yang lain." },
    numbers: { help: "Gaya baru dibandingkan dengan yang lama, ditulis dengan tiga cara." },
    ratio: "<i class=v>F′</i> ÷ <i class=v>F</i>", decimal: "sebagai desimal", becomes: "gayanya menjadi",
    why: { ask: "Mengapa {x}?", plain: "Mengapa?", says: "Setiap faktor menggeser gaya di sepanjang garis ini. Jarak dihitung dua kali.", help: "Menggandakan menggeser gaya ke satu arah, membagi dua ke arah lain. Jarak dikuadratkan, jadi ia melompat dua kali." },
    predict: { name: "Tebak perubahannya", says: "Angkanya sudah ditentukan. Anda menebak gayanya.", ask: "Seberapa kuat <i class=v>F′</i> sekarang?", right: "Jarak dihitung dua kali, setiap massa sekali.",
      ideas: {
        square: "Itu menghitung jarak hanya sekali. <i class=v>R</i> dikuadratkan, jadi faktornya dihitung dua kali.",
        dist: "Itu membuat gaya bertambah bila jaraknya bertambah. <i class=v>R</i> ada di bawah garis, jadi makin jauh makin lemah.",
        flip: "Itu jawaban yang terbalik: berapa kali <i class=v>F</i> lebih kuat daripada <i class=v>F′</i>.",
        mass: "Itu ikut mengkuadratkan massanya. Hanya jarak yang dikuadratkan.",
        near: "Hitung satu faktor demi satu: kalikan dengan setiap massa, lalu bagi dengan jarak dua kali."
      } },
    target: { name: "Capai sasaran", says: "Cari angka yang menghasilkan gaya tertentu.", ask: "Buat <i class=v>F′</i> = {x} <i class=v>F</i>", right: "Adakah cara lain?", rule: "Belum. Persamaannya menunjukkan hasil Anda sekarang.", ideas: { flip: "Itu sasaran yang terbalik. Jarak yang lebih besar membuat gaya lebih lemah." } },
    about: "<p>Dua massa saling menarik dengan gaya yang bertambah menurut setiap massa dan berkurang menurut kuadrat jaraknya. Jadi, menggandakan satu massa menggandakan gayanya, dan menggandakan jarak membuatnya tinggal seperempat.</p>"
  }
});
