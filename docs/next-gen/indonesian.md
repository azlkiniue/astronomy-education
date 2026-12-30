# The Indonesian

How the Indonesian of a Next-gen sim is written, and how it is checked. It completes S31 to S33 of [the standard](standard.md). The words that have to be the same in every sim are in [the Term list](terms.md).

Decided on 2026-12-30 in [How is the Indonesian written and checked for 103 sims?](https://github.com/azlkiniue/astronomy-education/issues/24)

## The steps

| | Who | What | When |
|---|---|---|---|
| 1 | the builder | finishes the English | with the sim |
| 2 | the translator, an agent that didn't build the sim | writes the Indonesian of the whole sim from the finished English | before the page checks, because Indonesian words can be longer |
| 3 | `npm run check` | finds what [a machine can see](#what-the-machine-checks) | after every change |
| 4 | the reader, an agent that neither built nor translated it | reads every text | after the build |
| 5 | the maintainer | reads [a small part of each batch](#what-the-maintainer-reads) | before the batch goes live |

When an English text changes later, its Indonesian changes in the same commit.

## For the translator

The translator starts with a fresh context, one for each sim. It gets the sim's `strings.js` with the finished English, pictures of the sim, the Term list, and this page.

The maintainer's instructions, word for word:

> Bertindaklah sebagai penerjemah profesional dan editor penutur asli bahasa Indonesia. Terjemahkan teks berikut ke dalam bahasa Indonesia yang alami, luwes, akurat, dan enak dibaca—seolah-olah teks tersebut memang ditulis langsung dalam bahasa Indonesia, bukan hasil terjemahan mesin.
>
> Ikuti panduan berikut:
>
> 1. Utamakan Makna & Kewajaran: Tangkap pesan, nuansa, dan maksud teks asli, lalu ungkapkan kembali dengan struktur kalimat yang lazim dipakai penutur asli. Anda boleh memecah atau menggabungkan kalimat jika itu membuat alurnya lebih mengalir.
> 2. Hindari Struktur "Terjemahan Kaku" (Translationese):
>    - Jangan menerjemahkan kata sandang ("a", "an", "the") secara kaku menjadi "sebuah", "seorang", atau "tersebut" jika tidak diperlukan.
>    - Hindari pemakaian "di mana" atau "yang mana" sebagai kata penghubung di tengah kalimat; ganti dengan "tempat", "ketika", "saat", "yang", atau buat kalimat baru.
>    - Kurangi pengulangan kata ganti ("dia", "mereka", "Anda", "hal ini") jika subjeknya sudah jelas dari konteks.
>    - Sesuaikan bentuk kalimat aktif (me-) dan pasif (di-) agar terdengar wajar dalam bahasa Indonesia.
> 3. Gaya Bahasa & Sapaan: Gunakan ragam bahasa semi-formal yang profesional, jernih, dan sesuai kaidah EYD Edisi V tanpa terasa kaku. Gunakan kata ganti "saya" dan "Anda" secara konsisten bila ada sapaan langsung.
> 4. Idiom & Istilah Teknis: Adaptasi idiom atau ungkapan kiasan ke padanan yang berterima dalam budaya Indonesia, bukan diterjemahkan kata demi kata. Untuk istilah teknis yang belum memiliki padanan umum atau terdengar janggal jika diindonesiakan, pertahankan istilah aslinya (cetak miring).

A sim is mostly short labels and help notes, so these four rules come on top:

1. **The learner is *Anda*.** *Saya* never appears, because nobody in a sim speaks. *Kita* is fine for "us on Earth".
2. **Names and labels stay at one to three words** (S26), and come from the Term list if it has them. The freedom to rephrase is for help, feedback and the About.
3. **Italics for an English term only in running text**, never in a label. The term is explained the first time, like any other (S31).
4. **No fact is added or dropped.** Gaps such as `{x}`, links and numbers stay. If the English is unclear or wrong, the translator reports it, so that both languages get fixed.

A term that isn't on the Term list yet gets a row there, marked "new", with its source.

### Examples

From the pilot. When the same stiff phrasing keeps coming back, add an example here.

| Stiff | Natural |
|---|---|
| Itu bayangan cerminnya. Sisi yang terang selalu sisi yang menghadap Matahari, jadi periksa Matahari ada di sebelah mana Bulan. | Gambar itu terbalik kiri-kanan. Sisi Bulan yang terang selalu menghadap Matahari, jadi perhatikan di sebelah mana Matahari berada. |
| Sembunyikan gambarnya untuk menebak sendiri seperti apa Bulan tampak, lalu tampilkan lagi. | Sembunyikan gambar ini, perkirakan sendiri bentuk Bulan, lalu tampilkan lagi. |
| Di sini lamanya 28 hari, padahal selang waktu dari satu purnama ke purnama berikutnya sebenarnya 29,5 hari. | Di sini lamanya 28 hari. Sebenarnya, selang waktu dari satu purnama ke purnama berikutnya 29,5 hari. |

## For the reader

The reader starts with a fresh context too, and reads every text of the sim twice:

1. **The Indonesian alone, as an SMA student would**, without having seen the English. It marks what sounds translated, what is hard to follow, and every term that isn't explained the first time.
2. **Beside the English.** It marks what says something else, more or less than the English does.

The translator fixes what was marked, and the reader looks again. The result goes in the sign-off table at the top of the sim's Inventory file, as a row of its own.

## What the maintainer reads

Before a batch goes live, on one page with the Indonesian beside the English:

- every word on the Term list that is still "new"
- every text of the sim that has the most words

If the maintainer would rewrite more than three texts of that sim, the whole batch is translated again, not only those three. What was wrong goes into the examples above first.

## What the machine checks

[`tests/indonesian.test.js`](../../tests/indonesian.test.js) does this, as part of `npm run check`. It reads the words from [the Term list](terms.md), so a new row there needs no new code. When it finds something, it says which sim and which text.

- The same English name has the same Indonesian name in every sim and in the framework, unless the Term list gives it two rows. A name is a text of at most three words in English. A name that is on the Term list has the word from the list in it.
- No word from "Not to use" appears, in a sim, the framework or the catalog. Only whole words count, with or without *-nya*, whatever the capitals.
- *Kamu* and *yang mana* don't appear. Neither does *di mana* as a connecting word: after a comma, or after a noun such as *tempat*, *saat* or *titik*. A question, *di mana saja* and *di mana pun* are fine.
- Every row of the Term list has all its cells.

It also sees that every text exists in both languages, with the same gaps ([`tests/sims.test.js`](../../tests/sims.test.js)).

Whether a text sounds natural still needs a reader.

## When a word turns out wrong

If a term is wrong and several sims already use it, it is fixed in every Next-gen sim at once, in one change:

1. The Term list gets the new word, and the old one moves to "Not to use".
2. `npm run check` now fails for every sim that has the old word, so none is missed.
3. The translator rewrites those sentences, because a new word can change the words around it. The reader reads them.
4. The maintainer approves it, because it changes a word that was confirmed.

If only one sentence is bad, only that sentence is fixed.

## Titles and the Original rebuilds

- **Titles follow the Term list.** A sim's Indonesian title is stored once, in `tools/catalog-id-titles.js`. The catalog, the Original rebuild and the Next-gen sim all show it, so it changes everywhere at once.
- **The other Indonesian in an Original rebuild stays as it is**, except for spelling mistakes ([ADR 0001](../adr/0001-next-gen-sims-beside-frozen-original-rebuilds.md)). A learner who switches to *Lama* may see an older term there.
