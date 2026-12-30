/* What a machine can see in the Indonesian (docs/next-gen/indonesian.md, "What the machine checks"). Each check takes texts
   and gives back what is wrong with them, one line per mistake, so that a mistake can also be planted in a test. The words
   come from the Term list, docs/next-gen/terms.md: a new row there needs no new code. */
"use strict";
const { tables } = require("./inventory.js");

const CELLS = ["English", "Indonesian", "Not to use", "How it is used", "Source", "Confirmed"];
/** A text as it is read: without tags, and with single spaces. */
const plain = text => text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const same = text => plain(text).toLowerCase();
/** The words in a cell. "–" means none. */
const words = cell => cell === "–" ? [] : cell.split(/,\s*/).map(same);
const escaped = word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A whole word, whatever the capitals. "Ufuknya" is still "ufuk", but "jauh" isn't "AU". */
const whole = word => new RegExp(`(?<![\\p{L}\\p{N}])${escaped(word)}(?:nya)?(?![\\p{L}\\p{N}])`, "iu");

/** The rows of the Term list, and what is wrong with the ones that aren't whole. */
function terms(page) {
  const all = Object.entries(tables(page)).flatMap(([table, rows]) => rows.map(cells => ({ table, cells }))), wrong = [];
  for (const { table, cells } of all) {
    const row = `${table}, "${cells[0]}"`;
    if (cells.length !== CELLS.length) wrong.push(`${row} has ${cells.length} cells, not ${CELLS.length}`);
    else for (const [i, cell] of cells.entries()) if (!cell || cell === "–" && ["English", "Indonesian", "Source", "Confirmed"].includes(CELLS[i])) wrong.push(`${row} has nothing under "${CELLS[i]}"`);
    if (cells.length === CELLS.length && cells[5] && !/^(new|\d{4}-\d\d-\d\d)$/.test(cells[5])) wrong.push(`${row} is confirmed "${cells[5]}", which is neither a day nor "new"`);
  }
  // a line of a table that the reader above can't read as a row would otherwise be missed without a word
  for (const line of page.split("\n")) if (/^\s*\|/.test(line) && !/^\|[-| ]+\|$/.test(line) && !/^\| .* \|$/.test(line)) wrong.push(`this line can't be read as a row: ${line}`);
  const list = all.filter(x => x.cells.length === CELLS.length).map(({ cells }) => ({ english: cells[0].split(/,\s*/).map(x => same(x.replace(/\([^)]*\)/g, ""))), indonesian: same(cells[1]), not: words(cells[2]), says: `${cells[1]} (${cells[0]})` }));
  return { list, wrong };
}

/** Texts are { where, en, id }. `where` says which sim, and which of its texts.
 *  A name is a text of at most three words in English. The same one has the same Indonesian everywhere. If the Term list has
 *  it, it is that word, and it may differ only where the list gives it two rows. */
function names(texts, list) {
  const found = new Map(), wrong = [];
  for (const { where, en, id } of texts) {
    const name = same(en);
    if (!/\p{L}/u.test(name.replace(/\{\w+\}/g, "")) || name.split(" ").length > 3) continue;
    const rows = list.filter(t => t.english.includes(name)), first = found.get(name);
    if (rows.length && !rows.some(t => whole(t.indonesian).test(plain(id)))) wrong.push(`${where}: "${en}" is "${id}". The Term list says ${rows.map(t => t.says).join(", or ")}`);
    else if (!first) found.set(name, { where, id });
    else if (rows.length < 2 && same(first.id) !== same(id)) wrong.push(`${where}: "${en}" is "${id}", but it is "${first.id}" in ${first.where}`);
  }
  return wrong;
}

/** No word from "Not to use". */
const banned = (texts, list) => texts.flatMap(({ where, id }) => [...new Set(list.flatMap(t => t.not))].filter(word => whole(word).test(plain(id)))
  .map(word => `${where}: "${id}" has "${word}". The Term list says ${list.filter(t => t.not.includes(word)).map(t => t.says).join(", or ")}`));

/** Nouns that "di mana" is wrongly used to connect to. */
const NOUNS = "tempat|lokasi|titik|posisi|kedudukan|sisi|bagian|daerah|wilayah|zona|saat|waktu|ketika|momen|masa|hari|keadaan|kondisi|situasi|kasus";
const connects = new RegExp(`(?:,|(?<![\\p{L}\\p{N}])(?:${NOUNS})(?:nya)?)\\s+(?:di\\s?mana)(?![\\p{L}\\p{N}])(?!\\s+(?:saja|pun)(?![\\p{L}\\p{N}]))`, "giu");

/** No "kamu", no "yang mana", and no "di mana" as a connecting word. A sentence that ends in a question mark may have it. */
function wording(texts) {
  return texts.flatMap(({ where, id }) => {
    const text = plain(id), wrong = ["kamu", "yang mana"].filter(word => whole(word).test(text));
    for (const m of text.matchAll(connects)) if (/^[^.!?]*(?:[.!]|$)/.test(text.slice(m.index))) { wrong.push("di mana"); break; }
    return wrong.map(word => `${where}: "${id}" has "${word}"${word === "di mana" ? " as a connecting word" : ""}`);
  });
}

module.exports = { terms, names, banned, wording };
