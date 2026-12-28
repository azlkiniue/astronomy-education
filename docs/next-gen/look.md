# How a Next-gen sim looks

What the page of every Next-gen sim looks like: where its parts go, its colours and type, its controls, and how help, Challenges and the version switch appear. [The standard](standard.md) says what a sim must have, [the stack](stack.md) what to build it with, and [the framework](framework.md) how a sim gets these parts. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-26 in [What does a Next-gen sim page look like?](https://github.com/azlkiniue/astronomy-education/issues/10) Three looks were tried. The one that was picked was then tried on three sims: the pilot, `gravalgebra`, and `eclipsing-binary`, which has the most controls of all 104. That rough version is on the branch [`prototype/next-gen-page-look`](https://github.com/azlkiniue/astronomy-education/tree/prototype/next-gen-page-look/next-sims). It is throwaway code, and where it differs from this page, this page holds. [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15) then changed two things: what a press does while help is open, and when "Put it there" is checked. The [pilot](https://github.com/azlkiniue/astronomy-education/issues/12), the first finished sim, can still change the look before the batches start.

![The pilot on a laptop. On the left, the picture card: the Sun, Earth and Moon, the view of the Moon beside them, and the time bar underneath. On the right, the panel: the controls, Numbers and Reset.](look/laptop.webp)

## The parts of the page

A sim uses the parts it has something for. A part it doesn't have leaves no gap.

| Part | What is in it |
|---|---|
| Header | The site's name, its links and the language. Only on a laptop. |
| Title row | The way back to all simulations, the title, the version switch, the help button and full screen. |
| Picture card | From top to bottom: the equation, the Main picture with the second view beside it, the time bar, the Why bar. |
| Panel | The controls, then the folds, then Numbers, with Reset at the bottom. |
| Challenges | One card for each, under the picture. |
| About | Closed, below everything else. The site's footer is under it. |

### On a laptop

- The picture card is on the left. The panel is on the right, 20rem wide.
- In a window of 1280 × 720, the opening screen shows everything down to the About line without scrolling.
- When the controls are taller than the window, the page scrolls and the picture card stays in view.
- The page is at most 76rem wide. In a tall window it may grow to 100rem, so that the picture keeps its shape.

### On a phone

This layout is for a screen up to 900 CSS px wide, or up to 480 CSS px high. A tablet held upright gets it too, with a larger picture.

- Everything is in one column. The picture card is at the top, and stays in view while the rest scrolls under it.
- Below it are tabs: Controls and Numbers, and also Why and Challenges if the sim has them.
- The version switch, the language and full screen are behind one "…" button.
- A title of more than 22 characters is set smaller and may take two lines.
- Held sideways, a phone shows the picture card on the left and the panel with its tabs on the right. On a very low screen the page scrolls. The picture is never cut off.

![Four phones: the pilot, Gravity Algebra, the Eclipsing Binary Simulator, and the pilot with help open and one note showing.](look/phone.webp)

### In full screen

- Only the title, the help and full-screen buttons, the picture card, the panel and the Challenges stay.
- Everything grows with the screen. Sizes are written in `rem` and the drawings follow the same number, so this takes changing one thing.
- A panel taller than the screen scrolls by itself.
- On an iPhone the sim fills the browser window instead, because Safari there can't put a page in full screen.

## The picture card

- **The equation** comes first, for a sim that has one.
- **The second view** is in the same card as the Main picture, so both are on screen together (S11). It has a darker ground and its own title. When it shows what someone sees, the title says from where, in pink, with an eye.
  - A picture stands beside the Main picture on every screen. It gets about a third of the card's width on a phone and two fifths on a laptop.
  - A graph is as wide as the Main picture. On a phone held upright it goes underneath.
- **A third view** takes turns with the second. The names at the top of the view switch between them.
- **The time bar** is for a sim that animates. It has Play or Pause, a button back to the start if the Original had one, a slider with both ends written, and the time. Moments worth finding, such as an eclipse, have a mark and a short name under the slider.
- **The Why bar** is for a sim with a Why view. It is one line with the question in it ("Why ¾?"), and pressing it opens the Why view underneath. On a phone the Why view is a tab instead.

In the picture itself:

- A name stands beside its object, in white or in the colour of its quantity.
- The first action has a short label beside the thing to drag, such as "Drag the Moon" (S14). A small thing also has a white ring round it. Both go once the learner has done something. Where pressing Play is the first action (S17), the button itself is wider, says "Play" and has a soft ring round it.
- While the learner drags something, it has a ring round it and its value shows in a bubble above the finger (S44).
- Whatever stands for the learner is pink: an eye where they look from, and an arrow to what they look at.
- What was there before a change stays as a dashed outline.

## Controls

| What the learner sets | Control |
|---|---|
| One of a few values | a row of cells with every value on show, the chosen one filled |
| A number in a range | a slider with both ends written, and a box to type the number in |
| A number from very small to very large | the same, spaced by powers of ten; an arrow key always changes the number on show |
| One of many | the browser's own list |
| On or off | a switch |
| A place in the picture | two sliders under one name, left to right and bottom to top |

- A chosen cell is filled with its quantity's colour, or with white if the quantity has none. Sliders and switches are always white, and a dot before the name shows whose they are ("● Star 1").
- Everything that can be pressed has a touch area of at least 2.75rem (44 px) each way.
- The keyboard's place is shown by a white ring (S45).
- Reset is a wide button at the bottom of the panel, in every tab (S16).

**Folds.** Only the controls that the first goal needs are open (S15). The others go in folds below them, each named for what it holds, such as "Star 1" or "System". A closed fold shows the numbers set inside it. Opening one brings it into view, clear of the picture, and Reset closes them all. Of the 104 sims, 22 have seven or more controls, so expect folds there.

**Numbers.** A readout about something in the picture stands beside that thing. Numbers lists them all, with the name on the left and the value on the right. It is closed on a laptop and a tab on a phone.

![The Eclipsing Binary Simulator on a laptop, with the fold "Star 1" open: a list, sliders with typed boxes, a graph as the second view, and a third view behind the switch above it.](look/folds.webp)

## Colour

The page is dark only, like the rest of the site. On a dark ground there is room for six colours that stay apart for a colour-blind learner and can still be read as text. On a light ground there is room for three.

| Colour | Value | What it means |
|---|---|---|
| Orange | `#e2791f` | the first of two bodies, and its quantities |
| Blue | `#53c3f4` | the second of two bodies, and its quantities |
| Violet | `#957cf6` | distance |
| Yellow | `#ffdb5c` | the result, such as a force or the light received; also the Sun |
| Pink | `#f48dc1` | the learner: where they look from, and their own answer or goal in a Challenge |
| Green | `#5fe9b4` | right, in a Challenge |

- This table is the one list. A Family pattern that gives another quantity one of these colours adds it here, so the quantity keeps it in every sim (S36). A quantity that isn't here is white.
- Buttons, sliders, switches and links have no colour of their own. They are white or grey-blue.
- There is no red. A wrong answer is a pink ✗ with its explanation.
- A colour that is itself data stays as it is: a star's colour at its temperature, a spectrum, a photograph.
- Words on a filled colour are in the page's dark blue. Words on a cell, a button or a note are white or grey-blue: violet is too dim there, and orange is too dim on a note.
- The closest two of the six are 16.1 apart in normal sight, 8.4 in red-green and 6.8 in blue-yellow colour blindness (OKLab distance × 100). The aim is 15 and 8. Blue-yellow falls short, which is one more reason that colour is never the only cue (S37).

| Everything else | Value |
|---|---|
| Page | `#0b1020` |
| Panel | `#141b2f` |
| Cells and buttons | `#212b46` |
| Notes and menus | `#26314f` |
| Second view | `#070b18` |
| Behind the picture | `#0e152d`, rising to `#1a264d` where it is brightest |
| Text, and whatever is chosen | `#eef2fb` |
| Quieter text | `#aab6d3` |
| Lines in the picture, such as orbits and rulers | `#6474a6` |
| Slider tracks and the edges of boxes | `#6b7bb0` |
| What was there before a change | `#8f9bbd` |

## Type and equations

- Words are in [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next), which keeps letters and digits that look alike apart. Equations, and the letters that stand for quantities, are in [STIX Two Text](https://fonts.google.com/specimen/STIX+Two+Text), which is made for science.
- Both may be shipped with the site (SIL Open Font License). The font files go in the repo, because a sim has to work without the internet. For English, Indonesian and Greek letters they come to about 160 KB.
- If a font doesn't load, the system's own takes over. So nothing may depend on the exact width of a letter.

| | Laptop | Phone |
|---|---|---|
| Title | 1.5rem | 1.125rem, or 1rem when it is long |
| Equation | 2.15rem | 1.75rem, less on a narrow or a low screen |
| Names of controls, buttons, names in the picture | 1rem | 0.9375 to 1rem |
| Ends of sliders, values on a closed fold | 0.875 to 0.9375rem | the same |
| Smallest: numbers on a graph's axes, raised and lowered digits | 12 to 13 px | the same |

- Letters that stand for quantities are italic. Numbers and units are upright.
- Fractions are stacked.
- A number in the equation that the learner can change sits on a tint of its colour, with a line under it. Pressing it opens all its values beside it. The result is yellow.
- Digits are all equally wide, so a number doesn't jump while it changes. A negative number has a real minus sign (−), and zero is never "−0".

## Shared drawings

Shapes are simple: flat, with at most one soft shade and a thin rim. In a picture that has the Sun in it, the light comes from the Sun.

- **The Sun**: a yellow disc with a soft glow.
- **Earth from above a pole**: blue sea (`#3f86d0`), green land (`#a4dc96`) from the real coastlines in `_earth.js`, and a dark night half.
- **The Moon**: a pale disc with a dark half. What the learner sees of it is drawn from one map of the whole Moon, the same in every sim: from Earth always the same face, and from anywhere else turned to match ([V16](orbit-views.md#light-the-moon-and-shadow)).
- **A star**: a shaded ball in the colour of its temperature. **A body that stands for a mass**: the same ball, in its quantity's colour.

The prototype's drawings are rough. A finished one is made before the first sim that needs it ([ADR 0003](../adr/0003-next-gen-sims-redrawn-in-one-shared-look.md)).

## Help

- There is one help button, the "?" in the title row. It puts a "?" on every part that has help, and pressing one of those opens a note beside that part (S28). The button turns into a ✕ that closes help again. Esc does too.
- An animation that is running pauses while help is open, and runs on afterwards.
- While help is open, pressing anywhere on a part opens its note, and nothing on that part reacts: no control changes and nothing in the picture can be dragged. In the picture, a press goes to the nearest "?". So a "?" never has to be hit exactly, and it never leaves a control with too small a touch area.
- So a help text is two presses away. It is the only thing from the Original that may be (S30). Controls, readouts, labels and views stay at one press.

## Challenges

- On a laptop, each Challenge is a card under the picture with its name and one line on what it asks. On a phone they are in their own tab.
- While one runs, the panel becomes the question: the question, the score, the answers, the explanation, and Next. "Back to Explore" takes the place of Reset, and a phone's tabs go away. If the learner needs the controls to answer, they stay below the question.
- When the learner has to reach a goal, such as "Put it there", they press **Check** when they think they are there. Until then the view and the numbers that would give it away stay covered.
- The Why bar goes away while the answer is covered, because its question would give it away. Its place stays empty, so nothing jumps when it comes back.
- The right answer gets a green edge and ✓. A wrong one that was picked gets a pink edge and ✗, and one sentence on the idea behind it (S24). If the sim has a Why view, it then opens with the learner's own answer marked in pink.

![Gravity Algebra on a laptop after a wrong answer. The panel shows the right answer in green, the picked one in pink, and one sentence that explains it. The Why view is open under the picture.](look/challenge.webp)

## The version switch

- On a laptop it is in the title row: three names in one pill, with the current one filled white. On a phone it is a list behind "…", with ✓ on the current one.
- It says Next-gen · Rebuild · Original (Flash) in English, and Baru · Lama · Awal (Flash) in Indonesian. What each one opens is settled in [How do the Original rebuild and the Next-gen sim sit side by side?](https://github.com/azlkiniue/astronomy-education/issues/6)
- The Original rebuilds and `play.html` get the switch too. How it looks in their older style hasn't been tried.
