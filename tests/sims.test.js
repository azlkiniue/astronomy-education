/* What holds for every Next-gen sim. It takes each sim's own three files, unchanged, and plays them without a page:
   its words, its variables, its pictures, its drags and its Challenges. A test of one sim's own rules, such as "half a
   Moon on day 7", goes in tests/<id>.test.js. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { root, read, sims, load } = require("./load.js"), { pen } = require("./pen.js");
const LANGS = ["en", "id"], CASES = 500, SIZES = [[190, 190], [340, 120], [820, 360]];

const catalog = (() => {
  const page = vm.createContext({});
  page.window = page;
  vm.runInContext(read("assets/js/catalog-data.js"), page);
  return page.ANIM.sections.flatMap(s => s.modules.flatMap(m => m.items));
})();

/** Every text in a sim's strings with the path to it. */
const texts = (o, at = "") => Object.entries(o).flatMap(([k, x]) => typeof x === "string" ? [[at + k, x]] : texts(x, at + k + "."));
const gaps = text => (text.match(/\{\w+\}/g) ?? []).sort();
/** Every number a model gives back, with the path to it. Functions are left out. */
const numbers = (o, at = "") => Object.entries(o).flatMap(([k, x]) => typeof x === "number" ? [[at + k, x]] : x && typeof x === "object" ? numbers(x, at + k + ".") : []);

