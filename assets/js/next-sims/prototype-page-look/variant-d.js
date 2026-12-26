/* PROTOTYPE, throwaway. The pick: look A's page with look C's single help button, made to hold any sim.
   A sim hands over its parts (equation, picture, second view, time, Why view, controls, folds of controls, numbers,
   challenges); a part it doesn't have leaves no gap. Tried on Gravity Algebra, which has nearly all of them, on the
   pilot, which animates and has two linked views, and on the busiest sim, with 18 controls, a graph and a third view. */
"use strict";
P.variants.D = {
  cls: ["A", "D"], fonts: P.variants.A.fonts,
  build(root) {
    const { el, add, say, btn, live, t, page, icon, helpButton, openPop, closePop, opt } = P;
    const tone = { m1: ["#ffd3a6", "#e2791f", "#64300a"], m2: ["#d3f0ff", "#53c3f4", "#12496a"] };
    P.words({ en: { whyTab: "Why", helpTip: "Press a ? to read about that part.", helpOff: "Close help" }, id: { whyTab: "Mengapa", helpTip: "Tekan tanda ? untuk membaca penjelasannya.", helpOff: "Tutup bantuan" } });
    const G = this.G = P.sims[opt.sim]({
      m1: "#e2791f", m2: "#53c3f4", r: "#957cf6", res: "#ffdb5c", goal: "#f48dc1", right: "#5fe9b4", rule: "#6474a6", ghost: "#8f9bbd", track: "#1f2943", trackLine: "#6474a6", maxBody: 34, cue: "drag", marks: true,
      body(ctx, x, y, r, k) { const c = tone[k], g = ctx.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r); g.addColorStop(0, c[0]); g.addColorStop(.5, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    });
    const T = G.time, hasWhy = !!G.why, hasCh = G.challenges.length > 0, whole = () => document.documentElement, narrow = matchMedia("(max-width:900px),(max-height:480px)");
    document.body.classList.toggle("nochal", !hasCh);

    /* the site's own header, laptop only */
    const site = el("header", "site"), brand = el("a", "brand", icon.logo + "<span>Astronomy Education</span>"), nav = el("nav"); brand.href = "../index.html";
    [["topics", "../index.html#topics"], ["all", "../index.html#all"]].forEach(([k, h]) => { const a = say(el("a"), () => t(k)); a.href = h; add(nav, a); });
    add(site, brand, nav, page.lang());

    /* help: one button marks every part with a "?". A running animation holds still while the marks are up. */
    let helping = false, resume = false;
    function setHelp(on) {
      if (on === helping) return; closePop(); helping = on; document.body.classList.toggle("helping", on);
      if (on) { resume = !!T && T.playing; if (resume) T.pause(); } else if (resume) { resume = false; T.play(); } P.update();
    }
    const ask = btn("askhelp", () => helping ? icon.shut : "?", () => setHelp(!helping)); live(() => { ask.setAttribute("aria-label", t(helping ? "helpOff" : "help")); ask.setAttribute("aria-pressed", helping); });
    addEventListener("keydown", e => { if (e.key === "Escape" && helping && !P.popOpen) { setHelp(false); ask.focus(); } }, true);
    const tip = say(el("p", "tip"), () => helping ? t("helpTip") : ""); tip.setAttribute("role", "status");
    const mark = (k, part) => { const b = helpButton(k, "hm", part && (() => b.closest(part))); return b; };

    /* title, version, help, full screen; on a phone version, language and full screen go behind one button, and a long title is set smaller, on two lines */
    const name = () => opt.title || t("title"), title = say(el("h1"), name); live(() => title.classList.toggle("long", name().length > 22));
    const top = el("div", "titlerow"), more = btn("more", () => icon.more, () => openPop(more, "menu", m => { add(m, say(el("h2"), () => t("version")), page.versions("list"), say(el("h2"), () => t("lang")), page.lang(), page.full(whole, "wide", true)); }));
    live(() => more.setAttribute("aria-label", t("menu")));
    add(top, page.back("", false), title, tip, page.versions("seg"), ask, page.full(whole), more);

    /* the picture card: equation, view or views, time, Why */
    const card = el("section", "card"), views = add(el("div", "views" + (G.second ? " two" : "") + (G.second && G.second.graph ? " graph" : "")), add(el("div", "scenebox"), G.scene()));
    if (G.eqAfter) { const row = (k, e, h) => add(el("div", "eqrow"), say(el("span", "when"), () => t(k)), e, h); add(card, add(el("div", "eqs"), row("before", G.eqBefore()), row("after", G.eqAfter(), mark("h_eq", ".eqrow")))); }
    if (G.second) {                                              // a second view that can show more than one thing has a switch for a title
      const V = G.second, head = V.tabs ? P.choice({ name: V.title, cls: "words", options: V.tabs.map(f => ({ html: f })), get: V.tab, set: V.pick }) : [say(el("h2"), V.title), say(el("p", "vfrom"), V.sub)];
      add(views, add(el("section", "view2"), add(el("div", "vhead"), head), add(el("div", "vbox"), V.node()), V.help && mark(V.help)));
    }
    add(card, views);
    if (T) {
      const b = el("div", "timebar"), go = btn("play", () => icon[T.playing ? "pause" : "play"], () => { resume = false; T.playing ? T.pause() : T.play(); }), back = T.restart && btn("tostart", () => icon.start, T.restart), r = el("input"), lo = el("span", "lo"), hi = el("span", "hi");
      r.type = "range"; r.min = T.min; r.max = T.max; r.step = T.step; r.addEventListener("input", () => T.set(+r.value));
      live(() => { go.setAttribute("aria-label", t(T.playing ? "pause" : "play")); if (back) back.setAttribute("aria-label", T.restartName()); r.setAttribute("aria-label", T.name()); r.value = T.get(); r.style.setProperty("--p", (T.get() - T.min) / (T.max - T.min) * 100 + "%"); lo.textContent = P.nf(T.min); hi.textContent = P.nf(T.max); });
      add(card, add(b, go, back, lo, r, hi, say(el("output"), T.label), mark(T.help, ".timebar")));
    }
    let whyOn = false, why = null, whyBtn = null; const showWhy = () => why.scrollIntoView({ block: "nearest", behavior: P.calm.matches ? "auto" : "smooth" });
    if (hasWhy) {
      whyBtn = btn("whybtn", () => `<span>${G.whyLabel()}</span>` + icon.down, () => { whyOn = !whyOn; P.update(); if (whyOn) showWhy(); }); live(() => whyBtn.setAttribute("aria-expanded", whyOn));
      why = add(el("div", "whybody"), add(el("div", "whyhead"), say(el("p"), () => G.sentence()), G.steps(), mark("h_line")), G.why()); add(card, whyBtn);
    }

    /* the panel: controls, numbers, and a reset that is always in the same place */
    const one = c => {
      const n = c.node(), kind = Object.entries({ slide: " sl", words: " wd", pair: " pr", choice: " ch" }).find(([k]) => n.classList.contains(k)), g = add(el("div", "ctl" + (c.bare ? " bare" : "") + (kind ? kind[1] : "")), c.bare ? null : add(el("div", "ctlname"), say(el("span"), c.name), mark(c.help, ".ctl")), n, c.bare ? mark(c.help, ".ctl") : null);
      if (c.when) live(() => { g.hidden = !c.when(); }); return g;
    };
    // the controls the first goal doesn't need: folds that show their values while closed, and scroll into view when opened
    const folds = {}, fold = g => {
      const d = folds[g.id] = el("details", "grp"), box = add(el("div", "grpbox"), add(d, say(el("summary"), () => `<span class="gname">${g.name()}</span><span class="gsum">${g.sum()}</span>` + icon.down), add(el("div", "gbody"), g.controls.map(one))), mark(g.help));
      d.addEventListener("toggle", () => { if (!d.open || d.quiet) { d.quiet = false; return; } if (document.body.classList.contains("fs") && !narrow.matches) return d.scrollIntoView({ block: "nearest", behavior: P.calm.matches ? "auto" : "smooth" }); const r = d.getBoundingClientRect(), top = narrow.matches ? card.offsetHeight : 12, by = Math.min(r.bottom + 12 - innerHeight, r.top - top); if (by > 0) scrollBy({ top: by, behavior: P.calm.matches ? "auto" : "smooth" }); });
      return box;
    };
    const side = el("aside", "side"), ctls = add(el("div", "ctls pane"), G.controls.map(one), G.groups && add(el("div", "grps"), G.groups.map(fold)));
    const reset = btn("reset", () => icon.reset + `<span>${t("reset")}</span>`, G.reset), nums = el("details", "numfold"), numPane = add(el("div", "pane numpane"), nums, mark("h_num"));
    add(nums, say(el("summary"), () => `<span>${t("numbers")}</span>` + icon.down), G.numbers());
    const whyPane = el("div", "pane whypane"), chPane = el("div", "pane chpane");

    /* challenges, for a sim that has them: offered under the picture; the panel becomes the question once one runs */
    let chal = null, offers = null, run = null, leave = null;
    if (hasCh) {
      chal = el("section", "chal"); offers = el("div", "offers"); run = el("div", "run"); leave = btn("leave", () => icon.shut + `<span>${t("leave")}</span>`, () => G.setMode("explore"));
      add(offers, say(el("h2"), () => t("challenges")), G.challenges.map(c => btn("offer", () => `<b>${c.name()}</b><span>${c.says()}</span>`, () => G.setMode(c.id))));
      add(run, G.ch.prompt(), G.ch.score(), G.ch.answers(), G.ch.feedback(), G.ch.next()); add(chal, offers);
    }
    const foot2 = add(el("div", "sidefoot"), leave, reset);

    /* tabs, phone only, and only for what the sim has */
    let tab = "ctl"; const tabs = el("div", "tabs"); tabs.setAttribute("role", "tablist");
    [["ctl", "controls"], ["num", "numbers"], hasWhy && ["why", "whyTab"], hasCh && ["ch", "challenges"]].filter(Boolean).forEach(([k, w]) => { const b = btn("", () => t(w), () => { closePop(); tab = k; P.update(); }); b.setAttribute("role", "tab"); live(() => b.setAttribute("aria-selected", tab === k)); add(tabs, b); });

    const bench = el("main", "bench"); add(root, site, top, bench, page.about(() => t("aboutText")), page.foot());
    function place() {
      const s = narrow.matches; document.body.classList.toggle("small", s); closePop();
      if (s) { nums.open = true; if (hasCh) add(chPane, chal); add(side, tabs, run, chPane, ctls, numPane, whyPane, foot2); add(bench, card, side); }
      else { nums.open = opt.state === "numbers"; add(side, run, ctls, numPane, foot2); add(bench, card, side, chal); }
    }
    place(); narrow.addEventListener("change", () => { place(); P.update(); });
    live(() => {
      const on = G.mode !== "explore", s = narrow.matches, answered = G.mode === "predict" && G.quiz.done;
      if (hasCh) { offers.hidden = on; run.hidden = !on; leave.hidden = !on; } reset.hidden = on;
      document.body.dataset.done = answered ? "1" : ""; document.body.dataset.mode = G.mode; document.body.dataset.tab = tab;
      if (hasWhy) { const home = !s ? card : answered ? run : whyPane; if (why.parentNode !== home) add(home, why); why.hidden = s ? false : !whyOn; card.classList.toggle("open", !s && whyOn); }
    });
    G.onanswer = () => { if (!narrow.matches) { whyOn = true; setTimeout(showWhy, 60); } }; G.onmode = m => { setHelp(false); whyOn = false; if (m === "explore") tab = "ctl"; }; G.onreset = () => { resume = false; setHelp(false); whyOn = false; tab = "ctl"; for (const k in folds) folds[k].open = false; };
    this.show = s => { if (G.open) { folds[G.open].quiet = true; folds[G.open].open = true; } if (s.startsWith("why")) { whyOn = true; tab = "why"; } if (s === "numbers") { nums.open = true; tab = "num"; } P.update(); if (s.startsWith("why") && !narrow.matches) setTimeout(() => why.scrollIntoView({ block: "nearest" }), 700); if (s === "help" || s === "note") setHelp(true); if (s === "note") setTimeout(() => { const b = document.querySelector(`[data-help=${G.note || (T ? "h_moon" : "h_eq")}]`); b && b.click(); }, 500); };
    return G;
  },
  after() { this.show(P.opt.state); }
};
