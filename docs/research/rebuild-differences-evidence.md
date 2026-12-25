# Which rebuilds don't match their Originals? The evidence

This goes with [`rebuild-differences.md`](rebuild-differences.md), which has the results. Here is what was compared for each sim, with the values on both sides, as the readers noted it. Names such as `o_run` and `n_run` are pictures of the Original (`o`) and the rebuild (`n`); the pictures weren't kept. `own.txt` is the Original's decompiled code. Where a note and the results differ, the results are right: they were checked a second time.

## Sky spheres and globes

### Azimuth/Altitude Demonstrator (`altazimuth`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| az slider | 0..360, 0.1, start 140 (reset()), typed | 0..360, 0.1, 140, no typing | typing |
| alt slider | -90..90, 0.1, start 45, typed | same, no typing | typing |
| show all / hide all, 4 checkboxes (off) | yes | yes | yes |
| caption "Individual label visibilities:" | on screen above checkboxes | absent (group heading "Labels" only) | minor |
| hint "you can also change..." | yes | yes | yes |
| Reset (title bar) | az140 alt45, view 190/28, labels off | same (reset(), line 172) | yes |

Model: setStarLocation / updateLabels / init match altazimuth.js l.80-170 term by term (labels az-13 / az+13, alt/2, arcs, horizon label 394-theta, size 320, min viewer altitude 1).
Drag: simple drag theta-dx/r, phi+dy/r in both; press outside sphere does nothing in both; star draggable in front only.
Running: s1 (typed 300.3/-35, show all), s2 (star drag, view drags up/down/to pole), s3 (slow star drag) in shots/altazimuth: same views (star end point differs only by Flash mouse lag with coarse steps).

### Big Dipper 3D (`bigdipper`): matches

(The two pointer stars lie flat on the sky in the Original and always face the viewer in the rebuild. That counts as look.)

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| view drag | theta 122..247 start 221.2, phi ±36 start -8.6, 57.3/500 per px, +x raises theta, +y lowers phi | same (l.90-160) | yes |
| 7 stars ra/dec/ly | table in root code | STARS table, rounded to 4 decimals, same | yes |
| patch 4 arcs, grid 7 circles, 7 labels, sight lines 15%, earth arrow | yes | same | yes |
| pointer stars ("CS Star") | setOrientationType('absolute'): lie flat on the sky sphere, foreshortened (thin slivers at angle 247) | always round, face-on (star(), l.~235) | NO |
| hint text | yes | yes | yes |
| labels 50/55/60 | no degree sign visible in the running Original (code has it) | shows ° | trivial |
| reset / names toggle / readouts | none | added | adds |

Running: d_cmp, d_cmp2 in shots/bigdipper (angle 247; 189.7/-36; press below y=450 does nothing in both). Small offset in second pair is Flash mouse lag.

### Rotating Sky Explorer (`ce_hc`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| reset (title bar) | onReset: stops, removes stars, rate 0.05, continuous, no trails, checks default, time 0, 40.8N 96.7W, both views | none | no |
| help window | full help text | only a short hint (drag/click/map); no shift-click, delete-key, arrow keys | no |
| latitude/longitude | typed text boxes, 1 decimal, N/S and E/W lists | sliders 0.1, no typing | typing |
| arrow keys | move location 5 deg per press, repeat every 10 ms after 400 ms (o_arrow.png: 96.7W -> 91.7W) | none | no |
| map | click/drag cursor; holding it pauses a running animation (LocationSelectorCursor.onPress) | click/drag, does not pause | no |
| animate list | continuously,1,3,6,12 h; disabled while running (toggleAnimation) | adds 24 h; stays enabled | no |
| rate | log 0.01-0.2 day/s, 2 sig, start 0.05, no number shown | linear 0.005-0.4, step .005, start .05, shows h/s | no |
| star RA, Dec, az, alt | 4 typed boxes, 1 decimal | readout, same values | typing |
| checkboxes (8) | labels off, 0h on, equator on, under on, 3 regions off, angle off | same | yes |
| star patterns, add random, remove all, trails none/short 45/long 360, reset trails, limit 50 | | same | yes |
| shift-click add, Delete-click remove, select, drag star, click empty deselects, hover | | same | yes |
| sphere drag | both views | same movement gives same picture | yes |

Model: time in days, sidereal = (lon+360 frac)/15, bands dec +/-(90-|lat|), angle arcs, arcs/labels offsets, start views 100/20 and 145/30, constellation tables: same (code read, pictures o_sel2/n_sel2, o_orion/n_orion).
Doubts: did not try shift-click in the Original (see has no shift).

### Celestial and Horizon Systems Comparison (`celestialhorizon`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| latitude slider | -90..90, fixed decimals precision 1 (0.1 steps), start 41, has input box (typed; -35.5 and 90 accepted) | -90..90 step 1, 41, no typing | NO |
| switch | 4 s morph; pressing again mid-morph reverses (doTransition flips direction, start = now - T*(1-tic_toc)) | 4 s; second press ignored (`if (running) return`) | NO |
| latitude during morph | blocked (sliderBlockMC, field greyed) | slider stays live | NO (minor) |
| drag sphere | simple drag, phi ±90, off during morph | same formula, same | yes |
| stick figure | orientation 'skewed': foreshortens toward overhead view (s4_a, s4_b: tiny from above) | upright billboard, full size; from straight above lies at ~45° | NO |
| globe, circles, axis, plane, N/E/S/W, arrow bar, names | - | same in running pictures | yes |
| start | theta 90 phi 30 celestial | same | yes |

Model: morph (transition_frac .75), circles (changeLatitude), sphere latitude = 90-(90-lat)*s match celestialhorizon.js.
Running: s1 (switch, mid frames), s2 (typed -35.5, drag, reverse mid-morph, below view), s3 (lat 90), s4 (high tilt) in shots/celestialhorizon.
Doubts: the Original's latitude box looks empty in the see player (font probably lacks digits there).

### Heliacal Rising Simulator (`heliacalrisingsim`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| reset | day 78, lat 40.8, Sirius, view 150/35, cursor noon, no lock | Reset button, same | yes |
| help window | 3 paragraphs | no help button; "About this simulation" + hint give the same content | yes (meaning) |
| day of month box (1-31, typed), month list (12) | typed, clamps to month length | same | yes |
| month strip | drag cursor; press steps 1 day; held: after 750 ms first leap ceil(.015*750)=12 d, then 25 d/s | first leap floor(750/40)=18 d, then 25 d/s | NO (leap) |
| latitude box, N/S, location list (Lincoln 40.8, Cairo 30) | typed, 0.1 | same + sidebar slider | yes |
| map | drag line; press 0.1; held after 750 ms 0.01 deg/ms (10 deg/s) | per animation frame, rounded to 0.1: 0.2 per 16.7 ms = 12 deg/s at 60 Hz | NO |
| dec -90..90, RA 0..24 boxes (typed, 1 dec), star list | | same | yes |
| 8 lock radios, time cursor drag (grey when locked) | | same (+ press strip, + sidebar) | yes |
| sphere drag, tilt min 7 | | same movement, same picture | yes |
| arrow keys with a list open | move the list highlight (o_keycombo.png: March -> May) | canvas keydown steps the day (rebuild line ~ keydown handler) | NO |
| start state | | same | yes |

Model: main updateSphere, updateStarDeclinationArc, timeline daylight strip and visibility bars compared term by term with own.txt sprite255 and init242: same. Circumpolar arc drawn whole (claimed fix; pictures o_s2/n_s2 alike).
Running check: typed lat 72.3, dec 38.8, RA 18.6, twilight-start lock, sphere drag, star-set lock, second drag: o_s2/n_s2, o_s3/n_s3 identical. Hold timing measured with js in rebuild (days 31 at 1.21 s, 64 at 2.53 s; lat rate from 16 ms frames 0.2 per frame).
Doubts: Original hold values read from code, not timed exactly. Indonesian not compared.

### Longitude/Latitude Demonstrator (`longlat`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| start | cursor 40.8N 96.7W, theta 290 phi 25, cities/features off, decimal | same | yes |
| sexagesimal | "D° MM' H", no seconds (moveCursor builds no seconds), minutes zero padded | adds seconds, unpadded (dm(), longlat.js) | NO |
| click/drag cursor | yes; outside globe: no update (getMouseAltAz null) | clamps to limb | trivial |
| shift-drag | 57.3/150 deg per stage px = 57° per globe radius | 0.4 deg per canvas px, R=176 = 70° per radius (23% faster) | NO |
| cursor meridian circle (longCircle) | half circle gamma -90..90 at cursor lon | meridian() draws both halves | NO |
| city names | dots; name with country in popup on hover / cursor over dot | short names (country cut) painted always | NO |
| IDL label (features on) | r=1.1, stays visible beside globe even slightly behind (start view) | hidden when behind: absent at start | NO |
| Equator label | not visible at start (placed once at initial viewer az; follows after rotating) | always at centre | trivial |
| city table 20, IDL 25 points, colours | - | checked, same | yes |
| Google Maps | button | agreed departure | - |
| reset | none | added; spin/tilt sliders added | adds |

Running: cities+features on, click, sexagesimal, drag outside (shots/longlat a-e, na, nd). Shift can't be sent by see: rotation rate from code only.
Doubts: the city popup never appeared in the see player (hover or drag); taken from CityDotClass + updateMoveCursor code.

### Moon Phases and the Horizon Diagram (`positionsdemonstrator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| latitude | -90..90, fixed digits 1 (0.1), 41, typed | step 0.5, 41, no typing | NO |
| sun/moon position | hackSlider: 0.51..8.49 (settings 1..10 overridden), start 4/2, shows rounded, eases 200 ms, arrows wrap, typed (1 digit; 9 -> 8) | same except typing | typing |
| show phase off | hides disc and phase name, greys label | canvas panel hides, sidebar "phase of moon" still shows it (readouts after nb: Waning Gibbous) | NO |
| show time/sun/moon/labels/band/phase on disc | 7 checkboxes, starts | same | yes |
| help window | restrictions, ignored seasonal change and tilt, band ±30°, sun ±23.5°, drag hint | none; About does not say the simplifications | help |
| view drag, disc drag | - | same in running pictures | yes |
| reset | none | none | yes |

Model: ra = -3(p-1)+6, phase angle 15(sun-moon)+180, descriptor thresholds 12/5, time 6+3(p-1) h, darkening 40(1-alt/90)^4: own.txt = js. drawPhaseDisc orientation = shade().
Running: a/b (lat -35.3 vs -35.5, sun 7, labels, band, disc phase, drag), c/d/e (disc drags, typed 9). shots/positionsdemonstrator cmp.png, cmp2.png.

### Celestial-Equatorial (RA/Dec) Demonstrator (`radecdemo`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| RA | 0..24, 0.1, start 4 (reset()), typed, unit h | same, no typing | typing |
| dec | -90..90, 0.1, start 60, typed | same, no typing | typing |
| 7 label checkboxes, show all, hide all, off at start | yes | yes | yes |
| caption "Individual label visibilities:" | above checkboxes | absent | minor NO |
| drag hint | yes | yes | yes |
| Reset | dec60 RA4, view 217/32, labels off | same | yes |
| help | none (helpLinkageName='') | none | yes |

