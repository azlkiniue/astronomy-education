# Inventories

One file per Sim, `<id>.md`: everything its Original conveys, written from the Original before its Next-gen sim is designed. Why it works this way is in [ADR 0002](../adr/0002-inventory-from-the-original-model-run-against-the-frozen-rebuild.md).

## The parts of a file

1. **Signed off.** [Who checked it](#signed-off), when, what, and what was found.
2. **Model, Controls, Readouts, Text and Views.** One table each. A row has:
   - an id: M, C, R, T or P (for picture) and a number
   - what the Original has
   - where that comes from: a function in its code, or "seen" for what only the running Original shows
   - what the Next-gen sim keeps it as, or "left out:" and why. Before the build this is "–".

   A row of Controls also has [the values](#the-values-of-a-control) that the Original allowed, just before that.
3. **The starting list.** Everything the tools pulled out of the Original, each with the rows it went to, or "left out" and why.

## Signed off

One row for each check, in this order. The first cell has the date and the name of the check.

| The check | Who | What |
|---|---|---|
| before the build | the second checker | the Inventory against the running Original, and the Brief |
| the Brief | the maintainer | their yes to the Brief |
| after the build | the second checker | every view against the Original, and every requirement that needs an eye |
| the Indonesian | the reader | every text, as decided in [How is the Indonesian written and checked for 103 sims?](https://github.com/azlkiniue/astronomy-education/issues/24) |
| after a change | whoever looked again | only what changed. One more row each time |

The last cell says what was found and what was done about it, or "nothing to change". [When a Next-gen sim is done](../next-gen/done.md) says what each check covers. For the pilot, the maintainer was the second checker.

A row counts once it has a date in the form "3 January 2027" and all its cells are filled in. A cell that is still open has a "–". The check also fails when somebody signs who can't: the yes to the Brief is only the maintainer's.

While a sim is being built, `npm run check` only names the first four rows that are still missing. On GitHub it fails, on a pull request and before a deploy. To see here what it would say there:

```bash
CI=1 npm run check
```

Until [its Indonesian has a reader](https://github.com/azlkiniue/astronomy-education/issues/34), the pilot may go without that row.

## What "kept as" says

It names the part of the sim in backticks, so that a test can look it up. More words may follow.

| Table | The name is | Example |
|---|---|---|
| Model | a variable, a result of `compute`, or `tick` | `earthSpin` |
| Controls | a variable that has a control or the time bar, a thing in the picture that can be dragged, or `time.play`, `time.pause`, `time.back` | `speed` |
| Readouts | a row in `numbers`, or a view | `lit` |
| Text | the path to the words in `strings.js`, or `own.` and the word in the framework | `second.name` |
| Views | `main`, `second`, `third` or `why` | `main` |

[`tests/inventory.test.js`](../../tests/inventory.test.js) checks that every row has one that exists, that the starting list is exactly what the tool finds, that every line of it went somewhere, and that the Brief has all its parts. It also checks that a row says "Corrected" only if the Brief lists a correction, and the other way round. The same holds for "left out" in the tables and "Left out" in the Brief. The starting list doesn't count there, because much of it is only how Flash works. Last, it checks [who signed off](#signed-off).

## The values of a control

A cell in Controls names each variable and what the Original let a learner set it to, in the sim's own units:

| The Original has | The cell says |
|---|---|
| a choice | `` `from`: earth, sun, space`` |
| a slider or a box with a number | `` `eyeX`: -280 to 280 by 1`` |
| a slider without a number (rule 4 below) | `` `speed`: 1, 50, 100`` |
| two of them in one row | `` `eyeX`: -280 to 280 by 1; `eyeY`: -280 to 280 by 1`` |
| something that is on or off | `` `shown`: on, off`` |
| a button | – |

[`tests/browser/sims.test.js`](../../tests/browser/sims.test.js) sets every one of these on the page, on a phone and a laptop screen, and fails when one can't be reached. It also presses the buttons of the time bar and drags the things in the picture that a row names. Nothing checks that the cell itself is right: that is part of signing off the Inventory.

## The model run

The Next-gen model runs side by side with the Original rebuild in `tests/<id>.run.test.js`. The harness that runs the rebuild is in `tests/rebuild.js`. [`tests/moonphases.run.test.js`](../../tests/moonphases.run.test.js) is an example.

1. **First compare the rebuild with its Original**, even if it is listed as matching. Make the running Original print its own numbers in many states, and fix the rebuild where it differs. The pilot's rebuild had eight differences, and only five were known.
2. **Compare what is drawn, not only the numbers shown**: where things stand, how far they are turned, and which side is lit. The pilot's last difference showed only there.
3. **Take corrections off.** Where the Original is wrong and the sim isn't, the two must differ. Add the Original's mistake back before comparing, or compare only the cases it doesn't touch. A comment says which, and points to "Corrections" in the Brief. The rebuild keeps the mistake.
4. **A control without a number has no step to keep.** "The same or a finer step" is for values the learner can read. Where the Original shows none, such as a slider from slow to fast, its two ends and its start are kept, and its steps are small enough that nobody misses the values in between.
5. **Compare the harness with the rebuild's real page**, once per sim, in a browser. The harness runs all 104. It estimates how wide a text is, so words can wrap elsewhere. A rebuild that reads a data file needs `await old.loaded()`, and it doesn't play films.

## Starting one

```bash
python3 tools/starting-list.py originals/<the Original's file>.swf
```

It works for all of them. For the 13 in ActionScript 3 it lists their classes with the functions of each. To read what a function does, use `tools/swf-abc.py`.
