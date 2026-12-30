# The next-gen standard

What every Next-gen sim must have on top of its Inventory. This is the universal part, and it holds for all 104 Sims. A Family pattern completes it for one Family, in a file of its own beside this one. The first is [Orbit views](orbit-views.md). The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-24 in [What is the next-gen standard?](https://github.com/azlkiniue/astronomy-education/issues/8). The evidence behind it is in the research note [What makes an interactive science sim teach?](https://github.com/azlkiniue/astronomy-education/blob/research/what-makes-a-sim-teach/docs/research/what-makes-a-sim-teach.md) The [pilot](https://github.com/azlkiniue/astronomy-education/issues/12) tested it on 2026-12-28. What that showed is written in: two more parts in S2, links in S40, and S47.

## How to read it

- Every requirement has a number, such as S12, for a Brief or a review to cite. A number is never reused. A new requirement takes the next free one.
- Each one ends with how it is checked. **Machine**: a script can decide it in CI. **Eye**: the second checker decides it, the same one who signs off the Inventory check and did not build the sim ([how](second-checker.md)). `npm run check` does this for S2, S8 and S32, S8 in each sim's own model run. `npm run check:browser` does it for S13, S33 and S38 to S41. [What they can't see](framework.md#in-a-browser) is still checked by eye.
- A Family pattern may add requirements. It never waives one.
- One sim may be let off a requirement only when its Brief gives the reason and the maintainer accepts it. A [small fault](done.md#serious-and-small-faults) in something that is checked by eye goes on [the list](small-faults.md) instead.
- `gravalgebra`, `keplers_third`, `synodic-period`, `snellslaw` and `balloon` meet all of it, like every other sim. Their pass is lighter only because much of each sim already exists.

## The Brief

- **S1.** Every Next-gen sim has a Brief at `docs/brief/<id>.md`. The builder writes it right after the Inventory and before any design. The second checker reads both, and the maintainer says yes to the Brief, before the build starts. *Eye.*
- **S2.** The Brief has these parts. *Machine: every part is filled in. Eye: what it says.*
  - **Goals.** One to three learning goals, each a sentence a learner could finish ("doubling the distance cuts the force to a quarter").
  - **Wrong ideas.** The ones the sim targets, each with its source: a study, the Originals' teaching material, or marked as the author's own guess.
  - **Main picture.** Which of the Original's views it is.
  - **First action.** The one thing the opening screen leads the learner to do.
  - **Challenges.** What they are, or that the sim has none.
  - **Model extensions.** Every one, or none.
  - **Added to what the Original shows.** Names, numbers and lines the Original doesn't have, or none. They don't change the model.
  - **Left out.** What a learner could see or do in the Original and can't in the sim, with the reason, or none.
  - **Corrections.** Where the Original is wrong and the sim isn't, with how we know, or none. The [Inventory check](../inventory/README.md#the-model-run) takes them into account.
  - **Exemptions.** Every requirement the sim is let off, with the reason, or none.
- **S3.** Every Wrong idea in the Brief is answered somewhere in the sim: by a Challenge, by something the learner can try, or at least by a sentence in the help or the About. *Eye.*

## Close to the Original

- **S4.** Someone who knows the Original recognises the Next-gen sim at once. The Main picture is on the opening screen: the same objects, seen from the same viewpoint, in the same arrangement. For a bare calculator, that is its equation with the numbers written in. *Eye: a still of the Original beside the opening screen.*
- **S5.** What the learner does in the Main picture stays: the same things are dragged and the same quantities are set. *Eye.*
- **S6.** The title and the names of quantities stay. Other text may be reworded, as the Inventory check allows. *Eye.*
- **S7.** New views, help and Challenges go around the Main picture. They never replace it. *Eye.*
- **S8.** A Model extension is allowed when the Brief calls for it, on two conditions. *Machine: the first. Eye: the second.*
  - It has a setting that reproduces the Original exactly, and the model run checks the Original's results at that setting.
  - The physics it adds is standard, not invented for effect.

## Working the sim

- **S9.** The variable the first learning goal turns on is changed in the picture itself, by dragging or tapping the thing that carries it, and an HTML control repeats it. Where nothing in the picture carries it (a film's time), the scrubber counts as that thing. *Eye.*
- **S10.** The views are linked. A quantity has the same colour in all of them, and they all update in the same frame. *Eye.*
- **S11.** The views the first learning goal compares are on screen together without scrolling, on a phone too. *Eye.*
- **S12.** A Why view is added only where it fits: a learning goal has a "why" that a picture can show, and no view of the Original shows it. The Family pattern says which kind. *Eye.*
- **S47.** When the learner hides a view, nothing else on the page tells what it showed: no number, label or question. A number that belongs to it shows "?". *Eye.*

## The opening screen

- **S13.** The sim opens in Explore, and it opens still: no animation runs until the learner starts one. A short cue on the first action may move. *Machine.*
- **S14.** The first action is cued by colour and placement, with a label of at most three words. *Eye.*
- **S15.** Only what the first learning goal needs is open. Every other view, readout and control is one action away, in a panel or a tab. *Eye.*
- **S16.** A large reset button brings the opening screen back. *Eye.*

## Animation

- **S17.** A sim whose Original animates has Play and Pause, and the Original's speed settings if it had any. Where the Original moved by itself, pressing Play is the first action. *Eye.*
- **S18.** Dragging the thing that is moving pauses the animation, and it stays paused until the learner presses Play. Changing anything else, such as the viewpoint, leaves it running. *Eye.*
- **S19.** Every animation the learner starts can be paused, and scrubbed or stepped. *Eye.*
- **S20.** With the reduced-motion setting on, decorative motion (cues, transitions, step-by-step replays) becomes instant or static. Motion that is the content, such as an orbit, still runs when the learner starts it. *Eye.*

## Challenges

A Challenge is optional. S21 to S25 hold for a sim that has one.

- **S21.** It is offered on the opening screen, never behind a dropdown, and never forced. *Eye.*
- **S22.** The sim's own model checks the answer, never a stored answer key. Cases are generated from the model wherever it allows, so there is always another one. *Eye.*
- **S23.** In a prediction, the learner commits first: picks an answer, places a marker or sketches. Only then does the result appear, beside the prediction. *Eye.*
- **S24.** A wrong answer is always explained. It never gets a bare "wrong". *Eye.*
  - Each wrong option is built from a Wrong idea in the Brief. Choosing it shows one sentence that names the idea and corrects it. The sim then works out the right answer in the scene or the Why view.
  - For an open answer, such as a marker or a sketch, the sim names the Wrong idea when the answer lands where that idea would put it. Otherwise it explains the rule.
- **S25.** The text is written fresh. The ClassAction questions and the NAAP guides may give ideas, never wording. *Eye.*

## Words and numbers

- **S26.** Labels are one to three words, attached to what they label. They name things; they don't state the conclusion the learner should reach. A quantity's name kept from the Original (S6) may be longer. *Eye.*
- **S27.** There are no instruction paragraphs and no guided tour. *Eye.*
- **S28.** Each object or control can open one or two sentences of help, on request, beside it. *Eye.*
- **S29.** The key idea is stated in full only in Challenge feedback and in the About. The About sits below the sim, starts closed and runs to about 150 words. *Eye.*
- **S30.** Explanatory text the Inventory keeps from the Original goes into the help beside the thing it describes, or else into the About, rewritten in the sim's own voice. It may take the About past 150 words. A label in the Original that states a conclusion moves there too. Such a text may be two actions away, one to open the help and one to open its note. Everything else on the Inventory is at most one away. *Eye.*
- **S31.** The text is written for an introductory college student who isn't majoring in science. Each technical term is explained the first time it appears in the sim, so a strong SMA (upper secondary) student can follow. *Eye.*
- **S32.** Every string exists in English and Indonesian. The Indonesian uses *Anda* and reads as natural Indonesian, not as a word-for-word translation. How it is written and read is in [`indonesian.md`](indonesian.md), and a term is the same in every sim, as in [the Term list](terms.md). *Machine: both languages are there. Eye: the wording.*
- **S33.** Numbers follow the page's language everywhere, text on the canvas included: "299,792.5" in English, "299.792,5" in Indonesian. A box the learner types in reads numbers the same way. *Machine.*

## Look

- **S34.** The sim is drawn in the one shared Next-gen look ([`look.md`](look.md)), not with the Original's art. The Original's art is kept only where it is data: photographs, film frames, real astronomical images, and maps and charts drawn from real data ([ADR 0003](../adr/0003-next-gen-sims-redrawn-in-one-shared-look.md)). *Eye.*
- **S35.** An object that recurs across sims (the Sun, Earth, the Moon, a star, an observer and horizon, a telescope) is drawn the same way in all of them, from one shared drawing. *Eye.*
- **S36.** Colours come from the one shared palette, which is safe for the common forms of colour blindness. A quantity keeps its colour in every sim where it appears. *Eye.*
- **S37.** Colour is never the only cue. Anything coloured also has a label, a shape or a pattern. *Eye.*
- **S38.** Text has a contrast of at least 4.5:1 with what is behind it. Lines and marks have at least 3:1. *Machine.*

## Phone, touch and keyboard

- **S39.** The sim works on a screen 360 CSS px wide in portrait, with no sideways scrolling, and in landscape. *Machine: no sideways scrolling. Eye: the rest.*
- **S40.** At that width, every hit area is at least 44 × 44 CSS px after scaling. The mark drawn inside it may be smaller. A link inside a paragraph counts too. *Machine.*
- **S41.** At that width, no text is smaller than 12 CSS px, text on the canvas included. *Machine.*
- **S42.** Every drag has a tap alternative, and dragging in the scene never scrolls the page. *Eye.*
- **S43.** Nothing depends on hover. *Eye.*
- **S44.** A dragged object's readout sits above or beside the finger, never under it. *Eye.*
- **S45.** Everything a pointer can do, a keyboard can do, answering Challenges included. The keyboard path runs through ordinary HTML controls (sliders, buttons, lists) that mirror the canvas, with a visible focus ring. Objects on the canvas don't have to take focus themselves. *Eye.*

## In class

- **S46.** A full-screen view makes the sim fill the screen, and everything in it scales up. Nothing else in a sim is specific to teachers. *Eye.*

## What a Family pattern says

This part says what every sim has. A Family pattern says which and how, for its Family:

- which kind of Why view its sims get, if any
- which kinds of Challenge suit them, if any
- which shared drawings and components they use
- how ground views and space views are paired, where the Family has both
- what else the Family needs, such as what dragging a body does and what the time bar covers

| Family | Pattern |
|---|---|
| Orbit views | [`orbit-views.md`](orbit-views.md), from [What is the Family pattern for the pilot's family?](https://github.com/azlkiniue/astronomy-education/issues/14) |
| the other eight | not written yet; [the batches](batches.md) say when each is needed, and link to its ticket |

## Settled elsewhere

- When a sim is done, who checks it, and what waits for the maintainer: [`done.md`](done.md), from [How is a Next-gen sim checked and shipped after the pilot?](https://github.com/azlkiniue/astronomy-education/issues/23)
- Which sims are built together, and in what order: [`batches.md`](batches.md), from [What is the batch roster and order?](https://github.com/azlkiniue/astronomy-education/issues/13)
- What a sim must keep from its Original, and how that is proved: the Inventory check, in [ADR 0002](../adr/0002-inventory-from-the-original-model-run-against-the-frozen-rebuild.md).
- Where a Next-gen sim lives and how it sits beside the other versions: [ADR 0001](../adr/0001-next-gen-sims-beside-frozen-original-rebuilds.md).
- Who writes the Indonesian, who reads it, and which word is used for what: [`indonesian.md`](indonesian.md) and [`terms.md`](terms.md), from [How is the Indonesian written and checked for 103 sims?](https://github.com/azlkiniue/astronomy-education/issues/24)
- The shared look, the palette and the page layout: [`look.md`](look.md), from [What does a Next-gen sim page look like?](https://github.com/azlkiniue/astronomy-education/issues/10)
- How a sim is written, and what every sim gets without asking: [`framework.md`](framework.md), with the reasons in [ADR 0005](../adr/0005-a-next-gen-sim-is-declarations.md)
- What the sims are built with and what runs the machine checks: [`stack.md`](stack.md), with the reasons in [ADR 0004](../adr/0004-next-gen-sims-plain-scripts-html-over-canvas.md)
