# Inventory: Three Views Simulator (`moonphases`)

Original: `originals/classaction/animations/lunarcycles/moonphases.swf`, live at `play.html?a=moonphases`. The format is explained in [README.md](README.md).

## Signed off

| When | Who | What was checked | What was found |
|---|---|---|---|
| 28 December 2026, before the build | the maintainer | The Inventory against the Original | Not written down |
| 28 December 2026, the Brief | the maintainer | The [Brief](../brief/moonphases.md) | Not written down |
| 28 December 2026, after the build | the maintainer | The finished sim by eye, on a laptop and a phone | Nothing to change |
| 30 December 2026, after a change | the maintainer | The column "Values" under Controls, which was added on 28 December, after the build was signed off | Nothing to change |
| 30 December 2026, the Indonesian | the reader | Every text of the sim and of the framework, translated again from the English: first alone, then beside the English | 19 texts had to change: 16 of the sim and 3 of the framework. They were changed and read again, and nothing was left. The reader also found faults in the English, which are with the maintainer |
| 30 December 2026, the Indonesian | the maintainer | All the Indonesian of the sim and of the framework beside the English, the 99 new words and the new titles | One sentence, `day.help`. It was changed |
| 30 December 2026, after a change | the reader | Nine texts whose English was wrong or unclear, in both languages, against the model: `put.ideas.mirror`, `put.ideas.shadow`, `day.help`, `about`, `lit`, `numbers.help`, `see.ideas.mirror`, `from.help`, `place.help` | Two had to change again, `lit` and `place.help`. They were changed |
| 30 December 2026, after a change | the maintainer | The same nine texts, in both languages, and the new word *piringan* | Nothing to change |
| 30 December 2026, after a change | the second checker | Four changes: the controls that stand still in "Put it there", the width of the number boxes, what pauses the animation, and three helps. On a phone, a phone held sideways and a laptop, in both languages, with the 30 pairs of pictures | The four changes hold. On a laptop, the panel lies over "Put it there" when the page is scrolled. `main` has that too, and it is with the maintainer |
| 30 December 2026, after a change | the reader | Three helps in both languages, against the model: `moon.help`, `numbers.help`, `why.help` | An earlier reader found that what `numbers.help` said about "quarter", "waxing" and "waning" was only true from Earth. It was changed. Then it was too long, and one Indonesian term was wrong. It was changed again. Then its Indonesian sounded translated and could be misread. It was changed a third time |
| 30 December 2026, after a change | the second checker | Two changes in the framework: the panel, which stays off what is below it when the page is scrolled, and the number boxes, where a press selects the whole number. On a laptop, a phone, a phone held sideways and in full screen, in both languages, with a mouse, a finger and the keyboard | The panel holds. With a finger in Chromium, a second press left the whole number selected instead of putting the cursor between two digits, and in WebKit a hand that slipped out of the box left it unselected. Both were changed and looked at again, and they hold |
| 30 December 2026, after a change | the second checker | One change in the framework: the question of a Challenge comes into view when it starts and after Next, and the Challenge's card after "Back to Explore". On a laptop, a phone, a phone held sideways and in full screen, in both languages, with a mouse, a finger and the keyboard, with and without less motion | In WebKit, the question could still start above the window on a phone held sideways, and above the panel in full screen. Held sideways, the page also went the wrong way first, and the focus ring of the card could be cut off. All of this was changed and looked at again, and it holds. After an answer on a phone held sideways, the focus still goes to a button below the window. That was so before, and it goes to the maintainer |

Also on 28 December, after the sign-off, the new browser checks found two texts that lay on something bright: "Sinar Matahari" in the Why view, on a phone held sideways, and the ✗ on a wrong answer. The first was moved and the second got a dark background. The checks pass.

## Model

The Original's picture has the Sun in the middle. Lengths are its own pixels. Everything goes round anticlockwise.

