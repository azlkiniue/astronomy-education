/* PROTOTYPE, throwaway. Look C, "Sky": the sim is the page. Everything else floats over it: modes at the top,
   controls in a dock at the bottom, reasons and numbers in a sheet that rises above the dock. */
"use strict";
P.variants.C = {
  fonts: "family=Fira+Sans:ital,wght@0,400;0,500;0,600;1,400;1,500",
  build(root) {
    const { el, add, say, btn, live, t, page, icon, helpButton, openPop, choice, opt } = P, glow = { m1: ["#ffb14d", "#d57800"], m2: ["#7fdcff", "#09b9f6"] };
    P.words({ en: { mode: "Mode", helpOn: "Tap a ? to read about that part." }, id: { mode: "Mode", helpOn: "Ketuk ? untuk membaca tentang bagian itu." } });
    const G = this.G = P.sims[opt.sim]({
      m1: "#d57800", m2: "#09b9f6", r: "#9375fc", res: "#ffd034", goal: "#f47cbb", right: "#37eaa7", rule: "#56658f", ghost: "#8f9bbd", track: "#1a2340", maxBody: 46, cue: "drag",
      body(ctx, x, y, r, k) { const [a, b] = glow[k]; let g = ctx.createRadialGradient(x, y, r * .8, x, y, r * 2.1); g.addColorStop(0, P.rgba(b, .5)); g.addColorStop(1, P.rgba(b, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 7); ctx.fill();
        g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fff6e0"); g.addColorStop(.35, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    });
    const whole = () => document.documentElement, narrow = matchMedia("(max-width:900px),(max-height:480px)");

    /* the sky behind everything: still, and the same at every visit */
    const sky = el("canvas", "sky"); sky.setAttribute("aria-hidden", "true");
    const paint = () => { const d = Math.min(devicePixelRatio || 1, 2), w = sky.clientWidth, h = sky.clientHeight, c = sky.getContext("2d"); sky.width = w * d; sky.height = h * d; c.scale(d, d); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < w * h / 7500; i++) { const x = r() * w, y = r() * h, m = r() ** 4; c.fillStyle = `rgba(${200 + r() * 55 | 0},${210 + r() * 30 | 0},255,${.14 + m * .45})`; c.beginPath(); c.arc(x, y, .5 + m * 1.1, 0, 7); c.fill(); } };
    new ResizeObserver(paint).observe(sky);

    /* top bar */
    const modes = choice({ name: () => t("mode"), cls: "modes", options: [{ html: () => t("explore") }, ...G.challenges.map(c => ({ html: c.short }))], get: () => ["explore", "predict", "target"].indexOf(G.mode), set: i => G.setMode(["explore", "predict", "target"][i]) });
    const vers = btn("vers", () => `<span>${t("next")}</span>` + icon.down, () => openPop(vers, "menu", m => add(m, say(el("h2"), () => t("version")), page.versions("list")))); live(() => vers.setAttribute("aria-label", t("version") + ": " + t("next")));
    const more = btn("more", () => icon.more, () => openPop(more, "menu", m => add(m, say(el("h2"), () => t("version")), page.versions("list"), say(el("h2"), () => t("lang")), page.lang(), page.full(whole, "wide", true)))); live(() => more.setAttribute("aria-label", t("menu")));
    const helpT = btn("helpt", () => "?", () => { document.body.classList.toggle("helping"); P.closePop(); P.update(); }); live(() => { helpT.setAttribute("aria-label", t("help")); helpT.setAttribute("aria-pressed", document.body.classList.contains("helping")); });
    const bar = add(el("header", "topbar"), page.back("", false), say(el("h1"), () => t("title")), modes, add(el("div", "right"), vers, page.lang(), helpT, page.full(whole), more));

    /* the picture */
    const eqs = add(el("div", "eqs"), G.eqBefore(), G.eqAfter(), helpButton("h_eq", "hm")), scene = add(el("div", "scenebox"), G.scene(), helpButton("h_bodies", "hm one"), helpButton("h_r", "hm two"));
    const mid = add(el("div", "mid"), eqs, scene), tip = say(el("p", "tip"), () => t("helpOn"));

    /* the sheet: one thing at a time */
    let open = ""; const flip = k => { open = open === k ? "" : k; P.update(); };
    const sheet = el("section", "sheet"), whyBody = add(el("div", "whybody"), add(el("div", "sheethead"), say(el("p"), () => G.sentence()), G.steps(), helpButton("h_line", "hm")), G.why()), numBody = G.numbers();
    add(sheet, whyBody, numBody);
    const pill = (k, f) => { const b = btn("pill", f, () => flip(k)); live(() => b.setAttribute("aria-expanded", open === k)); return b; };
    const reset = btn("reset", () => icon.reset + `<span>${t("reset")}</span>`, G.reset);
    const pills = add(el("div", "pills"), pill("why", () => G.whyLabel()), pill("num", () => t("numbers")), reset);

    /* the dock: every control at once on a laptop; on a phone one row, and tabs that show the other values */
    const dock = el("div", "dock"), tabs = el("div", "dtabs"); tabs.setAttribute("role", "tablist"); let cur = "r";
    G.controls.forEach(c => { const b = btn(c.id, () => `<span>${c.name().replace(/^\S+ /, "")}</span><b>${c.value()}</b>`, () => { cur = c.id; P.update(); }); b.setAttribute("role", "tab"); live(() => { b.setAttribute("aria-selected", cur === c.id); b.setAttribute("aria-label", c.name().replace(/<[^>]+>/g, "")); }); add(tabs, b); });
    const groups = G.controls.map(c => { const g = add(el("div", "ctl"), add(el("div", "ctlname"), say(el("span"), c.name), helpButton(c.help, "hm")), c.node()); live(() => g.classList.toggle("cur", cur === c.id)); return g; });
    const ask = add(el("div", "askbox"), G.ch.prompt(), G.ch.answers(), G.ch.score(), G.ch.feedback(), G.ch.next());
    add(dock, ask, tabs, add(el("div", "groups"), groups));

    const stage = add(el("main", "stage"), sky, bar, tip, mid, sheet, pills, dock), about = page.about(() => t("aboutText"));
    add(root, stage, about, page.foot());
    const place = () => { const s = narrow.matches; document.body.classList.toggle("small", s); s ? bar.after(modes) : bar.insertBefore(modes, bar.querySelector(".right")); }; place(); narrow.addEventListener("change", place);
    live(() => { document.body.dataset.done = G.mode === "predict" && G.quiz.done ? "1" : ""; document.body.dataset.mode = G.mode; document.body.dataset.open = open; sheet.hidden = !open; whyBody.hidden = open !== "why"; numBody.hidden = open !== "num"; ask.hidden = G.mode === "explore"; });
    G.onanswer = () => { open = "why"; }; G.onmode = () => { open = ""; }; G.onreset = () => { open = ""; };
    this.show = s => { if (s.startsWith("why")) open = "why"; if (s === "numbers") open = "num"; if (s === "help") document.body.classList.add("helping"); P.update(); };
    return G;
  },
  after() { this.show(P.opt.state); }
};
