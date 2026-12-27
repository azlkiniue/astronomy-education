/* What every test here starts from: the framework's first part, and with it a sim's own three files, unchanged and
   without a page. Chance and the clock are taken away, so a model that uses its own fails. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, ".."), read = file => fs.readFileSync(path.join(root, file), "utf8");

/** Where sims live: the finished ones, and the ones that only test the framework. */
const homes = [["assets/js/next-sims", "next-sims"], ["tests/sims", "tests/sims"]];
const sims = homes.flatMap(([code, pages]) => !fs.existsSync(path.join(root, code)) ? [] :
  fs.readdirSync(path.join(root, code)).filter(id => fs.existsSync(path.join(root, code, id, "view.js"))).map(id => ({ id, code: `${code}/${id}`, page: `${pages}/${id}.html` })));

/** The framework, with the sim's own files when there is one. `declared` is what the sim said it is. */
function load(sim) {
  const context = vm.createContext({});
  const run = (code, filename) => vm.runInContext(code, context, { filename });
  run(read("assets/js/next/core.js"), "core.js");
  run('Math.random = Date.now = () => { throw Error("chance and time come from outside"); }', "outside");
  // the shared drawings need a page, so each one only tells the stand-in in pen.js that it was drawn
  run('Next.draw = new Proxy({}, { get: (_, name) => (pic, ...rest) => pic.shared(name, rest) })', "drawings");
  for (const file of sim ? ["model.js", "strings.js", "view.js"] : []) run(read(`${sim.code}/${file}`), `${sim.id}/${file}`);
  const Next = run("Next", "get");
  return { Next, sim: Next.declared[0] };
}
/** From the sandbox to plain objects of this side, which `assert` can compare. */
const plain = x => JSON.parse(JSON.stringify(x));

module.exports = { root, read, sims, load, plain };