| Id | What the Original has | Where | Kept in the Next-gen sim as |
|---|---|---|---|
| M1 | The Moon goes round Earth in a circle 61 wide in radius. It starts at full Moon, straight behind Earth, and its angle grows evenly. One trip is 28 days. The count doesn't start over. | `moonClass.onEnterFrame`, `animClass.onEnterFrame` | `moon`, and `day` as the clock |
| M2 | One trip of the Moon takes 510 seconds divided by the speed: 10.2 seconds at the start. | `animClass.onEnterFrame` (`moon._speed`) | the model's `tick`, with `speed` |
| M3 | Earth goes round the Sun in a circle of radius 203. It starts on the right and moves 27.6° in each trip of the Moon, so it needs 365 days for a round. | `animClass.onEnterFrame` (`_angle`) | `earth` |
| M4 | Earth turns 28 times in each trip of the Moon, on top of its way round the Sun. So a day lasts from noon to noon. | `earthClass.rotateEarth` | `earthSpin` |
| M5 | From Earth, the phase follows the Moon's angle alone, as if the Sun were very far away: full on day 0, half on day 7, new on day 14, half on day 21. | `moonPhaseClass.setPhase`, called with 180° + the Moon's angle | `angle`, with `from` on Earth |
| M6 | From the Sun, the Moon is always full. | `MoonRotatorClass.setSunAngle(0)` | `angle`, with `from` on the Sun |
| M7 | From space, the phase is worked out from where the Sun, the Moon and the observer are drawn. | `animClass.onEnterFrame` (`angSMA`) | `angle`, with `from` on space |
| M8 | From Earth, the Moon always shows the same face. | `moonPhaseClass`: one photograph | `turn`, which is 0 from Earth. Corrected: the face is the one we really see |
| M9 | From the Sun, the Moon turns once in each trip, in 59 pictures. | `MoonRotatorClass.setLongitude(45 + the Moon's angle)` | `turn`. Corrected: it goes with that face |
| M10 | From space, the picture also depends on where the observer is. | `MoonRotatorClass.setLongitude(angAM0 + _angMES + 45)` | `turn`. Corrected: it is the side that really faces the observer |
| M11 | The observer in space starts at 260 right and 260 up from the Sun, and stays within 280 of it, both across and up and down. | the timeline of `sprite242` | `eyeX` and `eyeY`, and the result `eye` |

M8 to M10 show the wrong side of the Moon. See "Corrections" in the [Brief](../brief/moonphases.md). All the rows are compared with the Original rebuild in [`tests/moonphases.run.test.js`](../../tests/moonphases.run.test.js).

## Controls

| Id | What the Original has | Where | Values | Kept in the Next-gen sim as |
|---|---|---|---|---|
| C1 | Perspective: From Earth, From Sun or From Space. It starts on From Earth. Changing it leaves the animation running. | `radioClass`, seen | `from`: earth, sun, space | `from` |
| C2 | In From Space, the arrow can be dragged to put the observer somewhere else. | the timeline of `sprite242`, seen | `eyeX`: -280 to 280 by 1; `eyeY`: -280 to 280 by 1 | `eye` in the picture; `eyeX` and `eyeY` as sliders |
| C3 | Run Animation. | `sprite220`, seen | – | `time.play` |
| C4 | Stop Animation. It stands in for Run while the animation runs. | `sprite241`, seen | – | `time.pause`, the same button |
| C5 | Restart: back to the start, and the animation stops. The perspective, the observer, the speed and a hidden Moon stay as they are. | `animClass.onEnterFrame` (`restart`), seen | – | `time.back` |
| C6 | Animation Speed: a slider from 1 to 100 that starts at 50. No number is shown and none can be typed. One px of the slider is 0.62. | `Slider2Class` | `speed`: 1, 50, 100 | `speed`, in steps of 1 (the exemption in the [Brief](../brief/moonphases.md)), with its number |
| C7 | Hide Moon and Show Moon: one button that takes the picture of the Moon away and brings it back. | `hideShowClass`, seen | `shown`: on, off | `shown`, a switch |

## Readouts

The Original shows no numbers and no names of phases.

## Text

| Id | What the Original says | Where | Kept in the Next-gen sim as |
|---|---|---|---|
| T1 | View of Moon | seen | `second.name` |
| T2 | Perspective | seen | `from.name`, reworded to "View from" |
| T3 | From Earth | seen | `from.says.earth`, and the option `from.options.earth` |
| T4 | From Sun | seen | `from.says.sun`, and the option `from.options.sun` |
| T5 | From Space | seen | `from.says.space`, and the option `from.options.space` |
| T6 | Animation Speed | seen | `speed.name` |
| T7 | Slow | seen | `speed.help`: "from slow (1)" |
| T8 | Fast | seen | `speed.help`: "to fast (100)" |
| T9 | Run Animation | seen | `own.play`: "Play" |
| T10 | Stop Animation | seen | `own.pause`: "Pause" |
| T11 | Restart | seen | `own.toStart`: "Back to the start" |
| T12 | Hide Moon | seen | `shown.name`, a switch that is off |
| T13 | Show Moon | seen | `shown.name`, a switch that is on |

