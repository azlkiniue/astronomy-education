/* The Indonesian of every Next-gen sim, of the framework and of the catalog's titles, held against the Term list
   (docs/next-gen/terms.md). What is checked, and what is left to a reader, is in docs/next-gen/indonesian.md. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm");
const { read, sims, load } = require("./load.js"), { terms, names, banned, wording } = require("./indonesian.js");

/** Every text that is there in both languages. `at` is where it is: "moonphases, moon.help". */
const pairs = (en, id, at) => Object.entries(en).flatMap(([k, x]) => typeof x === "string" ? [{ where: at + k, en: x, id: id?.[k] ?? "" }] : pairs(x, id?.[k], at + k + "."));

const { list, wrong } = terms(read("docs/next-gen/terms.md"));
const { own } = load().Next._;
const said = [...pairs(own.en, own.id, "the framework, "), ...sims.flatMap(home => { const { strings } = load(home).sim; return pairs(strings.en, strings.id, home.id + ", "); })];
const titles = (() => {
  const page = vm.createContext({});
  page.window = page;
  vm.runInContext(read("assets/js/catalog-data.js"), page);
  /** Every { en, id } in the built catalog, wherever it stands. */
  const both = (x, name) => !x || typeof x !== "object" ? [] : typeof x.en === "string" && typeof x.id === "string" ? [{ where: `the catalog's ${name}`, en: x.en, id: x.id }]
    : Object.values(x).flatMap(y => both(y, x.slug ?? x.id ?? x.title?.en ?? name));
  return [...Object.entries(require("../tools/catalog-id-titles.js")).map(([en, id]) => ({ where: "tools/catalog-id-titles.js", en, id })), ...both(page.ANIM, "list")];
})();
const none = wrong => assert.equal(wrong.length, 0, `\n  ${wrong.join("\n  ")}`);

test("the Indonesian", async t => {
  await t.test("every row of the Term list has all its cells", () => { assert.ok(list.length > 10, "the Term list has no rows"); none(wrong); });
  await t.test("the same English name has the same Indonesian name in every sim and in the framework", () => none(names(said, list)));
  await t.test("no word from \"Not to use\" is in a sim, a title or the framework", () => none(banned([...said, ...titles], list)));
  await t.test("no \"kamu\", no \"yang mana\", and no \"di mana\" as a connecting word", () => none(wording([...said, ...titles])));
});

/* Each check finds the mistake that is planted for it, says where it is, and lets go what is right. */
test("the checks of the Indonesian find a planted mistake", async t => {
  const page = rows => `## Words\n\n| English | Indonesian | Not to use | How it is used | Source | Confirmed |\n|---|---|---|---|---|---|\n${rows.join("\n")}\n`;
  const row = "| horizon | horizon | cakrawala, ufuk | – | [KBBI](https://kbbi.web.id/horizon) | 2026-12-30 |", au = "| AU | SA | AU | – | our choice | new |";
  const view = ["| view (a picture) | tampilan | – | – | our choice | new |", "| view (from somewhere) | pandangan | – | – | our choice | new |"];
  const small = terms(page([row, au, ...view])).list, id = text => [{ where: "moonphases, moon.help", en: "", id: text }], name = (en, id, where = "moonphases, moon.name") => ({ where, en, id });
  const finds = (wrong, ...what) => { assert.equal(wrong.length, 1, `it found ${wrong.length}: ${wrong.join("; ")}`); for (const x of what) assert.ok(wrong[0].includes(x), `"${wrong[0]}" doesn't say "${x}"`); };

  await t.test("a row that isn't whole", () => {
    none(terms(page([row, au, ...view])).wrong);
    finds(terms(page([row.replace("| – ", "|  ")])).wrong, "horizon", "How it is used");
    finds(terms(page([row.replace("| – ", "")])).wrong, "horizon", "5 cells");
    finds(terms(page([row.replace("[KBBI](https://kbbi.web.id/horizon)", "–")])).wrong, "horizon", "Source");
    finds(terms(page([row.replace("2026-12-30", "yes")])).wrong, "horizon", "yes");
    finds(terms(page([row, "| orbit | orbit |–|–| KBBI | new"])).wrong, "can't be read", "orbit");
  });

  await t.test("a name that is something else elsewhere", () => {
    const was = name("Lit part", "Bagian terang");
    finds(names([was, name("lit part", "Bagian tersinari", "kepler, numbers.lit")], small), "kepler, numbers.lit", "Bagian tersinari", "Bagian terang", "moonphases");
    none(names([was, name("Lit part", "bagian terang", "kepler, numbers.lit")], small));
    none(names([name("Lit part in view", "Bagian terang yang tampak"), name("Lit part in view", "Bagian yang tampak terang", "kepler, x")], small));      // four words: not a name
    none(names([name("{x}", "{x}"), name("1", "1")], small));
  });

  await t.test("a name that isn't the Term list's word", () => {
    finds(names([name("Horizon", "Kaki langit")], small), "moonphases, moon.name", "Kaki langit", "horizon");
    none(names([name("Horizon", "Garis horizon")], small));
  });

  await t.test("a name with two rows may be either of them, and nothing else", () => {
    none(names([name("View", "Tampilan"), name("View", "Pandangan", "kepler, x")], small));
    finds(names([name("View", "Tampilan"), name("View", "Tontonan", "kepler, x")], small), "kepler, x", "Tontonan", "tampilan", "pandangan");
  });

  await t.test("a word that is not to be used", () => {
    for (const text of ["Matahari di atas ufuk.", "Matahari di atas Ufuk.", "Matahari di <b>ufuk</b>.", "Ufuknya tidak tampak."]) finds(banned(id(text), small), "moonphases, moon.help", text, "ufuk", "horizon");
    finds(banned(id("Jaraknya 1 AU dari Matahari."), small), "\"au\"", "SA");
    none(banned(id("Planet yang jauh atau dekat, di atas horizon, kemauan."), small));
  });

  await t.test("kamu and yang mana", () => {
    finds(wording(id("Kamu melihat Bulan.")), "moonphases, moon.help", "kamu");
    finds(wording(id("Orbit yang mana berbentuk elips.")), "moonphases, moon.help", "yang mana");
    none(wording(id("Anda melihat kamus. Bulan yang manakah? Sisi yang manasuka.")));
  });

  await t.test("di mana as a connecting word", () => {
    for (const text of ["Bulan mencapai titik di mana cahayanya hilang.", "Pada saat di mana Bulan gelap, bintang tampak.", "Itu fase purnama, di mana seluruh sisinya terang.", "Keadaan dimana Bulan gelap.", "Titik di mana Bulan gelap. Mengapa?"])
      finds(wording(id(text)), "moonphases, moon.help", text, "di mana");
    for (const text of ["Di mana Bulan sekarang?", "Kalau Matahari di sini, di mana Bulan?", "Tekan di mana saja pada orbitnya.", "Seret Bulan, di mana pun letaknya.", "Perhatikan di mana Matahari berada."]) none(wording(id(text)));
  });
});
