/* PROTOTYPE. The page: it takes one sim's declaration and gives it everything docs/next-gen/look.md describes.
   Sim files never call anything in here. */
"use strict";
(() => {
  const { kind, clamp, mod, num, figures, read, write, fill, starts, el, unit, Picture } = Next._, own = {
    en: { back: "All simulations", topics: "Topics", all: "All 126", next: "Next-gen", rebuild: "Rebuild", original: "Original (Flash)", version: "Version", lang: "Language", full: "Full screen", unfull: "Leave full screen", reset: "Reset", help: "Help", helpOff: "Close help", helpTip: "Press a ? to read about that part.", about: "About this simulation", menu: "More", numbers: "Numbers", controls: "Controls", challenges: "Challenges", why: "Why", leave: "Back to Explore", play: "Play", pause: "Pause", toStart: "Back to the start", check: "Check", again: "Another one", right: "Right.", score: "{a} of {b} right", answer: "Answer {n}", yours: "your answer", across: "{x}, left to right", up: "{x}, bottom to top", second: "Second view", foot: "Educational recreation inspired by the UNL Astronomy Education Group (NAAP & ClassAction). Not affiliated with UNL." },
    id: { back: "Semua simulasi", topics: "Topik", all: "Semua 126", next: "Baru", rebuild: "Lama", original: "Awal (Flash)", version: "Versi", lang: "Bahasa", full: "Layar penuh", unfull: "Keluar dari layar penuh", reset: "Setel ulang", help: "Bantuan", helpOff: "Tutup bantuan", helpTip: "Tekan tanda ? untuk membaca penjelasannya.", about: "Tentang simulasi ini", menu: "Lainnya", numbers: "Angka", controls: "Kontrol", challenges: "Tantangan", why: "Mengapa", leave: "Kembali menjelajah", play: "Putar", pause: "Jeda", toStart: "Kembali ke awal", check: "Periksa", again: "Soal lain", right: "Benar.", score: "{a} dari {b} benar", answer: "Jawaban {n}", yours: "jawaban Anda", across: "{x}, kiri ke kanan", up: "{x}, bawah ke atas", second: "Pandangan kedua", foot: "Karya edukatif yang terinspirasi dari UNL Astronomy Education Group (NAAP & ClassAction). Tidak berafiliasi dengan UNL." }
  };
  const S = (p, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ""}>${p}</svg>`, icon = {
    full: S(`<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`), back: S(`<path d="M14.5 5 8 12l6.5 7"/>`), more: S(`<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>`, "dots"), down: S(`<path d="m6 9.500 6 6 6-6"/>`), shut: S(`<path d="M6 6l12 12M18 6 6 18"/>`),
    reset: S(`<path d="M5.500 9A7.500 7.500 0 1 1 4.500 13M5 4.500V9h4.500"/>`), play: S(`<path d="M7 4.500v15l12.500-7.500z"/>`, "solid"), pause: S(`<path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/>`, "solid"), start: S(`<path d="M6 5.500v13"/><path d="M18.500 5.500v13L9 12z" fill="currentColor"/>`), eye: S(`<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3.200" fill="currentColor" stroke="none"/>`),
    across: S(`<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>`), up: S(`<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>`), logo: `<svg class="logo" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#ffd166"/><ellipse cx="24" cy="24" rx="21" ry="8" stroke="#6ea8fe" stroke-width="2.500" transform="rotate(-25 24 24)"/><circle cx="42" cy="13" r="2.800" fill="#b692ff"/></svg>`
  };
  const plain = s => String(s).replace(/<[^>]+>/g, ""), add = (p, ...k) => { k.flat().forEach(x => x && p.append(x)); return p; }, calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width:900px),(max-height:480px)");
  const glide = () => calm.matches ? "auto" : "smooth";

  Next.open = def => {
    const m = def.model, vars = { ...m.variables, ...(def.settings || {}) }, T = def.time, root = document.documentElement, body = document.body, looks = def.looks || {};
    const css = { first: "m1", second: "m2", distance: "r", result: "res", you: "goal", right: "right", before: "ghost" }; for (const k in css) root.style.setProperty("--" + css[k], Next.colour[k]);
    let lang = new URLSearchParams(location.search).get("lang"); try { lang = lang || localStorage.getItem("lang"); } catch (e) { } if (lang !== "id" && lang !== "en") lang = (navigator.language || "en").startsWith("id") ? "id" : "en";
    const t = k => own[lang][k], text = () => def.strings[lang], words = k => text()[k] || {};

    /* ---------------------------------------------------------------- the values, the clock, one frame */
    let v = Object.freeze(starts(vars)), r = m.compute(v), playing = false, touched = false, held = "", helping = false, resume = false, ask = null, whyOn = false, tab = "ctl", turn = 0, now;
    const lives = [], pics = [], live = f => { lives.push(f); if (now) f(); return f; }, say = (e, f) => { live(() => { const s = f(); if (e.__s !== s) e.innerHTML = e.__s = s; }); return e; };
    const attr = (e, k, f) => { live(() => { const s = f(); if (s === false || s == null) e.removeAttribute(k); else if (e.getAttribute(k) !== String(s)) e.setAttribute(k, s); }); return e; };
    const shown = (k, x) => looks[k] && looks[k].write ? looks[k].write(x) : kind(vars[k]) === "choice" ? (typeof x === "string" ? words(k).options[x] : num(lang, x, String(x).includes(".") ? 1 : 0)) : write(lang, vars[k], x);
    const see = () => now = {
      v, r, text: text(), lang, playing, covered: !!ask && !ask.done, asked: ask && { id: ask.id, goal: ask.goal, picked: ask.picked, right: ask.done ? ask.right : undefined },
      solve: Object.fromEntries(Object.entries(m.solve || {}).map(([k, f]) => [k, (...a) => f(v, ...a)])), show: k => shown(k, v[k]), num: (x, d) => num(lang, x, d), figures: (x, n) => figures(lang, x, n), percent: x => num(lang, x * 100) + "%", fill,
      pick: k => `<button type="button" class="chip ${looks[k] && looks[k].colour === "distance" ? "r" : ""}" data-pick="${k}" aria-expanded="false" aria-label="${plain(words(k).name)}: ${plain(shown(k, v[k]))}" style="--c:${Next.colour[looks[k] && looks[k].colour || "ink"]}"${locked() ? " disabled" : ""}><span>${shown(k, v[k])}</span></button>`
    };
    const locked = () => !!ask && ask.def.kind === "pick";
    function set(c, by) {
      const was = v; v = Next.change(m, v, c, vars); if (Object.keys(v).some(k => v[k] !== was[k])) r = m.compute(v);
      if (by !== "clock" && by !== "pose") { touched = true; if (ask && ask.def.kind === "reach" && ask.checked) { ask.checked = null; ask.done = false; } } redraw();
    }
    let queued = false; const redraw = Next._.redraw = () => { if (!queued) { queued = true; requestAnimationFrame(() => { if (queued) refresh(); }); } };
    function refresh() { queued = false; see(); for (const f of lives) f(); for (const p of pics) if (p.root.isConnected && p.root.offsetParent) p.frame(); }
    let last = 0; const step = ts => { if (!playing) return; const dt = last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; if (dt) set(m.tick(v, dt), "clock"); if (T && !T.lap && v[T.of] >= vars[T.of].max) playing = false; refresh(); if (playing) requestAnimationFrame(step); };
    const play = () => { if (playing) return; if (!T.lap && v[T.of] >= vars[T.of].max) set({ [T.of]: vars[T.of].min }); playing = touched = true; last = 0; requestAnimationFrame(step); }, pause = () => { playing = false; redraw(); };
    function reset() { v = Object.freeze(starts(vars)); r = m.compute(v); playing = touched = resume = whyOn = false; ask = null; turn = 0; tab = "ctl"; setHelp(false); for (const d of root.querySelectorAll("details.grp")) d.open = false; closePop(); redraw(); }

    /* ---------------------------------------------------------------- what opens beside a button: notes, value pickers, the menu */
    let pop = null; const btn = (cls, f, on) => { const b = el("button", cls); b.type = "button"; if (f) say(b, f); if (on) b.addEventListener("click", on); return b; };
    function closePop(focus) { if (!pop) return; const p = pop; pop = null; p.box.remove(); p.from.setAttribute("aria-expanded", "false"); if (focus) p.from.focus(); }
    function openPop(from, cls, fillIt, above, part) {
      const again = pop && pop.from === from; closePop(); if (again) return null; const box = el("div", "pop " + cls); fillIt(box); body.append(box); from.setAttribute("aria-expanded", "true"); pop = { box, from };
      const f = from.getBoundingClientRect(), o = (part || from).getBoundingClientRect(), a = { left: f.left, width: f.width, top: Math.min(f.top, o.top), bottom: Math.max(f.bottom, o.bottom) }, b = box.getBoundingClientRect(), vw = root.clientWidth, x = Math.max(10, Math.min(vw - b.width - 10, a.left + a.width / 2 - b.width / 2));
      let y = above ? a.top - b.height - 12 : a.bottom + 12, up = !!above; if (!above && y + b.height > innerHeight - 10) { y = a.top - b.height - 12; up = true; } if (up && y < 6) { y = a.bottom + 12; up = false; }
      box.style.left = x + "px"; box.style.top = y + "px"; box.style.setProperty("--tail", a.left + a.width / 2 - x + "px"); box.classList.toggle("up", up); return box;
    }
    addEventListener("pointerdown", e => { if (pop && !pop.box.contains(e.target) && !pop.from.contains(e.target)) closePop(); }, true); addEventListener("scroll", () => closePop(), { passive: true, capture: true }); addEventListener("resize", () => closePop());
    addEventListener("keydown", e => { if (e.key !== "Escape") return; if (pop) closePop(true); else if (helping) { setHelp(false); askBtn.focus(); } });
    const helpButton = (key, cls, part) => { const b = btn("help " + cls, () => `<span aria-hidden="true">?</span>`, () => openPop(b, "note", x => { x.innerHTML = `<p>${words(key).help}</p>`; }, false, part && b.closest(part))); attr(b, "aria-label", () => t("help") + ": " + plain(words(key).name || "")); return b; };
    const mark = (key, part) => def.strings.en[key] && def.strings.en[key].help ? helpButton(key, "hm", part) : null;
    // with help open, pressing anywhere on a part opens its note, and nothing on it reacts; so no touch area is ever cut in two
    addEventListener("click", e => { if (!helping || !e.isTrusted && !e.detail) return; const part = e.target.closest(".ctl,.timebar,.eqrow,.view2,.numpane,.whyhead"); if (!part || e.target.closest(".hm,.pop,summary,.vhead label")) return; const b = part.querySelector(".hm"); if (b) { e.preventDefault(); e.stopPropagation(); b.click(); } }, true);
    function setHelp(on) { if (on === helping) return; closePop(); helping = on; body.classList.toggle("helping", on); if (on) { resume = playing; if (playing) pause(); } else if (resume) { resume = false; play(); } redraw(); }
    const picker = (k, from) => { if (locked()) return; const d = vars[k], b = openPop(from, "picker", box => { box.style.setProperty("--c", Next.colour[looks[k] && looks[k].colour || "ink"]); box.setAttribute("role", "group"); box.setAttribute("aria-label", plain(words(k).name)); for (const o of d.options) { const x = el("button", v[k] === o ? "on" : "", shown(k, o)); x.type = "button"; x.onclick = () => { set({ [k]: o }); closePop(true); }; box.append(x); } }, true); if (b) b.querySelector(".on").focus({ preventScroll: true }); };

    /* ---------------------------------------------------------------- controls: a variable's kind decides */
    let uid = 0; const tint = (e, k) => { if (looks[k] && looks[k].colour) e.style.setProperty("--c", Next.colour[looks[k].colour]); return e; };
    const make = {
      choice(k, off) {
        const d = vars[k], isWords = typeof d.options[0] === "string", name = () => plain(words(k).name);
        if (d.options.length > 5) { const box = el("div", "list"), s = el("select"); attr(s, "aria-label", name); live(() => { const h = d.options.map((o, i) => `<option value="${i}">${plain(shown(k, o))}</option>`).join(""); if (s.__h !== h) s.innerHTML = s.__h = h; s.value = d.options.indexOf(v[k]); s.disabled = off(); }); s.onchange = () => set({ [k]: d.options[s.value] }); return add(box, s, el("span", "chev", icon.down)); }
        const box = tint(el("div", "choice" + (isWords ? " words" : "")), k), id = "c" + ++uid; box.setAttribute("role", "radiogroup"); attr(box, "aria-label", name);
        d.options.forEach((o, i) => { const l = el("label"), x = el("input"); x.type = "radio"; x.name = id; x.onchange = () => set({ [k]: o }); live(() => { x.checked = v[k] === o; x.disabled = off(); x.setAttribute("aria-label", plain(shown(k, o))); }); add(box, add(l, x, say(el("span"), () => shown(k, o)))); }); return box;
      },
      switch(k, off) { const l = el("label", "toggle"), x = el("input"); x.type = "checkbox"; x.setAttribute("role", "switch"); x.onchange = () => set({ [k]: x.checked }); live(() => { x.checked = v[k]; x.disabled = off(); }); return add(l, x, el("span", "track"), say(el("span", "tname"), () => words(k).name)); },
      range(k, off, sign, name = () => plain(words(k).name)) {
        const d = vars[k]; if (d.min == null || d.max == null) throw Error(k + " has no range, so it can't have a slider");
        const tens = d.spaced === "tens", to = x => tens ? Math.log10(x) : x, from = x => tens ? 10 ** x : x, out = x => shown(k, x), box = el("div", "slide"), x = el("input"), n = el("input"), lo = el("span", "lo"), hi = el("span", "hi");
        x.type = "range"; x.min = to(d.min); x.max = to(d.max); x.step = tens ? .001 : d.step || "any"; n.type = "text"; n.inputMode = d.min < 0 ? "text" : "decimal"; n.autocomplete = "off"; attr(x, "aria-label", name); attr(n, "aria-label", name); attr(x, "aria-valuetext", () => plain(out(v[k])) + (d.unit ? " " + d.unit : ""));
        live(() => { x.value = to(v[k]); x.disabled = n.disabled = off(); if (document.activeElement !== n) n.value = plain(out(v[k])); lo.textContent = plain(out(d.min)); hi.textContent = plain(out(d.max)); n.style.minWidth = Math.max(lo.textContent.length, hi.textContent.length) * .58 + .95 + "rem"; x.style.setProperty("--p", (to(v[k]) - to(d.min)) / (to(d.max) - to(d.min)) * 100 + "%"); });
        x.oninput = () => set({ [k]: from(+x.value) });
        // one press of an arrow key always changes the number on show, however it is rounded
        x.onkeydown = e => { const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!q || !tens) return; e.preventDefault(); const was = out(v[k]); for (let i = 1; i < 500; i++) { const y = clamp(from(to(v[k]) + q * i * .002), d.min, d.max); if (out(y) !== was || y === d.min || y === d.max) return set({ [k]: y }); } };
        const take = () => { const y = read(lang, n.value); if (y != null) set({ [k]: y }); n.value = plain(out(v[k])); }; n.onchange = take; n.onkeydown = e => { if (e.key === "Enter") { take(); n.blur(); } };
        return add(box, add(el("div", "slide-row"), sign ? el("span", "dir", sign) : null, lo, x, hi), add(el("label", "typed"), n, d.unit ? el("span", "unit", d.unit) : null));
      }
    };
    function control(c) {
      const o = typeof c === "object" ? c : { of: c }, off = () => locked() || !!(o.off && o.off(now)), pair = Array.isArray(o.of), k = pair ? o.of[0] : o.of, key = o.named || k, kd = kind(vars[k]);
      const node = pair ? add(el("div", "pair"), make.range(o.of[0], off, icon.across, () => fill(t("across"), { x: plain(words(key).name) })), make.range(o.of[1], off, icon.up, () => fill(t("up"), { x: plain(words(key).name) }))) : make[kd](k, off);
      const bare = kd === "switch", cls = pair ? "pr" : { range: "sl", choice: node.classList.contains("words") ? "wd" : "ch", switch: "bare" }[kd], dot = looks[k] && looks[k].colour && kd !== "choice" ? "● " : "";
      const g = add(el("div", "ctl " + cls), bare ? null : add(el("div", "ctlname"), say(el("span"), () => (dot ? `<span style="color:${Next.colour[looks[k].colour]}">${dot}</span>` : "") + words(key).name), mark(key, ".ctl")), node, bare ? mark(key, ".ctl") : null);
      g.dataset.of = [].concat(o.of).join(" "); if (o.when) live(() => { g.hidden = !o.when(now); }); return g;
    }

    /* ---------------------------------------------------------------- pictures */
    const hooks = { now: () => now, words, helping: () => helping, locked, helpButton, redraw, cueing: () => !touched && !playing && !ask, held: n => { held = n; if (n) { closePop(); pause(); } redraw(); }, change: set, open: picker };
    const Pic = (view, cls, h = hooks) => { const p = Picture(view, h, cls); pics.push(p); return p; };

    /* ---------------------------------------------------------------- Challenges: the framework keeps the question, the score and the cover */
    const cases = Next.random(Date.now() | 0), scores = {}, covers = k => !!ask && !ask.done && (ask.def.covers || []).includes(k);
    function pose(id) {
      const d = def.challenges[id], sc = scores[id] = scores[id] || { a: 0, b: 0 }; let c, g = 0; do c = d.pose(cases); while (JSON.stringify(c) === sc.last && g++ < 20); sc.last = JSON.stringify(c);
      const before = ask ? ask.before : v; playing = false; setHelp(false); whyOn = false; ask = { id, def: d, before, goal: c.goal, done: false, checked: null };
      if (d.kind === "pick") { const a = c.answers.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(cases() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } ask.answers = a; ask.right = a.find(x => x.right).is; }
      if (c.set) set(c.set, "pose"); redraw();
    }
    function answer(i) { const a = ask.answers[i]; if (ask.done || !a) return; const s = scores[ask.id]; ask.done = true; ask.picked = a.is; ask.choice = i; s.b++; if (a.right) s.a++; else opens(); redraw(); }
    function check() { pause(); see(); const ok = ask.def.met(ask.goal, now), idea = !ok && ask.def.idea ? ask.def.idea(ask.goal, now) : undefined, s = scores[ask.id]; if (!ask.tried) s.b++; if (ok && !ask.tried) s.a++; ask.tried = true; ask.done = true; ask.checked = { ok, idea }; if (!ok) opens(); redraw(); }
    const opens = () => { if (def.why && !narrow.matches) { whyOn = true; setTimeout(showWhy, 80); } }, leave = () => { const b = ask.before; ask = null; whyOn = false; tab = "ctl"; set(b, "pose"); };
    const W = () => words(ask.id), verdict = () => { if (!ask) return ""; const why = i => (i && W().ideas && W().ideas[i]) || W().rule || ""; if (ask.def.kind === "pick") return !ask.done ? "" : ask.answers[ask.choice].right ? `<b class="ok">✓ ${t("right")}</b> ${W().right || ""}` : `<b class="no">✗</b> ${why(ask.answers[ask.choice].idea)}`; return !ask.checked ? "" : ask.checked.ok ? `<b class="ok">✓ ${t("right")}</b> ${W().right || ""}` : `<b class="no">✗</b> ${why(ask.checked.idea)}`; };

    /* ---------------------------------------------------------------- the page */
    body.className = "A D" + (def.challenges ? "" : " nochal"); const page = add(body, el("div", "page")).lastChild;
    const link = (k, href) => { const a = say(el("a"), () => t(k)); if (href) a.href = href; else { a.setAttribute("aria-current", "page"); a.tabIndex = 0; } return a; };
    const versions = cls => { const n = el("nav", "versions " + cls); attr(n, "aria-label", () => t("version")); return add(n, link("next"), link("rebuild", `../sims/${def.id}.html`), link("original", `../play.html?a=${def.id}`)); };
    const langs = () => { const g = el("div", "langs"); g.setAttribute("role", "group"); attr(g, "aria-label", () => t("lang")); return add(g, ["en", "id"].map(l => attr(btn("", () => l.toUpperCase(), () => { lang = l; try { localStorage.setItem("lang", l); } catch (e) { } redraw(); }), "aria-pressed", () => lang === l))); };
    let big = false; const scale = () => { root.style.fontSize = big ? clamp(16 * Math.min(innerWidth / 1180, innerHeight / 700), 16, 34) + "px" : ""; }, fullscreen = on => { big = on; body.classList.toggle("fs", on); scale(); redraw(); };
    const full = (cls, word) => { const b = btn("full " + cls, () => icon.full + (word ? `<span>${t(big ? "unfull" : "full")}</span>` : ""), async () => { const on = !big; try { if (on && root.requestFullscreen) await root.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* no full screen here: it fills the window */ } closePop(); fullscreen(on); }); attr(b, "aria-label", () => t(big ? "unfull" : "full")); return b; };
    addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && big) fullscreen(false); }); addEventListener("resize", () => { if (big) scale(); redraw(); });
    live(() => { root.lang = lang; document.title = text().title; });

    const brand = el("a", "brand", icon.logo + "<span>Astronomy Education</span>"); brand.href = "../index.html"; const site = add(el("header", "site"), brand, add(el("nav"), link("topics", "../index.html#topics"), link("all", "../index.html#all")), langs());
    const askBtn = btn("askhelp", () => helping ? icon.shut : "?", () => setHelp(!helping)); attr(askBtn, "aria-label", () => t(helping ? "helpOff" : "help")); attr(askBtn, "aria-pressed", () => helping);
    const tip = say(el("p", "tip"), () => helping ? t("helpTip") : ""); tip.setAttribute("role", "status"); const h1 = say(el("h1"), () => text().title); live(() => h1.classList.toggle("long", text().title.length > 22));
    const home = say(el("a", "back"), () => icon.back); home.href = "../index.html"; attr(home, "aria-label", () => t("back"));
    const more = btn("more", () => icon.more, () => openPop(more, "menu", x => { add(x, el("h2", "", t("version")), versions("list"), el("h2", "", t("lang")), langs(), full("wide", true)); })); attr(more, "aria-label", () => t("menu"));
    const top = add(el("div", "titlerow"), home, h1, tip, versions("seg"), askBtn, full(""), more);

    const card = el("section", "card");
    if (def.equation) { const e = el("div", "eq"); live(() => { const q = def.equation(now), h = typeof q === "string" ? q : q.map(([w, x]) => `<span class="when">${w}</span><span class="eq">${x}</span>`).join(""); e.className = typeof q === "string" ? "eq" : "eqlines"; if (e.__s === h) return; const f = document.activeElement && document.activeElement.dataset.pick, open = pop && pop.from.dataset.pick; if (open) closePop(); e.innerHTML = e.__s = h; const again = f || open; if (again) { const b = e.querySelector(`[data-pick="${again}"]`); if (b) b.focus({ preventScroll: true }); } }); e.addEventListener("click", x => { const b = x.target.closest("[data-pick]"); if (b) picker(b.dataset.pick, b); }); add(card, add(el("div", "eqs"), add(el("div", "eqrow"), e, mark("equation", ".eqrow")))); }
    const sides = [def.second, def.third].filter(Boolean), views = add(el("div", "views" + (sides.length ? " two" : "") + (def.second && def.second.wide ? " graph" : "")), add(el("div", "scenebox"), Pic(def.main, "scene").root));
    if (sides.length) {
      const keys = ["second", "third"], box = el("div", "vbox"), nodes = sides.map(s => { const n = Pic(s, s.wide ? "" : "disc").root; add(box, n); return n; }), cover = say(el("div", "cover"), () => "?"), key = () => keys[turn]; add(box, cover);
      const gone = i => covers(keys[i]) || !!(sides[i].hidden && sides[i].hidden(now)); live(() => { nodes.forEach((n, i) => { n.hidden = i !== turn || gone(i); }); cover.hidden = !gone(turn); });
      const head = el("div", "vhead");
      if (sides.length > 1) { const g = el("div", "choice words"); g.setAttribute("role", "radiogroup"); attr(g, "aria-label", () => t("second")); sides.forEach((_, i) => { const x = el("input"); x.type = "radio"; x.name = "turn"; x.onchange = () => { turn = i; redraw(); }; live(() => { x.checked = turn === i; }); add(g, add(el("label"), x, say(el("span"), () => words(keys[i]).name))); }); add(head, g); }
      else add(head, say(el("h2"), () => words("second").name), def.second.from ? say(el("p", "vfrom"), () => icon.eye + `<span>${def.second.from(now)}</span>`) : null);
      add(views, add(el("section", "view2"), head, box, mark("second", ".view2")));
    }
    add(card, views);
    if (T) {
      const d = vars[T.of], lap = T.lap, lo = lap ? 0 : d.min, hi = lap || d.max, x = el("input"), pos = () => lap ? mod(v[T.of], lap) : v[T.of]; let base = null;
      const go = btn("play", () => icon[playing ? "pause" : "play"], () => { resume = false; playing ? pause() : play(); }); attr(go, "aria-label", () => t(playing ? "pause" : "play")); live(() => { go.disabled = x.disabled = locked(); });
      const back = T.back ? btn("tostart", () => icon.start, () => { pause(); set({ [T.of]: d.start }); }) : null; if (back) { attr(back, "aria-label", () => t("toStart")); live(() => { back.disabled = locked(); }); }
      x.type = "range"; x.min = lo; x.max = hi; x.step = T.step || d.step || "any"; attr(x, "aria-label", () => plain(words(T.of).name)); attr(x, "aria-valuetext", () => plain(T.says(now)));
      // the bar covers one lap; the clock behind it keeps counting
      x.oninput = () => { if (playing) pause(); if (base === null) base = lap ? Math.floor(v[T.of] / lap) * lap : 0; set({ [T.of]: base + +x.value }); }; x.onchange = () => { base = null; redraw(); };
      live(() => { if (base === null) x.value = pos(); x.style.setProperty("--p", ((base === null ? pos() : +x.value) - lo) / (hi - lo) * 100 + "%"); });
      const ticks = T.marks && say(el("div", "tmarks"), () => T.marks(now).map(q => `<i style="left:${(q.at - lo) / (hi - lo) * 100}%"><span>${q.says}</span></i>`).join(""));
      add(card, add(el("div", "timebar"), go, back, say(el("span", "lo"), () => num(lang, lo)), x, say(el("span", "hi"), () => num(lang, hi)), ticks, say(el("output"), () => T.says(now)), mark(T.of, ".timebar")));
    }
    let why = null; const showWhy = () => why.scrollIntoView({ block: "nearest", behavior: glide() });
    if (def.why) {
      const b = btn("whybtn", () => `<span>${def.why.asks(now)}</span>` + icon.down, () => { whyOn = !whyOn; redraw(); if (whyOn) setTimeout(showWhy, 60); }); attr(b, "aria-expanded", () => whyOn);
      why = add(el("div", "whybody"), add(el("div", "whyhead"), say(el("p"), () => narrow.matches && !ask ? `<b>${def.why.asks(now)}</b> ` + (def.why.says ? def.why.says(now) : "") : def.why.says ? def.why.says(now) : ""), mark("why", ".whyhead")), Pic(def.why, "why").root); add(card, b);
    }

    const foldOf = k => { const d = el("details", "grp"), list = def.folds[k], names = list.flatMap(c => typeof c === "object" ? c.of : c), dot = looks[names[0]] && looks[names[0]].colour;
      add(d, say(el("summary"), () => `<span class="gname">${dot ? `<i class="dot" style="background:${Next.colour[dot]}"></i>` : ""}${words(k).name}</span><span class="gsum">${names.filter(n => kind(vars[n]) !== "switch").map(n => plain(shown(n, v[n])) + (vars[n].unit ? " " + vars[n].unit : "")).join(" · ")}</span>` + icon.down), add(el("div", "gbody"), list.map(control)));
      // opened, a fold comes into view clear of the picture
      d.addEventListener("toggle", () => { if (!d.open) return; const q = d.getBoundingClientRect(), up = narrow.matches ? card.offsetHeight : 12, by = Math.min(q.bottom + 12 - innerHeight, q.top - up); if (by > 0) scrollBy({ top: by, behavior: glide() }); }); return add(el("div", "grpbox"), d, mark(k)); };
    const ctls = add(el("div", "ctls pane"), def.controls.map(control), def.folds && add(el("div", "grps"), Object.keys(def.folds).map(foldOf)));
    const nums = el("details", "numfold"), dl = el("dl", "nums"); for (const k in def.numbers) add(dl, add(el("div"), say(el("dt"), () => typeof text()[k] === "string" ? text()[k] : words(k).name), say(el("dd"), () => covers(k) ? "?" : def.numbers[k](now)))); add(nums, say(el("summary"), () => `<span>${t("numbers")}</span>` + icon.down), dl);
    const numPane = add(el("div", "pane numpane"), nums, mark("numbers")), whyPane = el("div", "pane whypane"), chPane = el("div", "pane chpane"), resetBtn = btn("reset", () => icon.reset + `<span>${t("reset")}</span>`, reset);
    let chal = null, offers = null, run = null, leaveBtn = null;
    if (def.challenges) {
      chal = el("section", "chal"); offers = add(el("div", "offers"), say(el("h2"), () => t("challenges")), Object.keys(def.challenges).map(k => btn("offer", () => `<b>${words(k).name}</b><span>${words(k).says}</span>`, () => { closePop(); pose(k); }))); add(chal, offers); leaveBtn = btn("leave", () => icon.shut + `<span>${t("leave")}</span>`, leave);
      const grid = el("div", "answers"), hooks2 = { ...hooks, locked: () => true, helping: () => false, words: () => ({}) };
      for (let i = 0; i < 4; i++) { const b = btn("", null, () => answer(i)), sign = el("em"), txt = el("span"), a = () => ask && ask.answers && ask.answers[i], p = Pic({ draw: pic => { const x = a(); if (x && ask.def.draw) ask.def.draw(pic, x.is, now); } }, "ans", hooks2); add(grid, add(b, sign, txt, p.root));
        live(() => { const x = a(); b.hidden = !x; if (!x) return; p.root.hidden = !ask.def.draw; txt.hidden = !ask.def.says; if (ask.def.says) { const s = ask.def.says(x.is, now); if (txt.__s !== s) txt.innerHTML = txt.__s = s; } const st = !ask.done ? "" : x.right ? "ok" : ask.choice === i ? "no" : "off"; b.className = st + (ask.def.draw ? " drawn" : ""); sign.textContent = st === "ok" ? "✓" : st === "no" ? "✗" : ""; b.disabled = ask.done; b.setAttribute("aria-label", fill(t("answer"), { n: i + 1 }) + (ask.def.says ? ": " + plain(ask.def.says(x.is, now)) : "") + (st === "ok" ? " ✓" : st === "no" ? " ✗ " + t("yours") : "")); }); }
      live(() => { grid.hidden = !ask || ask.def.kind !== "pick"; });
      const fb = say(el("p", "fb"), verdict); fb.setAttribute("aria-live", "polite"); const chk = btn("go", () => t("check"), check), nxt = btn("go", () => t("again"), () => pose(ask.id));
      live(() => { chk.hidden = !ask || ask.def.kind !== "reach" || !!ask.checked; nxt.hidden = !ask || !(ask.def.kind === "pick" ? ask.done : ask.checked); });
      run = add(el("div", "run"), say(el("p", "ask"), () => !ask ? "" : ask.def.kind === "reach" ? ask.def.says(ask.goal, now) : W().ask), say(el("p", "score"), () => ask && scores[ask.id].b ? fill(t("score"), scores[ask.id]) : ""), grid, fb, chk, nxt);
    }
    const foot = add(el("div", "sidefoot"), leaveBtn, resetBtn), side = el("aside", "side"), tabs = el("div", "tabs"); tabs.setAttribute("role", "tablist");
    [["ctl", "controls"], ["num", "numbers"], def.why && ["why", "why"], def.challenges && ["ch", "challenges"]].filter(Boolean).forEach(([k, w]) => { const b = btn("", () => t(w), () => { closePop(); tab = k; redraw(); }); b.setAttribute("role", "tab"); attr(b, "aria-selected", () => tab === k); add(tabs, b); });
    const about = el("details", "about"), bench = el("main", "bench"); add(about, say(el("summary"), () => `<span>${t("about")}</span>` + icon.down), say(el("div", "about-body"), () => text().about)); add(page, site, top, bench, about, say(el("footer", "foot"), () => t("foot")));
    function place() { const s = narrow.matches; body.classList.toggle("small", s); closePop(); if (s) { nums.open = true; if (chal) add(chPane, chal); add(side, tabs, run, chPane, ctls, numPane, whyPane, foot); add(bench, card, side); } else { nums.open = false; add(side, run, ctls, numPane, foot); add(bench, card, side, chal); } redraw(); }
    narrow.addEventListener("change", place);
    live(() => {
      const s = narrow.matches; if (offers) { offers.hidden = !!ask; run.hidden = !ask; leaveBtn.hidden = !ask; } resetBtn.hidden = !!ask; body.dataset.mode = !ask ? "explore" : ask.def.kind === "pick" ? "predict" : "target"; body.dataset.tab = tab;
      if (why) { const h = !s ? card : ask && ask.done ? run : whyPane; if (why.parentNode !== h) add(h, why); why.hidden = s ? false : !whyOn; card.classList.toggle("open", !s && whyOn); }
    });
    see(); place(); refresh(); refresh(); if (document.fonts) document.fonts.ready.then(redraw);
    Next._.page = { get now() { return now; }, set, pics, pose, answer, check, play, pause, get ask() { return ask; } };                          // for the prototype's own checks
  };
})();