## Views

| Id | What the Original shows | Where | Kept in the Next-gen sim as |
|---|---|---|---|
| P1 | From above: the Sun in the middle, Earth going round it, and the Moon going round Earth. Nothing is to scale, and nothing has a name or an orbit line. | seen | `main`, with names and orbit lines |
| P2 | Earth has a day side and a night side, and turns. | seen | `main`: the shared drawing of Earth |
| P3 | The Moon in the picture from above has a lit half too. It points the same way as Earth's. | `moon2.visMoon`, seen | `main`: the shared drawing of the Moon from above. Corrected: lit as in the view |
| P4 | An arrow from whoever looks towards the Moon: from Earth, from the Sun, or from the observer in space. | `earthArrow`, `sunArrow`, `spaceArrow`, seen | `main`: the pink arrow; the title of `second` says from where |
| P5 | View of Moon, from Earth: a photograph with the phase over it. The dark part is 70% dark, so the surface still shows faintly. | `moonPhaseClass.updateMask`, seen | `second`: NASA's map of the Moon. The dark part is 78% dark, because the map is brighter than the photograph |
| P6 | View of Moon, from the Sun: full, and the surface turns. | `MoonRotatorClass`, seen | `second` |
| P7 | View of Moon, from space: a phase of its own, and the surface turns. The dark part is 70% dark. | `MoonRotatorClass`, seen | `second` |
| P8 | With the Moon hidden, the view is empty. The picture from above stays. | seen | `second`: an empty circle with a "?" |
| P9 | At the start: a full Moon, seen from Earth, everything standing still. | seen | the opening screen of `main` and `second` |

## The starting list

From `python3 tools/starting-list.py originals/classaction/animations/lunarcycles/moonphases.swf`.

