# Family pattern: Orbit views

What the 19 Next-gen sims of the Orbit views family have on top of [the standard](standard.md). In these sims, bodies move on orbits and the learner reads what their positions mean, such as a phase. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-26 in [What is the Family pattern for the pilot's family?](https://github.com/azlkiniue/astronomy-education/issues/14) The [pilot](https://github.com/azlkiniue/astronomy-education/issues/12), Three Views Simulator, comes from this family and tests this pattern. What it shows may change it before the batches start.

## How to read it

- The requirements are numbered V1, V2 and so on, for a Brief or a review to cite. A number is never reused.
- They add to the standard's S1 to S47 and waive none of them. A sim is let off one the same way, through its Brief.
- The second checker checks all of them by eye.
- The [last table](#the-19-sims) says what each sim gets.

This is the first Family pattern. The other eight can use the same headings: working the picture, time, views, Why view, Challenges, colour, shared drawings, and a table with one row for each sim.

## Working the picture

- **V1.** Where the Original lets the learner drag a body, the drag does exactly what it did there. Where the Original only has a clock, dragging the body moves time, and everything else in the picture moves along.
  - In the pilot, dragging the Moon moves the day, and Earth moves on round the Sun with it.
  - This isn't a Model extension, because the clock could already reach every one of those states.
- **V2.** Only a thing that has a job can be dragged. In the pilot that is the Moon, and the eye when the learner looks from space. Earth isn't.
- **V3.** Pressing anywhere on a body's orbit moves the body there. This is the tap alternative that S42 asks for.
- **V4.** Where two touch areas overlap, the thing nearest the finger gets the touch. Each area is still at least 44 × 44 CSS px (S40).
- **V5.** Whatever the Original did only while Shift was held also gets a switch or a button, because a phone has no Shift key.

## Time

- **V6.** The time bar covers one round of whatever repeats, such as one trip of the Moon. At the end it starts over, and any total, such as the day of the year, keeps counting.
- **V7.** Play, the time bar and dragging a body all move the same clock. Where the Original moves its bodies separately, the bar follows the one that is dragged.
- **V8.** A timeline that the Original already has becomes the time bar. A sim whose Original has no clock gets no time bar.
- **V9.** The path behind a body belongs to the time on show. Going back in time shortens it again. It is as long as the Original's, counted in the sim's own time and not in screen frames.

## Views

- **V10.** The view from above is the Main picture. What is seen from somewhere is the second view, and both are on screen together, as S11 asks.
- **V11.** A pink arrow in the Main picture shows who is looking at what. The second view's title says from where, in pink.
- **V12.** A disc stands beside the Main picture on every screen. A strip of sky is wide, so on a phone held upright it goes underneath, as a graph does.
- **V13.** A third view takes turns with the second.
- **V14.** No sim gains a view from somewhere that its Original didn't have. "Two halves" (V20) is a Why view, not one of these.

## Light, the Moon and shadow

- **V15.** Each sim keeps its Original's way of working out where the light comes from. Two ways occur:
  - The Sun is very far away, so its light comes from one direction. Most of the Moon sims do this.
  - The Sun is where it is drawn. The planet sims do this.

  The pilot's Original does both: the first from Earth, the second from space.
- **V16.** Every sim that shows the Moon as it looks from Earth shows the same face: the one we really see, with north up. It is drawn from one map of the whole Moon, and from other places that map is turned.
  - The pilot's Original breaks this. Its photograph from Earth shows a face we never see straight on, and its pictures from the Sun and from space are turned to go with that one. From space they also turn the wrong way: on day 0 the eye sees the far side where the near side should be. The pilot's Brief records both corrections.
  - From anywhere but Earth the surface turns, because the Moon always keeps the same face to Earth. The model works out how far, and the drawing takes that number (`moon` of `Next.draw.lit` in [`next.d.ts`](../../assets/js/next/next.d.ts)).
- **V17.** In those sims the help says that the Moon can look tilted or lying on its side, as it often does from Indonesia.
- **V18.** Earth's shadow is never drawn in a flat view from above. These pictures aren't to scale, so the full Moon would pass through the shadow every month. Where a sim targets the Wrong idea that Earth's shadow makes the phases, the help and the Challenges answer it in words, and the About links to Moon Inclination, which shows why eclipses are rare.
- **V19.** A sim whose sizes or distances aren't to scale says so in its help.

## Why view: Two halves

![Two halves. On the left, the Moon enlarged and seen from above. Sunlight comes from the left and lights the left half. An eye at the upper right marks where you are, and a pink edge marks the half that faces you. Only the wedge that is both lit and facing you is bright. On the right, the Moon from Earth is a crescent.](look/two-halves.svg)

- **V20.** Seven of the eight sims that show a phase get this Why view. Moon Bisector Demo goes without, because its Original already shows the same thing. The other 11 sims get no Why view from this pattern.
- **V21.** It shows the body enlarged, from above. One half is lit by the Sun, a pink edge marks the half that faces the learner, and the half turned away is faded. So the only bright part is what the learner sees.
- **V22.** Its light comes from the direction that was used for the disc beside it (V15), so the bright part and the disc always agree.
- **V23.** Its question names what is on show: "Why a crescent?", "Why half?", "Why full?" While the learner has hidden the view, it doesn't (S47): "How can you work it out?"

If three signs at once turn out to be too much, the dashed line across the body is the first to go.

## Challenges

Challenges stay optional.

- **V24.** Two kinds suit the 11 sims with a view from somewhere:
  - **What will you see?** The view is hidden, and the learner picks it from four pictures.
  - **Put it there.** The learner moves a body until the view is the one asked for, such as "Move the Moon so that Earth sees a first quarter." The body then goes in steps that a finger on a phone can hit. In the pilot the Moon stops at the eight phases, because the 12 hours on each side in which a phase is named are too narrow.
- **V25.** The wrong pictures come from Wrong ideas (S24). Two that fit the phase sims are the mirror image, and the body half lit, as it is drawn from above.
- **V26.** The other eight sims have a Challenge only if their Brief finds a good one.

The pilot has both kinds, so that S21 to S25 are tested on a sim other than `gravalgebra`.

## Colour

- **V27.** This family gives no new quantity a colour. The table in [`look.md`](look.md#colour) stays as it is.
  - Known bodies (the Sun, Earth, the Moon, a planet with a name) keep their natural look and have white names.
  - Two bodies without a name of their own are orange and blue, the first and the second.
  - The learner's place is pink.
  - Angles and time are white. An angle that shows in two views is drawn with the same arc in both.

## Shared drawings

- **V28.** The first sim that needs a shared drawing makes it, finished, for all the sims after it.

| Drawing | Made by | Also used in this family by |
|---|---|---|
| The Sun | the pilot | most sims |
| Earth, from above | the pilot | most sims |
| The Moon, from above | the pilot | `lunar-phases`, `lunarphasequizzer`, `moonbisector`, `tidesim` |
| A lit disc: the Moon as it looks from Earth or turned, or a plain ball, with its dark part | the pilot | the other seven phase sims |
| The eye and its pink arrow | the pilot | the other ten sims with a view from somewhere |
| Two halves | the pilot | the other six sims that get it |
| Sunlight arrows, where the Sun isn't in the picture | the first sim that needs it | `basketball`, `lunar-phases`, `lunarphasequizzer` |
| A plain planet | the first sim that needs it | the planet sims |
| A strip of sky with the zodiac | the first sim that needs it | `configurationssimulator`, `ptolemaic` |
| The path behind a body | the first sim that needs it | `ca_extrasolarplanets_starwobble`, `marsorbit`, `pathtracer`, `ptolemaic` |

Which sim makes each one, and in which batch, is in [the batches](batches.md): `ptolemaic` makes the planet, the strip and the path, and `basketball` the sunlight arrows.

The two photographs that show the right face of the Moon, in Lunar Phase Simulator and Lunar Phase Quizzer, are only 228 px wide. That is too small for a laptop's screen. They aren't used. The 59 pictures of the turned Moon, from the pilot's Original, are smaller still: 150 px. So the pilot replaced them all with one map of the whole Moon, from NASA's Scientific Visualization Studio. `lit.js` wraps it round a ball, so the Moon turns smoothly. The map is 1536 px wide in `moon-map.js` (138 KB), written into a script because a page opened from disk can't read the points of an image file.

## The 19 sims

This is where each Brief starts. A Brief may refine what the time bar covers.

| Sim | What can be dragged | Second view | Two halves | Time bar covers |
|---|---|---|---|---|
| Basketball Phases Simulator (`basketball`) | the eye | the ball from the eye | yes | one trip of the eye |
| Influence of Planets on the Sun (`ca_extrasolarplanets_starwobble`) | nothing; the time bar counts (S9) | – | – | its Brief decides: with several planets nothing repeats |
| Planetary Configurations Simulator (`configurationssimulator`) | either planet, which moves both; with the switch from V5, that planet alone | the zodiac strip; the timeline takes turns with it | – | from one meeting of the planets to the next, with a mark at each event |
| Planetary Orbit Simulator (`kepler`) | the planet, and finished sweeps | the panels of its four tabs, in turn | – | one orbit |
| Lunar Phase Simulator (`lunar-phases`) | the Moon (phase), Earth (time of day), and both on the sky sphere | the Moon from Earth; the horizon diagram takes turns with it | yes | one month, 29.5 days |
| Lunar Phase Quizzer (`lunarphasequizzer`) | the Moon and the sunlight arrows | the Moon from Earth | yes | no time bar |
| Ptolemaic Orbit of Mars (`marsorbit`) | Mars | – | – | from one backward loop to the next |
| Moon Bisector Demo (`moonbisector`) | the viewpoint | the Moon from Earth | no, its Original shows it | no time bar |
| Moon Inclination (`mooninc`) | the time strip | the enlargement of Earth | – | the Original's time strip |
| Three Views Simulator (`moonphases`), the pilot | the Moon; from space, also the eye | the Moon from Earth, the Sun or space | yes | one trip of the Moon, 28 days |
| Epicycles Demo (`pathtracer`) | the blue or the red object, unless it is held still | – | – | from one meeting of the two to the next |
| Phase Positions Demonstrator (`phaseDemonstrator`) | both bodies, anywhere in the picture | each body from the other, both on show | yes | no time bar |
| Ptolemaic System Simulator (`ptolemaic`) | the Sun, and the planet follows | the zodiac strip | – | from one backward loop to the next |
| Ptolemaic Phases of Venus (`ptolemaicvenus`) | Venus | Venus from Earth | yes | one round of Venus's phases |
| Retrograde Motion (`retrograde`) | Earth or Mars | the sky, in the same scene | – | the Original's timeline |
| Sidereal and Solar Time Simulator (`siderealSolarTime`) | Earth, the observer, the clocks' hands | the two clocks | – | the Original's day-of-year bar |
| Synodic Lag (`synodiclag`) | Earth | – | – | one solar day, of the chosen length |
| Tidal Bulge Simulation (`tidesim`) | the Moon | – | – | one trip of the Moon |
| Phases of Venus (`venusphases`) | Venus and Earth, each alone | Venus from Earth | yes | one round of Venus's phases |

The 11 sims with a view from somewhere, which V11 and V24 are about, are `basketball`, `configurationssimulator`, `lunar-phases`, `lunarphasequizzer`, `moonbisector`, `moonphases`, `phaseDemonstrator`, `ptolemaic`, `ptolemaicvenus`, `retrograde` and `venusphases`.

### Sims that need care

- **`lunarphasequizzer`** is the only sim whose Original is a quiz. It opens with the Sun, the Moon and the phase all on show and free to drag (S13). Its three questions (where is the Sun, where is the Moon, what is the phase) become its three Challenges. The learner can still set up a case of their own, as in the Original.
- **`mooninc`** is seen from the side, and the picture in **`moonbisector`** can be turned. Their Main picture is that view, not one from above.
- **`retrograde`** has the sky above and the orbits below in one scene. It stays one scene (S4).
- **`configurationssimulator`** has a timeline that is also a view, with the names of the events on it. So it takes turns with the zodiac strip, and the time bar moves the same clock.
- **`phaseDemonstrator`** lets a body leave its orbit, so V3 doesn't settle its tap alternative. It also shows two discs. Its Brief says what a press does, and which disc the pink arrow and "Two halves" belong to.
- **`pathtracer`** calls its bodies the yellow, blue and red object. The palette has no red, so the red one is orange, and its name changes with it.
- **`lunar-phases`** has a sky sphere in its horizon diagram. The Next-gen sphere belongs to the Sky spheres family and has to exist first.
- **`venusphases`, `kepler` and `configurationssimulator`** start moving again after a drag in their Originals. Here they stay paused, because S18 holds.
