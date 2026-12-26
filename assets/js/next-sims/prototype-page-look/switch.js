/* PROTOTYPE, throwaway. Starts the chosen look and draws the strip at the bottom that switches sims, looks and states.
   The strip is not part of any design: it sits in its own reserved band, and &bar=0 takes it away. */
"use strict";
(() => {
  const { opt, el, add } = P, names = { D: "The pick", A: "Bench", B: "Plate", C: "Sky" }, sims = { moonphases: "Three Views", gravalgebra: "Gravity Algebra", "eclipsing-binary": "Eclipsing Binary" };
  if (!names[opt.variant]) opt.variant = "D"; if (!sims[opt.sim] || opt.variant !== "D") opt.sim = "gravalgebra";
  const V = P.variants[opt.variant], pick = opt.variant === "D";
  if (V.fonts) { const l = el("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + V.fonts + "&display=swap"; document.head.append(l); }
  document.body.classList.add(...(V.cls || [opt.variant])); if (opt.bar) document.body.classList.add("bar"); else document.documentElement.classList.add("framed");

  const root = el("div", "page"); document.body.prepend(root);
  const G = V.build(root);
  const to = o => { const u = new URL(location.href); for (const k in o) o[k] ? u.searchParams.set(k, o[k]) : u.searchParams.delete(k); location.href = u; };
  if (opt.bar) {
    const bar = el("div", "protobar"), on = pick ? opt.sim : opt.variant, list = pick ? Object.entries(sims).map(([k, n]) => [k, n, { sim: k, state: "" }]) : ["A", "B", "C"].map(k => [k, k + " " + names[k], { variant: k }]);
    const looks = el("div", "looks"); list.forEach(([k, n, o]) => { const b = el("button", k === on ? "on" : "", n); b.onclick = () => to(o); add(looks, b); });
    const sel = el("select"); sel.setAttribute("aria-label", "What the page is showing"); G.states.forEach(([v, n]) => { const o = el("option", "", n); o.value = v; o.selected = v === opt.state; add(sel, o); }); sel.onchange = () => to({ state: sel.value });
    const all = el("a", "all", pick ? "Side by side" : "The first three"); all.href = "prototype-page-look-compare.html?" + (pick ? "v=6" : "first&v=6");
    add(bar, el("span", "tag", "Prototype"), looks, sel, all); document.body.append(bar);
  }

  if (self !== top) addEventListener("click", e => { if (e.target.closest("a[href]")) e.preventDefault(); }, true);   // inside a frame the links lead nowhere
  document.documentElement.lang = P.lang;
  G.start(); V.after && V.after(G); P.update();
  P.live(() => { document.title = P.t("title") + " · " + names[opt.variant] + " (prototype)"; });
})();
