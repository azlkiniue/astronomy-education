#!/usr/bin/env node
/* Writes a version on every script and style address in the Next-gen pages: next.css becomes next.css?v=3f9a1c07.
   The version comes from the file's contents, so a changed file gets a new address, and a browser can't pair a new sim
   with an old copy of the framework. Run it after a change:

     npm run versions           writes them
     npm run versions:check     only says which are out of date, and fails when any is */
"use strict";
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const root = path.join(__dirname, ".."), check = process.argv.includes("--check");

const pages = ["next-sims", "tests/sims"].flatMap(dir => fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith(".html")).map(f => `${dir}/${f}`) : []);

/** Line ends don't count, so a checkout on Windows gives the same version. */
const versions = new Map();
function version(file) {
  if (!versions.has(file)) versions.set(file, crypto.createHash("sha256").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8));
  return versions.get(file);
}

const missing = [], old = [];
for (const page of pages) {
  const at = path.join(root, page), was = fs.readFileSync(at, "utf8");
  const is = was.replace(/<(?:script\b[^>]*\bsrc=|link\b[^>]*\brel="stylesheet")[^>]*>/g, tag => tag.replace(/(\b(?:src|href)=")([^":?#]+)(?:\?[^"]*)?"/, (all, name, address) => {
    const file = path.resolve(path.dirname(at), address);
    if (!fs.existsSync(file)) { missing.push(`${page}: ${address}`); return all; }
    return `${name}${address}?v=${version(file)}"`;
  }));
  if (is === was) continue;
  old.push(page);
  if (!check) fs.writeFileSync(at, is);
}

for (const m of missing) console.error(`Not there: ${m}`);
if (check && old.length) console.error(`Out of date: ${old.join(", ")}. Run: npm run versions`);
else console.log(`${pages.length} pages: ${check || !old.length ? "every version is up to date" : `wrote new versions in ${old.length}`}`);
if (missing.length || check && old.length) process.exitCode = 1;