| From the Original | Where it went |
|---|---|
| text: Perspective | T2 |
| text: View of Moon | T1 |
| text box: box_title, starts with “Slider Box” | T6 |
| text box: label_text, starts with “” | left out: always empty |
| text box: min_text, starts with “min” | T7 |
| text box: max_text, starts with “max” | T8 |
| part: showButton in sprite189 (label = 'Show Moon', clickHandler = 'showHandler') | C7, T13 |
| part: hideButton in sprite189 (label = 'Hide Moon', clickHandler = 'hideHandler') | C7, T12 |
| part: grabber in sprite199 | C6 |
| part: myMoon in sprite204 | P3 |
| part: myShadow in sprite204 | P3 |
| part: myArrow in sprite207 | P4 |
| part: myEarth in sprite212 | P2 |
| part: myShadow in sprite212 | P2 |
| part: earthArrow in sprite212 (_myColor = 0) | P4 |
| part: visMoon in sprite213 (_withSun = true, _radius = 50, _anim = false, _speed = 600) | P3 |
| part: earth in sprite214 (_anim = false, _withSun = true, _speed = -0.02, _tideSpeed = 6000) | P2, M4 |
| part: moon in sprite214 (_withSun = false, _radius = 482.5, _anim = false, _speed = 510000) | M1, M2 |
| part: moon2 in sprite214 | M1, P3 |
| part: sun in sprite217 | P1 |
| part: myEarth in sprite217 (_anim = false, _speed = 10, _withSun = true) | M3, P1 |
| part: myButton in sprite220 (label = 'Run Animation', clickHandler = 'runAnim') | C3, T9 |
| part: earthButton in sprite224 (label = 'From Earth', initialState = false, groupName = 'perspect', labelPlacement = 'right', changeHandler = 'fromEarth') | C1, T3 |
| part: sunButton in sprite224 (label = 'From Sun', initialState = false, groupName = 'perspect', labelPlacement = 'right', changeHandler = 'fromSun') | C1, T4 |
| part: spaceButton in sprite224 (label = 'From Space', initialState = false, groupName = 'perspect', labelPlacement = 'right', changeHandler = 'fromSpace') | C1, T5 |
| part: myStop in sprite241 (label = 'Stop Animation', clickHandler = 'stopAnim') | C4, T10 |
| part: myRun in sprite241 | C3 |
| part: restartButton in sprite241 (label = 'Restart', clickHandler = 'restartAnim') | C5, T11 |
| part: earthView in sprite242 (init_anim = false, init_period = 13, init_phase = 'Full Moon') | P5, M5, P9 |
| part: radio in sprite242 (_from = 'earth') | C1 |
| part: aButton in sprite242 | C3, C4, C5 |
| part: spaceView in sprite242 (initLongitude = 0, initSunAngle = 0, initDarkAlpha = 70) | P6, P7 |
| part: myAnim in sprite242 (_anim = false, _speed = 1) | M1, M3, P1 |
| part: spaceArrow in sprite242 (_myColor = 0) | C2, P4 |
| part: speedSlider in sprite242 (init_title = 'Animation Speed', init_min = 1, init_max = 100, init_value = 50, change_func = 'changeSpeed') | C6, T6 |
| part: sunArrow in sprite242 (_myColor = 0) | P4 |
| part: hide_button in sprite242 | C7 |
| part: 41 pieces of the buttons and lists that come with Flash | left out: how Flash draws its own buttons and lists |
| code: the timeline of sprite189 (hideHandler, showHandler) | C7 |
| code: the timeline of sprite199 (grabber.onPress, grabber.onRelease, grabber.onReleaseOutside, grabber.onMouseMove) | C6 |
| code: the timeline of sprite220 (runAnim) | C3 |
| code: the timeline of sprite224 (fromEarth, fromSun, fromSpace) | C1 |
| code: the timeline of sprite241 (stopAnim, restartAnim) | C4, C5 |
| code: the timeline of sprite242 (changeSpeed, spaceArrow.onPress, spaceArrow.onRelease, spaceArrow.onReleaseOutside, spaceArrow.onMouseMove) | C2, C6, M11 |
| code: FUIComponentClass (17 functions) | left out: Flash's own buttons and lists |
| code: FStyleFormat (4 functions) | left out: Flash's own buttons and lists |
| code: moonPhaseClass (updateMask, getSpeed, setSpeed, startAnimation, stopAnimation, getPhase, getPhaseAsName, setPhase, animateTo, animateFor, getNameFromAngle, getAngleFromName, stringCompare, mod, onEnterFrame, getAnimating, getPhaseTolerance, setPhaseTolerance, getDarkAlpha, setDarkAlpha) | M5, M8, P5. Its names of the phases (`getNameFromAngle`) are never shown, and its own animation is never started: left out |
| code: hideShowClass (onEnterFrame) | C7, P8 |
| code: Slider2Class (handleChange, getValue, setValue, getMinValue, setMinValue, getMaxValue, setMaxValue, getTitle, setTitle) | C6, T6, T7, T8 |
| code: moonClass (onEnterFrame, rotateShadow, moveMoonTo, getShad, setShad, getAnim, setAnim) | M1, M2 |
| code: arrowClass (onEnterFrame) | left out: only the arrow's colour |
| code: earthClass (onEnterFrame, rotateEarth, getAnim, setAnim, getShad, setShad) | M4, P2 |
| code: animClass (onEnterFrame, getAnim, setAnim, degrees, radians, deg, rotateAll, setActive, getActive) | M1, M2, M3, M5, M6, M7, M9, M10, C5. Two classes have this name |
| code: revClass (onEnterFrame, rads, getAnim, setAnim) | M7 |
| code: MoonRotatorClass (updateMask, mod, getLongitude, setLongitude, getDarkAlpha, setDarkAlpha, getSunAngle, setSunAngle) | M6, M7, M9, M10, P6, P7 |
| code: buttonClass (onEnterFrame, setVal, getVal, setRestart, getRestart) | C3 |
| code: radioClass (onEnterFrame, getPerspect, setPerspect) | C1 |
| code: FLabelClass (5 functions) | left out: Flash's own buttons and lists |
| code: FPushButtonClass (30 functions) | left out: Flash's own buttons and lists |
| code: FRadioButtonClass (34 functions) | left out: Flash's own buttons and lists |
| code: FRadioButtonGroupClass (17 functions) | left out: Flash's own buttons and lists |
