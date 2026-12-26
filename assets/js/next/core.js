/* PROTOTYPE of the Next-gen framework (map ticket "What does the Next-gen framework give every sim?"). Throwaway.
   The part with no page in it: variables, changes, numbers, maths, chance. Tests load this file as it is.
   The contract is next.d.ts. */
"use strict";
globalThis.Next = (() => {
  const declared = [], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n;
  const kind = d => d.options ? "choice" : typeof d.start === "boolean" ? "switch" : "range";

  /* ---------- variables: every change on the page and in a test goes through here ---------- */
  const starts = vars => Object.fromEntries(Object.entries(vars).map(([k, d]) => [k, d.start]));
  function keep(vars, v, c) {
    const out = { ...v };
    for (const k in c) {
      const d = vars[k], x = c[k]; if (!d) throw Error("no variable called " + k); if (x === undefined) continue;
      if (kind(d) === "choice") { if (d.options.includes(x)) out[k] = x; else if (Number.isFinite(x) && typeof d.options[0] === "number") out[k] = d.options.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a); }
      else if (kind(d) === "switch") out[k] = !!x;
      else if (Number.isFinite(x)) out[k] = clamp(x, d.min ?? -Infinity, d.max ?? Infinity);
    }
    return out;
  }
  const start = m => Object.freeze(starts(m.variables));
  function change(m, v, c, vars = m.variables) {
    let out = keep(vars, v, c); const changed = Object.keys(c).filter(k => out[k] !== v[k]);
    if (m.settle && changed.length) out = keep(vars, out, m.settle(out, changed));
    return Object.freeze(out);
  }

  /* ---------- numbers, written and read in the page's language ---------- */
  const loc = lang => lang === "id" ? "id-ID" : "en-US";
  const sign = s => /[1-9]/.test(s) ? s.replace("-", "−") : s.replace("-", "");                    // a real minus sign, and never "−0"
  const num = (lang, x, digits = 0) => sign(x.toLocaleString(loc(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }));
  const figures = (lang, x, n) => sign(x.toLocaleString(loc(lang), { minimumSignificantDigits: n, maximumSignificantDigits: n }));
  // A mark that can't be separating thousands is the decimal mark, whichever language the page is in: "1,5" is never 15.
  function read(lang, s) {
    s = String(s).trim().replace(/[−–]/g, "-").replace(/\s/g, ""); const [th, de] = lang === "id" ? [".", ","] : [",", "."];
    if (!/^[-+]?[\d.,]*\d[\d.,]*$/.test(s)) return null;
    if (s.includes(th)) { const grouped = new RegExp(`^[-+]?\\d{1,3}(\\${th}\\d{3})+(\\${de}\\d*)?$`); if (grouped.test(s)) s = s.split(th).join(""); else if (s.split(th).length === 2 && !s.includes(de)) s = s.replace(th, de); else return null; }
    s = s.replace(de, "."); return s === "" || isNaN(+s) ? null : +s;
  }
  const digitsOf = d => d.digits ?? (String(d.step ?? 1).split(".")[1] || "").length;
  const write = (lang, d, x) => d.figures ? figures(lang, x, d.figures) : num(lang, x, digitsOf(d));
  const fill = (s, gaps) => s.replace(/\{(\w+)\}/g, (_, k) => gaps[k] ?? "");

  /* ---------- maths in HTML: what is hidden from the eye makes it readable as text ---------- */
  const said = s => `<span class="said">${s}</span>`, long = s => /[^\w.,′]/.test(String(s).replace(/<[^>]*>/g, ""));
  const wrap = s => long(s) ? said("(") + s + said(")") : s;
  const maths = {
    sym: s => `<i class="v">${s}</i>`, sub: s => `<sub>${s}</sub>`, sup: s => `<sup>${s === 2 ? "2" : s}</sup>`,
    frac: (n, d) => `<span class="frac"><span>${wrap(n)}</span>${said("/")}<span>${wrap(d)}</span></span>`,
    ratio(x) {
      for (let d = 1; d <= 81; d++) { const n = Math.round(x * d); if (n && Math.abs(n / d / x - 1) < 1e-9) return d === 1 ? String(n) : `<span class="sf"><b>${n}</b>${said("/")}<b>${d}</b></span>`; }
      return String(+x.toPrecision(3));
    }
  };

  const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- the one list of colours; next.css takes it from here ---------- */
  const colour = Object.freeze({ first: "#e2791f", second: "#53c3f4", distance: "#957cf6", result: "#ffdb5c", you: "#f48dc1", right: "#5fe9b4",
    ink: "#eef2fb", quiet: "#aab6d3", line: "#6474a6", before: "#8f9bbd", ground: "#0e152d", page: "#0b1020" });

  return {
    model: m => m, strings: s => s, sim(d) { declared.push(d); this.open && this.open(d); },
    declared, start, change, random, maths, colour, mod, draw: {},
    _: { kind, clamp, mod, num, figures, read, write, fill, starts, digitsOf }                      // for the framework's other files only
  };
})();
