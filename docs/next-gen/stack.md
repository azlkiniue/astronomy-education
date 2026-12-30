# How a Next-gen sim is built

What every Next-gen sim is made of, and the checks that run on it. [The standard](standard.md) says what a sim must have, [the look](look.md) says what its page looks like, and [the framework](framework.md) says how to write one; this page says what to build it with. The reasons are in [ADR 0004](../adr/0004-next-gen-sims-plain-scripts-html-over-canvas.md). The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-24 in [Keep vanilla JS or change the stack?](https://github.com/azlkiniue/astronomy-education/issues/9) It holds for Next-gen sims only. The Original rebuilds stay as they are. [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15) then settled the framework's calls. The [pilot](https://github.com/azlkiniue/astronomy-education/issues/12) tries all of it on one real sim, and can still change it before the batches start.

## It opens from disk

Opening `next-sims/<id>.html` straight from a folder, with no server, has to work. So a sim is plain `<script>` files that the browser runs exactly as they are written, and there is no build step.

Chrome and Safari block all of these on a page opened from disk, so a sim uses none of them:

- modules: `<script type="module" src>`, `import` and `import()`
- `fetch` and `XMLHttpRequest`
- a worker loaded from a file
- `getImageData` on a canvas that an image file was drawn on (in Chrome, a video file too)
- a WebGL texture loaded from an image file
- `<use href="file.svg#id">` pointing at another file

Data ships as scripts instead. Showing an image file, in the page or on a canvas, works.

## Files

```
next-sims/<id>.html                   the page
assets/js/next-sims/<id>/model.js     the calculation and its variables
assets/js/next-sims/<id>/strings.js   every text, in both languages
assets/js/next-sims/<id>/view.js      the picture, controls and Challenges
assets/js/next/                       shared by all: framework, shared drawings, palette, fonts
assets/js/next/next.d.ts              the contract every sim is checked against
assets/js/next/inner.d.ts             the types the framework's own files share
tests/                                the checks, and three sims that only test the framework
tools/next-versions.js                writes the version numbers
package.json, tsconfig*.json          the checks' commands and settings; the site needs none of them
```

- Data that only one sim uses goes in that sim's folder.
- The framework is separate from `assets/js/sim.js`, which stays with the Original rebuilds.
- Every script and style address on a page ends in a version number made from the file's contents, because browsers keep old copies. `npm run versions` writes them. Which files a page loads, and in what order, is in [the framework](framework.md#script-order).
- A sim may load the rebuilds' `assets/js/sims/_*.js` helpers unchanged ([ADR 0001](../adr/0001-next-gen-sims-beside-frozen-original-rebuilds.md)). When it needs one changed, the changed copy goes in `assets/js/next/`.

## The model

- `model.js` holds the calculation. It declares each variable once, with its range, step, unit and starting value.
- It never touches the page or the canvas. Time steps and random numbers come in from outside, so a test can control them.
- Every slider, drag, typed box, reset and Challenge changes that one value. No control and no picture keeps a copy.
- A setting that only changes the view, such as the viewpoint, works the same way but is declared in `view.js`.

## The picture

- Canvas 2D draws the shapes. Every word, number, equation and touch area is HTML laid over it.
- A label that has to pass behind an object may be drawn on the canvas. The standard still holds for it (S33, S38, S41).
- The picture is laid out for the width it is shown at. It is never drawn at a fixed size and then shrunk.
- A sim uses SVG or WebGL only when its Brief gives the reason, under Exemptions.

## Controls and panels

- Controls are ordinary HTML sliders, lists, buttons and text boxes, made by the framework's own functions. There is no UI library, and there are no web components.
- When a sim needs something the framework can't do, the framework gains it. A sim doesn't work around the framework.

## Language and types

- The code is current JavaScript, not the `var` style of the Original rebuilds.
- TypeScript checks the types, in strict mode, in Next-gen code and tests only. The types come from one file that describes the framework. A type comment in a sim, where one is needed, is JSDoc.
- There is no linter or formatter.
- TypeScript and Playwright are the only packages, and only developers use them. A learner downloads neither. Their versions are pinned, so a browser update can't fail a release by itself.

## Browsers

A sim may use a browser feature once Chrome, Edge, Firefox and Safari have all had it for 2½ years. That line is called [Baseline Widely available](https://web.dev/baseline). It leaves out phones that can't update that far, such as the iPhone 8 and X, which stop at iOS 16.

## Checks

The checks run on every pull request, and on `main` before each deploy. A failure stops the deploy, and the site keeps its last good version. The deploy can also be started by hand with the checks skipped.

| What is checked | Part of | Runs in |
|---|---|---|
| Types are right, and no model touches the page | this page | TypeScript |
| The model run, with Model extensions at the Original's setting (S8) | Inventory check, standard | Node |
| The Inventory file is complete, and signed off | Inventory check | Node |
| The Brief has every part filled in (S2) | standard | Node |
| Every string is there in both languages (S32) | Inventory check, standard | Node |
| The Indonesian keeps to [the Term list](terms.md), in every sim and every title ([how](indonesian.md#what-the-machine-checks)) | standard | Node |
| Every value the Original's controls allowed can still be reached | Inventory check | browser |
| The sim opens still (S13) | standard | browser |
| Numbers follow the page's language (S33) | standard | browser |
| Contrast, sideways scrolling, hit areas and text size (S38 to S41) | standard | browser |
| The page opens from disk without an error | this page | browser |
| The version numbers on script and style addresses are up to date | this page | Node |

- The Node checks use Node's own test runner. The browser checks use Playwright, in Chromium and WebKit, the engines behind Chrome and Safari.
- The browser checks can read text drawn on a canvas too, by wrapping `fillText`: its size, and its contrast with what is behind it. They can't see a hit area unless it is an HTML element.
- Each run saves stills of every sim, on a phone and a laptop screen and in both languages, for the second checker. No machine compares them with an older run, because that fails on every font or browser update. Comparing a batch with `main` on the same machine does work: `npm run pictures` does it, [before a batch is merged](done.md#when-a-shared-drawing-or-the-framework-changes).
- `npm run check` runs everything in the table that doesn't need a browser, and [what else Node can see in every sim](framework.md#testing-a-sim). `npm run check:browser` runs [the rest](framework.md#in-a-browser). Both find a new sim by themselves.
- [`checks.yml`](../../.github/workflows/checks.yml) runs both on every pull request, and [`deploy.yml`](../../.github/workflows/deploy.yml) calls it before each deploy. The stills are kept with each run for two weeks, as `stills-1` and so on.
- To deploy without the checks: Actions → Deploy to GitHub Pages → Run workflow, and tick "Skip the checks".
