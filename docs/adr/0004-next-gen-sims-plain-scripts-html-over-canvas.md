# Next-gen sims are plain scripts, with HTML laid over canvas

A Next-gen sim is plain `<script>` files that the browser runs exactly as they are written: no modules, no build step, no UI library. Canvas draws the shapes in its picture, and every word, number, equation and touch area is HTML laid over that canvas. TypeScript checks the types on the developer's side, and nothing it does reaches a learner. We chose plain scripts because a sim has to open straight from disk, where Chrome and Safari block modules, and because the file in the repo, the file on the site and the file a test loads are then the same one. We chose HTML over canvas because a label or a handle that is a real element can be tapped, reached by keyboard, measured by a script and styled like the rest of the page. On a canvas, each sim would have to rebuild all of that by hand.

Decided in [Keep vanilla JS or change the stack?](https://github.com/azlkiniue/astronomy-education/issues/9). The rules a builder follows are in [`docs/next-gen/stack.md`](../next-gen/stack.md). The evidence is in the research note [What would a different stack buy the Next-gen sims?](https://github.com/azlkiniue/astronomy-education/blob/research/stack-options/docs/research/stack-options.md)

## Considered options

- **TypeScript with a bundler.** Rejected: a sim in the repo would no longer open until someone ran the build, and only some kinds of output open from disk at all. In a trial with two small sims, plain scripts got the same type checking, with no type comments in the sim files.
- **Plain scripts with nothing checked**, as the Original rebuilds are. Rejected: when the framework changes, nothing says which of 104 sims broke.
- **Everything on the canvas**, as the Original rebuilds are. Rejected: `gravalgebra` shows the cost. It sets its own fractions and subscripts, tests every tap by hand, and its prediction game can't be played by keyboard. Being unreadable to a script is not the reason: a test browser can read the size and contrast of text drawn on a canvas. It can't see hit areas.
- **SVG for the whole picture.** Rejected as the default: 62 of the 104 sims animate, and the shared code for sky spheres, star fields and films already draws on canvas. Mixing the two would mean making each shared drawing twice.
- **A UI library or web components.** Rejected: the current releases of Lit and Preact ship only as modules. Web components do work from disk, but they add nothing our own functions lack.

## Consequences

- Each sim is split into a model, its strings and a view, so a test can call the model and read the strings without the page.
- A picture is laid out for the width it is shown at, instead of being drawn at a fixed size and shrunk. At 360 CSS px wide, the canvas text of today's sims typically comes out near 5 CSS px; the standard asks for at least 12.
- Canvas and HTML have to stay in step in every frame, and the framework does that, not each sim. On a Mac, moving 40 labels and 10 touch areas took about 0.5 ms a frame, not counting painting. It hasn't been tried on a phone yet. [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15) does that before the pilot.
- `_celestialsphere.js`, which 14 sims load, writes its labels on the canvas, so the Next-gen sims need their own version of it.
- The five already-richer sims write their text on the canvas too. Their lighter pass now includes moving it to HTML.
- A card's thumbnail can no longer be a copy of the canvas. For a Next-gen sim it has to be a picture of the page.
- If a bundler is ever added, its output has to be classic scripts or single-file pages, and the opens-from-disk check is what would prove it.
