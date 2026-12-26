# Next-gen sims are redrawn in one shared look

Every Next-gen sim is drawn in one shared look. An object that recurs across sims (the Sun, Earth, the Moon, a star, an observer and horizon, a telescope) is drawn the same way in all of them, from one shared drawing. The Original's art is kept only where it is data: photographs, film frames, real astronomical images, and maps and charts drawn from real data. The composition stays: the Main picture keeps the Original's objects, viewpoint and arrangement. We chose this because learners treat every drawn detail as meaningful, and take the same thing drawn two ways in two sims for two different things. The Originals do draw things differently from one to the next: the Sun is a flat gold disc in `marsorbit`, a pale yellow one in `ptolemaicvenus` and a cream one shading to tan in `sun-motions`.

Decided in [What is the next-gen standard?](https://github.com/azlkiniue/astronomy-education/issues/8).

## Considered options

- **Keep the Original's vector art.** Rejected, though it is the cheapest: `tools/swf-inspect.py canvas` turns a `.swf`'s shapes into canvas data, and 16 Original rebuilds already draw art taken out that way. It would carry the differences above into the Next-gen sims, and the Original rebuild beside each of them already shows that art.
- **Decide per sim.** Rejected: the same object would still change from one sim to the next.

## Consequences

- A Next-gen sim that is drawn differently from its Original is as intended, not a fault to fix. What gets checked is that its Main picture is recognisable (S4 in `docs/next-gen/standard.md`), not its drawing style.
- The art files made for the Original rebuilds (`assets/js/sims/_*-art.js`) stay with the rebuilds. What counts as data can still be used, such as the coastlines in `_earth.js` and the photographs `telescope10` shows.
- A shared drawing has to exist before the first sim that needs it. Which batch makes which is for [What is the batch roster and order?](https://github.com/azlkiniue/astronomy-education/issues/13) to decide.
- What the shared look is: [`docs/next-gen/look.md`](../next-gen/look.md), decided in [What does a Next-gen sim page look like?](https://github.com/azlkiniue/astronomy-education/issues/10)
