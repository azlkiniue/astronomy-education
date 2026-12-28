/* Reads an Inventory's tables, and what its Controls allow. The format is in docs/inventory/README.md. */
"use strict";

/** The tables under each heading of a page: rows of cells, without the head. */
function tables(text) {
  const out = {};
  for (const part of text.split(/^## /m).slice(1)) out[part.slice(0, part.indexOf("\n")).trim()] = [...part.matchAll(/^\| (.*) \|$/gm)].map(m => m[1].split(/ \| /).map(x => x.trim())).slice(1).filter(r => !/^-+$/.test(r[0]));
  return out;
}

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

module.exports = { tables, allowed };