Model: setStarLocation, onSphereOrientationChanged, updateLabels, init (circles, colours, objects, shading) match radecdemo.js term by term.
Running: typed 17.3 / -42.5 + show all, view drags, Reset, star drag (shots/radecdemo cmp.png, cmp2.png): same pictures and numbers. Original's end point trails the rebuild's by exactly one drag step (the see player's lag), not a difference.

### Seasons and Ecliptic Simulator (`seasons_ecliptic`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| reset | stops anim, day 40, lat 10, orbit view, side view, angle, labels off, subsolar on, view az 270 alt 30 | none | no |
| help | full help window | other About text | no |
| drag Earth in orbit view -> date | yes (o_dragearth: 31 July) | rotates view instead (n_dragearth, date stays 10 Feb) | no |
| drag Sun on ecliptic -> date; hover shows RA/dec arcs+values (showSunArcs) | yes (o_sundrag: 11 May); arcs from code only | none; caption still says drag the sun | no |
| view drag | 57.3/r deg per px (~0.25), altitude to +/-90, can see from below | 0.4/0.3 deg per px, clamp 2..88; same direction | no |
| animation | 0.005 d/ms = 5 d/s, no rate control | 8 d/s start, 2-60 slider | no (speed) |
| view from sun | axis and parallels tilt sideways with date, axis drawn | never tilts, no axis | no |
| globe side view | Americas face at 10 Feb | Asia/Australia | no |
| little globe parallels | 5 green + red | equator + red | no |
| latitude drag | drag stickfigure (angle) or red circle, continuous, shown 0.1; circle/figure highlight | press anywhere in panel, 0.5 steps (23.4, 66.6 unreachable); in sun view height->lat ignores tilt | no |
| date timeline | drag marker, wraps Dec->Jan | press/drag, clamps at ends | no |
| RA near equinox | capped at 23.9h | can show 24.0h during animation (code: toFixed, no cap) | no |
| radios (orbit/sphere, side/sun, angle/spread), subsolar, two labels boxes, start states | | present, same start | yes |
| readouts dec/RA/altitude at days 40,130,211 | -14.3/21.6/65.7; 17.8/3.2/82.2; 17.7/8.8/82.3 | same | yes |

Running check: o_* and n_* pictures in shots/seasons_ecliptic.
Doubts: Sun hover arcs never appeared in the off-screen Original (rollover events); taken from code.

### Sidereal Time and Hour Angle Demonstrator (`siderealtimeandhourangledemo`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| sidereal time, RA | 0..23.99, 0.01, start 2 / 4, typed; makeSliderCyclic: dragging past an end wraps (dragged past right end -> 9.04) | same range, stops at ends, no typing | NO |
| latitude, dec | -90..90, 0.1, 41 / 30, typed | same, no typing | typing |
| hour angle arc checkbox, off | yes | yes | yes |
| hour angle line, formula, drag hint | yes | yes | yes |
| Reset | az160 alt35, lat41, ST2, RA4 dec30, arc off | same | yes |
| view drag, star drag | - | same (end point differs by one drag step, see player lag) | yes |

Model: setStarLocation, updateHourAngle, onLatitudeChanged, init circles/shading match term by term.
Running: typed/set 20.5, -30, 10.75, -55 + arc: identical pictures and 9.75 h; view drag identical; Reset; wrap drag; star drag (shots/siderealtimeandhourangledemo).

### Motions of the Sun Simulator (`sun-motions`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Start state | 27 May 12:00, lat 40.8 N, az 215 alt 35, continuous 3.0 hrs/sec | same | yes |
| Readouts at start | 0h 2m, 4h 21m, 2:49, 70.6, 182.0, 4h 19m, 21.4 | same | yes |
| Day of year | box + month list (typable), timeline strip | slider | no typing |
| Time of day | hour/minute boxes, 24 h clock with draggable hands | slider | no clock, no typing |
| Latitude | box (typable, click N/S flips), world map with draggable line | signed slider 0.1 | no map, no typing |
| Changing day/time while animating | pauses, jumps, resumes from new value | snaps back; day label stays wrong | no |
| Speed label | 15 mins/sec .. 18 hrs/sec; 5.0 .. 122 days/sec | 0.3 .. 18.0 hrs/sec, 1 decimal; label shows previous value | no |
| Sentence with latitude, date, 24 h and 12 h time | yes | none | no |
| Sphere drag, tilt limits, far side | | identical for same movement | yes |
| Sun drag (time, day) | | same within the last mouse step | yes |
| Checkboxes, drag mode, mode, loop day | | same | yes |
| Lower-quality graphics box | yes | none | no (speed only) |
| Reset | yes | none | no |
| Help | window | About text covers it | yes |

Model: Sun position, equation of time, sidereal time, sky shading, month label places: same (read term by term).
Text: balloons present; button says pause instead of stop.
Running check: o_step/n_step, o_v1/n_v1, o_tiltdown/n_tiltdown, o_tiltup/n_tiltup (identical); o_afterdrag (13 Feb taken while running) vs n_daydrag (label 13 Jan, RA 4h 20m dec 21.5, i.e. still late May); o_cmin/o_cmax/o_dmin/o_dmax vs n_speedclick (thumb far right, label 3.0 hrs/sec).
Doubts: the missing clock and map are the largest additions; judged small fix because the sphere, model and settings otherwise match.

### Sun Motions Overview (`sunmotionsoverview`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Start view, latitude 41, four boxes off | yes | yes | yes |
| Latitude step and display | 0.1 deg (41.0 N; drag gave 18.0 S, 13.9 S) | 1 deg (41 N) | no |
| Latitude range | -90..90 | same | yes |
| Steps 1-4, label swap between equator and equinox path | yes | yes | yes |
| Captions on circles, pole letters | yes | yes (letters a bit wider spaced) | yes |
| Drag sphere, both directions, straight up and down | yes | identical for same movement | yes |
| Southern latitude picture | yes | yes | yes |

Model: circle declinations 0, +/-23.5, pole lines 1.2, view angles 200/40: same.
Text: "Show CE" spelled out as celestial equator (same meaning). Original has no help, about or reset.
Running check: o_all/n_all, o_no3/n_no3, o_drag/n_drag, o_lat/n_lat, o_tdown/n_tdown, o_tup/n_tup.
Doubts: added readout "north celestial pole" shows e.g. "30 S" in the south (an addition, but misleading).

### Paths of the Sun (`sunpaths`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Start: lat 41 N, March 21, animate off, view | yes | yes | yes |
| Latitude -90..90 step 0.1, one decimal | yes | yes | yes |
| Press on the latitude bar beside the grabber | steps 0.1 toward pointer, holding keeps stepping (41.0 to 40.9; 3 s hold reached 69.1 S) | jumps to pointer (41.0 to 72.9 S) | no |
| Animate: one day a frame, 12 a second | May 25 after about 5 s | May 25 | yes |
| Sphere drag, tilt limits 7..90, drag while animating | yes | same | yes |
| Picture, shadow, sky darkening, legend, date text | yes | same | yes |

Model: declination 23.5 sin, RA 24 h per 365 days, sidereal time, date table, shadow and sky formulas: same (read).
Text: legend and labels same. No help, about or reset in the Original.
Running check: o_barclick/n_barclick, o_anim5/n_anim5, o_drag0/n_drag0, o_tdown/n_tdown, o_tup/n_tup, o_after_anim/n_after_anim.
Second look: the bar press is how every slider of the site works, so it counts as control style and not as a difference. In the same state (54.9 S, May 3) both show the same picture, shadow included.

## Geometry diagrams and maps

### Antipodes Explorer (`antipodesexplorer`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| title bar | reset, help, about | Reset button, no help | NO help |
| reset | map 100E, snap off, restrict off (group longitude), globe view, red 42N 5W | keeps restrict and snap (list after Reset: latitude, true) | NO |
| restrict | checkbox + meridians/parallels | select free/meridians/parallels | yes |
| snap 5 | yes, moves dot at once | yes | yes |
| drag map dot / map scroll / globe spin / near-side globe dot | yes | yes | yes |
| far-side dot drag | no (spins) | no | yes |
| globe far side | true see-through (opposite-view globe mirrored), clearly visible (o_pac: Africa behind Pacific, upright) | drawn as antipode of the front point, i.e. rotated half turn, and very faint; code drawGlobe back=isLand(-lat,lon+180) | NO |
| map graticule | none | faint 30/45 deg lines | adds |
| readouts | lat/lon panels | same + sidebar | yes |

Running: help, dot drag, snap, restrict, pan, spin, reset, globe dot drags, Pacific view. Pictures o_*/n_*.

### Daylight Simulator (`daylightsimulator`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| controls | lon/lat v3 sliders (no typing), speed 1-10 def 5, mode Year/Day radios def Year, Stop/Start, Reset to (0,0) | same (canvas copies + sidebar) | yes |
| map drag (only when stopped) | yes, night moves with map | yes | yes |
| dot drag | none | drag red dot | adds |
| declination/daylight formulas | -23.26cos(2pi(n+10)/365), CBM 0.8333 | same | yes |
| date at speed != 5 | +1 day per frame (30/s) at every speed while declination moves speed*30 days/s | date follows speed | NO (bug fix) |
| clock | 82E 5:28 PM, 103W 5:08 AM | 90E 6:00 PM, 90W 6:00 AM | yes |
| Daily | map slides, pattern stays, 30 deg/s | same (8:48->2:00 PM in 2.5 s vs 9:16->2:24) | yes |
| text | labels, credit | same | yes |

Model: matches except date stepping. Also Original uses the stale day counter for daylight hours when latitude moved while paused at speed != 5.
Running: stop, lon slider E/W, map drag, Daily run + stop, both.

### Big Dipper Clock (`dipperclock`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| time of day | clock hands drag; hour/minute boxes typed | hands + slider 1 min | typing missing |
| day | strip cursor/press; day box typed; month combo | strip + slider | typing/month list missing |
| show details | on after reset() | on | yes |
| system clock, reset | yes; reset 01:12 day 78 | yes | yes |
| DST | dstPlacard "daylight saving time in effect" when browser offset = July offset; sky uses time + delta (-1 h) (root update()) | none | NO. In a zone without DST (this machine, KST) note is always on, delta 0 |
| sky rotation | 102.5-360*(d*366/365-0.49583), d=doy+tod-78.5 | LST from same d, real RA/dec | same picture at 09:12 |
| twilight | lat .71558, etc | same | yes |
| constellation lines | bowls of both Dippers open (no Megrez-Dubhe side) | both bowls closed (BIG_PATH 3-0, LITTLE_PATH 6-3) | NO minor |
| labels | 4 rotate with stars, kept upright, clear | placed from centroid; North Star/Little Dipper overlap at 09:12 | minor |
| strip hold / cursor past ends | wraps | clamps, stops at pointer | trivial |

Doubt: Cassiopeia sits ~7 deg round from Original art's placement (real RA used); not counted.

### Sun's Position on Horizon (`horizon`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| view choice | radios East/Sunrise, West/Sunset | select | yes |
| Play/Pause | 0.025 day/ms = 25 d/s | 25 d/s + slider 2-60 | yes |
| date | travels with the Sun (mySun.date) | fixed at centre under "East" | NO |
| start / first Play | picture shows "September 21" static, Sun centred, but _day=0: Play or radio click jumps to March 21 | Play continues from Sep 21; view change keeps date | NO |
| West view | own scene: house backs, no car, orange-red sky | same scene and sky as East | NO |
| position | x=+-350*sin(2pi d/365) on 680 stage (sun half off stage at solstice) | +-0.46W (inside picture) | minor |
| dates | 366 entries, Feb 29, rotated 80 | same | yes |
| reset/help/date slider | none | reset, day slider, speed, readouts, hint | adds |
| typing | inputs.txt lists only the title text (not a value) | - | n/a |

Rebuild readout label stays "sunrise point" in sunset view (addition, rebuild.js refreshOnly).

### Declination Ranges Simulator (`latsim`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| latitude | -90..90, 0.1, start 41, v3 no typing, slider on canvas, label "41 N" | sidebar slider same; canvas track is picture only | yes |
| Enlarge Earth | off; earth r5->25, grid/earth 50%, feet move 25px | same | yes |
| ranges text | calcRanges, "None", +a to +90 etc | same (ranges()) | yes (o_b/n_b 90N, o_c southern) |
| drag horizon/observer | picture, slider and ranges follow (pers_tan.onMouseMove) | lat and sidebar value change but canvas NOT redrawn (no S.requestDraw in pointermove) | NO (n_d, n_e full: sidebar 64.2 S, canvas 41 N) |
| reset/help/text | none | about, hint | adds |

Model: r1=-atan2(y,x)-90, +180 if < -90: same.

### Meridional Altitude Simulator (`meridaltdiagram`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| object | radios none/star/sun/planet/moon, start none | select | yes |
| latitude | -90..90 step 0.1 start 41, v3 | same | yes |
| declination | shown with object; start 23.5; limits 90/23.5/23.5/29.3, clamps | same | yes |
| range toggles | two, off | same | yes |
| drag arrows on globe | right half, lat=-atan2 | same | yes |
| equation | 90-lat+dec, 180-(..) when >90, south 90-abs(lat)-/+dec, lat red dec yellow | same | yes |
| meridian N,S labels at lat +-90 | hidden (nLabel,sLabel _visible=false) | shown | NO |
| globe N label at +-90 | shown (nLabel_2) | hidden (drawGlobe abs(lat)!==90) | NO |
| moon fan lower edge normal lat | 60.3-lat (SWF typo) | 60.7-lat | trivial, not counted |
| reset/help | none | readouts, about, hint | adds |

### Obliquity Simulator (`obliquity`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| obliquity slider | 0-180, prec 1, start 23.5, v3 no typing; drag grabber, bar click 0.1, hold repeats | same on canvas + sidebar | yes |
| Views | Earth+axis+spin arrow rotate, fixed shading, dashed lines, "plane of ecliptic", arc r120, label on bisector | same art | yes |
| Readout | number, no degree sign | number + ° | adds |
| Reset/help/text | none | reset button | adds |

Model: arc 90-obl..90, earth rotation=obl, label at 150 on 90+obl/2 (own.txt sprite28; js onDraw) same.
Running check: drag grabber + 2 bar clicks (o_b 118.2 / n_b 131.7, orig lost last drag step only), drag to min: o_min / n_min identical ("0", box "0.0").

### Eclipse Shadow Simulator (`shadowsim`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| bodies | Sun r50 at 54,250 fixed; Earth r24.85 at 310.8,203.9; Moon r9.9 at 327.9,313.9 | same | yes |
| drag | earth, moon; keep >= sun r + r + 20; x 0..900, y 0..500; left-edge rule | same (moveTo) | yes |
| shadows | penumbra 10% #505050, umbra 90% #b0b0b0, antumbra outline, to x 1200 | same | yes |
| controls/text/reset | none | reset, 3 presets, labels toggle, eclipse readouts | adds |

Model: sa=(s+r)/d, sb=(s-r)/d, points x1..x8 (own.txt init7) = shadowOf() rebuild.
Running check: same drags (inside Sun margin past left edge, lower-left corner, right) o_a/n_a, o_c/n_c identical apart from tool dropping last drag step in Original.

### Sun's Rays Simulator (`sunsrays`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| View | upright Earth with Americas map, horizontal latitude lines; rays AND shadow rotate by declination | rays fixed horizontal, shadow fixed vertical, axis+latitude lines tilt; no continents | NO |
| Controls | Start/Stop button only (root). Sliders/Help in sprite146 = leftover distance-modulus, not on screen | day slider 1-365, speed 5-60 (20), labels toggle, Play/Pause | adds |
| Speed | period = 30 s per year = 12.2 d/s (root onEnterFrame) | 20 d/s default | NO |
| Declination | 23.5*sin(theta), theta from day 80 | 23.44*sin(2pi(d-80)/365.24) | NO (small) |
| Season text | within 8 days of 80,172,264,355, fades in/out | within 5 days of 80,172,266,355, no fade | NO |
| Latitude text | "23.4 N"/"23.5", 0.0 with N/S | "23.4° N", "the equator (0.0°)" | minor |
| Start | March 21, Vernal Equinox | Mar 21 | yes |
| Reset/help | none | none | yes |

Running check: orig Start 7.5 s -> June 26, rays slanted, 15 s -> October 2, 4.6 S; new day 172.

### Ecliptic (Zodiac) Simulator (`zodiac`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| view at start | theta 206, phi 30: near wall Scorpius/Sagittarius/Capricornus/Aquarius with Sun in front (Jan); far Leo Cancer Gemini Taurus | rot 0: Sagittarius on far wall, Gemini near | NO |
| drag | CelestialSphere simple drag: both axes, view elevation -90..50 (maxViewerAltitude 50), seen edge-on and from below | horizontal only, fixed elev 29.8 (n_jun after vertical drag unchanged) | NO |
| band shape | spherical zone +-24 deg (barrel) | straight cylinder | NO |
| Earth | rotates with date: (day*1.00274 %1)*360 | fixed spin(30) | NO |
| day | strip slider 0..365, 0.01 day | 0..364 whole days | minor |
| Sun longitude | az=-0.98630(d+10.8); lon = 0.98630d-79.35 | (d-79)*0.98565 | ~1.5 deg |
| animation | none | start/stop + rate | adds |
| shading, constellations data, mirroring | | match in kind | |
| reset/help/text | none | about, hint, readouts, toggles, rotate slider | adds |

## Orbit views

### Basketball Phases Simulator (`basketball`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| eye drag / animate / manual radios, start manual | yes | same | ok |
| With/No Phases, start with; No Phases hides Light arrows and ball shadow | yes | same | ok |
| Hide/Show Basketball | yes | same | ok |
| speed slider | 0.01..0.1 deg/ms start .05, Slow/Fast, no typing | same | ok |
| 79 photos, overlay 70%, half-ellipse terminator, eye radius 250, angle=180+atan2 | same (l. BasketballRotator) | same | ok |

Running: o_drag/n_drag, o_nophase/n_nophase, o_anim/n_anim (same direction, no jump), o_hid/n_hid. Adds: orbit press, keys, Reset, sidebar.

### Influence of Planets on the Sun (`ca_extrasolarplanets_starwobble`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| checkbox click | resets Years Elapsed to 0 and clears path (myListener: resetSun, daysTotal=0); confirmed o_sat | keeps years and path; path jumps | NO |
| start speed | box shows 1000 but runs at 500 d/s (activity_Setup daysPerSecond=500, handler not fired; o_rate 13.9 yr in 10 s) | 1000 d/s | NO |
| speed slider | 0..5000 step 1, typed box | step 10, no typing | NO |
| 9 checkboxes + AU labels, off | same | same | ok |
| years 1 decimal, title, Reset | same | same | ok |
| wobble model, scale, path | same formulas; Jupiter circle radius 64 px both | | ok |

Adds: Pause, 2 readouts, hint.

### Planetary Configurations Simulator (`configurationssimulator`): redo

| Item | Original (own.txt) | Rebuild | Same? |
|---|---|---|---|
| observer's orbit | 0.25–10 AU, step 0.01, start 1, typed | 0.1–12, step 0.01, start 1, no typing | no |
| target's orbit | 0.25–10 AU, step 0.01, start 2.4, typed | 0.1–32, start 2.4, no typing | no |
| equal radii | pushed one step (0.01) apart | allowed, timeline shows "—" | no |
| presets | Mercury .39, Venus .72, Earth 1, Mars 1.52, Jupiter 5.2, Saturn 9.54, start "<presets>" | also Uranus, Neptune; .387 .723 1.524 5.203 9.537; observer list starts on Earth | no |
| speed | 0–0.006 rad/ms of the inner planet, start 0.001 (1 rad/s: 0.159 yr/s with Earth inside) | 0.02–2 yr/s whatever the orbits, start 0.25 | no |
| event action | keep going (start) / stop / pause for N s, N typed 1–15 | pause fixed at 5 s | no |
| pause | "paused for N more seconds" counts down, click cancels it | nothing shown | no |
| drag a planet | both planets move and time changes; with Shift only that planet | only that planet moves, counter stays | no |
| drag while running | animation freezes, goes on after letting go | goes on running | no |
| timeline | 150 px per synodic period, 1.33 periods visible, scrolls; labels at round times counted from the zero point (0.25 yr steps at start); can be dragged up and down; clicking an event name runs there in 0.65 s; the name turns red when exactly on it | fixed window of one period; labels at quarters of the synodic period (0.34, 0.68), not moving with the counter; no drag, no click | no |
| counter | "0.177 years, (64.6 days)" | "0.177 yr" | no |
| zodiac strip, drag, hover names, arrow | | ported | yes |
| elongation angle drawing | lines run to a ring, arc 35 px, label "48.2° E" | lines to the bodies, label without E/W | small |
| reset, help | both | none | no |

Running check: o_help, o_dragobs2 (both planets move, counter 0.177 years, (64.6 days)), o_dragtl (timeline drag moves time to 0.432 years).
Synodic period, event angles, periods a^1.5: same.

### Planetary Orbit Simulator (`kepler`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| semimajor axis | 0.1-50 log, 3 sig, start 1.00, typed box | same range/start; range step 0.001 in log10, no typing | NO: no typing; 411 of 2201 3-figure values unreachable (e.g. 9.54); Saturn preset shows 9.55 (model still 9.54) |
| eccentricity | 0-0.7, 3 dp, 0.400, typed | same, no typing | typing |
| rate (yrs/s) | 0.002-2 log, 2 sig, 0.20, typed | same, no typing | typing |
| presets + OK | 9 planets, landmarkOrbitData; OK disables, re-enabled by a/e/combo | same table and behaviour | yes (except Saturn display) |
| start/pause, speed | time based, stopped at start | same; a=4: after 2 s / 8 s v=21.0/14.0 vs 21.2/13.8 | yes |
| SS orbits/planets/labels, grid, clear | dependent boxes disabled; table of 9 | same | yes |
| tab1 toggles r1 r2 2a | 5 toggles, 3 sig AU | same | yes |
| tab2 | size 1/2-1/40 (1/16), start/stop, erase, continuous, sound, drag sweeps, Delete+click, snap, 45 max; years, sq AU, % | same (Backspace also deletes) | yes |
| tab3 | (P)^2=(a)^3=P^2, linear/log plot, dots follow SS orbits | same | yes |
| Newton | v km/s, a m/s^2, angle 1 dp, plot, cursor, 4 arrow/line boxes | same | yes |
| reset | stops, planet to perihelion, a=1 e=.4 rate .2, clear | same | yes |
| help | help window (opened by title bar "help") | own About only | NO |

Model: Kepler iteration to 0.001, P=sqrt(a^3/M), 1774.53, 0.005931, arrow scaling, vRot sign, grid spacing, zoom 750 ms: compared term by term (own.txt init91/init97/init105 vs kepler.js 144-560): same.
Text: help text (statictext id=10) says animation is shown speeded up, all planet orbits are drawn pointing the same way though in reality they are not (nor in one plane), planet and sweeps can be dragged, clear button effect. Rebuild About says drag, not the speed-up/orientation caveats.
Running check: help opens; typed 2.55 works in Original; toggles/tabs (o_all,o_k3,o_n0 vs n_*), sweeps + sweep drag, reset, e=0.7 a=2 (o_e7,o_arr,o_log vs n_*).
Doubts: sound effect not heard (synthesised click).

### Lunar Phase Simulator (`lunar-phases`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| time/phase start | 12:00, New Moon | same | yes |
| rate slider | log 7e-5..0.002 day/ms, 0.0003, 2 sig, no field | same (shows days/sec) | yes |
| +/- day, hour, minute | 24h/360/29.5 etc | same; two -minute: 11:59, 11:58 both | yes |
| phase combo (8, 45 deg steps), blocked while animating | | same | yes |
| checkboxes angle / landmark / tickmarks | off | same | yes |
| hide/show Moon Phase and Horizon panels | | same | yes |
| drags: Moon (stops animation, no resume), Earth, Sun on sphere (time+phase), Moon on sphere, sphere rotation | | same (o_moon/n_moon differ only by the Original's one-step drag lag; o_sun3/n_sun3 identical 12:45, 22 hours, 1.0%; o_sph/n_sph same view) | yes |
| reset | stop, 12:00 New, rate, panels shown, boxes off, sphere (90,17) | same | yes |
| help | help window from title bar | same content in the About text under the sim (paraphrase) | yes |

Model: synodic 29.5, percent round(500(1-cos))/10, since-new days/hours wording, combo thresholds 12/5 deg, sunRA=12-time, moonRA=sunRA+phase/15, sky alpha, elongation masks: own.txt second root block vs lunar-phases.js 260-400: same.
Running check: see above; animation ~3 days in ~10 s in both.
Doubts: combo selection could not be triggered in the Original with see (code read instead). Language choices (nl, el, tr, sl) not compared.

### Lunar Phase Quizzer (`lunarphasequizzer`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| 3 questions, start 'phase', show/hide answer, radios off while shown | | same | ok |
| phase = 180 + sun - moon; orbit counter-clockwise; which side lit | | same (o_sunq, o_moonq, o_icon_bar vs n_) | ok |
| drag Moon/arrows, shift snap 45, arrow keys 0.01 / snap | | same | ok |
| slider 0-2pi step .01 cyclic, bar step then 0.05/ms after 500ms, grabber, 9 icons | | same | ok |
| Reset: moon 45, sun left, phase question | o_reset2 | n_reset2 | ok |
| instructions per question, fade on first drag; 250ms fades | | same | ok |
| Help window text | 4 paragraphs | all contained in 'About this simulation' on the page | ok |

### Ptolemaic Orbit of Mars (`marsorbit`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| speed slider | 0..0.08 yr/frame (20 fps), 4 decimals, start .01, not typed | 0..0.08 step .0005, start .01, shown x20 yr/s | step coarser |
| trail | 175 segments, one per frame (split at >0.02 yr): 1.75 yr at default, 3.5 yr at max | 175 segments, one per screen refresh (60Hz): ~0.58 yr default, ~2.3 max | NO |
| start | running | running | ok |
| text | "This animation shows Ptolemy's model for the orbit of Mars", animation speed, slow, fast | page intro/about say same; no slow/fast | ok |

Model: MarsOrbitClass (init13) e=15, deferent 150, epicycle 98.75, kappa0=3.53-106.67, gamma0=327.22+3.53-106.67, P 1.881; Sun e 4.1 r 98.4 rot -65.5 (init10) - all same as rebuild l.55-63, 93-97. setOrbitalParameters call in root targets no such method.
Running: o_14 shows trail ~ a full loop and fading tail; n_14 trail is ~1/3 as long (marsorbit.js l.99-104 pushes a point per rAF).
Adds: pause, path toggle, labels, equant toggle, 2 readouts.

### Moon Bisector Demo (`moonbisector`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| steps 1-6, hide all / show all, enable states | | | yes |
| headings "Shadow Creation", "Phase Determination" | present | absent | no |
| shadows (step 3) from overhead | night side away from Sun | same | yes |
| shadows from any tilted / Earth view | correct | terminator mirrored (lit fraction inverted): moon 300 from Earth 93% instead of 7%; also 225, and dragged view | NO |
| phase disc + name | thresholds 12/5 | same, checked 315, 30, 270, 90 | yes |
| sun/moon/left-right sliders | cyclic: drag past end wraps | native range stops at 0/360 | no |
| up/down slider -90..90; start 270/180/0/90 | | same | yes |
| earth / overhead slew 900 ms, targets | | same | yes |
| drag in scene | | same view | yes |
| edge-on orbit (from Earth) | invisible | white line across Earth and Moon | no |
| Reset | does not reset contrast | resets contrast to 65% | no |
| contrast 0.5..0.85 | snap 0.001, no value shown | step 0.01 | not visible |
| value boxes | alpha 0 (invisible); typing at its spot had no effect | none | n/a |

Model: cause of shadow error is nightCap() in moonbisector.js: terminator term dx*uz / dy*uz has the wrong sign (the h<1e-9 special case is right, so exact full/new look correct).
Text: no help; About only.
Running check: see table.
Doubts: orbit drawn as full circle with arrowhead further behind the Moon instead of broken around the Moon (taken as look). Rebuild bisector planes show extra stroked seam lines when tilted (look). Sun/Moon sliders step 1 deg vs 0.1 on bar clicks, values not shown in Original.

### Moon Inclination (`mooninc`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| speed | 0–30 days/s, start 2.5, no typing | same, step 0.1 | yes |
| switches | animate (on), orbital path (on), exaggerate body sizes (off), ecliptic plane (on) | same | yes |
| periods | eclipse year 346.62 days, Moon 27.3 days | same | yes |
| tilt of the Moon's orbit | drawn as 5° | 5° | yes |
| enlargement | 5.786 times, Moon passes in front of and behind the Earth | same | yes |
| time strip | the date can be dragged | same | yes |

Running check: stopped and running, two dates, path and sizes switched. The pictures agree.

### Three Views Simulator (`moonphases`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| perspective | from Earth, from the Sun, from space | same | yes |
| observer in space | can be dragged | fixed | no |
| Restart | goes to the start and stops | goes to the start and keeps running | no |
| speed | slider 1–100, start 50: one orbit of the Moon takes 5 to 510 s | slider 0.2–4: 2.5 to 50 s | no |
| Earth | a globe that spins 28 times per Moon orbit | a still disc | no |
| show and hide the Moon | two buttons | one switch | yes |

Running check: start, running, Restart while running, from space with the observer dragged.

### Epicycles Demo (`pathtracer`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| centre list | yellow/blue/red object, start yellow | same | ok |
| speed slider | 0..0.002, 5 decimals (step .00001), start .0005, not typed | step .00005 | coarser |
| start | running, all at angle 0 | same | ok |
| radii/period | 85, 200, (200/85)^1.5, CCW, 0.5 orbit/s | same (l.54, 91-93) | ok |
| red tracks | NEVER drawn (lineSegments unset; o_blue with blue fixed shows none) | drawn by default, 300 segments, toggle + clear | rebuild adds |
| text | two caption paragraphs, keep the..fixed, slow/fast | captions present, no slow/fast | ok |

Running: o_blue (blue fixed, centred at 300,300, no tracks), n_blue (tracks).

### Phase Positions Demonstrator (`phaseDemonstrator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| hide/show button on each disc panel | yes (toggleVisibility; o_hide/o_moon) | none | NO |
| shift on a moon | stays on 30 px orbit around host however far dragged (setPlanetPosition: moon if dist<42 or (shift and state==-1)) | moon leaves orbit/freed (l.162-168; n_keepout sep 363 with keep on) | NO |
| shift near other planet | still snaps into moon (dist<42) | snapping disabled with shift (l.163) | NO |
| Help window | o_help text | sidebar hint+about; lacks "Drag a moon away to free it" and shift-snap note; no window | partial |
| drag, limits 227, sun 50, moon 30, snap 42, start (100,-160),(120,-40) | | same | ok |
| orbits checkbox on, panel titles planet/moon | | same | ok |
| reset | none | Reset (adds) | |

Model: phase geometry and disc drawing identical (lit side right when angle<pi), checked o_start/new.
Adds: keep-on-orbit toggle, Reset, readouts.

### Ptolemaic Phases of Venus (`ptolemaicvenus`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| radii | epicycle 108, deferent 150, Sun 290 | same | yes |
| Venus's period | 0.615178 years | same | yes |
| speed | 12 s per year, fixed | starts at 12, slider from 3 to 30 | adds |
| start and stop | button | same | yes |
| telescope view | phase from the angle at Venus, size from its distance | same | yes |

Running check: two moments of the animation. The pictures agree.

### Retrograde Motion (`retrograde`): redo

| Item | Original | Rebuild (retrograde.js) | Same? |
|---|---|---|---|
| start | timeline at left end, stopped; Earth right of Sun, Mars 47deg ahead | slider at 0 d = opposition (middle), stopped | no |
| timeline | unlabelled drag bar, 0..250 px, continuous | slider -109..+110 d step 1 | no |
| start/stop | yes | play/pause | ok |
| RESTART | back to start and stops | none | no |
| status messages | temp<20 "initially moving eastward..."; 26-70 "slows, stops... westward"; 137-200 "...eastward again" (seen o_a,o_end) | none (readout prograde/retrograde) | no |
| run length | 12 fps, ~1 unit/frame, ~20 s whole bar | 0.06 yr/s, 0.6 yr = 10 s; speed 0.01-0.2 | no |
| model | Earth x=150-1.3t on ellipse 150x105; Mars x=135-1.05t on ellipse 200x140 (x linear in time) | uniform circles r 34/52, periods 1 / 1.881 yr | no |
| views | large tilted orbits filling lower third, Earth/Mars pictures; fixed star field with 'drawn' constellations; magenta line, Mars among stars | tiny circles; invented stars/constellations; trail; dashed ecliptic | no |
| text | title, subtitle (typo superrior), EAST, WEST | same | ok |

Adds: speed slider, toggles (line of sight, constellations, trail), trail, readouts motion/elongation/days, about.
Running: orig o_a,o_b,o_end,o_drag,o_r1-3; new new_start. Direction (east then west then east) same on both.

### Sidereal and Solar Time Simulator (`siderealSolarTime`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| drag Earth | follows pointer (o_orbitdrag: dragged right -> day 45) | moves the opposite way (n_orbitdrag: day 319) - js pointermove 'orbit' lacks the minus sign | NO |
| drag minute hand | 1 turn = 1 hour (o_minute 0.010 day) | treated as hour hand (quarter turn = 6 h) | NO |
| winding drags | incremental, unlimited | offset from drag start wrapped to +-half turn (orbit +-half year, clock/figure +-half day) | NO |
| click on day bar | 1 day towards click (o_barclick 1.000) | nothing | NO |
| sidereal days counter | visible | cut off by orbit panel, number not visible | NO |
| hover instructions | 'drag to change the day (hold shift to step by sidereal days)', 'drag to change the time of day' | hint without shift | partly |
| month bar | tick marks are month boundaries, letters between | ticks at 1/12 under letters | minor |
| globe | continents turning | plain blue disc, observer only | minor |
| buttons, eases 1s/2s, reset, epoch .5, year 365, SPS 366/365, clocks, highlight | | same | ok |

No help window (reset, about only).

### Synodic Lag (`synodiclag`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| buttons | one sidereal day, one solar day, realign to noon; locked while running with day radios | same (l.79-81,124-126) | ok |
| day | 24/240/1200 h, start 240 | same | ok |
| animation | fast 1 / slow 10, usable during run | same | ok |
| shadow | checkbox on; copy at run start, alpha 25 | same | ok |
| readout | angle to noon 0.00 deg 2 decimals | same (+3 more readouts) | ok |
| start / reset | still, angle 0; no reset | same | ok |

Model: year 8766.15271 vs 8766.15 (negligible), theta=360t+theta0, phi=r1 t+phi0, stop 360/r1 or 360/(r1-360), time+=ms/1000/50/delay, toggleNoon same formula. Orbit r125, CCW orbit and spin both.
Running (1200 h): sidereal 310.72 deg both, solar 0.00 both, realign 0.00.

### Tidal Bulge Simulation (`tidesim`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| checkboxes | Run, Include Sun, Include Effects of Earth's Rotation, all off; gravity vectors box hidden | same | ok |
| speed | moon 510000/10 = 51 s/orbit, CCW; earth x28 CCW | same | ok |
| bulge | frame 1 without Sun, frame round(angle) with Sun; rotation lead 20 deg | same (l.64-70) | ok |
| pause/resume | resumes where it stopped (o_paused 6deg, o_resumed 9.6deg after 5 s pause) | same | ok |
| To Sun arrow, night shading | with Sun | same | ok |

Running: stopped with Sun (o_sun_stopped,n_sun_stopped: bulge 110x76 both), 13 s run with both, rotation off. Adds: Reset button.

## Orbit-and-curve simulators

### Radial Velocity Graph (`ca_extrasolarplanets_graph`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Controls | none (no handlers, no reset) | Pause, speed 0.25-4 (start 1) | adds |
| Animation | autostart, both orbit clips -0.5 deg/frame at 30 fps (24 s/orbit), CCW on screen, start -90 | same (orbitRot -=0.5*dt*30) | yes |
| Dot | x = -starRot-90 wrapped, sine amp 120 wavelength 360, plot 340x300 at (60,210), r10 red | same | yes |
| Planet r165 orbit, star r21.5 orbit, CM cross, arrow "to observer", axis labels "Time (yrs)", "Radial Velocity (m/s)" | present | present | yes |
| Sparkles | cos^20 from 90, sin^20 from -70, +1 per frame | same | yes |
| Readouts | none | star moving away/approaching, orbital phase | adds |

Model: own.txt sprite22 enterFrame, componentClip enterFrame; rebuild loop + dotX(). Sign: star starts on observer side, moves away -> positive: both.
Text: no explanatory text in Original.
Running check: c1_a, c1_b, c1_c (orig), c1_n_a/c1_n_b (new): same curve, directions, phase relation of star/planet/dot. Click/drag on the dot: nothing in either.
Doubts: none.

### Eclipsing Binary Simulator (`eclipsing-binary`): small fix

| item | Original | rebuild | same? |
|---|---|---|---|
| start state | paused, long 150.0, incl 80.00, phase 0.70, masses 1.0, radii 1.5, temps 8700/5000, sep 10.00, ecc 0.30, period 2.58 d | same | yes |
| value boxes (longitude, inclination, phase, mass, radius, temp, sep, ecc) | typed | display only | NO (typing) |
| slider ranges, scales, steps | - | same limits | yes |
| dark shading of unavailable slider ranges | yes (radius, separation, eccentricity, temp ends) | none | NO |
| speed slider, default 10 s per orbit | yes | same | yes |
| checks lock/paths/plane/lightcurve | yes | same | yes |
| restrict-to-main-sequence checks | placed off stage, never visible | absent | yes |
| presets 54 + group headings + reset parameters to match | yes | same (script compare 0 differences; Example 6 by eye) | yes |
| HR window: drag points, range shading, title drag, close | yes | same | yes |
| main sequence track | line with tick marks labelled 20,12,8,5,3,2,1,0.5,0.2 solar masses | plain line | NO |
| view drag, cursor drag, lightcurve drag | yes | same | yes |
| Reset (also while running) | stops, restores | same | yes |
| Help window | yes | only general about text | NO (help) |

Model: period, mass/luminosity/temperature relations, ranges, animation same in code and in set state (long 40, incl 85, ecc 0.2, r1 2.5, t2 6000, m1 3, phase 0.2: both 1.83 d, same curve and view). KP Aql same curve and data.
Text: axis labels, view captions same. Preset comments shown in rebuild are an addition.
Running check: done, both versions.
Doubts: none of substance.

### Exoplanet Transit Simulator (`exoplanet-transit`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Sliders pmass 0.001-100 log 3sig (0.657), radius 0.01-2 log (1.32), sma 0.015-2 log (0.047), ecc 0-0.4 (0), smass 0.5-2 (1.09), incl 0-180 3dp (86.929), lon 0-360 1dp (0), noise 1e-5-0.2 log 2sig (0.1), number 5-250 (50) | all typed | same ranges/starts, NOT typed | typing |
| phase slider 0-1 .01 (0.5), not typed | | same | yes |
| checks curve(on)/measurements(off), noise+number disabled | | same | yes |
| Presets: 11, set button disabled after set | | script compare: 0 mismatches | yes |
| Preset values rounded by sliders (radius 1.154->1.15) | depth HD 189733 b = 0.0201 | 0.0202 (raw value kept) | no |
| Reset | yes | yes, same values | yes |
| Help | window with 4 paragraphs | not given (own short about) | help |
| Drag cursor, wraps | yes | yes (c1_n_drag, c1_n_drag2) | yes |
| Light curve plot | no line across dip | extra blue horizontal line at flux 1.000 across the whole plot incl. through the dip when longitude 0 (start view; new_start.png, c1_n_start, c1_n_drag2); absent at longitude 120 | no |

Model: star L/T/R fits, colour, spectral table, curve events, flux: read side by side, same. Running: custom state ecc .3 M 1.5 incl 86 lon 120 -> both 2.75 h / 4.38 d / 0.0124, F-type info A9V 7400 K 1.4 Rsun.
Doubts: cause of the extra line not traced.

### Circumstellar Habitable Zone Simulator (`habitable-zone`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| initial star mass | 17 track masses, 2 sig, start 1.0, typed box; log bar; disabled for a real system | same set, start 1.0, plain slider | typing |
| initial planet distance | log 0.01-500 AU, 3 sig, start 1.00, typed box; finite set in a system | same range, no box; step 0.0005 in log10 skips some 3-digit values | typing |
| rate | ProtoSimpleSliderRunSpeed linear 0.1-20 (no setScalingMode), start 12, no number | log 0.1-20, start 12, number | scale differs |
| star system list | none + 6 systems, same planets/masses | same (table read side by side) | yes |
| checkboxes grid off / orbits on; run/pause; reset; assumptions radios are off stage | | same; reset also checked running | yes |
| readouts mass, luminosity, temperature, radius (3 sig), distance now, time | | same | yes |
| view after change of distance/mass/time/drag | setPlanetDistance with default easing: scale kept while planet stays in x 366-701, else eased to that margin; centred only by reset and by releasing a background zoom | centre() after every change | NO |
| planet held near edge | scale eases while held, so the planet keeps moving (7.32 AU after 3.6 s held at x=900) | stops at 2.16 AU until release | NO |
| select system | distance = planet nearest to the current distance (from 1.00: Gliese d 0.176; code: setRangeType finite set keeps closest) | innermost (e 0.0300) | NO |
| drag planet inside a system | snaps to nearest planet orbit (c 0.0613) | any distance (0.0359), highlight stays on e | NO |
| select system while running | onInitStarMassChanged stops run, time 0 | keeps running (241 Gy), button stays pause | NO |
| click beside time marker | increment(1): one pixel or the next data row if nearer | always one pixel (1/870 of lifetime) | NO in fast phases |
| hold beside marker | stops at the pointer (1.00 Gy) | runs past (4.83 Gy) | NO |
| arrow keys after clicking marker | left/right step data rows (13 presses at 11.9 Gy moved mass .774 to .771) | nothing on canvas; sidebar time slider takes arrows in 1/1000 steps | NO |
| zoom by holding background, habitability plot, history bar tags, H-R inset, scale bar, grid, planet icons | | same code | yes |

Model: zone 0.95/1.37 sqrt L, a*M0/M, tidal destroy, lock time, crossing bisection, run speed timespan*rate/50000 per ms: all same (own.txt completeDataTable1/2, onRunTimerEvent; js 174-237, 658). Ty branch of the time label is dead in the Original and unreachable in the rebuild (longest life about 490 Gy).
Data: rebuild reads the same shzStars.dat.
Text: system note same; help content empty in the Original.
Running check: see table (shots o_*/n_* in shots/habitable-zone: drag1, far, d14, d5, gl, sysdrag, runsys, tlhold, stop, keys3, g0/g3, reset).
Doubts: exact hold speed (Original 2 px per tick by integer truncation vs 2.5) not reported.

### Lightcurve Simulator (`lightcurve`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Plot Data Point | dot at current phase, noise ±0.02 mag when running (random 0..4), red fading white | same button, NO noise, fades | no |
| Clear Graph | clears dots | same | yes |
| Start/Stop Animating | stopped at start | Play/Pause, stopped | yes |
| Reset Animation | resets time/stars/strip; keeps dots; keeps running if running | pauses AND clears dots | no |
| Period | 3.65 d, 15000 ms per orbit (0.243 d/s) | 3.65 d, dt*0.5 = 0.5 d/s (7.3 s/orbit) | no |
| Stars | equal radius (~21.5), white + orange, ±75 px horizontal line, start fully apart (white left) | r 26 orange, r 20 blue, ±55 px, tilted (0.15), start in eclipse | no |
| Eclipses | phase 0.25 deep (orange in front), 0.75 shallow (white in front) | phase 0 deep, 0.5 shallow | no |
| Curve shape | flat 0.85; linear V: 0.2-0.3 down to 0.20 (depth .65); 0.7-0.8 down to 0.60 (depth .25) | Gaussians exp(-(d/0.025)^2), depth 0.8 / 0.35 (of plot height*0.7), cut at 0.06 | no |
| Time strip | one period across 300 px (lightcurve x moves 600/(2P)) | 2.5 periods | no |
| Phase plot | only the learner's dots | faint full model curve drawn under the dots from the start (gives the answer) | no |
| Phase box | two digits "05", "00"; blank before first run | Math.round(frac*100): "0", "5", can show "100" | no |
| Elapsed time | 2 decimals "days", blank at start | 0.00 days at start | ~ |

Model: own.txt root (period, speriod, star x = 600+75cos, hitTest swapDepths, spot, plotDataPoint mag table); rebuild lightcurve.js getMag, S.loop.
Text: titles only; same ("LightCurve"/"Light Curve"). Rebuild adds About.
Running check: c1_plot1/c1_stopped/c1_reset/c1_resetrun (both). Orig 1.11->2.14 d in ~3.8 s; rebuild 1.76 d after 3.75 s. Orig reset keeps dots and keeps running; rebuild reset pauses (button back to Play), clears.
Doubts: none material.

### Pulsar Period Simulator (`pulsarperiodsim001`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Start | running, stationary, colour OFF | paused, circular, colour ON | no |
| Motion radios | stationary / circular; change restarts time, keeps run state | select, same behaviour | yes |
| Colour check | "use color coding", off | "colour the pulses by Doppler shift", on | start differs |
| Pause/run | button | Play/Pause | yes |
| Speed slider | exp(v), v -2..1.1 step .01 start -0.4 (0.14..3.0, start 0.67 /ms) | v -1.5..2.5 step .1 start 0 (0.22..12.2, start 1.0) | no |
| Earth | (864,568); sight line 31 deg below horizontal from orbit centre | (864,428), 22 deg | no |
| Plot | 350x180, span 40000, dots, newest at RIGHT edge from the start (x=(t-(now-span))), no tick numbers; y title "Interval Between Pulse Arrivals", x title "Time" | vertical stems, fill from LEFT then scroll; title, 390/250/110 labels, dashed line; NO "Time" label | no |
| Plot range | 250(1∓1.07v/c) = 109.9..390.1 | same | yes |
| Constants | period 250, speed .1, R 100, centre (120,120), Porb 12000 | same | yes |
| Text | "A pulsar is a neutron star that emits radiation beams from its magnetic poles as it rotates – the pulses we see occur when the beams point at us. For clarity's sake only the pulses emitted towards earth are shown in this simulation." (on screen) | about text lacks magnetic poles and "only pulses toward earth are shown" | no |
| Reset | none | Reset button | adds |
| Drag | none (Pulsar handlers never attached; drag tried) | none | yes |

Colours: running Original is red/blue (seen), rebuild soft red/blue: fine.
Running check: c1_o_circ, c1_o_drag, c1_n_circ (speed max, circular).

### Exoplanet Radial Velocity Simulator (`radial-velocity`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Multiple views, 3D panel | numbered arrows 1 (green), 2 (orange), 3 (blue) show each view's direction | no arrows (only earthViewArrow2, hidden when multi) | NO |
| Measurements on parameter change | 40 points get new phases, other 110 keep theirs (unless eccentricity changes or more points needed) | all 150 new phases | NO (pixel check: incl 90->89, Original 92 of 126 detected dots keep x, rebuild 24 of 106) |
| Help button and text | yes, opens | no; own About text | NO |
| Typed boxes (noise, number, phase, inclination, longitude, star mass, planet mass, semimajor axis, ecc) | typeable | sliders only | NO |
| Preset 7 planet mass | slider rounds 10.35 to 10.4 and model reads 10.4 | shows 10.4, computes with 10.35 | NO, 0.5% in amplitude (code) |
| Presets, spectral table, temperature coefficients | script: 7/7, 37/37, 49/49 | | yes |
| Ranges, steps, start values, log/linear | | | yes |
| Reset (also while running, with measurements, multi) | | | yes |
| Set button enable/disable, view drag (single and multi), phase cursor drag, plot drag, crosshairs, period | | | yes |

Model: luminosity, temperature, radius, spectral type, period, K, centre velocity, axis margin, curve steps, noise (polar Gaussian), Kepler tolerance, dot size, y tick rule: same (own.txt vs js). Differences only the measurement phase list and preset rounding above.
Text: Help window (static text 11, 4 paragraphs) visible in Original; rebuild has a different About text, no Help.
Running check: start, help, multi on + view drag, speed min + run, reset, cursor/plot drag, crosshairs, typed mass 0.0123 and inclination 30, measurements, preset 7 (2070 days both), incl 89 dot positions.
Doubts: Original animation reads the 3-digit phase box value each frame, so very slow speeds are quantised (at the minimum it ran 0.025 in about 3 s, rebuild 0.03; not counted). Rebuild About mentions 51 Pegasi b, which is not among the presets.

### Extrasolar Planet Radial Velocity Demonstrator (`radialvelocitydemo`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Button | start/pause animation, stopped at start, resumes | same (+ HTML button) | yes |
| Speed | animRate 0.04 deg/ms (9 s/orbit), fixed | same start; slider 0.01-0.12 | adds |
| Direction | bodiesMC rotation increases (clockwise), star starts at left | same | yes |
| Line shift | sin(rot)*20 px, + = red | same | yes |
| Lines | 10 lines at x 207,227,255,307,328,337,357,377,387,397 | same positions | yes |
| Telescope, orbits, plate, title, "doppler shift greatly exaggerated" | present | present | yes |
| Reset / help / inputs / drag | none | none | yes |

Model: own.txt root; rebuild shift(), loop.
Running check: orig c1_run/c1_p1..p3 (orig), rebuild c1_n_run/c1_n_run2/c1_n_p + readouts: same motion, shift sense, pause holds position.
Doubts: none.

## Formula calculators

### Center of Mass Simulator (`center-of-mass`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| masses | 1–10, step 0.1, start 7 and 3, typed | 0.5–15, step 0.1, no typing | no |
| separation | 1–20, step 0.1, start 10, typed | 2–16, step 0.1, no typing | no |
| size of the balls | mass to the power 0.37 (2.3 times from mass 1 to 10) | 8 + 4 × cube root of the mass (1.4 times) | no |
| grid | one unit per square, changes with the separation | decoration | no |
| keep the centre of mass fixed | on at the start | same | yes |

Running check: start, typed masses, centre of mass not fixed.

### Eccentricity Demonstrator (`ellipsedemo`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| a slider | 40-100 (setRange(40,100)), integer, start 80, typed | 40-110, step 1, start 80, not typed | NO (max, typing) |
| c slider | 0 to a-1 (cSlider.setRange(0,r1-1)), integer, start 60, typed | 0-110 clamped to <= a, start 60, not typed | NO (c=a allowed, e=1.000, ellipse collapses to line) |
| fraction e = c/a, 3 dec | yes | yes (l.~190) | yes |
| ellipse, 2 foci x, c and a arrows | yes, scales with a (1 px/unit) | yes (2.6 px/unit) | yes |
| dragging | none | string point (add) | add |
| reset/help | none | none | yes |

Model: update(): a=aSlider, c=cSlider, e=c/a, b=a*sqrt(1-e^2). Rebuild b=sqrt(a^2-c^2) same.
Running check: typed a=150 -> 100, c=100 -> 99, e .990; a=10 -> 40; c=0. Rebuild a=110, c=110 -> e=1.000 (a=80 readouts).

### Flux Simulator (`flux-inverse-square`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| bulb power (x2) | dial, only 20,25,50,100,400,500; start 25 W; drag the knob | slider 20-500 step 5, start 100 W; drawn dial not draggable | NO |
| detector (x2) | drag, continuous 1-5 (step 0.01), both start R=1 | drag/slider step 0.1 (drag continuous but shown 1 dec); B starts R=2 | NO |
| flux | P/(4 pi R^2), rounded 3 dec (trailing zeros dropped) | P/(16 pi R^2), toFixed(3) | NO (4x too small) |
| R label | 2 decimals max | 1 decimal | NO |
| bulb look | yellow overlay alpha 100/90/80/70/60/50 for 20..500 W (paler at high power) | glow grows with power | differs |
| reset/help | none | none | yes |

Model: calcI: r = x*0.01+1; I = w/(12.566*r^2) (own init79). Rebuild flux() l.~40 = power/(16*pi*R^2). Start: mySwitch watts=25 (builder read 1.989 as 100W/16pi).
Running: orig 500 W R=1 -> 39.789; 400 W R=3.7 -> 2.325; 20 W -> 1.592; R=1.45 -> 0.757. Rebuild start 100 W R=1 -> 1.989.

### Newton's Law of Gravity Calculator (`gravcalc`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| M1,M2 | log 9.11e-31..1.15e42, 3 sig, typed box | 1e-31..1e42, continuous, not typed | NO |
| R | log 1e-15..8.8e26, 3 sig, typed | 1e-15..1e23 | NO |
| bar click / arrow keys | one step | jumps to clicked place; no keys | NO |
| start | .102, 5.97e24, 6.37e6 | same | yes |
| reset button | yes (also clears memory) | none | NO |
| G, F, a1, a2 | 6.67e-11, 3 sig, plain at 10^0 | same | yes |
| equation | F21=F12=GM1M2/R^2, units in substitution, "= x kg m s^-2 = x N" | "F =", no units, only N | NO |
| mass landmarks (specialMasses) | 13: electron 9.11e-31, proton 1.67e-27, apple .102, 1kg, person 72, large mountain 1e15, large asteroid 1e18, Moon 7.35e22, Mars 6.42e23, Earth 5.97e24, Jupiter 1.9e27, Sun 1.99e30, Milky Way 1.15e42 | 17: adds virus, dust, raindrop, car, Uranus; no Mars; person 70, asteroid 9.4e20, Sun 1.989e30, MW 2e41, electron 9.109e-31, proton 1.673e-27 | NO |
| dist landmarks | 12: proton 1e-15, atom 1e-10, 1m, social spacing 2, Earth 6.37e6, Moon 3.84e8, Mars 5.7e10, Sun 1.5e11, Jupiter 5.9e11, nearest star 4.1e16, MW radius 4.7e20, universe 4.4e26 | 13: proton 1.7e-15, sand, person 1.8, AU 1.496e11, Pluto 5.9e12, 1 ly, star 4e16, across MW 9.5e20, Andromeda 2.4e22; no Mars/Jupiter/universe | NO |
| landmark icon click | sets exact value | not clickable | NO |
| name above handle | only when value equals a landmark | always nearest (claims e.g. "small apple" for 2x) | NO |
| multipliers | disabled at limits | clamp | minor |
| memory | store adds column (up to 3, then wraps), table of M1 M2 R F a1 a2 + current, show/hide toggles table, store disabled until change, clear empties | one case; only F shown in a readout; "show" loads values back into the calculator | NO |

Running: o_tab (two stored columns), o_bar (one step, name hidden), o_max (typed 1e50 -> 1.15e42, x2 x3 greyed); n_max.

### Parallax Calculator (`parallaxdiag`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| 3 typed boxes (arcsec, pc, ly), digits and dot only | yes, start text 1, 1, 3.26 (EditText ids 30,24,26) | number boxes in sidebar, start same | yes |
| digits of results | toSigDigits 3 everywhere | boxes 4 sig (3.333, 10.87); canvas 3 | NO |
| empty / 0 input | others show '...'; pc=0 -> ly 0; click '...' clears | ignored, old values stay | NO |
| formulas | pc=1/pi, ly=3.26*pc, arcsec=3.26/ly | same | yes |
| diagram | static: ONE sight line from bottom of orbit (Earth) through star to sphere, horizontal Sun-star line, 1 AU is the vertical radius, pi angle arcs between the two lines both sides, displacement brace spans angle pi, d brace to star | TWO sight lines (top and bottom of orbit), pi boxes on the axis with no angle marked, displacement spans both lines (2 pi), 1 AU bracket outside orbit, d brace floats; star moves with pi (add) | NO |
| texts | orbit, 1 AU, d, star, not to scale, displacement, notes | same | yes |
| reset/help/drag | none | none; slider and star presets (add) | yes |

Running: rebuild 0.3 -> 3.333/10.87 boxes. Original boxes render blank in the emulator even after typing: box behaviour taken from code (own.txt root).
Doubt: redo vs small fix hinges on the diagram (one static drawing to redraw).

### Small-Angle Approximation Demonstrator (`small-angle`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| distance | 20-60, 1 dec, start 40 (onReset overrides initValue 50), typed (max 5 chars) | 20-60 step .1 start 40, not typed | typing NO |
| diameter | 1-3, 1 dec, start 2, typed | same, not typed | typing NO |
| presets 20..60, 1..3 | ease 300 ms cubic | same (Hermite = clamped spline) | yes |
| ball drag | yes, cancels ease | yes | yes |
| formula | 206265*d/D toFixed(1) | same | yes |
| picture | observer, ball 14.73 px/unit, tangents, arc r200, alpha | same | yes |
| reset | 40, 2 | same | yes |
| bar click | one step toward mouse (slider v6) | HTML slider jumps (shared control) | not counted |

Running: typed 23.7 + button 3 -> 26109.5 both; 30 -> 20626.5 both; reset 10313.3 both; ball drag both (the emulator stops at 90% of the drag path: 51.6 vs rebuild 54.7).

### Stellar Luminosity Calculator (`stellarlum`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| spectral slider | O0..M9, step 1, start G2 | same | yes |
| radius slider | log 0.01-100 R_sun, 101 integer steps (parseInt(0.0001)=0), start 1 | log, 0.001 decades, same range | yes (finer) |
| temperature | main-sequence table (init16 spectralTypesAndTemps.v), linear interp; floor to 1 K | log interp of 8 anchors [42000,30000,9900,7400,5990,5240,3850,2500]; rounded 10 K | NO |
| O0 / O5 / B5 / A0 / F0 / M9 T | 54800/42800/15400/9480/7020/2310 | 42000/35500/17230/9900/7400/2610 | NO |
| L solar | uses radius rounded to shown digits (sradius), >1000 or <0.01 3 sig; >10 1 dec; >0.1 2 dec; else 3 dec | exact R; >=1e4 or <0.01 sci; <10 2 dec; <1000 1 dec; 1000-9999 comma | NO |
| R digits below 0.1 | 2 dec (0.01) | 3 dec (0.010) | NO |
| R_sun m | 6.96e8 | 6.957e8 | tiny |
| star diameter | 2*sliderpos+2 px (2..202, linear in log R; box 220) | 2*52*R^0.3, clamp radius 6..132 (26..264 in box 300) | NO |
| star colour | getColorFromTemp(table T) | different formula, similar | ~ |
| reset/help/drag | none | none | yes |

Running: o_min O0 54800 K 7.81e+3; o_max M9 2310 K 0.025; o_r M9 R0.03 2.22e-5; rebuild O0 42000 K (R=100 2.69e7); M9 2610 K.

### Distance Modulus Explorer (`stellarmag`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| m slider | range follows lock: lock M: M-5..M+10 (start 0..15); lock d: mu-8..mu+18; (lock m, disabled -13..28); 1 dec; start 5 | fixed -2..20, step .1, start 5 | NO |
| M slider | -8..18; lock m: m-10..m+5; start 5 | -10..20 | NO |
| d slider | log 1..1000 pc, integer, start 1 | log 1..100000, shows 1 dec <10 and kpc >=1000; start 10 | NO |
| lock | radios, start Lock M, locked slider greyed | select, same | yes |
| equation | "m - M = x" 1 dec trimmed, negative M in brackets; "= -5 + 5 log10 d pc (ly ly)" whole numbers | 1 dec fixed, modulus 2 dec, no brackets; ly kly/1 dec | NO |
| diagram | 0..1000 pc (140 px per decade), ticks 10,100,1000, arc at 10 pc; star DRAGGABLE (sets d unless lock d) | to 100 kpc, ticks 10..10k; no drag; no arc | NO |
| star look | size/opacity follow M (changeStar) | opacity follows m | NO |
| help | ? button opens instructions | none | NO |
| reset | none | none | yes |

Edge: rebuild clamps break the law: m=-2, M=5 -> d=1, m-M=-7 vs -5+5log1=-5.
Running: o_d (d=77 m 9.4), o_star2 (star drag -> d 47), o_lockd, o_lockm ranges.

### Stellar Velocity Calculator (`stellarvel`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| wavelength | 655-657, step .01, start 656.5 | same | yes |
| proper motion | 0-10, step .01, start 10 | step 0.1 | NO |
| distance | 1-10, step .01, start 10; star on line also DRAGGABLE | step 0.1, no drag | NO |
| formulas | vT=round(474*mu*d)/100; vR=c=300000,656.3; vS=hypot, 2 dec | same | yes |
| number format | no trailing zeros (474, 536.5) | 2 dec (474.00) | minor |
| v_R colour | red if >=0, blue (0x3399FF) if negative (label, value, arrow) | always red | NO |
| equation | vR = c dlambda/lambda = c (lambda-lambda_Ha)/lambda_Ha | c(lambda-656.3)/656.3 only; no delta-lambda form | NO |
| arrows | vT scaled 140/474 per km/s, vR 80/914 (different scales) | same scale 0.14 px both | differs (arrow angle) |
| reset/help | none | none | yes |

Running: o_blue (d=4.86 by dragging star, -484.53 blue), n_blue (red -502.82, drag did nothing).

## Plot and spectrum explorers

### Blackbody Curves and Filters Explorer (`blackbody`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| temperature | slider 3000-25000 log, 3 sig digits, start 6000, typed field | same range/start/snap, slider 0..1 step 0.001, box drawn on canvas is not typable | typing; 174 of 851 possible values (7000, 8000, 5770 K) not reachable |
| add/remove curve | 1-5, colours red, green, ... | same | yes |
| highlight area, indicate peak | off | off | yes |
| list | temp, peak nm 1 dec, area 3 sig W/m2; click selects; hover outline | same | yes |
| filters tab | U B V R mags 2 dec, colour index combos, bar graph, profiles | same | yes |
| vertical scale | lock / all (start) / selected | same | yes |
| rightmost limit | 1000-5000 linear 2 sig | same snap | yes |
| reset | all to start | same | yes |
| help | Help window text (spectrum, rainbow = visible part, panels) | only own About text | no |

Model: A, B, Wien 0.0028977682864295084, sigma 5.669e-8, maxBrightness/0.9, magnitude constant, bar factors 101.6/70.45/47.7/60.65: identical. Filter tables U157 B155 V173 R409 compared by script (plot1_bb.py): equal to 5e-7, offsets equal.
Running: add curve, 12300 K, peak, area, filters tab (o_a/n_a, o_f/n_f2: same axes, peak 235.6 nm, U1.67 B1.87 V2.02 R2.09); lock + limit 2800/3000 rescales in both; reset.
Doubts: none of weight (the diagonal line in Ruffle's highlight fill is a renderer artefact).

### Daylight Hours Explorer (`daylighthoursexplorer`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| latitude | -90..90, 0.1, start 41, typed box | same range/step/start; canvas field drawn but not typeable; sidebar range | typing NO |
| day of year | 0..364 wraps, start doy 121 (May 2) | same, wraps (canvas), sidebar mirrors | yes |
| checkboxes avg (off) / point (on) | same | same | yes |
| draggable point, 4 clickable season labels, globe drag | yes | yes (hit/pointer code l.~480-560) | yes |
| reset | avg off, point on, globe view 140/0, lat 41, doy 121 | reset() same | yes |
| help | window: graph/sliders/globe explanation, "You can drag the globe to change the perspective", equinox/solstice dates vary (Mar 20, Jun 21, Sep 22, Dec 21) | no help; page lead + about give the first part only | NO |

Model: declination series, offsets -0.3, event days, month table, daylight formula, pole cases, globe arcs, shading: compared term by term (own.txt DaylightHoursPlotClass / ExplorerClass vs js l.60-90, 190-200, buildCurve) same.
Running check: 41 start, 75 N with average, -90, season label click (Jun 21, 15.0 h), globe drag, reset: same pictures.
Doubts: none.

### Earth Orbit Plot (`earthorbitplot`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| curve, GM 6.673e-11*5.97e24, R 6378 km–450000 km, log x, linear y, 5% margin, ticks | own.txt EarthOrbitPlot | js l.70-110 | yes |
| five marks 6378, 6730, 26600, 42164, 384000 km | red dots, no names until hover | dots + names | adds |
| hover card per mark (within ~14 px): name, picture (cannon over Earth, ISS photo, Moon photo; GPS/geo text only), R, P, V | yes, card seen by drag | none; only dot + name; hover gives values at the cursor's column, not the mark's exact | NO |
| hover elsewhere: black dot at nearest curve point with R, P, V (3 sig figs) within 100 px of curve | yes | dashed probe at cursor x anywhere in plot + sidebar values | close |
| formula box on plot: P² = 4π²R³/(G M_E), V = sqrt(G M_E/R) | yes, always visible | none on the plot; About text gives P = 2π√(R³/GM), v = √(GM/R) | NO |
| Moon period | static card text 27.3 days (statictext id 23) | computed 27.4 days (run) | NO |
| checkboxes x/y log | hidden (visible=false) | shown | adds |
| reset/help/about | allowReset false, no help/about | Reset button | adds |
| keys | only component key code on hidden checkboxes; none for learner | — | yes |

Note: Ruffle's toPrecision truncates (shows 42100 km, 11.9 hours, 6370 km); real Flash rounds, so not counted. Geo card says "Geostationary Satellites", rebuild "Geosynchronous".
Doubts: whether Newton's cannon picture is animated (two shots 0.9 s apart look identical).

### Eclipse Table (`eclipsetable`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| tables | 68 solar, 70 lunar rows | script compare: 70/70 lunar identical; solar differ only in 5 spelling fixes (Libia, Malymar, Antarctca, Columbia, Scandanavia) | yes |
| type codes | solar Total/Annular/Hybrid/Partial; lunar Total/Penumbral/Partial | same | yes |
| grid, year/month labels, credit | yes | same | yes |
| hover | roll over icon: glow + panel (title, type, saros, duration, visibility), placed by quadrant; no click | same, plus tap pins | yes |
| controls/start/reset | none | two filters (on), season shading (off) | adds |

Running check: hovered Feb 5 2000 solar and Dec 20 2029 lunar in both: same text. Lunar panel is greenish in Original, blue in rebuild (colour only).
Doubts: none.

### EM Spectrum Module (`em-spectrum`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Handle drag | 101..701 px (1e-17..1e7 m), start 526 (1 m) | same | yes |
| Readouts wavelength/frequency/energy 3 decimals, exponent | yes | yes | yes |
| Band names and limits, 7 picture sets, captions | yes | same; caption 6c completed (Original stops at "False color image of the") | correction |
| Blackbody colour swatch | getColorFromTemp(0.002898/w) | same coefficients | yes |
| Reset | none | none | yes |

Model: own.txt enterFrame vs em-spectrum.js wavelength()/update(): identical; c=3e8, h=6.6e-34.
Running check: same drags both, gamma/X/UV/visible/NIR/IR/microwave/radio/max: identical values and pictures (o_*/n_*).
Extras: band buttons, sidebar slider, press on bar, translated text.

### Light and Filters Simulator (`filters`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| wavelength window | 250-950 nm, 5 nm steps | 300-900 | no |
| U,B,V,R | tables x maxTransmittance .8404 .301 .6235 .7407; >=50% of peak 289-388, 387-473, 497-582, 557-712 | gaussians 365/66/.55 445/94/.65 551/88/.80 658/138/.75 | no |
| atmosphere | table (.50 at 400, .73 at 550, .20 at 760, .74 at 820) | formula (.91, .92, .27, .14) | no |
| blackbody T | 2000-25000 log 3 sig, typed | linear step 100 | no |
| bell-shaped | peak 250-950 start 600 typed; spread 5-400 start 50 | 'gaussian' peak 300-900 start 550; width 5-200 start 60 | no |
| piecewise source | flat 0.5 start; drag points, click line to add, delete+click remove, reset button, instructions | freehand painting, bump start, no reset | no |
| rack | drag from list; drag between pegs; drag away removes; name under filter | drag from list, click slot empties/fills; no moving | no |
| atmosphere note | own text; UBVR note hidden for custom | always UBVR note | no |
| open instructions | button, 'Using Filters' callouts | one-line hint | partly |
| custom | max 9, name editable, piecewise/gaussian | unlimited, name fixed (type/draw departures agreed) | name, cap |
| reset | title bar | none | no |
| help | help window | own About | no |
| sun | 5 nm samples of solarData | 121 values 300-900 equal exactly (plot1_f.py), lacks 250-295, 905-950 | window |
| swatch colour | 380-825 nm, 5 nm matching table | fitted curves, other matrix; close at start | small |

Running: o_vb (V+B: black) vs n_vb (dark green, 1.1% transmitted); o_atm/n_gauss atmosphere shapes; o_gauss 600 nm; o_piece.

### Planet Formation Temperatures Plot (`formationtemps`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| temperature | 35–1520 K, log, integer (every K by typing or bar click), start 600, typed | log range input of 2000 steps: 431 integers unreachable (e.g. 559, 574, 586, 680, 1200); not typed | NO |
| line through 600 K@1 AU and 175 K@5.203, planet distances, sizes, findDist 2 decimals | graphClass | js same | yes |
| condensation list (9 labels), solid/gas line, linear overlay | layoutClass | same; compared pictures at 35,175,1520 K | yes |
| hover planet: "T K / d AU"; hover ring: same for ring | yes | yes, plus planet name | yes |
| reset/help | none (only about) | none | yes |

Running check: typed 175/1520/35 vs set in rebuild: same ring position, line, readouts.
Doubts: none.

### Full Moon Declination Simulator (`fullmoondec`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| day cursor drag, wraps, continuous; start day 45 | root frame script | same (whole days); also click on plot and slider | yes |
| plot curve (78.5), ±7° band, ±40°, months | MoonDecPlotClass | same | yes |
| sphere: sun/full moon (78), sidereal time ra+12, band 23.4 ±5.1, circles, axis, size 300, min viewer altitude 7, drag, view 200/20 | MoonDecDemoClass | same | yes |
| reset | view + day 45 | "Reset the view": view + day 45 (not the added latitude) | yes |
| readouts | none | date, two declinations, altitude | adds |
| latitude | fixed default | slider -90..90, start 41 | adds |

Running check: cursor to June, sphere drag two ways including to low view, wrap past right end, reset (o_a..o_reset / n_a..n_reset): same pictures (June pair differs only by the tool's last drag step).
Doubts: none.

### Galactic Redshift Simulator (`galacticredshift`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| z slider | 0–1, step 0.01, start 0, typed box (ProtoSimpleSlider, setValueRange(0,1)); typing 2.5 gives 1.00 | 0–2.5, step 0.01, start 0, not typed | NO |
| filter button | "show filter details"/"hide", start hidden, 0.2 s fade | checkbox, start off | yes |
| reset (title bar) | z=0 AND hides filters | "reset" sets z=0 only; filter box stays ticked (list after press: value true) | NO |
| spectrum data | measured table 120–980 nm every 0.2 nm (constructor _data) | synthetic continuum + 11 Gaussian lines + noise (js l.55-86) | NO |
| filters U B V R | measured transmission tables (U 275–431, B 361–515, V 477–649, R 537–945 nm) | symmetric Gaussians 365/70, 445/100, 551/96, 658/165 | NO |
| bar chart | height = (ln(integral) - 1)/3.8 (logarithmic); z=0 px U37 B48 V53 R63; z=0.5 U8 B25 V38 R58 | linear, relative to R at z=0; z=0 U11 B33 V38 R61; z=0.5 U2 B6 V15 R52 | NO |
| visible spectrum bar | 400–700 nm, observed intensity normalised to brightest, absorption lines clearly visible | 380–700 nm, 1.3×flux, lines hardly visible, red end saturated | NO |
| plot axes | 250–950, labels 300–900, flux top 1.05 | same range, top 1.0 | yes |
| formula z=(obs-em)/em | shown | shown, plus current value | yes (adds) |
| redshift offset | +0.000684 added to z internally | none | invisible |
| texts | two paragraphs (redshift/infrared/expansion; filters) | about box says the same | yes |
| mouse/keys | slider drag, bar click steps 0.01, Enter in box; graph mouse-move computes wavelength but shows nothing | slider only | ok |

Running check: orig and rebuild at filters on, z=0 and 0.5, orig max, reset both. Curve shapes plainly differ: e.g. the 4000 Å step sits at ~400 nm with a jagged slope up to 580 nm in the Original; the rebuild steps at ~400–440 and is flat from 440; rebuild falls off far faster/slower at the red end.
Doubts: none.

### Gas Retention Plot (`gasRetentionPlot`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| temperature | 30-1000 log 2 sig, 70, typed | same range, not rounded in model, no typing | rounding/typing |
| density | 0.3-7 log 2 sig, 5, typed | same, unrounded | rounding/typing |
| radius | 300-150000 log 3 sig, start 600 after on-load reset, typed | same | rounding/typing |
| gases 9 / masses / colours; groups 3 off; objects 13 | | equal (masses to 4 dec) | yes |
| snap | dot takes planet radius and density (Earth: 6380 km, 5.5, 6.0e24 kg), planet label turns red | keeps current density (6700 km, 5.0, 6.3e24 kg); red name never shows: sim.js slider set() calls on() -> unsnap() in syncSliders | no |
| distance line at shown 100 K | 7.8 AU | 7.6 AU | no |
| reset | all off, 600/5/70 | same | yes |
| help | Help window | own About (6x/10x), no checkbox/dot/dashed line explanation | help |

Running: o_earth2 vs n_earth + readouts; o_t100 vs set temperature (7.8/7.6); o_r781 (1.0x10^22, 1.3) matches rebuild 782 km.
Doubts: Ruffle draws the 6x-10x gas band flat; rebuild fades it, which is what the code asks for. Mass within 0.5% of a power of ten would read "10.0x10^n" in rebuild (not run).

### Hertzsprung-Russell Diagram Explorer (`hr-diagram`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| star lists (144 bright, 119 nearby, 5 both) | | equal by script, type and magnitude | yes |
| fit constants, colour, radius and digits, slider ranges/rounding, start values | | equal | yes |
| x/y scale options, labels, overlays, isoradius, instability strip, star groups and colours | | equal | yes |
| temperature, luminosity typed boxes | typed | drawn boxes not typable | typing |
| red x while dragged/pressed | stays at pointer (click 592 px: x at 592, reads 10000) | jumps to rounded value (597) | small |
| Help | 4-paragraph window incl. star counts and sources | own shorter About | help |
| Reset | all to start | same | yes |

Doubts: the cross offset is a few pixels at most (largest where 2-digit steps are wide, e.g. 10000-11000 K).

### Milky Way Habitability Explorer (`milkyWayHabitability`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| radius 1.2..22 kpc, start 18, continuous drag of either cursor | yes | yes (+slider 0.1, ring drag, click to jump) | yes |
| ring 19 px/kpc, cursors 14.7 px/kpc, rollover thicker | yes | yes | yes |
| two graphs, curves, ticks 0-20, axis labels, descriptions, Sun, credit | yes | yes | yes |
| Reset (title bar) -> 18 | yes | button | yes |
| About | leftover hydrogen-atom text | new relevant text | fault corrected |

Model: setRadius clamp (own.txt sprite64), MilkyWayComponent scale 19, plot scale 14.7; js lines equal.
Running: orig drag to ~6.4, max 22, min 1.2, reset; rebuild same (n_a,n_lo, readouts 22.0/1.2/18.0).

### Milky Way Rotational Velocity (`milkywayrotationalvelocity`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| curve | 17 quadratic segments, start 7.75,0 | same numbers | yes |
| drag + snap | clamp y<=-100, x>=10, ends pinned, first segment solved in y | snap() same | yes |
| start | x=100 px (8.0 kpc, 233 km/s, 1.01e11) | same | yes |
| equation box | (v to 3 sig figs, r 1 decimal), M 3 sig figs x10^n, G 4.298675e-6 | same, G 4.29868e-6 | yes |
| galaxy disc 8.36 px/kpc, Sun dot, credit, axes, labels | yes | same | yes |
| reset/help | none | none | yes |

Running check: far end (39.1 kpc, 292, 7.75e11) and near centre (0.8 kpc, 120, 2.63e9) equal; start equal.
Note: Ruffle places the "x10^11 Msun" at the left of the box; real Flash puts it after the number (code), not counted.
Doubts: none.

### Ecliptic Simulator (`seasonsim`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Month, day lists, start January 1 (day 287) | yes | yes | yes |
| Month change | day goes back to 1 (createDateMenu _currDate=1) | keeps day (May 15 -> June 15) | no |
| Date change while animating | animate=false, Sun at chosen date, Animate shown | animation continues | no |
| Date change after/while animating | month box + day box used | month/date variables overwritten by animation (setDay): day 10 with box January gave March 10; Feb chosen after April 6 gave February 6 | no |
| Animate/Stop/Reset | Stop then Reset button -> back to starting date; Animate starts from starting date | Stop/Animate toggle, resumes; no Reset | no |
| View globe (inside start) | toggle | list | yes |
| Speed | 0.0002*58.1 days/ms = 11.6/s | same | yes |
| RA ticks, dec labels, date label, curve | yes | yes | yes |
| Text fields/keyboard | only the two combo boxes, non editable | selects | yes |

Model: findDayFrom identical. findYFor: Original changes rate at day 186 (jump -1.0 deg to 0; ends at -2.8 deg at day 365, Sun off the drawn curve); rebuild continuous = correction. findMonthFrom: day 225 (Oct 31) labelled "November 31" in Original (r2<225 strict), rebuild says October 31 = correction.
Running: o_open,o_an2,o_stop (Reset shown),o_rst (January 1),o_out; n_jun, n_out, text log (sea.json).
Extras: declination, RA, season readouts.

### Solar System Properties Explorer (`solarsystemproperties`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| 6 property radios (rotation hidden), default semi-major axis | yes | list | yes |
| 3 group checks, all on | yes | yes | yes |
| data arrays (7x9, rotation hidden) | own.txt histoClass | js DATA | yes (6 shown) |
| axis: log if spread>70, good high/low, ticks, bar widths | yes | same | yes |
| colour legend dots beside the group checks | yes | none | no |
| hover shows value, bar loses colour | yes (incl. zero-height bars via outline, from code) | works; zero bars unhittable (y must equal 402.65 exactly) | no for Mercury/Venus moons |
| Reset (title bar) | yes | none | no |

About text in Original is leftover hydrogen text.
Running: satellites, mass, none-checked, reset. Rebuild hover shows 39.5 via dispatched event.
Doubts: the see tool does not trigger rollovers in the Original (also not in milkyWay cursor), so Original hover and the zero-bar case rest on the code.

### Spectrum Explorer (`spectrum010`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Spectrum radios Continuous(start)/Emission/Absorption | yes | list, same | yes |
| Luminosity I/III/V(start) | disabled unless Absorption | always enabled | no |
| 6 element checks, all off | disabled in Continuous | always enabled | no |
| Spectral type slider 0-70 (70 shows M9 and draws no lines: fault), start 42, no typing | hidden unless Absorption | 0-69, always shown | no |
| Temperature | only Absorption, floor, class table | also Emission, 3 sig, one polynomial | no |
| Strip | 395-705 nm, labels 400/700 at ends | 380-720, ticks every 50 | differs |
| Reset | none | added | adds |

Model: line lists and six strength ramps identical (own.txt createLineArrays/createArrays; js 87-112). Line width 3/2/1 for V/III/I both.
Emission: own.txt createArrays pushes alpha 100 when emission_radio true; rebuild (js ~250) fades by ramp(type). 
Draw threshold: drawColorSet draws only alpha>10; rebuild a>0.
Temperature: getTempFromSpectralType tables V/III/I (III uses V below F-end, i.e. type<40) vs rebuild logTempFromType (no class). G2: V 5830/III 5550/I 5156 vs 5840 all. O0 V 54800 vs 50200; A0 V 9480 vs 10100; M5 V 3030 vs 3080.
Minor: Original truncates wavelength to integer and clamps to 400/700 outside 395-705 (706.5, 393.3); rebuild true positions (correction).
Running check: orig o_abs2 (He+H G2 absorption: He lines at 0? visible), o_emis (He+H: all lines full strength, 8 lines) vs n_emis (He nothing, H dim). o_i_g2 5156 K vs rebuild readout 5840 K for class I.

## Measurement and fitting tools

### Blink Comparator Simulator (`blinkcomparatorsimulator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| rate slider | 1..10 step 0.1 start 5, no value shown; interval ms = 50+950*(1-log10 v) (1000 ms..50 ms, start 336 ms) | 0.5..8 Hz step 0.5 start 2 (500 ms; 2000..125 ms) | no |
| observations list | multi-select, add button, double-click adds; first row preselected; queued rows disabled; header click sorts asc/desc; scrollbar draggable; arrow keys | click adds; no sort; wheel only; no keys | no |
| queue | click selects, double-click shows that frame; remove button (multi-select); header sorts (changes blink order) | click removes; cannot jump to a frame | no |
| after add | shows the newly added frame (displayedItemQueueIndex = length-1) | keeps showing first (n_b: 1.7691 vs m_b: 1.9812) | no |
| < > blink | enabled only with 2+ queued | always | minor |
| epoch label | String(number): 2.768, 21.827 | toFixed(4): 2.7680 (20 of 113 differ) | no |
| crosshairs checkbox | start on; crosshair + x:, y: at cursor over shown frame | crosshair; x,y in sidebar | yes |
| data | settings.xml | _vspdata.js: 26 stars 0 diffs, 113 observations 0 diffs, same order | yes |
| invert, Queue all/tenth, Empty, Reset | none | present | adds |

Model: noise generator, chunk shuffle, AiryDisc, Gamma 1.8, saturation 3, Fourier sum, eclipsing binary TW Cas (own.txt StarField/PulsatingStar/EclipsingBinary; _starfield.js, _vspdata.js) all match term by term. Variable presets MT_Tel, del_Cep, PZ_Aql, RR_Leo, TW_Cas compared by eye.
Text: titles and labels only; "queue is empty" vs "double-click an observation to queue it". No help.
Running: m_a..m_sort2 (orig), n_b, n_c (new); frame at 1.7691 has the same stars at the same places. Sort confirmed (m_sort2 descending).
Doubts: the x/y cursor marker did not appear in Ruffle (code and placed fields say it does in Flash).

### HR Diagram Star Cluster Fitting Explorer (`clusterFittingExplorer`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| cluster list | select cluster + 8 (chi Persei first) | same order | yes |
| horizontal bar checkbox | off | off | yes |
| reset | clears bar checkbox, bar pos, list, shift, both fields (onReset) | "Reset the fit" (l.425-431) does not clear the checkbox | NO |
| m, M fields | typed, restrict 0-9.+- | number inputs | yes |
| modulus output | raw number (5.6, 26) | toFixed(2) (5.60, 26.00) (l.465) | NO |
| distance output | 3 sig; >100000 or <0.001 in x10^n pc (sprite209) | >100000 as Mpc; <0.001 plain (l.468) | NO |
| equation "m - M = -5 + 5 log10 d" at calculator | drawn, filled with values | two separate readouts; equation only in About (other form) | minor |
| drag plot | -10..20, stars follow | same | yes |
| bar drag | whole barMC incl. both value boxes | only line inside plot (l.487-491) | NO |
| bar readouts | 1 decimal, start 3.5 | same | yes |
| axes, main sequence, dots | | | yes |

Model: 8 data tables 2359 stars compared by script: 0 diffs. getTypeFromBV/getLogTempFromType/getBC/logLum V coefficients and breaks identical (script). M=4.75-2.51189L, axes logTemp 3.397939..4.3013 reversed, logL -5..6 same.
Text: no help. Hydrogen-atom text in statictext is leftover (no help button). About is credits.
Running: o_after/n_after, o_bar/n_bar, o_calc1/o_calc2 vs readouts (132 pc both; 1.58x10^6 pc vs 1.58 Mpc), o_reset (bar off) vs n_reset (bar still on), o_valdrag (dragging the value box moves bar 3.5 -> -1.3; rebuild stays 3.5).

### Parallax Explorer (`parallax`): small fix

| Item | Original | Rebuild (parallax.js) | Same? |
|---|---|---|---|
| boat in Observer's View, presets B and C | stays visible: onPresetSelected calls only mapMC.setBoatVisibility | hidden: l.174 if (showBoat) | NO |
| error slider | 0..10, 0.1, typed box; presets 0/3/5, locked in B, C | same values/lock, no typing | typing |
| presets A/B/C | obs 200/300/100, boat (395,190)/(220,220)/(180,150), spots 100,130 | same | yes |
| measurement model | error = 2 sigma Gaussian cut at 2, wedge ±e, length 1000 | same (l.89-96) | yes |
| observer drag 18..442, snaps in C, hover arrows; ruler 20..412 | | same | yes |
| view strip 429.718 px/rad, boat y 85+10z, scale 100..130 % | | same | yes |
| clear, take, ruler off on preset, reset to A | | same | yes |
| start: error 0, A | | same | yes |

Text: only scale note and labels; no help (hydrogen text leftover).
Running: o_a/n_a (error 2.5, ruler moved, measurement), o_b/n_b, o_c2/n_cm, o_areset/n_areset.

### Photometry Simulator (`photometrysimulator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| stars / noise / psf / apertures | 25 stars, 2318/426, sat 3, Airy 4, seed 1, radii 5/10, 23x23 zoom at 8x | same (script: 0 of 25 differ) | yes |
| aperture drag | grab anywhere on disc, offset kept | centre jumps to pointer (same drag from (214,250) to (137,330): 119,268 -> f1 331.15 vs 123,268 -> f1 -221349.48) | no |
| aperture keys | arrows nudge focused aperture 1 px (m_e: 191,188) | none on canvas; x/y sliders (adds) | no (sliders partly cover) |
| zoom window | hover sets pixel (x,y,counts popup, int truncation; "..." off field); arrows move pixel | hover only, sidebar readout, Math.round, "—" off field, no arrows | no |
| labels checkbox | off, "1"/"2" | same | yes |
| calculation | f1,f2 2 decimals; dm 2 decimals or "..." | same, "—" | yes |
| start | (196,188), (86,38) | same; numbers identical 192936/544482/183884/543626 | yes |
| reset / invert | none | present | adds |

Model: flux = disc - n*ring average; dm = -2.5 log10(f1/f2); own.txt updateAperture = rebuild measure().
Running: m_a vs n_a (apertures at 119,268 and 280,262): all numbers identical, dm 7.61. Pixel popup did not show in Ruffle.

### Registration Simulator (`registrationsimulator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| x/y offset of frames 2,3 | typed boxes; clamp -40..40 for typing, drag, keys (positionBuffer -10; m_b 40,40; m_c -60 -> -40) | sliders -60..60, no typing (n_c 60,60) | no |
| start | (25,-35), (-27,10), only 1 shown and on top | same | yes |
| showing a frame | makes it on top (m_a) | on top stays (n_a: frame 2 under frame 1) | no |
| hiding the top frame | next visible becomes top | select still says hidden frame | no |
| on top | radios disabled for hidden frames; others keep their previous stack order | select allows hidden/none; others in index order | partly |
| switch button / key 'a' | cycles visible frames (m_d) | none (select) | no |
| arrow keys | move top frame 2/3 by 1 px (m_d -40 -> -37) | none on canvas | no |
| translucent 0.4, invert | same | same | yes |
| star field | 50 random stars (Math.random) each load, mags 3..7, margin 35 | fixed pseudo-random list | no (data) |
| noise | code sets starField1.noiseSeed thrice (frames 2,3 keep seed 1) | 7/5007/10071 | grain only, not reported |
| shifts | (35,-29), (15,21) -> answers (-35,29), (-15,-21) | same | yes |
| reset / register button / registered readout | none | present | adds |

Text: "you can use the arrow keys to adjust the position of the on top star field (star field 1 is fixed)" and "or press 'a'": visible in Original, not in rebuild.

### Supernova Light Curve Fitting Explorer (`snCurveExplorer`): small fix

| Item | Original | Rebuild (snCurveExplorer.js) | Same? |
|---|---|---|---|
| calculator distance | 158 pc for m=10 M=4 | ReferenceError: sig undefined (l.135); stays "…" or keeps old value (15,-19.5 → 79.4 Mpc; then M=4 → m−M 11.00, still 79.4 Mpc) | NO |
| start right axis | -22..-10 (distance modulus 0) | 8..20 (mu=30, l.79) | NO |
| drag before SN chosen | free, moves right scale | returns (l.178) | NO |
| choosing a SN | keeps shift and modulus (clamped) (onSelectorChanged; o_other) | shift=0, mu=min (l.90) | NO |
| reset | bar off, list to "select a supernova...", offsets 0, fields cleared (onReset; o_reset) | keeps SN, bar, fields; only shift/mu (l.94; n_reset) | NO |
| bar start | -16.0 (mid) | -19.5 (l.79) | NO |
| bar value boxes | draggable, opaque | not draggable, text overlaps tick labels | NO |
| list order | select, 1993J, 1994Y, 1994I ... 1999ee (for-in; o_sel2) | 1999ee first; types appended | NO |
| modulus output | raw (6) | 2 dp (6.00) | NO |
| <0.001 pc | Mpc 1 dp | plain | edge |
| axis title | "Days From Peak"; M with subscript B | "days"; superscript B | NO |
| equation at calculator | shown | not | minor |
| drag limits | x 0..200 px (195.7 d); y minMag+11..maxMag+21 | 0..195 d; same | yes |
| template, scales | | same constants | yes |

Data: 13 SNe, 644 points compared by script: B, name, host, type, modulus identical; days = JD-JD0 to 0.005.
Text: no help; hydrogen text is leftover.

### Spectroscopic Parallax Simulator (`spectroparallax`): small fix

| Item | Original | Rebuild (spectroparallax.js) | Same? |
|---|---|---|---|
| apparent magnitude | -5..15, 0.1, start 1, typed (o_b1, o_m9 clamps -10 to -5) | -10..20 (l.299), no typing | NO |
| class | radios I..V, start V | list, start V | yes |
| spectral type | drag cursor, 0..69, start G2 | drag + slider (adds) | yes |
| HR class curves | limited: I 3.39..4.65, II ..4.45, III ..4.3, IV ..4.0 (10000 K), V 3.359..4.701 (own.txt l.1361-1377) | all five drawn over 0..69 (l.543-553) | NO |
| readouts | type, temp 3 sig, description, m 1dp, M 1dp, d 3 sig | same | yes |
| reset | V, 1.0, G2 | same | yes |
| spectrum lines | strength >10 only; thickness 1,1.5,2,2.5,3 | >0; same thickness | faint extra lines only |

Model: logT/BC/LogLum I-V coefficients and breaks identical (script); 70 descriptions identical; ramps identical; A1 I 15 → 362000 and A1 IV -5 → 0.772 both.
Plot curves: Original is drawn art; end points and peaks agree with the ramps.
Text: no help.

### Variable Star Photometry Analyzer (`variableStarPhotometryAnalyzer`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| data | settings.xml, mask radius 8, flux = counts - n*noiseMean | same (_vspdata checked above) | yes |
| period box | typed, 0.2..12, 4 dp, restrict 0-9., max 8, start 7.0000 | real input, same | yes |
| pointer drag, off-left/right notes | yes | yes (m_d 5.5654 vs n_d 5.5658: twips rounding) | yes |
| zoom in/out x3, full, undo, drag window + click, 1 s cubic | yes | yes (m_z/n_z 5.00..5.70) | yes |
| time/phase radios (time), difference tool (off, bars -50/-100), crosshairs (on) | yes | same | yes |
| star click / swap | yes | same (m_swap/n_swap) | yes |
| loading text, begin message, help text, key | yes | same | yes |
| reset | none | present | adds |

PDM: Nb 5, Nc 2, 12000 periods, theta formula identical (doPDMCalculation vs computePDM).
Running: del Cep (308,175) against (111,54): lightcurve and theta curve identical (m_a/n_a), period 5.366 phase + difference 0.23 mag (m_b/n_b), 0.39 mag (m_d/n_d).
Look only: zoom window is a grey fill in the Original, checkers outside in the rebuild.

## Mechanism and analogy scenes

### CCD Simulator (`buckets`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Amounts | each bucket a random whole number from 80 to 150 | the same | yes |
| Speeds | rain falls 200 pixels a second, water moves 100 units a second | the same | yes |
| Order | the right-hand column down into the beaker, one bucket at a time, then every row one bucket to the right | the same | yes |
| Meter | 0.625 x level below 80, 3.5714 x (level - 80) + 50 above, whole numbers; counts up while the beaker drains | the same | yes |
| Table | 4 x 5 cells, "--" until read | the same | yes |
| Buttons | Play, then Pause and Restart; at the end only Restart | the same; at the end Play stays and starts a new shower | added |

Model: the whole code of both versions was read.
Running check: Play in both, pictures after 1.3, 3.9, 4.8 and 27 seconds: at the same point each time (after 27 s five buckets read and the sixth in the beaker). The amounts are random, so the numbers can't be equal.
Doubts: none.

### Doppler Shift Demonstrator (`dopplershift`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| pause/resume button | "pause simulation" / "resume simulation", running at start | same | yes |
| rate slider | 0.1-2, snap 0.01, start 1, no number, not typed | same range/step/start; shows number | yes |
| emission button | "start emission"/"stop emission", off at start, disabled during 250 ms / end-of-cycle transition | same | yes |
| show paths | off; 5 s path fading white to grey | same | yes |
| reset (title bar) | runs, rate 1, paths off, S (300,250), O (500,300), plots+waves cleared, emission off | reset button, same | yes |
| help window | three paragraphs (seen in o_help.png) | "About this simulation" gives them, except that Ctrl-drag clears the timeline plots | NO (one sentence) |
| drag S / O | follow mouse at 0.02 px/ms while held; shift = straight line with orange aim line; ctrl/cmd = jump and clear; click on field stops both | same | yes |
| plots, "time" arrow, two headings, field | 15 s, 400x40 | same | yes |

Model (own.txt: Source, PhiInterval, DraggableObject, dopplerShiftDemo2, TimeKeeper, PositionLog; dopplershift.js): wave speed 0.03, object speed 0.02, period 1500 ms, ramp 250 ms easeInOut, start phase 1.85pi, stop phase 2.15pi and the three +1-cycle rules, sample step 25 ms, history 15000 ms, expiry 1.25*max(diagonal/0.03, 15000) every 5 s, range = field inset 5 px, retarded-time bisection 50 steps: all equal.
Running check: emission + paths + slow source drag (o_a / n_a: same plots, compressed detected wave, same circles); pause, drag, stop emission while paused (o_p / n_p: button disabled, nothing moves); reset (o_r / n_r: identical).
Doubts: shift-drag and ctrl-drag not tried running (see has no modifier keys); compared in code only.

### Driving Through Snow (`drivingthroughsnow`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Field | 10,000 flakes, field of view 110 degrees, visibility 100, car speed 20, snow speed 1 | the same | yes |
| Motion | flakes come nearer by the car's speed and sink by the snow's; new ones enter from ahead or from above in proportion to the volume swept | the same rule | yes |
| Drawing | each flake one pixel, 240 at the car falling to 0 at the edge of sight, added up to 255 | the same | yes |
| Dashboard | 58 mph, 107.5 FM | the same | yes |
| Controls | none, runs from the start | five sliders, a mark, Pause, Reset | added |

Model: the whole code of both versions was read.
Running check: start pictures of both; same scene. The flakes are random, so the pictures can't be equal.
Doubts: none.

### Gas Retention Simulator (`gasRetentionSimulator`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| temperature | 100-1000 K, log, 2 sig digits, start 300, typed | same, typed box on canvas + slider | yes |
| escape speed | 100-1900 m/s, linear, 3 digits, start 1500, typed, disabled unless escape allowed | same | yes |
| allow escape / start-stop | off / "start simulation"; running disables sliders, combo, escape box, remove, reset proportions, bars | same | yes |
| gas menu | "select gas to add", xenon..hydrogen, "(limit reached)" after 3 | same order | yes |
| gas list | name (symbol), rounded mass u, share to 0.1%; click selects (also while running) | same | yes |
| bars | 0-1, drag 150 px, symbol below, selected bold | same | yes |
| remove / reset proportions | yes | same (remove greyed with no selection; Original leaves it on, no effect) | yes |
| plot | 0-2000 m/s, ticks 100/500, y locked at 100 K peaks, filled selected curve, dashed "escape speed" line | same | yes |
| cursor | off; info checkbox on but disabled until cursor shown; "v m/s", %, "of X moves slower/faster" | same | yes |
| title reset | stops, empties, 300 K, 1500, all checks default | "Reset" same | yes |
| help | 5 paragraphs, opens from title bar | about text + hint give most; not: settings are disabled while running (stop to change); bars = absolute amount, list percentages = relative | NO |

Model (own.txt init225/init167/init186/init182 vs gasRetentionSimulator.js): 9 gases mass/colour/size, 160 particles, k, amu, R 8314.47147, scale 0.001, rate 0.00015, dt clamp 100 ms, fade 10-100 / 2.5+10+2.5 s, inverse speed fit coefficients, pseudo-collision 0.1*(sum/3)*sqrt(T/1000) per 20 fps frame (rescaled), escape fraction erf formula, decay 0.001*f per ms, run-out 65 px, Maxwell Beziers: equal.
Running check: N2+Xe, cursor, escape on, typed 555 (both 560), 8 s run: both 49.3% / 50.7%, same curves and labels; bar drag; cursor drag while running; reset while running (o_reset / n_reset identical).
Doubts: Ruffle combo box needs several drags to open, so hydrogen escape was not watched running (formula compared in code).

### Hammer Thrower Comparison (`hammerthrower`): redo

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Left half | a film of a real athlete turning with the hammer, 23 frames | a drawn stick figure with a ball on a string | NO |
| Right half | star and planet on a tilted plane with a grid | the same masses, sizes, tilt and direction | yes |
| Speed | one turn in 23 frames at 20 a second = 1.15 s | 0.28 turns a second = 3.6 s | NO |
| In step | film frame 2 always goes with phase 0.1, so hammer and planet point the same way | both halves use one phase | yes |
| Controls | none | Pause, speed, centre-of-mass mark | added |

Model: the root script and the whole rebuild were read (`binSys.animationRate = 0.28` is set in the Original too but is not in use, since `animate` is false).
Running check: four pictures in a row of each; same direction, speeds as above.
Doubts: the rebuild says the film can't be carried over; other rebuilds already play film frames taken from the Original (`_filmframes.js`).

### Hydrogen Atom Simulator (`hydrogen-atom`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| energy bar | 0-15 eV, 584 px, start 4.6 eV, snaps to 12 transitions within 3 px, click bar steps then repeats | same (+sidebar slider) | yes |
| connector line grabber -> preset button when snapped (segment1MC..12MC, displaySegment) | drawn | none | NO |
| readouts | energy, wavelength, frequency | same; Ha reads 656 nm, Original 657 (twip truncation); start frequency 1.1e15, Original shows 3.1e8 until grabber moved | fault corrected |
| fire photon + 12 presets | disabled (invisible mask) while busy, also while a photon waits in queue | greyed while busy; a photon fired during an emission is queued with buttons still enabled, a second press replaces it | minor |
| atom: 6 orbits, photons, transition, ionisation, recombination | as AtomDiagramClass | same constants | yes |
| electron drag | snaps to orbits, clears log, stops timers | same | yes |
| level diagram | 1-20, -13.6/n^2, "ionized >0 eV" | same | yes |
| log | 7 rows, fades red to grey, FScrollBar arrows/thumb clickable (o_log9_up scrolled) | wheel only; clicks on arrows and drag of thumb do nothing (n_log9_up/drag) | NO |
| clear log | yes | yes | yes |
| help | 5 paragraphs | about lacks: dragging the electron clears the log; diagram shows ionisation energy depends on level | NO |

Model (own.txt init240/init241/init194 vs hydrogen-atom.js): decay and recombination tables, 2500 ms waits, transition 1500 ms, photon 500 px/s, wavelength 124/E, colour table, ionisation speed: equal.
Running check: snap, fire, 9-10 non-absorbed entries, scroll, electron drag to level 3 then decay.
Doubts: ionisation/recombination compared in code only.

### Lookback Time Simulator (`lookbacktimesim`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Reset (title bar) -> 3000 ly, 1200 AD | yes (o_set -> o_reset) | none; page button "reset" only returns the animation to ready | NO |
| supernova year box, type "500 bc" + Enter | yes (o_set 500 BC) | box drawn, not typeable; page slider -7999..10000 step 1 | NO |
| observer drag 1000-10000 ly step 100, before go only | yes | yes + slider | yes |
| timeline cursor drag (ready, paused, finished) | yes | yes | yes |
| go / pause / resume / reset labels and disabled states | 4 states | same | yes |
| rate 0.6 yr/ms, end 10000 AD, circle size, bubble | same | same | yes |
| drag back before the explosion, resume | star explosion animation plays again | star just disappears, no explosion | NO |
| help | 3 paragraphs | about lacks: bubble shows what observer sees at cursor time; circle is the light, observer knows only when it arrives; light-year definition | NO |

Model (init113/init127/init130 vs js): year text (BC = |y-1|), label shifts, constants equal.
Running check: go, run to end, drag back, resume, reset (both); observer drag; typed year (Original).
Doubts: none.

### Lunar Phase Vocabulary (`lunar_phaser`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Eight phase buttons | each sets the Moon to its phase (0, 45, 90 ... 315 degrees) and clears the day counter | the same | yes |
| Run / Stop | one day a second, 29.5 days a round; the counter shows days since Run with one decimal, and starts again at 0 on the next Run | the same | yes |
| Phase picture | the same photograph under a shade that hides 60% | the same | yes |
| Start | full moon, standing still, empty counter | the same | yes |

Model: the whole code of both versions was read.
Running check: waxing crescent, three seconds of running, stop, waning crescent, with the same pictures in both.
Doubts: none.

### Telescope Simulator (`telescope10`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Aperture 8, 6, 4 inch; eyepiece 40, 20, 10 mm; Moon, Saturn, cluster | radio buttons, start 8 inch, 40 mm, Moon | the same, also as lists | yes |
| Focus | -10 to 10, one decimal, starts at 8.0, not typed | the same | yes |
| Light gathering, resolution, magnification, field of view | tables 840/475/210 and 1.22 to 0.58; 4.5 / diameter cut to two decimals; focal lengths divided and cut to a whole number | the same tables and formulas | yes |
| Picture | size and brightness by eyepiece and aperture; eight faint copies move apart with the focus | the same numbers, also the copy that sits at 1 instead of 1.4 | yes |
| Telescope drawing | lens sizes, rays (4, 3 or 2), knob turns 30 degrees a step | the same | yes |

Model: the whole code of both versions was read.
Running check: 6 inch, 10 mm, Saturn, focus moved; then 4 inch, 20 mm, cluster: same pictures and numbers. (The focus stood at 3.7 and 3.2 because the Original's player loses the first step of a drag.)
Doubts: the degree sign after the field of view doesn't show in Ruffle. The Original's code puts it there, so the rebuild's sign is right.

### Three Views Spectrum Demonstrator (`threeviewsspectra`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Track of the telescope | six curves | the same numbers | yes |
| Places it snaps to | three, within 40 pixels, with their angles | the same three | yes |
| Spectrum shown | from how squarely the telescope faces the cloud and the bulb: emission, continuous, absorption, or a mix | the same rule | yes |
| Faint copy while dragging | follows the pointer along the track | the same | yes |
| Text | one paragraph | word for word the same | yes |
| Start | facing the cloud, emission lines | the same | yes |

Model: the whole code of both versions was read; the track and the snap places were compared number by number.
Running check: dragged to the place where the bulb shines through the cloud (absorption) and to the bulb alone (continuous), in both, with the same pictures; the faint copy lies at the same angle in both.
Doubts: none.

### Traffic Density Analogy (`trafficdensity`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| New cars | one try a frame at 12 frames a second with a chance of 1 in 4, once the last car has gone 250 pixels; one of seven vehicles; far or near lane at even odds; at most 15 | three a second on average under the same conditions, the same vehicles, lanes and limit | yes |
| Speeds | cars 0.5 pixels a millisecond, tractor 0.02 | the same at the start | yes |
| Queue | near-lane cars stop 20 pixels behind the one ahead; the first pulls out when the far lane is clear, 10 pixels a frame | the same, 120 pixels a second | yes |
| Controls | none | Pause and three sliders | added |

Model: the whole code of both versions was read.
Running check: both ran for 13 seconds; the same scene, with cars queueing behind the tractor and passing one at a time. The cars are random, so the pictures can't be equal.
Doubts: none.

### Aliasing in Wagon Wheels (`wagonwheel`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Frame rate | 0.1 to 10 a second, one decimal, starts at 3.0, not typed | the same | yes |
| Rotation period | 1 to 10 s, one decimal, starts at 5.0, not typed | the same | yes |
| Wheel | turns 360 degrees / period a second, clockwise, eight spokes | the same | yes |
| Camera box | shows the wheel for one frame each time 1 / frame rate has passed | the same, for 1/30 s | yes |

Model: the whole code of both versions was read.
Running check: the start in both, and the spokes counted in enlarged pictures.
Doubts: none.

## Films and timeline movies

### Proton-Proton Animation (`fusion01`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Length | three stages of 45, 45 and 40 frames at 15 frames a second: 3.0 + 3.0 + 2.7 = 8.7 s | three stages of 1.82 s: 5.5 s at the starting speed (slider 0.3 to 3 times) | no |
| Order | two protons to deuterium, positron and neutrino, drawn twice; then a proton added for helium-3 and a gamma ray; then both helium-3 to helium-4 and two protons | the same three stages in the same order | yes |
| Particles in each nucleus, labels | hydrogen-1, hydrogen-2, helium-3, helium-4 with their mass numbers | the same | yes |
| Key | gamma ray, neutrino, proton, neutron, positron | the same five | yes |
| Start / Pause | same button, changes its name, carries on where it stopped, starts over after the end | the same | yes |
| Reset | clears the picture and stops | the same | yes |

Running check: both played through and compared at eight moments. In Ruffle the Original starts by itself although its button says "Start Animation"; its code means it to wait at the empty picture, as the rebuild does.
Doubts: none.

### CNO Cycle Animation (`fusion02`): small fix

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Length | 140 frames at 12 a second: 11.7 s | seven stages of 1.82 s: 12.7 s at the starting speed | within a tenth |
| First picture, and after Reset | only the key | the key and the first carbon-12 nucleus | no |
| Order | six reactions, then the carbon rides the arc back to the start | the same | yes |
| Labels | carbon-12, nitrogen-13, carbon-13, nitrogen-14, oxygen-15, nitrogen-15, hydrogen-1; the last two (carbon-12, helium-4) are placed outside the right edge, so nobody sees them | all, the last two in view | corrected |
| Positron and neutrino at both decays, gamma ray at three captures | yes | yes | yes |
| Key, Start / Pause, Reset | as in fusion01 | the same | yes |

Running check: both played through; compared at eight moments, and every 0.35 s over the last seconds.
Doubts: none.

### Blackbody Curves of Melting (`meltednail`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Film | 849 pictures at 20 a second, a still photograph fading out at the start and another fading in at the end | the same film, 849 pictures at 20 a second | yes |
| Temperature | 300 K on the first and last picture, 800 K plus 1000/429 K a picture up to picture 429 (the nail snaps), then down from 1800 K | the same rule | yes |
| Curves | 300 to 800 nm with a fixed intensity scale, small one 0 to 10 micrometres whose peak follows (temperature - 800)/1000 | the same | yes |
| Slider under the film | jumps to any picture and pauses; first picture resets, last one ends | the same | yes |
| Button | start, pause, resume, restart | the same | yes |
| Reset | back to the first picture, stopped | Reset button | yes |
| Help | one paragraph on the apparatus and the two laws | the same paragraph under "About this simulation" | yes |

Model: the whole code of both versions was read.
Running check: dragged to the middle, played two seconds and paused in both: about 50 pictures and 117 K further in both. A drag in the running Original ended 95 K lower because the player missed its first step.
Doubts: none.

### Union Seasons Demonstrator (`transitmovie`): matches

| Item | Original | Rebuild | Same? |
|---|---|---|---|
| Day table | 366 days with altitude, declination, time and time zone; 121 overcast days, 51 without a picture | the same, compared by script: no difference | yes |
| Pictures | 315 photographs | the same, as a film | yes |
| Date marker | drag; a press beside it moves one day, and on while held (10 days a second after half a second) | the same | yes |
| Sun in the horizon diagram | drag up and down; the date follows by declination, turning at the solstices | the same code | yes |
| Exclude overcast days, show directions | off at the start | the same | yes |
| Animation | 0.0015 to 0.25 days a millisecond, starts at 0.03, logarithmic, stopped at the start; a drag holds it | the same | yes |
| Labels on pointing at the four circles | yes | yes (code) | yes |
| Help | four paragraphs | all of it is in the text under the sim | yes |

Model: the whole code of both versions was read.
Running check: marker dragged to spring, directions on, two seconds of animation, pause: same pictures and numbers (the Original's marker trails by the lost first step of a drag); 79 and 82 days covered.
Doubts: the mouse wheel steps days only if the web page passes it on. The rebuild has two buttons for it.

