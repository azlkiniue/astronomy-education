# What the framework gives a Next-gen sim

How to write a Next-gen sim on the shared framework: what the sim says, and what it gets for it. [The standard](standard.md) says what a sim must have, [the look](look.md) what its page looks like, and [the stack](stack.md) what it is made of. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

The full contract is the type file, [`assets/js/next/next.d.ts`](../../assets/js/next/next.d.ts). It explains every field, and every sim is checked against it. Where this page and that file differ, the file holds.

Decided on 2026-12-26 in [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15), after a rough version was tried with three sims and on a phone. That version is on the branch [`prototype/next-gen-framework`](https://github.com/azlkiniue/astronomy-education/tree/prototype/next-gen-framework). It is throwaway code. The real one is built in [Build the Next-gen framework](https://github.com/azlkiniue/astronomy-education/issues/20), before the [pilot](https://github.com/azlkiniue/astronomy-education/issues/12).

## A sim says what it is

A sim is three declarations, one per file.

| File | Call | What it says |
|---|---|---|
| `model.js` | `Next.model({…})` | the variables, and everything that follows from them |
| `strings.js` | `Next.strings({…})` | every word, in both languages |
| `view.js` | `Next.sim({…})` | the pictures, controls, numbers, time and Challenges |

Two rules follow, and the reasons are in [ADR 0005](../adr/0005-a-next-gen-sim-is-declarations.md):

- **A sim never builds the page.** It doesn't make an element, listen for an event or start a timer.
- **A sim never sets a value.** A function that changes something returns the new values, and the framework puts them in place. A sim keeps no copy of any value.

This is a shortened version of the pilot's `view.js`:

```js
Next.sim({
  id: "moonphases", model: MoonphasesModel, strings: MoonphasesStrings,

  controls: ["from", "speed"],
  time: { of: "day", lap: 28, back: true, says: now => now.fill(now.text.day.now, { x: Math.floor(now.r.dayOfMonth) }) },
  numbers: { lit: now => now.percent(now.r.lit) },

  main: {
    area: { x: [-296, 296], y: [-296, 296] },
    things: {
      sun: {}, earth: {},
      moon: { first: true, drag: (x, y, now) => now.solve.facing(x, y) }
    },
    draw(pic, { r }) {
      const moon = pic.at(r.moon.x, r.moon.y), size = Math.max(5.5 * pic.u, 9.5 * pic.k);
      Next.draw.moon(pic, moon.x, moon.y, size, { light: r.toSun });
      pic.place("moon", moon.x, moon.y, { r: size });
    }
  }
});
```

From this, the Moon gets its name, its help, a touch area, a cue, and a ring and a bubble while it is dragged.

## What a sim never asks for

Every page has these, and a sim has no say in them: the two layouts and the switch between them, the tabs on a phone, Reset, full screen, the language, the version switch, the help button, the keyboard, and the score of a Challenge.

A part the sim doesn't declare leaves no gap.

## Variables

Each variable is declared once. Its kind decides its control.

| The variable has | Control |
|---|---|
| `min` and `max` | a slider with a box to type in; `spaced: "tens"` spaces it by powers of ten |
| up to five `options` | a row of cells |
| more than five `options` | the browser's own list |
| `start: true` or `start: false` | a switch |

- `controls` lists the names that are always open, and `folds` groups the rest. `when` leaves a control out, and `off` dims it.
- Two variables that are a place in the picture share one control: `{ of: ["eyeX", "eyeY"], named: "place" }`.
- A variable that changes only what is shown goes in `settings` in `view.js`, not in the model. What an Original did only while Shift was held (V5) is a switch there, and `drag` reads it.
- Its colour goes in `looks`, by what it means (`first`, `distance`), never as a colour code.

## The model

- `compute(v)` works out everything from the values. The same values always give the same result.
- `settle(v, changed)` holds the limits that depend on other variables, and the presets. It runs after every change.
- `tick(v, seconds)` says what running time changes. Having one gives a sim that can be played.
- `solve` holds the ways back, from a result to the values that give it. Drags and Challenges use them.

A model has no page, no clock and no chance of its own. Time comes in as `seconds`, and random numbers as the `random` that a Challenge is given. So a test can call it as it is ([ADR 0002](../adr/0002-inventory-from-the-original-model-run-against-the-frozen-rebuild.md)).

## Words

- Whatever has a name in the sim has its words under that same name: `moon: { name, help, cue }`, `from: { name, options, help }`. A `help` text is all it takes to give a part its "?".
- Both languages have the same keys, and lists of the same length. The type check says what is missing.
- A gap in a text is written `{x}`, and `now.fill` fills it.
- Numbers are written with `now.num`, `now.figures`, `now.percent` or `now.show`, never with `toFixed`. They follow the page's language, with a real minus sign and never "−0".
- Equations use `Next.maths`. Its fractions are stacked, and read as "1/4" to a script or a screen reader.

A typed number is read in the page's language, with one exception. A mark that can't be separating thousands is the decimal mark, whatever the language. So "1,5" is 1.5 on an English page too, and never 15. On an Indonesian page "1.500" is 1500. What can't be read puts the old number back.

## Drawing

`draw(pic, now)` runs whenever something changed. `now` has the values (`v`), the model's results (`r`) and the words (`text`).

- **Size.** `pic.w` and `pic.h` are the size the picture is shown at, in CSS px. One unit on the canvas is one CSS px, so nothing is shrunk afterwards.
- **The sim's own units.** Declare the part of space to show as `area`. Then `pic.at(x, y)` gives the place in px, and `pic.k` the px per unit.
- **Full screen.** Multiply every fixed size by `pic.u`: line widths, gaps, smallest radii.
- **Things.** `pic.place(name, x, y, { r })` says where a thing is. Its name, help, touch area, ring, bubble and cue follow it, in the same frame.
- **Other words** go through `pic.label`. A sim doesn't write on the canvas itself, except for a label that passes behind an object.
- **Gliding.** `pic.ease(name, to)` moves a value there smoothly, or at once for a learner who asked for less motion.

### Touch

- A press goes to the nearest thing. If none is in reach, it goes to a `ring`, which is an orbit that can be pressed. After that it goes to a thing that is `anywhere`.
- Every touch area is at least 44 × 44 px. In the picture, a press beside all of them scrolls the page.
- `drag(x, y, now)` gets the place in the sim's own units and returns new values. A drag pauses the animation.
- The things in a picture aren't Tab stops. The HTML controls do the same job for the keyboard (S45), so anything that can be dragged needs a control or the time bar.

## Time

`time` names the clock, which is one of the model's variables. Play, the time bar and a drag all move it. With `lap`, the bar covers one round and starts over while the clock keeps counting, so a drag can carry it past either end.

What follows from the time, such as the path behind a body, is worked out from the clock in `compute` or `draw`, never recorded frame by frame.

## Challenges

Two kinds cover what the standard asks. The framework keeps the question, the cover, the score, the answers' order and the explanation.

| Kind | The learner | The sim says |
|---|---|---|
| `pick` | picks one of the answers | how to `pose` a case, with one right answer and a Wrong idea behind each of the others |
| `reach` | moves things until the goal is met, then presses **Check** | the `goal`, when it is `met`, and which Wrong idea leads to where they are |

- `covers` names the views and numbers that stay hidden until the learner has answered. In `reach` they stay hidden until Check, so nobody finds the answer by sweeping around.
- The words for each idea are in `ideas`. For `reach`, `rule` explains a miss that no idea does.

## Script order

```html
<link rel="stylesheet" href="../assets/js/next/next.css?v=…">

<script src="../assets/js/next/core.js?v=…"></script>       <!-- no page in it; tests load this one -->
<script src="../assets/js/next/picture.js?v=…"></script>
<script src="../assets/js/next/page.js?v=…"></script>

<script src="../assets/js/next/drawings/moon.js?v=…"></script>   <!-- only the shared drawings this sim uses -->

<script src="../assets/js/next-sims/moonphases/model.js?v=…"></script>
<script src="../assets/js/next-sims/moonphases/strings.js?v=…"></script>
<script src="../assets/js/next-sims/moonphases/view.js?v=…"></script>
```

The page's `<body>` holds nothing else. Each `v` is made from the file's contents by a small tool, and a check fails when one is out of date. Without it, a browser can pair a new sim with an old copy of the framework.

## Testing a sim

Node loads `core.js` and the sim's own three files, unchanged and without a page. `Next.declared` then holds the whole declaration, and `Next.start`, `Next.change` and `Next.random(seed)` do what the page does. So one test file can check every sim: its words, its ranges, and hundreds of cases of each Challenge.

The type check finds most slips while the sim is written. In the trial it caught 11 of 12 planted ones. It missed a drag that returns a variable the sim doesn't have, which stops with an error when it runs.

## When the framework can't do it

The framework gains it, in the type file first. A sim doesn't work around it ([the stack](stack.md#controls-and-panels)).

## What was tried

The rough version ran the pilot, `gravalgebra` and `eclipsing-binary`, the busiest of the 104 sims.

- **In step.** On the maintainer's phone, a ring in HTML stayed centred on a moving dot on the canvas. On a Mac, 40 names and 10 things to drag took about 1 ms a frame.
- **Size and touch.** At 360 × 640, 640 × 360 and 1280 × 720, in both languages, no touch area was under 44 px, no text was too small and nothing scrolled sideways.
- **From disk.** All three opened without an error in Safari's engine.
- **Not tried:** Firefox, Chrome from disk, and `eclipsing-binary` against its Original.