/** Something a learner reads. */
function reads(text, what) {
  assert.equal(typeof text, "string", `${what} is no text`);
  assert.doesNotMatch(text, /undefined|NaN|Infinity|null|\[object|\{\w+\}/, what);
  return text;
}

for (const home of sims) test(home.id, async t => {
  const { Next, sim } = load(home), _ = Next._, { model, strings, time, looks = {} } = sim;
  const views = Object.entries({ main: sim.main, second: sim.second, third: sim.third }).filter(x => x[1]), challenges = Object.entries(sim.challenges ?? {});
  const controls = [...sim.controls, ...Object.values(sim.folds ?? {}).flat()], of = c => typeof c === "string" ? [c] : [c.of].flat();
  const visit = (lang = "en", seed = 1) => _.visit(sim, lang, Next.random(seed)), { vars } = visit();

  /** The ends of a variable, or all of its options. */
  const ends = d => _.kind(d) === "switch" ? [false, true] : _.kind(d) === "choice" ? d.options : [d.min ?? d.start - 1000, d.max ?? d.start + 1000];
  function allowed(v, when) {
    for (const [name, d] of Object.entries(vars)) {
      const x = v[name], kind = _.kind(d);
      const ok = kind === "switch" ? typeof x === "boolean" : kind === "choice" ? d.options.includes(x) : Number.isFinite(x) && x >= (d.min ?? -Infinity) && x <= (d.max ?? Infinity);
      assert.ok(ok, `${name} is ${x} ${when}`);
    }
  }
  /** Moments of a visit that together show all of the sim: the opening screen, every variable at its ends, a while of
   *  running time, and each Challenge while it is covered, right and wrong. */
  function* moments(at) {
    yield "at the start";
    for (const [name, d] of Object.entries(vars)) for (const x of ends(d)) { at.reset(); at.set({ [name]: x }); yield `with ${name} at ${x}`; }
    for (const end of [0, 1]) { at.reset(); for (const [name, d] of Object.entries(vars)) at.set({ [name]: ends(d).at(-end) }); yield `with everything at its ${end ? "highest" : "lowest"}`; }
    if (time) { at.reset(); at.play(); for (let i = 0; i < 5; i++) { at.tick(1.7); yield `after ${i + 1} × 1.7 s of Play`; } }
    for (const [name, c] of challenges) for (const right of [true, false]) {
      at.reset(); at.pose(name); yield `in "${name}"`;
      if (c.kind === "pick") at.answer(at.ask.answers.findIndex(a => !!a.right === right)); else at.check();
      yield `in "${name}", answered`;
    }
    at.reset();
  }

  await t.test("every text is there in both languages, with the same gaps", () => {
    const en = texts(strings.en), id = new Map(texts(strings.id));
    assert.deepEqual([...id.keys()].sort(), en.map(x => x[0]).sort());
    for (const [where, text] of en) assert.deepEqual(gaps(id.get(where)), gaps(text), where);
  });

  await t.test("every help has one or two sentences (S28)", () => {
    // in English: a translator may split a sentence that would be stiff in one piece (indonesian.md)
    for (const [where, text] of texts(strings.en)) if (/(^|\.)help$/.test(where)) {
      const ends = text.match(/[.!?](?=[”’)]*(\s|$))/g) ?? [];
      assert.ok(ends.length === 1 || ends.length === 2, `${where} has ${ends.length} sentences: ${text}`);
    }
  });

  await t.test("it is in the catalog, under the same title and with the same Original", () => {
    const entry = catalog.filter(e => e.ready === sim.id && e.swf === "originals/" + sim.original)[0];
    assert.ok(entry, `the catalog has no "${sim.id}" with originals/${sim.original}`);
    assert.ok(fs.existsSync(path.join(root, "originals", sim.original)), `originals/${sim.original} is not there`);
    for (const lang of LANGS) assert.equal(strings[lang].title, entry.title[lang]);
  });

  await t.test("a link to another sim opens its Next-gen sim if there is one, and names it as the catalog does", () => {
    for (const lang of LANGS) for (const [where, text] of texts(strings[lang])) for (const [, to, name] of text.matchAll(/<a href="([^"]*)">([^<]*)/g)) {
      const id = to.match(/^\.\.\/(?:next-)?sims\/([\w-]+)\.html$/)?.[1];
      if (!id) { assert.match(to, /^https:/, where); continue; }
      assert.equal(to, `../${fs.existsSync(path.join(root, "next-sims", id + ".html")) ? "next-sims" : "sims"}/${id}.html`, where);
      assert.equal(name, catalog.find(e => e.ready === id)?.title[lang], where);
    }
  });

  await t.test("its page loads the framework, then the shared drawings, then the sim", () => {
    const page = read(home.page), files = [...page.matchAll(/<script\b([^>]*)>([^<]*)/g)].map(([, how, inside]) => {
      assert.equal(inside.trim(), "", "the page has a script of its own");
      return path.posix.join(path.posix.dirname(home.page), how.match(/src="([^"?]*)/)[1]);
    });
    for (const file of files) assert.ok(fs.existsSync(path.join(root, file)), `${file} is not there`);
    assert.deepEqual(files.slice(0, 3), ["core", "picture", "page"].map(f => `assets/js/next/${f}.js`));
    assert.deepEqual(files.slice(-3), ["model", "strings", "view"].map(f => `${home.code}/${f}.js`));
    // whatever a drawing or the sim uses is on the page, and nothing that is not used
    const has = files.filter(f => f.startsWith("assets/js/next/drawings/")), all = fs.readdirSync(path.join(root, "assets/js/next/drawings")).map(f => `assets/js/next/drawings/${f}`);
    const makes = new Map([...all, "assets/js/sims/_earth.js"].flatMap(f => [...read(f).matchAll(/^\s*(Next\.draw\.\w+|Next\._\.\w+|window\.EARTH) = /gm)].map(m => [m[1].replace("window.", ""), f]))), needs = new Set();
    for (const from = [`${home.code}/view.js`]; from.length;) { const code = read(from.pop()); for (const [name, file] of makes) if (code.includes(name) && !needs.has(file)) { needs.add(file); from.push(file); } }
    for (const file of needs) assert.ok(files.includes(file), `the page doesn't load ${file}`);
    for (const file of has) assert.ok(needs.has(file), `the page loads ${file}, which nothing uses`);
    assert.match(page, /<meta name="viewport" content="width=device-width/);
    assert.match(page, /assets\/js\/next\/next\.css/);
  });

  await t.test("every variable can be set, by a control or by the clock", () => {
    const named = new Set([...controls.flatMap(of), ...time ? [time.of] : []]);
    for (const name of Object.keys(vars)) assert.ok(named.has(name), `${name} has no control`);
  });

  await t.test("the opening values are allowed, and values stay in range whatever they are set to", () => {
    const at = visit(), random = Next.random(11);
    allowed(at.v, "at the start");
    for (const [name, d] of Object.entries(vars)) for (const x of _.kind(d) === "range" ? [-1e9, 1e9, NaN] : ends(d)) { at.reset(); at.set({ [name]: x }); allowed(at.v, `after ${name} was set to ${x}`); }
    for (let i = 0; i < 300; i++) {
      const [name, d] = Object.entries(vars)[Math.floor(random() * Object.keys(vars).length)], [low, high] = ends(d);
      at.set({ [name]: _.kind(d) === "range" ? low + random() * (high - low) : ends(d)[Math.floor(random() * ends(d).length)] });
      allowed(at.v, `after ${name} was changed`);
      for (const [where, x] of numbers(at.now.r)) assert.ok(!Number.isNaN(x), `${where} is no number with ${JSON.stringify(at.v)}`);
    }
  });

  await t.test("the same values always give the same result", () => {
    const at = visit();
    for (const when of moments(at)) assert.equal(JSON.stringify(model.compute(at.v)), JSON.stringify(model.compute(at.v)), when);
  });

  if (time) await t.test("the clock runs, and stays in range for ten minutes", () => {
    const at = visit(), was = at.v[time.of];
    at.play(); at.tick(0.5);
    assert.notEqual(at.v[time.of], was);
    for (let i = 0; i < 1200 && at.playing; i++) { at.tick(0.5); allowed(at.v, `after ${i / 2} s`); }
  });

  for (const lang of LANGS) await t.test(`all it says is whole, in ${lang === "en" ? "English" : "Indonesian"}`, () => {
    const at = visit(lang);
    for (const when of moments(at)) {
      const { now } = at, say = (text, what) => reads(text, `${what} ${when}`);
      for (const c of controls) {
        for (const name of of(c)) say(at.show(name), name);
        if (typeof c !== "string") { c.when?.(now); c.off?.(now); }
      }
      for (const [name, says] of Object.entries(sim.numbers)) say(says(now), name);
      for (const line of [sim.equation?.(now) ?? []].flat(2)) say(line, "the equation");
      if (sim.why) { say(sim.why.asks(now), "Why"); if (sim.why.says) say(sim.why.says(now), "Why"); }
      if (time) { say(time.says(now), "the time bar"); for (const m of time.marks?.(now) ?? []) { say(m.says, "a mark"); assert.ok(m.at >= 0 && m.at <= (time.lap ?? vars[time.of].max), `a mark is off the bar ${when}: ${m.at}`); } }
      for (const [name, view] of views) {
        if (view.from) say(view.from(now), `${name}, seen from`);
        view.hidden?.(now);
        for (const [thing, how] of Object.entries(view.things ?? {})) if (how.says) say(how.says(now), thing);
      }
      if (at.ask) {
        const { is, answers, goal, id } = at.ask;
        if (is.kind === "pick" && is.says) for (const a of answers) say(is.says(a.is, now), `an answer`);
        if (is.kind === "reach") say(is.says(goal, now), `the goal of ${id}`);
      }
    }
  });

  await t.test("every picture can be drawn, at every size and at the ends of every variable", () => {
    const at = visit();
    for (const when of moments(at)) for (const [name, view] of [...views, ...sim.why ? [["why", sim.why]] : []]) for (const [w, h] of SIZES) {
      if (view.hidden?.(at.now)) continue;
      const { pic, words, things } = pen(Next, view, w, h), where = `${name}, ${w} × ${h}, ${when}`;
      try { view.draw(pic, at.now); } catch (e) { throw Error(`${where}: ${e.message}`, { cause: e }); }
      for (const text of words) reads(text, where);
      for (const [thing, how] of things) { assert.ok(view.things?.[thing], `${thing} is drawn but not declared: ${where}`); assert.ok(how.name !== undefined || at.words(thing).name !== undefined, `${thing} has no name: ${where}`); }
      if (when === "at the start") for (const thing of Object.keys(view.things ?? {})) if (view.things[thing].first) assert.ok(things.has(thing), `the first action isn't in the opening picture: ${where}`);
    }
  });

  await t.test("every drag and every press changes only what the sim has", () => {
    const at = visit();
    for (const [name, view] of views) for (const [thing, is] of Object.entries(view.things ?? {})) {
      if (is.opens) assert.ok(vars[is.opens], `${thing} opens "${is.opens}", which the sim doesn't have`);
      if (!is.drag) continue;
      const { x: [x0, x1], y: [y0, y1] } = view.area ?? { x: [0, 400], y: [0, 300] };
      for (let i = -1; i <= 5; i++) for (let j = -1; j <= 5; j++) {
        at.reset();
        const c = is.drag(x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * j / 4, at.now);
        for (const [k, x] of Object.entries(c)) { assert.ok(vars[k], `dragging ${thing} in ${name} changes "${k}", which the sim doesn't have`); assert.ok(!Number.isNaN(x), `dragging ${thing} sets ${k} to NaN`); }
        at.set(c); allowed(at.v, `after ${thing} was dragged`);
      }
    }
  });

  await t.test("the opening screen has one first action, with a cue of at most three words", () => {
    const first = views.flatMap(([, view]) => Object.keys(view.things ?? {}).filter(thing => view.things[thing].first));
    assert.equal(first.length + (time?.first ? 1 : 0), 1, `first actions: ${[...first, ...time?.first ? ["Play"] : []].join(", ") || "none"}`);
    for (const thing of first) for (const lang of LANGS) {
      const cue = _.plain(reads(strings[lang][thing].cue, `${thing}.cue in ${lang}`));
      assert.ok(cue.split(/\s+/).length <= 3, `"${cue}" is too long`);
    }
  });

  for (const [name, c] of challenges) await t.test(`${CASES} cases of "${name}" are sound`, () => {
    const random = Next.random(7), at = visit(), known = ["second", "third", ...Object.keys(sim.numbers)];
    for (const covered of c.covers ?? []) assert.ok(known.includes(covered), `it covers "${covered}", which isn't there`);
    const sentence = (word, idea) => { for (const lang of LANGS) reads(idea ? strings[lang][name].ideas?.[idea] : strings[lang][name][word], idea ? `the sentence for "${idea}"` : `${name}.${word}`); };
    sentence("right");
    if (c.kind === "reach") sentence("rule");
    for (let i = 0; i < CASES; i++) {
      const q = c.pose(random), it = JSON.stringify(q);
      at.reset(); at.set(q.set ?? {});
      for (const [k, x] of Object.entries(q.set ?? {})) assert.equal(at.v[k], x, `${k} can't be ${x}: ${it}`);
      if (c.kind === "reach") {
        assert.ok(Number.isFinite(q.goal), it);
        const idea = c.idea?.(q.goal, at.now);
        if (idea) sentence("", idea);
        at.pose(name);                                                     // on from where the last case left things, as on the page
        assert.equal(c.met(at.ask.goal, at.now), false, `it is solved before the learner has done anything: ${at.ask.goal}, ${JSON.stringify(at.v)}`);
        continue;
      }
      assert.equal(q.answers.filter(a => a.right).length, 1, `it needs one right answer: ${it}`);
      assert.ok(q.answers.length >= 3 && q.answers.length <= 5, `it has ${q.answers.length} answers: ${it}`);
      for (const a of q.answers) if (!a.right) sentence("", a.idea);
      // two answers that look the same can't both be judged
      const looks = q.answers.map(a => { if (c.says) return c.says(a.is, at.now); const { pic, log } = pen(Next, {}, 96, 96); c.draw(pic, a.is, at.now); return JSON.stringify(log, (k, x) => typeof x === "number" ? +x.toFixed(4) : x); });
      assert.equal(new Set(looks).size, looks.length, `two answers look the same: ${it}`);
    }
  });
});
