# Brief: Three Views Simulator (`moonphases`)

What the Next-gen sim is meant to teach, written after the [Inventory](../inventory/moonphases.md) and before the build. The parts come from S2 in [the standard](../next-gen/standard.md). The family is [Orbit views](../next-gen/orbit-views.md).

## Goals

1. The Moon's phase is how much of its lit half faces me. It changes because the Moon goes round Earth.
2. On the same day, the same Moon shows a different phase from another place. From the Sun it is always full.
3. The Moon always turns the same face to Earth, because it turns once on each trip. From the Sun or from space I see it turn.

## Wrong ideas

| Wrong idea | Source | Where the sim answers it |
|---|---|---|
| Earth's shadow makes the phases. | [Kavanagh 2005](https://www.doi.org/10.3847/AER2005002), and the first background page of UNL's own lunar lab | "Put it there", when the new moon is put behind Earth. "What will you see?", when a full moon is taken for a dark one. The Moon's help and the About. |
| The Moon has a side that is always dark. | the same page of UNL's lab | From Sun: the learner sees every side lit in turn, and the help of View from says so. The About. |
| The Moon looks from Earth as it does from above: half lit. | our own guess (V25) | "What will you see?" and the Why view |
| The lit side is on the other side: a mirror image. | our own guess (V25) | both Challenges |
| Everyone sees the same phase, wherever they are. | our own guess, from goal 2 | "What will you see?", when it asks for the view from the Sun or from space |

## Main picture

The view from above: the Sun in the middle, Earth and its Moon going round it. The View of Moon stands beside it.

## First action

Drag the Moon. This moves time, so Earth moves on as well (V1). Run and the time bar do the same.

## Challenges

- **What will you see?** The Moon stands somewhere and its view is hidden. The learner picks how it looks from where the pink arrow starts: mostly Earth, sometimes the Sun or a place in space.
- **Put it there.** The learner moves the Moon until Earth sees the phase that is asked for, one of the eight.

## Why view

"Two halves" (V20 to V23): the half that is lit, the half that faces you, and what is both.

## Model extensions

- Time can also go back before the day the Original starts on. From day 0 on, everything is the Original's.

## Added to what the Original shows

None of these changes the model.

- Names in the picture, and the orbits as lines.
- The day of the month, the day of the year, the phase's name and how much of the lit half is in view. The Original's code has the eight names and gives new, half and full moon 12 hours on each side, but never shows them. The rebuild also shows the angle between the Sun and the Moon. That one goes, because no goal needs it.

## Left out

None. Everything a learner could see or do in the Original is in the sim.

## Corrections

The Original is wrong here, and the Next-gen sim isn't (V16).

- **The Moon's face from Earth.** The Original's photograph shows a face turned by about 40°, which we never see. The sim shows the face we do see, with north up.
- **The Moon's face from the Sun and from space.** The Original turns its pictures to go with that photograph. From space it also turns them the wrong way when the observer moves. The sim works out the side that really faces the eye.
- **The Moon in the picture from above.** The Original lights it from one direction, even where the view from space counts the Sun as near. In the sim the two agree, which moves the edge by up to 17.5° in From Sun and From Space.

The month stays 28 days, as in the Original. The help says that the real one, from full moon to full moon, is 29.5.

## Exemptions

None from the standard. One from the Inventory check: the speed goes in steps of 1, where the Original's slider moves in steps of 0.62. The Original shows no number for it, and nobody can see the difference.
