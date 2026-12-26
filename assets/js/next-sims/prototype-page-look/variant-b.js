/* PROTOTYPE, throwaway. Look B, "Plate": a page from a good textbook. Words and equations on paper, pictures on dark
   plates, controls right under the figure at every width, help as notes in the margin. */
"use strict";
P.variants.B = {
  fonts: "family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..700&family=Source+Sans+3:wght@400..700&family=STIX+Two+Text:ital,wght@0,400..600;1,400..600",
  build(root) {
    const { el, add, say, btn, live, t, page, icon, opt } = P, flat = { m1: "#e2791f", m2: "#53c3f4" };
    P.words({ en: { notes: "Tap a letter for a note." }, id: { notes: "Ketuk hurufnya untuk membaca catatan." } });
    const G = this.G = P.sims[opt.sim]({
      m1: "#e2791f", m2: "#53c3f4", r: "#a08bf7", res: "#ffdb5c", goal: "#f48dc1", right: "#5fe9b4", rule: "#55648f", ghost: "#97a3c4", track: "#222d4b", maxBody: 34, cue: "tap",
      body(ctx, x, y, r, k, u) { ctx.fillStyle = flat[k]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(8,12,28,.28)"; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.moveTo(x - r * .42 + r * 1.02, y - r * .3); ctx.arc(x - r * .42, y - r * .3, r * 1.02, 0, 7, true); ctx.fill("evenodd"); ctx.restore(); }
    });
    const wide = matchMedia("(min-width:1080px)");

    /* notes: a raised letter in the text, the note beside it in the margin (under it on a phone) */
    const margin = el("div", "margin"), notes = []; let sheet;
    const ref = (key, after) => {
      const letter = "abcdefgh"[notes.length], n = el("aside", "mnote"), b = btn("ref", () => letter, () => { o.on = !o.on; o.lay(); }); say(n, () => `<b>${letter}</b> ${t(key)}`); n.hidden = true;
      const o = { on: false, lay() { n.hidden = !o.on; b.setAttribute("aria-expanded", o.on); if (wide.matches) { add(margin, n); n.style.top = ""; } else (typeof after === "function" ? after() : after).after(n); stack(); } }; notes.push(o); o.n = n; o.b = b;
      live(() => b.setAttribute("aria-label", t("help") + " " + letter)); return b;
    };
    function stack() { if (!wide.matches) return; let y = card.offsetTop + card.offsetHeight + 20; const top = margin.getBoundingClientRect().top; notes.filter(o => o.on).map(o => [o, o.b.getBoundingClientRect().top - top - 6]).sort((a, b) => a[1] - b[1]).forEach(([o, at]) => { y = Math.max(y, at); o.n.style.top = y + "px"; y += o.n.offsetHeight + 12; }); }
    wide.addEventListener("change", () => notes.forEach(o => o.lay()));

    const strip = add(el("header", "strip"), page.back("", true), page.lang(), page.full(() => document.documentElement));
    const eqs = el("div", "eqs"), plate = add(el("div", "plate"), G.scene());
    add(eqs, G.eqBefore(), G.eqAfter(), ref("h_eq", eqs)); add(plate, ref("h_bodies", plate));
    const row = el("div", "row"), hints = ["h_m", null, "h_r"];
    G.controls.forEach((c, i) => { const d = el("div", "ctl"), n = add(el("div", "ctlname"), say(el("span"), c.name)); if (hints[i]) add(n, ref(hints[i], d)); add(row, add(d, n, c.node())); });
    add(row, btn("reset", () => icon.reset + `<span>${t("reset")}</span>`, G.reset));

    const says = say(el("p", "says"), () => G.sentence()), why = el("details", "fold"), nums = el("details", "fold");
    const line = add(el("div", "plate two"), G.why()); add(why, say(el("summary"), () => `<span>${G.whyLabel()}</span>` + icon.down), add(el("div", "folded"), line, add(el("div", "under"), G.steps(), ref("h_line", line))));
    add(nums, say(el("summary"), () => `<span>${t("numbers")}</span>` + icon.down), G.numbers());

    /* the challenge card: in the margin on a laptop, after the result on a phone */
    const card = el("section", "quizcard"), offers = el("div", "offers"), run = el("div", "run");
    add(offers, say(el("h2"), () => t("challenges")), G.challenges.map(c => btn("offer", () => `<b>${c.name()}</b><span>${c.says()}</span>`, () => G.setMode(c.id))));
    add(run, G.ch.prompt(), G.ch.answers(), G.ch.feedback(), G.ch.score(), add(el("div", "runfoot"), G.ch.next(), btn("leave", () => t("leave"), () => G.setMode("explore")))); add(card, offers, run);

    const folds = add(el("div", "folds"), why, nums), about = page.about(() => t("aboutText"));
    sheet = add(el("main", "sheet"), say(el("h1"), () => t("title")), eqs, plate, row, says, folds);
    const col = el("div", "col"); add(col, page.versions("index"), sheet); const spread = add(el("div", "spread"), col, margin); add(root, strip, spread, about, page.foot());

    new ResizeObserver(() => requestAnimationFrame(stack)).observe(card);
    const place = () => { document.body.classList.toggle("wide", wide.matches); wide.matches ? margin.prepend(card) : folds.after(card); }; place(); wide.addEventListener("change", place);
    live(() => { const on = G.mode !== "explore"; offers.hidden = on; run.hidden = !on; document.body.dataset.mode = G.mode; if (!wide.matches) { const at = on ? plate : folds; if (card.previousElementSibling !== at) at.after(card); } });
    G.onanswer = () => { why.open = true; }; G.onmode = m => { why.open = false; if (!wide.matches && m !== "explore") scrollTo({ top: sheet.offsetTop, behavior: P.calm.matches ? "auto" : "smooth" }); }; G.onreset = () => { why.open = false; };
    this.show = s => { if (s.startsWith("why")) why.open = true; if (s === "numbers") nums.open = true; if (s === "help") { [0, 1, 2].forEach(i => { notes[i].on = true; }); setTimeout(() => notes.forEach(o => o.lay()), 300); } };
    addEventListener("resize", stack); return G;
  },
  after() { this.show(P.opt.state); }
};
