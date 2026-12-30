# What the second checker does

The instructions for the agent that checks a Next-gen sim it didn't build. [When a sim is done](done.md) says when each check happens and what waits for the maintainer. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

There are two checks: one [before the build](#before-the-build) and one [after it](#after-the-build). You are asked for one of them, or for both in that order.

## The rules

- **Compare with the running Original, [the standard](standard.md) and the Family pattern, and with nothing else.** Everything you need is in this folder. Don't look at other versions of the sim, at the history, at issues or at the live site. What the builder wrote is a claim to check, and so is every comment in the code.
- **See it, or it isn't checked.** You have checked something when you did it in this check and looked at the picture. Reading the code can show you where to look. It never proves that a learner sees it.
- **The machine checks have passed already.** What they found can't be your job, so spend your time on what they can't see.
- **Change nothing**: not the sim, its Inventory or its Brief. Your own notes and pictures go in `stills/look/<id>/`. The one thing you add is [your row](#the-report) in the Inventory's table "Signed off".
- **A missed mistake goes live. A doubt costs a minute.** So report your doubts too, marked as doubts. After a change, this holds only for what the change can touch.
- **Say for each fault whether it is serious or small**, by [the three questions in "When a sim is done"](done.md#serious-and-small-faults). Only the serious ones are repaired now. When you can't tell, it is small.

## The tool

`npm run look` opens the Original or the sim off screen, does what you tell it, and saves pictures. Without anything after it, it lists all its steps. Run `npm install` first if it asks for it.

```bash
npm run look -- original moonphases "shot start" "click 730 357" "wait 500" "shot from-sun"
npm run look -- sim moonphases phone id "press Matahari" "set day 7" "shot from-sun" "text"
npm run look -- pair moonphases from-sun-original from-sun
```

- Open every picture you take and look at it. For a detail, take that part alone: it comes out twice as large.
- `hold` takes hold of something without letting go, so a picture can show what is there during a drag. `film` shows what moves, and which way.
- Several runs can go side by side, up to four at a time.
- For what it can't do, write a small Playwright script in `stills/look/<id>/`.

## Before the build

You check the Inventory and the Brief. Start with the Original, and **don't open the Inventory until step 4**: once you have read it, you look for what it says and no longer see what it leaves out.

1. **Go through the running Original** and write down in `seen.md` everything you see and everything you can do:
   - the opening picture: every object, its lit side, every word, every number, what moves by itself
   - every control: each option, both ends, where it starts, whether a value can be typed, and what pressing it a second time does
   - what each control does to the rest: what it changes, and what stays as it was. Set the others to something else first, then press it. Do it once while the animation runs and once while it stands still
   - every object in the picture, in every option: try to drag it, and try to click it. Some can be moved in one option only
   - every view, in every option, at four moments of the animation or more: what turns, which way, how fast, what is lit
2. **Read its code** for what can't be seen: `python3 tools/swf-actions.py <file>`, or `tools/swf-abc.py` for ActionScript 3. Note the ranges, steps and starting values.
3. Read through your list once more, and try what you skipped.
4. **Open the Inventory** and compare the two, both ways:
   - Each thing on your list needs a row that says it. If none does, a row is missing.
   - Each row has to be true, every sentence and every number in it. Do in the Original what the row says, and see it happen. This holds for the column "Values" too.
   - In the starting list, follow each line to its rows. A row has to say what that line is about. The machine only sees that the row exists.
5. **Read the Brief** against S1 to S3 and S8, the Family pattern, and the Inventory:
   - Each correction: is the Original really wrong there? Look.
   - "Left out" and the exemptions: is everything named that a learner loses?
   - Is each Wrong idea answered, and can its source carry it?

## After the build

You check the finished sim. If you didn't do the first check, read the Inventory and the Brief, and go through the Original as in step 1 above, more quickly.

1. **Every row of the Inventory**, one at a time. Do in the sim what the row says, and see that it holds: the thing itself, what it leaves alone, and the words the row quotes.
2. **Every view beside the Original's**, in every option it has. Take both at the start and at three other moments at least, because two different views can look the same at the start. Make a `pair` of each option for the pull request.
3. **Every requirement in the standard and in the Family pattern**, one at a time, the ones marked *Machine* left out. Write down for each one what you did to see it. A requirement about "every" or "nothing" holds only when you have been everywhere:
   - in every option, with the Why view open too
   - while something is dragged, while the animation runs, and with each thing hidden that can be hidden
   - in each Challenge, before the answer, during a drag, and after a right and a wrong answer
   - with help open, and with every note read
   - on `phone`, `sideways`, `laptop`, and in full screen on `big`, compared with the laptop's picture
   - with the keyboard alone, from the first Tab to the last (`ENGINE=chromium`), with a finger (`swipe`), and with `calm`
4. **Both languages.** Go through the sim in Indonesian as well, and read every text beside the English one. Both have to say the same: the same names for the same things, the same facts and numbers. How good the Indonesian is, the reader judges.
5. **The Brief once more, against what was built.** Is each Wrong idea answered where the Brief says? Is everything the sim adds, leaves out or corrects on its lists?

## After a change

You have two questions: does the change hold, and did it break anything? Look only at what changed and at what it can touch, with the steps above that fit. Don't go through the rest of the sim again. If you happen to see another fault, report it in one line, and don't look for more like it. For a change to a shared drawing or the framework, `npm run pictures` lists the sims whose pictures differ. Look at each pair and say whether the change is as intended and the sim still holds.

## The report

Your last message is the report. It has four parts.

1. **What is wrong.** One row for each, the serious ones first: serious or small, what it is, how to see it (screen, language, option, steps), which row or requirement it breaks, and the picture. Say what is wrong, and leave the repair to the builder. One fault that shows in five places is one row. When your list is finished, and not before, open [the list of small faults](small-faults.md) and take out what is on it already.
2. **Doubts.** The same, for what may be fine.
3. **Every row and every requirement you checked**, each with "holds" or "doesn't", and in a few words what you did to see it. Nobody can tell an unchecked one from a good one unless you say so. So name what you couldn't check, and why.
4. **Your row for the table** "Signed off", as in [how to write one](../inventory/README.md#signed-off). Put it in the file only when nothing serious is wrong any more. Until then the builder repairs, and you look again at that part. The builder puts the small ones on the list. The check only takes the date in this form:

   ```text
   | 3 January 2027, before the build | the second checker | The Inventory and the Brief, against the running Original | Two rows were missing. They were added |
   ```

After two rounds without agreement, the maintainer decides.

## How to start one

Start an agent with a fresh context and give it only this, with the id filled in and the check that is asked for:

> You are the second checker for the Next-gen sim `<id>`. You didn't build it. Do the check before the build (or: the check after the build, or: both). Read `docs/next-gen/second-checker.md` first, and do what it says. Work only in this folder.
