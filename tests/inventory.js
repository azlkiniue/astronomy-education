/* Reads an Inventory's tables, what its Controls allow, and who signed it off. The format is in docs/inventory/README.md. */
"use strict";

/** The tables under each heading of a page: rows of cells, without the head. */
function tables(text) {
  const out = {};
  for (const part of text.split(/^## /m).slice(1)) out[part.slice(0, part.indexOf("\n")).trim()] = [...part.matchAll(/^\| (.*) \|$/gm)].map(m => m[1].split(/ \| /).map(x => x.trim())).slice(1).filter(r => !/^-+$/.test(r[0]));
  return out;
}

/** The parts of a Brief, each with its text. */
const parts = text => Object.fromEntries(text.split(/^## /m).slice(1).map(p => [p.slice(0, p.indexOf("\n")).trim(), p.slice(p.indexOf("\n")).trim()]));

/** Every value in a cell of the Controls' "Values" column, such as "`speed`: 1, 50, 100; `eyeX`: -280 to 280 by 1", for each
 *  variable. "on" and "off" are for a switch. "–" is for a control without a value, such as a button. */
function allowed(cell) {
  if (cell === "–") return {};
  return Object.fromEntries(cell.split(/;\s*/).map(part => {
    const [, name, list] = /^`(\w+)`: (\S.*)$/.exec(part) ?? (() => { throw Error(`"${part}" doesn't read as "\`variable\`: values"`); })();
    return [name, list.split(/,\s+/).flatMap(one => {
      const text = one.replaceAll("−", "-"), [, from, to, by] = /^(-?[\d.]+) to (-?[\d.]+) by ([\d.]+)$/.exec(text) ?? [];
      if (from === undefined) return [text === "on" ? true : text === "off" ? false : /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : text];
      const n = Math.floor((to - from) / by + 1e-9), at = i => Number((Number(from) + i * by).toPrecision(12));
      if (!(n >= 1) || !Number.isFinite(n)) throw Error(`"${one}" isn't a range`);
      // a long range is tried in 600 places: every value near the ends, and the rest spread out
      const places = n <= 600 ? Array.from({ length: n + 1 }, (_, i) => i) : [...new Set(Array.from({ length: 601 }, (_, i) => i < 50 ? i : i > 550 ? n - 600 + i : Math.round(50 + (i - 50) * (n - 100) / 500)))];
      return [...places.map(at), ...at(n) === Number(to) ? [] : [Number(to)]];
    })];
  }));
}

/** The checks that every sim needs, in the first cell of a sign-off after its date, and who can do each. The maintainer can do
 *  all of them, as for the pilot. */
const CHECKS = { "before the build": ["the second checker"], "the Brief": [], "after the build": ["the second checker"], "the Indonesian": ["the reader"] };
const MONTHS = "January February March April May June July August September October November December".split(" ");

/** What is wrong with the rows under "Signed off", and which of the four checks aren't signed off yet. A row that still has a
 *  "–" in it isn't. @param {string[][]} rows @returns {{ faults: string[], missing: string[] }} */
function signedOff(rows) {
  const faults = [], done = new Set();
  for (const row of rows) {
    const [, day, month, check] = /^(\d{1,2}) (\w+) \d{4}, (.+)$/.exec(row[0]) ?? [], who = row[1];
    if (row.length !== 4) faults.push(`"${row[0]}" has ${row.length} cells`);
    else if (check !== "after a change" && !(check in CHECKS)) faults.push(`"${row[0]}" isn't a date and one of the checks: ${[...Object.keys(CHECKS), "after a change"].join(", ")}`);
    else if (!MONTHS.includes(month) || day < 1 || day > 31) faults.push(`"${row[0]}" has no real date`);
    else if (row.some(cell => cell === "–" || !cell)) continue;
    else if (check in CHECKS && ![...CHECKS[check], "the maintainer"].includes(who)) faults.push(`"${check}" is signed off by ${who}, not by ${[...CHECKS[check], "the maintainer"].join(" or ")}`);
    else done.add(check);
  }
  return { faults, missing: Object.keys(CHECKS).filter(check => !done.has(check)) };
}

/** A word that the rows of the tables use goes with a part of the Brief: "Corrected" with "Corrections", and "left out" with
 *  "Left out". One is there only if the other is. @param {string[][]} rows @param {RegExp} word @param {string} part @returns {string} what is wrong, or nothing */
function together(rows, word, part) {
  const having = rows.filter(row => word.test(row.at(-1))).map(row => row[0]), none = /^None\b/.test(part);
  return having.length > 0 === !none ? "" : `the rows with ${word}: ${having.join(", ") || "none"}, but the Brief says: ${part.slice(0, 60)}`;
}

module.exports = { tables, parts, allowed, signedOff, together, CHECKS };
