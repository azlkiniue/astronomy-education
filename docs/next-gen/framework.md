# What the framework gives a Next-gen sim

How to write a Next-gen sim on the shared framework: what the sim says, and what it gets for it. [The standard](standard.md) says what a sim must have, [the look](look.md) what its page looks like, and [the stack](stack.md) what it is made of. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

The full contract is the type file, [`assets/js/next/next.d.ts`](../../assets/js/next/next.d.ts). It explains every field, and every sim is checked against it. Where this page and that file differ, the file holds.

Decided on 2026-12-26 in [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15), after a rough version was tried with three sims and on a phone. The real one was then written in [Build the Next-gen framework](https://github.com/azlkiniue/astronomy-education/issues/20). The [pilot](https://github.com/azlkiniue/astronomy-education/issues/12) made the first shared drawings, in `assets/js/next/drawings/`. The test sims in `tests/sims/` still draw with stand-ins.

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
  id: "moonphases", original: "classaction/animations/lunarcycles/moonphases.swf",
  model: MoonphasesModel, strings: MoonphasesStrings,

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

`original` is the Original's file as the catalog lists it. The version switch opens that file, because not every sim's name leads `play.html` to the right one.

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
- `step` is what the slider and the box go by. A drag, a Challenge and the clock may set any number in between.
- A variable that changes only what is shown goes in `settings` in `view.js`, not in the model. What an Original did only while Shift was held (V5) is a switch there, and `drag` reads it.
- Where such a setting hides a view, `hidden` of that view reads it, and so does everything that would tell what the view showed (S47): its `numbers` say "?", and `asks` of the Why view asks something neutral.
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
- A gap in a text is written `{x}`, and `now.fill` fills it. A gap that was forgotten stays in the text, so it is seen.
- A letter that stands for a quantity is written `<i>M</i>`, in a name as much as in a sentence.
- Numbers are written with `now.num`, `now.figures`, `now.percent` or `now.show`, never with `toFixed`. They follow the page's language, with a real minus sign and never "−0".
- Equations use `Next.maths`. Its fractions are stacked, and read as "1/4" to a script or a screen reader.

A typed number is read in the page's language, with one exception. A mark that can't be separating thousands is the decimal mark, whatever the language. So "1,5" is 1.5 on an English page too, and never 15. On an Indonesian page "1.500" is 1500. What can't be read puts the old number back.

## Drawing

`draw(pic, now)` runs whenever something changed. `now` has the values (`v`), the model's results (`r`) and the words (`text`).

- **Size.** `pic.w` and `pic.h` are the size the picture is shown at, in CSS px. One unit on the canvas is one CSS px, so nothing is shrunk afterwards.
- **The sim's own units.** Declare the part of space to show as `area`. Then `pic.at(x, y)` gives the place in px, and `pic.k` the px per unit.
- **Full screen.** Multiply every fixed size by `pic.u`: line widths, gaps, smallest radii.
- **Things.** `pic.place(name, x, y, { r })` says where a thing is. Its name, help, touch area, ring, bubble and cue follow it, in the same frame.
- **Names** stand on the side the sim asks for. When something would cover a name, it glides round its thing to a free side, and it never jumps.
- **Other words** go through `pic.label`, which keeps them inside the picture. A sim doesn't write on the canvas itself, except for a label that passes behind an object.
- **Gliding.** `pic.ease(name, to)` moves a value there smoothly, or at once for a learner who asked for less motion.

### Touch

- A press goes to the nearest thing. If none is in reach, it goes to a `ring`, which is an orbit that can be pressed. After that it goes to a thing that is `anywhere`.
- Every touch area is at least 44 × 44 px. In the picture, a press beside all of them scrolls the page.
- `drag(x, y, now)` gets the place in the sim's own units and returns new values.
- A drag pauses the animation when it changes something that running time changes too, such as the Moon's day. Any other drag leaves it running, such as one that moves the learner's eye (S18). The framework sees this by comparing what `drag` returns with what `tick` returns.
- The things in a picture aren't Tab stops. The HTML controls do the same job for the keyboard (S45), so anything that can be dragged needs a control or the time bar.

## Time

`time` names the clock, which is one of the model's variables. Play, the time bar and dragging what the clock moves all move it. With `lap`, the bar covers one round and starts over while the clock keeps counting, so a drag can carry it past either end.

- `first: true` makes pressing Play the first action (S17). The button is then wider and says "Play", until the learner has done something.
- `marks` puts the moments worth finding under the bar, such as the two eclipses. Where two would touch, the second goes on a line below. One with no room there either is left out.

What follows from the time, such as the path behind a body, is worked out from the clock in `compute` or `draw`, never recorded frame by frame.

## Challenges

Two kinds cover what the standard asks. The framework keeps the question, the cover, the score, the answers' order and the explanation.

| Kind | The learner | The sim says |
|---|---|---|
| `pick` | picks one of the answers | how to `pose` a case, with one right answer and a Wrong idea behind each of the others |
| `reach` | moves things until the goal is met, then presses **Check** | the `goal`, when it is `met`, and which Wrong idea leads to where they are |

- `covers` names the views and numbers that stay hidden until the learner has answered. In `reach` they stay hidden until Check, so nobody finds the answer by sweeping around.
- The Why view explains what is on show, so it would give the answer away too. It waits until the learner has answered, without being told.
- In `reach`, a goal that is already met is never asked: the framework poses another case. After a miss, any change covers the answer again. Once the goal is met, it stays open.
- A control that would change what the question asks about stands still meanwhile: `off: now => now.asked?.id === "put"`. In the pilot, "Put it there" asks what Earth sees, so "View from" stays on Earth and the view can't be hidden. Otherwise the view, the arrow and Why would show something else than the explanation says.
- The words for each idea are in `ideas`. For `reach`, `rule` explains a miss that no idea does.

## Script order

```html
<link rel="stylesheet" href="../assets/js/next/next.css?v=…">

<script src="../assets/js/next/core.js?v=…"></script>       <!-- no page in it; tests load this one -->
<script src="../assets/js/next/picture.js?v=…"></script>
<script src="../assets/js/next/page.js?v=…"></script>

<script src="../assets/js/sims/_earth.js?v=…"></script>          <!-- the coastlines, for earth.js -->
<script src="../assets/js/next/drawings/earth.js?v=…"></script>  <!-- only the shared drawings this sim uses, and halves.js after eye.js -->

<script src="../assets/js/next-sims/moonphases/model.js?v=…"></script>
<script src="../assets/js/next-sims/moonphases/strings.js?v=…"></script>
<script src="../assets/js/next-sims/moonphases/view.js?v=…"></script>
```

The page's `<body>` holds nothing else. Each `v` is made from the file's contents. `npm run versions` writes them, and a check fails when one is out of date. Without it, a browser can pair a new sim with an old copy of the framework.

## Testing a sim

Once, in the repo's folder:

```bash
npm install
```

After every change to a sim or to the framework:

```bash
npm run versions
```

```bash
npm run check
```

`check` runs the type checks, the version check and the tests, in about ten seconds. It finds a new sim by itself. [The rest needs a browser](#in-a-browser).

- **The types** are checked three times: the sims, their models without a page, and the framework.
- **[`tests/sims.test.js`](../../tests/sims.test.js) holds for every sim.** Node loads `core.js` and the sim's own three files, unchanged and without a page, and plays them:
  - both languages have the same texts and gaps, and everything it says is whole, with no "NaN" and no empty gap
  - every variable has a control or the clock, and stays in range whatever it is set to
  - the clock runs for ten minutes without leaving its range
  - every picture can be drawn at the ends of every variable, and every drag changes only what the sim has
  - it has one first action, with a cue of at most three words
  - in 500 cases of each Challenge there is one right answer, no two answers look the same, every wrong one has its sentence, and no goal is met from the start
  - its title and its Original are the catalog's, and its page loads the right files in the right order
- **[`tests/indonesian.test.js`](../../tests/indonesian.test.js) holds the Indonesian against [the Term list](terms.md)**, in every sim, in the framework's own words and in the catalog. [What it checks](indonesian.md#what-the-machine-checks) is on the page about the Indonesian.
- **A sim's own rules** go in `tests/<id>.test.js`, such as "half a Moon on day 7". [`tests/moonphases.test.js`](../../tests/moonphases.test.js) is an example.
- **`tests/core.test.js`** checks the framework itself: numbers, variables, and a visit with a Challenge in it.

To see how good this is, 32 mistakes were planted one at a time, such as a text missing in Indonesian, a drag that sets a variable the sim doesn't have, and a page that leaves out a script. All 32 were caught: 13 by the types, and 30 by the tests.

None of this sees that something from the Original was left out. The first version showed the Moon's near side from everywhere, and every check passed. Compare each view with the Original in every option it has, not only the opening one.

### In a browser

Once, to get the browsers:

```bash
npx playwright install --only-shell chromium webkit
```

Then, for one sim or for all of them:

```bash
SIMS=moonphases npm run check:browser
```

```bash
npm run check:browser
```

It takes about 40 seconds for one sim. [`tests/browser/sims.test.js`](../../tests/browser/sims.test.js) goes through every tab, fold, note, choice and Challenge, at 360 × 640, 640 × 360 and 1280 × 720, in both languages, in Chromium and WebKit. It checks:

- that the page opens from disk, asks for nothing from elsewhere, and has no error on the way
- that it opens still (S13)
- that a drag stops the animation when it moves what the animation moves, and at no other drag (S18)
- that every box is wide enough for its longest number (S39)
- that a number typed straight after a press in its box takes the place of the old one, with a mouse and with a finger
- that the picture and the panel stay in view while the page scrolls, and never lie over anything else on the page
- that the question of a Challenge is on show when it is asked and after Next, and the Challenge's card after "Back to Explore", wherever the page was scrolled to. When it is on show already, the page has to stay where it is, and a page that glides there has to go straight there
- that [every value the Original's controls allowed](../inventory/README.md#the-values-of-a-control) can still be set
- numbers (S33), contrast (S38), sideways scrolling (S39), touch areas (S40) and text size (S41)
- that everything stands where it stood after the window had another size for a while, as when a tablet is turned

It saves the opening screen in `stills/<id>/`, for the second checker. For any other state, `npm run look` opens the sim or its Original, does what it is told and takes a picture ([how](second-checker.md#the-tool)).

What it can't see:

- **A place it doesn't visit.** It sets six random combinations of values, always the same six. A name that gets in the way in one other place is missed.
- **The dark edge round a name.** It measures a name against what is drawn behind it, so a name over something bright fails, even with that edge.
- **A shape that is filled**, such as a planet: only lines, signs and the edges of controls are held to 3:1.
- **A number in words**, or one that is wrong in both languages.

After changing one of these checks, run `npm run check:planted`. It plants 46 mistakes one at a time, and sees that the right check finds each one, in both browsers. It also plants a link that wraps, which is fine and has to pass. With two planted at the same time it takes about five minutes. A Mac with more processors plants more at once. On a busy Mac, WebKit sometimes gets stuck. After 150 seconds the page is then opened once more in a new browser, and the output says `webkit broke`. If that fails too, run it again with less going on: `npm run check:planted -- S38` plants only the mistakes that have S38 in their name. Keep the Mac's display on. While it is off, WebKit puts every press of the mouse in the wrong place.

### The test sims

`tests/sims/` has two sims that only test the framework: `gravalgebra` and `eclipsing-binary`. They aren't finished Next-gen sims, nothing links to them, and each one goes once its real sim is there.

## When the framework can't do it

The framework gains it, in the type file first. A sim doesn't work around it ([the stack](stack.md#controls-and-panels)).

## What was tried

The three test sims were tried in every state: each tab, each fold, help open, Why open, and each Challenge before and after an answer.

- **Size and touch.** At 360 × 640, 640 × 360 and 1280 × 720, in both languages, every touch area is at least 44 px, no text is under 12 px, nothing scrolls sideways, and the lowest contrast is 4.7:1. This was measured in Safari's engine and in Zen, which has Firefox's engine.
- **From disk.** All three open without an error in both, with their fonts.
- **Names.** While Play runs, no name moves more than about 6 px from one frame to the next.
- **Less motion.** For a learner who asked for less motion, nothing glides.
- **In step.** On the maintainer's phone, in the rough version, a ring in HTML stayed centred on a moving dot on the canvas.
- **On a phone.** The maintainer tried all three. That found the Moon that didn't turn, which is fixed.
- **Not tried:** Chrome from disk, a screen reader, and, apart from the pilot's view of the Moon, any of the three against its Original.
