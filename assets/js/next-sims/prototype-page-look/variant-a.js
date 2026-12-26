/* PROTOTYPE, throwaway. Look A, "Bench": today's page grown up. Picture on the left, controls at the side,
   and on a phone the picture stays put while the panel under it changes by tabs. */
"use strict";
P.variants.A = {
  fonts: "family=Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400..700&family=STIX+Two+Text:ital,wght@0,400..600;1,400..600",
  build(root) {
    const { el, add, say, btn, live, t, page, icon, helpButton, openPop, closePop, opt } = P;
    const tone = { m1: ["#ffd3a6", "#e2791f", "#64300a"], m2: ["#d3f0ff", "#53c3f4", "#12496a"] };
    const G = this.G = P.sims[opt.sim]({
      m1: "#e2791f", m2: "#53c3f4", r: "#957cf6", res: "#ffdb5c", goal: "#f48dc1", right: "#5fe9b4", rule: "#46547f", ghost: "#8f9bbd", track: "#1f2943", maxBody: 34, cue: "drag",
      body(ctx, x, y, r, k) { const c = tone[k], g = ctx.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r); g.addColorStop(0, c[0]); g.addColorStop(.5, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    });
    const whole = () => document.documentElement, narrow = matchMedia("(max-width:760px),(max-height:480px)");

    /* the site's own header, laptop only */
    const site = el("header", "site"), brand = el("a", "brand", icon.logo + "<span>Astronomy Education</span>"), nav = el("nav"); brand.href = "../index.html";
    [["topics", "../index.html#topics"], ["all", "../index.html#all"]].forEach(([k, h]) => { const a = say(el("a"), () => t(k)); a.href = h; add(nav, a); });
    add(site, brand, nav, page.lang());

    /* title, version, full screen; on a phone the last two go behind one button */
    const top = el("div", "titlerow"), more = btn("more", () => icon.more, () => openPop(more, "menu", m => { add(m, say(el("h2"), () => t("version")), page.versions("list"), say(el("h2"), () => t("lang")), page.lang(), page.full(whole, "wide", true)); }));
    live(() => more.setAttribute("aria-label", t("menu")));
    add(top, page.back("", false), say(el("h1"), () => t("title")), page.versions("seg"), page.full(whole), more);

    /* the picture */
    const card = el("section", "card"), eqs = el("div", "eqs"), row = (k, e) => add(el("div", "eqrow"), say(el("span", "when"), () => t(k)), e), helpEq = helpButton("h_eq");
    add(eqs, row("before", G.eqBefore()), row("after", G.eqAfter()), helpEq);
    const box = add(el("div", "scenebox"), G.scene(), helpButton("h_bodies"));
    let whyOn = false; const setWhy = on => { whyOn = on; P.update(); if (on) why.scrollIntoView({ block: "nearest", behavior: P.calm.matches ? "auto" : "smooth" }); };
    const whyBtn = btn("whybtn", () => `<span>${G.whyLabel()}</span>` + icon.down, () => setWhy(!whyOn)); live(() => whyBtn.setAttribute("aria-expanded", whyOn));
    const why = add(el("div", "whybody"), add(el("div", "whyhead"), say(el("p"), () => G.sentence()), G.steps(), helpButton("h_line")), G.why());
    add(card, eqs, box, whyBtn);

    /* the panel */
    const side = el("aside", "side"), ctls = add(el("div", "ctls pane"), G.controls.map(c => add(el("div", "ctl"), add(el("div", "ctlname"), say(el("span"), c.name), helpButton(c.help)), c.node())));
    const reset = btn("reset", () => icon.reset + `<span>${t("reset")}</span>`, G.reset);
    const nums = el("details", "numfold pane"); add(nums, say(el("summary"), () => `<span>${t("numbers")}</span>` + icon.down), G.numbers());
    const whyPane = el("div", "pane whypane"), chPane = el("div", "pane chpane");

    /* challenges: offered in a row under the picture; once one runs, the panel beside the picture becomes the question */
    const chal = el("section", "chal"), offers = el("div", "offers"), run = el("div", "run"), leave = btn("leave", () => icon.shut + `<span>${t("leave")}</span>`, () => G.setMode("explore"));
    add(offers, say(el("h2"), () => t("challenges")), G.challenges.map(c => btn("offer", () => `<b>${c.name()}</b><span>${c.says()}</span>`, () => G.setMode(c.id))));
    add(run, G.ch.prompt(), G.ch.score(), G.ch.answers(), G.ch.feedback(), G.ch.next()); add(chal, offers); const foot2 = add(el("div", "sidefoot"), leave, reset);

    /* tabs, phone only */
    const tabs = el("div", "tabs"); tabs.setAttribute("role", "tablist"); let tab = "ctl";
    [["ctl", "controls"], ["num", "numbers"], ["why", "whyTab"], ["ch", "challenges"]].forEach(([k, w]) => { const b = btn("", () => t(w), () => { tab = k; P.update(); }); b.setAttribute("role", "tab"); live(() => b.setAttribute("aria-selected", tab === k)); add(tabs, b); });
    P.words({ en: { whyTab: "Why" }, id: { whyTab: "Mengapa" } });

    const bench = el("main", "bench"), about = page.about(() => t("aboutText")), foot = page.foot();
    add(root, site, top, bench, about, foot);

    function place() {
      const s = narrow.matches; document.body.classList.toggle("small", s); closePop();
      if (s) { nums.open = true; add(chPane, chal); add(side, tabs, run, chPane, ctls, nums, whyPane, foot2); add(bench, card, side); }
      else { nums.open = opt.state === "numbers"; add(side, run, ctls, nums, foot2); add(bench, card, side, chal); }
    }
    place(); narrow.addEventListener("change", () => { place(); P.update(); });
    live(() => {
      const on = G.mode !== "explore", s = narrow.matches; offers.hidden = on; run.hidden = !on; leave.hidden = !on; reset.hidden = on; document.body.dataset.done = G.mode === "predict" && G.quiz.done ? "1" : ""; document.body.dataset.mode = G.mode; document.body.dataset.tab = tab;
      const answered = G.mode === "predict" && G.quiz.done, home = !s ? card : answered ? run : whyPane; if (why.parentNode !== home) add(home, why);
      why.hidden = s ? false : !whyOn; card.classList.toggle("open", !s && whyOn);
    });
    G.onanswer = () => { if (!narrow.matches) whyOn = true; if (!narrow.matches) setTimeout(() => why.scrollIntoView({ block: "nearest", behavior: P.calm.matches ? "auto" : "smooth" }), 60); }; G.onmode = m => { whyOn = false; if (m === "explore") tab = "ctl"; }; G.onreset = () => { whyOn = false; tab = "ctl"; };
    this.show = s => { if (s.startsWith("why")) { whyOn = true; tab = "why"; } if (s === "numbers") { nums.open = true; tab = "num"; } P.update(); if (s.startsWith("why") && !narrow.matches) setTimeout(() => why.scrollIntoView({ block: "nearest" }), 700); if (s === "help") setTimeout(() => helpEq.click(), 400); };
    return G;
  },
  after() { this.show(P.opt.state); }
};
