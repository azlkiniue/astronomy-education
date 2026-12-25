# Which rebuilds don't match their Originals?

Resolves [Which rebuilds don't match their Originals?](https://github.com/azlkiniue/astronomy-education/issues/19), a ticket on the map [Map: next-gen playbook for the 104 sims](https://github.com/azlkiniue/astronomy-education/issues/1). Written 2026-12-25 against `main` at `d56325b`. None of the rebuilds compared here has changed since, up to `08bf9b8`.

**Of the 97 Original rebuilds compared, 29 match their Originals, 57 need a small fix, and 11 need a redo.** The other seven weren't compared: two were rebuilt in tickets of their own while this was written, and five get a new Original rebuild anyway.

| Family | Sims | Matches | Small fix | Redo | Fixed meanwhile | Skipped |
|---|---|---|---|---|---|---|
| Sky spheres and globes | 13 | 2 | 10 | 1 |  |  |
| Geometry diagrams and maps | 10 | 3 | 5 | 2 |  |  |
| Orbit views | 19 | 7 | 8 | 2 | 2 |  |
| Orbit-and-curve simulators | 8 | 2 | 5 | 1 |  |  |
| Formula calculators | 13 | 0 | 7 | 2 |  | 4 |
| Plot and spectrum explorers | 16 | 5 | 9 | 2 |  |  |
| Measurement and fitting tools | 8 | 1 | 7 | 0 |  |  |
| Mechanism and analogy scenes | 13 | 7 | 4 | 1 |  | 1 |
| Films and timeline movies | 4 | 2 | 2 | 0 |  |  |
| **All** | **104** | **29** | **57** | **11** | **2** | **5** |

The results mean:

- **Matches**: nothing a learner sees, reads or sets differs, apart from look and layout.
- **Small fix**: there are differences, and edits in the rebuild's own script put them right. The model and most of the picture stay.
- **Redo**: the picture, the model or most settings differ, so building it again from the Original's code beats patching. Where a part can stay, the row says so.

## How big the fixes are

### Redo: 11 sims

- Sky spheres and globes: `seasons_ecliptic`
- Geometry diagrams and maps: `sunsrays`, `zodiac`
- Orbit views: `configurationssimulator`, `retrograde`
- Orbit-and-curve simulators: `lightcurve`
- Formula calculators: `gravcalc`, `parallaxdiag`
- Plot and spectrum explorers: `filters`, `galacticredshift`
- Mechanism and analogy scenes: `hammerthrower`

### Small fixes: 57 sims

A small fix can be one line or a dozen edits, so here they are by number of differences. Values that can't be typed, missing help and a missing Reset are left out of that count, because they come back in many sims (next section).

| Differences of its own | Sims | Which |
|---|---|---|
| None | 8 | `altazimuth`, `radecdemo`, `small-angle`, `blackbody`, `daylighthoursexplorer`, `hr-diagram`, `dopplershift`, `gasRetentionSimulator` |
| 1 or 2 | 21 | `positionsdemonstrator`, `siderealtimeandhourangledemo`, `sunmotionsoverview`, `antipodesexplorer`, `latsim`, `meridaltdiagram`, `kepler`, `marsorbit`, `pathtracer`, `phaseDemonstrator`, `eclipsing-binary`, `exoplanet-transit`, `ellipsedemo`, `formationtemps`, `gasRetentionPlot`, `solarsystemproperties`, `parallax`, `spectroparallax`, `lookbacktimesim`, `fusion01`, `fusion02` |
| 3 to 5 | 24 | `ce_hc`, `celestialhorizon`, `heliacalrisingsim`, `longlat`, `sun-motions`, `dipperclock`, `horizon`, `ca_extrasolarplanets_starwobble`, `moonbisector`, `moonphases`, `pulsarperiodsim001`, `radial-velocity`, `center-of-mass`, `stellarlum`, `stellarmag`, `stellarvel`, `earthorbitplot`, `seasonsim`, `spectrum010`, `blinkcomparatorsimulator`, `clusterFittingExplorer`, `photometrysimulator`, `registrationsimulator`, `hydrogen-atom` |
| 6 or more | 4 | `siderealSolarTime`, `habitable-zone`, `flux-inverse-square`, `snCurveExplorer` |

### Three differences that come back in many sims

- **Values that can't be typed** (30 sims). The Original has a box for the number, and the rebuild has only a slider. Nearly all of these values sit on the shared slider (`S.slider` in `assets/js/sim.js`), so the box has to be built only once. The new `ptolemaic` has one to start from, which reads a typed number the way Flash does. Each sim then switches it on, and a slider with a logarithmic scale also has to say which position a typed number belongs to. The sims: `altazimuth`, `ce_hc`, `celestialhorizon`, `positionsdemonstrator`, `radecdemo`, `siderealtimeandhourangledemo`, `sun-motions`, `dipperclock`, `ca_extrasolarplanets_starwobble`, `configurationssimulator`, `kepler`, `eclipsing-binary`, `exoplanet-transit`, `habitable-zone`, `radial-velocity`, `center-of-mass`, `ellipsedemo`, `gravcalc`, `small-angle`, `blackbody`, `daylighthoursexplorer`, `filters`, `formationtemps`, `galacticredshift`, `gasRetentionPlot`, `hr-diagram`, `parallax`, `registrationsimulator`, `spectroparallax`, `lookbacktimesim`.
- **Missing help** (22 sims). The Original explains something that the rebuild doesn't say anywhere. The text has to be carried over sim by sim. The sims: `ce_hc`, `positionsdemonstrator`, `seasons_ecliptic`, `antipodesexplorer`, `configurationssimulator`, `kepler`, `phaseDemonstrator`, `eclipsing-binary`, `exoplanet-transit`, `pulsarperiodsim001`, `radial-velocity`, `stellarmag`, `blackbody`, `daylighthoursexplorer`, `filters`, `gasRetentionPlot`, `hr-diagram`, `registrationsimulator`, `dopplershift`, `gasRetentionSimulator`, `hydrogen-atom`, `lookbacktimesim`.
- **No Reset** (10 sims): `ce_hc`, `seasons_ecliptic`, `sun-motions`, `configurationssimulator`, `retrograde`, `gravcalc`, `filters`, `seasonsim`, `solarsystemproperties`, `lookbacktimesim`.

### Wrong today, not only different

Most differences leave a sim usable. In these 13 small fixes, the rebuild shows something false or a part of it doesn't work, so they are worth fixing early.

Something false on the screen:

- `flux-inverse-square`: every flux is four times too small.
- `moonbisector`: seen from the Earth, a thin crescent looks almost full.
- `antipodesexplorer`: on the see-through globe, the second marker sits in the wrong land.
- `stellarmag`: at the ends of the sliders, the equation on show is false (−7 = −5).
- `stellarvel`: a blueshift is drawn in red.
- `spectrum010`: in emission mode, a chosen element can show no lines at all (helium at type G2).
- `exoplanet-transit`: opens with a stray line across the dip in the light curve.

Something that doesn't work:

- `latsim`: dragging the horizon or the observer doesn't move the picture.
- `parallax`: with presets B and C, the boat to measure is missing from the observer's view.
- `siderealSolarTime`: dragging the Earth moves it the other way, so time runs backwards.
- `snCurveExplorer`: the distance calculator gives no answer for distances up to 100,000 pc.
- `sun-motions`: a new date or time set while the animation runs is undone at once.
- `seasonsim`: after an animation, choosing a day can move the Sun to that day of another month than the list shows.

Three of the redo sims use made-up data instead of the Original's: `filters` (filter curves), `galacticredshift` (the spectrum and the filter curves) and `retrograde` (the planets' positions and the stars).

## What counted

These counted as differences: formulas, constants, directions, rounding and data; a setting that is missing or has another range, step, start or list of options; readouts, labels and explanations; what can be dragged, clicked or steered with keys, also while the animation runs; views, markers and moving parts; how the sim opens, plays, pauses and resets; and an animation speed that is off by more than about a tenth.

These didn't: colours, fonts, sizes and positions, unless they carry meaning; the style of a control, such as a list instead of radio buttons; credits and links; and anything the rebuild adds. Additions have their own column. Every rebuild also has its own text below the sim, so that isn't listed.

In two sims the only difference puts right a clear fault of the Original (`daylightsimulator`, `em-spectrum`). They count as matches.

## How it was checked

For every row, the code of both versions was read and both were run side by side: moved to the same settings, dragged and animated, and compared by picture and number. Tables of data were compared by script. The families were split over several AI readers, and every *matches* and some rows of every reader were then checked a second time. A few single points rest on the code alone. What was compared for each sim, with the values on both sides, is in [`rebuild-differences-evidence.md`](rebuild-differences-evidence.md).

What this didn't cover:

- The Originals ran in Ruffle 0.6.0, which stands in for the Flash player.
- Only the English text was compared.
- Everything was done with a mouse and keyboard, not on a phone or by touch.
- Sims with random numbers were compared by their rules, since no two runs are equal.
- The one sim with a sound (`kepler`) was compared by its code, not by ear.

## The sims, family by family

### Sky spheres and globes

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Azimuth/Altitude Demonstrator (`altazimuth`) | small fix | Azimuth and altitude can't be typed. |  |
| Big Dipper 3D (`bigdipper`) | matches |  | star names and distances, view reset, two readouts |
| Rotating Sky Explorer (`ce_hc`) | small fix | The arrow keys don't move the observer (5° a press). Animation rate 0.005–0.4 on an even scale instead of 0.01–0.2 on a logarithmic one. Holding the map doesn't pause the animation, and the animate list isn't locked while it runs. Latitude, longitude and a star's four coordinates can't be typed. No Reset, no help text. | elapsed and sidereal time, a 24-hour choice |
| Celestial and Horizon Systems Comparison (`celestialhorizon`) | small fix | Latitude in steps of 1° instead of 0.1°, and it can't be typed. A second press on Switch during the change does nothing instead of turning it back. The latitude slider isn't locked during the change. The observer keeps full size when seen from above. | three readouts |
| Heliacal Rising Simulator (`heliacalrisingsim`) | small fix | Holding the mouse on the map changes the latitude by 12° a second instead of 10. Holding it on the month strip first jumps 18 days instead of 12. With a list open, the up and down keys change the date instead of moving through the list. | sidebar sliders, a press on the time strip, arrow keys for the date |
| Longitude/Latitude Demonstrator (`longlat`) | small fix | City names always show, without the country, instead of name and country when the point is on a city. Degrees and minutes also show seconds. The circle through the point goes all the way round instead of half. The date line's label is hidden at the start. Shift-dragging turns the globe a quarter faster. | spin and tilt sliders, Reset, nearest city |
| Moon Phases and the Horizon Diagram (`positionsdemonstrator`) | small fix | Switching the phase off leaves its name in the sidebar. Latitude in steps of 0.5° instead of 0.1°. Latitude and the positions of the Sun and Moon can't be typed. No help text, which names what the sim leaves out (seasons, the tilt of the Moon's orbit). | altitude readouts for the Sun and Moon |
| Celestial-Equatorial (RA/Dec) Demonstrator (`radecdemo`) | small fix | Right ascension and declination can't be typed. |  |
| Seasons and Ecliptic Simulator (`seasons_ecliptic`) | **redo** | The Earth can't be dragged along its orbit, nor the Sun along the ecliptic, to change the date. Pointing at the Sun shows no coordinate arcs. In the view from the Sun the axis isn't drawn and never tilts sideways. Another side of the globe faces the learner, and the small globe has no tropics or polar circles. Latitude in steps of 0.5° instead of 0.1°, set by a press anywhere in the panel. Turning the view is 1.5 times as fast and can't go below the orbit. Runs at 8 days a second instead of 5. The date marker stops at the ends of the year. No Reset, no help text. The numbers and the ground view can stay. | speed slider, sliders, four readouts |
| Sidereal Time and Hour Angle Demonstrator (`siderealtimeandhourangledemo`) | small fix | Sidereal time and right ascension stop at 0 and 23.99 h instead of going round when dragged past the end. The four values can't be typed. | altitude, azimuth and position readouts |
| Motions of the Sun Simulator (`sun-motions`) | small fix | No world map with a line to drag and no 24-hour clock with hands to drag, only sliders. The sentence giving latitude, date and time is missing. Moving the date or time while the animation runs is undone at once. The speed label shows the speed before the last change. Clicking N or S doesn't swap hemispheres. Day, time and latitude can't be typed. No Reset. |  |
| Sun Motions Overview (`sunmotionsoverview`) | small fix | Latitude moves in whole degrees instead of tenths. | altitude of the pole and of the noon Sun |
| Paths of the Sun (`sunpaths`) | matches |  | date slider, declination, noon altitude and daylight readouts |

### Geometry diagrams and maps

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Antipodes Explorer (`antipodesexplorer`) | small fix | On the see-through globe the far side is turned half round and nearly invisible, so the second marker sits in the wrong land. Reset leaves the drag restriction and the 5° snap on instead of switching both off. No help text. | grid on the map, three readouts |
| Daylight Simulator (`daylightsimulator`) | matches | On purpose: the date keeps pace with the Sun. In the Original it always runs 30 days a second, whatever the speed, so date and Sun drift apart. | dragging the observer's dot |
| Big Dipper Clock (`dipperclock`) | small fix | No list to pick the month. No note and one-hour shift for daylight saving time. Both Dipper bowls are drawn closed instead of open. The North Star and Little Dipper labels can overlap. Hour, minute and day can't be typed. | sliders, two readouts |
| Sun's Position on Horizon (`horizon`) | small fix | The date stays in the middle instead of riding with the Sun. The first Play carries on from September 21 instead of jumping to March 21. The West view reuses the East scene and sky instead of its own. | day and speed sliders, Reset, two readouts |
| Declination Ranges Simulator (`latsim`) | small fix | Dragging the horizon line or the observer changes the number in the sidebar but not the picture or the declination ranges, until another control is used. |  |
| Meridional Altitude Simulator (`meridaltdiagram`) | small fix | At latitude 90° the N and S labels show on the large diagram and the N beside the globe goes, the other way round from the Original. | four readouts, a note for objects below the horizon |
| Obliquity Simulator (`obliquity`) | matches |  | Reset, sidebar slider |
| Eclipse Shadow Simulator (`shadowsim`) | matches |  | Reset, three eclipse presets, region labels, readouts |
| Sun's Rays Simulator (`sunsrays`) | **redo** | The Earth tilts under level rays, instead of the rays, shadow and labels tilting around an upright Earth. No map on the globe. The year runs at 20 days a second instead of 12. Season names show for 5 days either side instead of 8. | day and speed sliders, declination readout |
| Ecliptic (Zodiac) Simulator (`zodiac`) | **redo** | Opens with Sagittarius and the Sun on the far side instead of the near side. Dragging can't tilt the view. A straight cylinder instead of a band cut from a sphere. The Earth doesn't turn with the date. Whole days only. The Sun sits 1.5° too far along. | animation, show switches, four readouts |

### Orbit views

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Basketball Phases Simulator (`basketball`) | matches |  | a press anywhere on the orbit moves the eye, arrow keys, Reset |
| Influence of Planets on the Sun (`ca_extrasolarplanets_starwobble`) | small fix | Ticking a planet doesn't set the years back to 0 and clear the Sun's path. Starts at 1000 days a second instead of 500. The speed moves in steps of 10 instead of 1 and can't be typed. | Pause, two readouts |
| Planetary Configurations Simulator (`configurationssimulator`) | **redo** | Dragging a planet moves that planet alone instead of time and both planets. The timeline can't be dragged and shows one fixed period instead of scrolling. Other ranges for the orbits (0.1–12 and 0.1–32 AU instead of 0.25–10) and the speed. The pause at an event is always 5 s instead of 1–15 s. Other presets. The counter leaves out the days. The orbit sizes can't be typed. No Reset, no help text. The zodiac strip and the orbit drawing can stay. | four readouts |
| Planetary Orbit Simulator (`kepler`) | small fix | The Saturn preset shows 9.55 AU instead of 9.54. Semimajor axis, eccentricity and speed can't be typed. The help text is missing. |  |
| Lunar Phase Simulator (`lunar-phases`) | matches |  |  |
| Lunar Phase Quizzer (`lunarphasequizzer`) | matches |  | sidebar copies of the question list and buttons |
| Ptolemaic Orbit of Mars (`marsorbit`) | small fix | The path behind Mars covers 0.6 years instead of 1.75 at the starting speed, because its length follows the screen's refresh rate. The speed moves in steps of 0.0005 instead of 0.0001. | Pause, show boxes, two readouts |
| Moon Bisector Demo (`moonbisector`) | small fix | The shadows on Moon and Earth curve the wrong way in every view except from overhead: seen from the Earth, a thin crescent looks almost full (93% lit instead of 7%). The sliders for Sun, Moon and left/right stop at 0° and 360° instead of going round. A white orbit line crosses the view from the Earth. Reset also resets the shadow contrast. The headings Shadow Creation and Phase Determination are missing. | degree values, percent lit, colour key |
| Moon Inclination (`mooninc`) | matches |  | four readouts (date, side of the ecliptic, eclipse season, next season) |
| Three Views Simulator (`moonphases`) | small fix | The observer in space can't be dragged. Restart keeps running instead of stopping at the start. One Moon orbit takes 2.5–50 s instead of 5–510 s. The Earth doesn't spin. | four readouts, labels |
| Epicycles Demo (`pathtracer`) | small fix | The speed moves in steps of 0.00005 instead of 0.00001, on a slider without a number. | red tracks (the Original's text names them but never draws them), Pause, Clear, two counters |
| Phase Positions Demonstrator (`phaseDemonstrator`) | small fix | The two phase pictures have no hide button. Holding Shift lets a moon come loose instead of keeping it on its orbit, and stops a planet from becoming a moon. No help text. | keep-on-orbit box, Reset, three readouts |
| Ptolemaic System Simulator (`ptolemaic`) | fixed | Rebuilt in [Ptolemaic System Simulator: the rebuild doesn't match its Original](https://github.com/azlkiniue/astronomy-education/issues/18). Not compared here. | |
| Ptolemaic Phases of Venus (`ptolemaicvenus`) | matches |  | speed slider, labels switch, four readouts |
| Retrograde Motion (`retrograde`) | **redo** | Small circles at a steady speed instead of tilted orbits with the Original's own positions. An invented sky instead of its star field. Starts at opposition instead of before the loop. A run takes 10 s instead of 20 s. The three messages on eastward and westward motion are missing. No Restart. | speed slider, show boxes, trail, three readouts |
| Sidereal and Solar Time Simulator (`siderealSolarTime`) | small fix | Dragging the Earth moves it the other way, so time runs backwards. The number of sidereal days is hidden behind the orbit picture. A minute hand drags like the hour hand (one turn is a day instead of an hour). A long drag jumps back past half a turn. Clicking the day bar does nothing instead of moving a day. Nothing says that Shift steps by sidereal days. The Earth has no continents to show its turning. | three readouts |
| Synodic Lag (`synodiclag`) | matches |  | three readouts |
| Tidal Bulge Simulation (`tidesim`) | matches |  | Reset |
| Phases of Venus (`venusphases`) | fixed | Rebuilt in [Phases of Venus: the rebuild swaps east and west and runs backwards](https://github.com/azlkiniue/astronomy-education/issues/17). Not compared here. | |

### Orbit-and-curve simulators

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Radial Velocity Graph (`ca_extrasolarplanets_graph`) | matches |  | Pause, speed slider, two readouts |
| Eclipsing Binary Simulator (`eclipsing-binary`) | small fix | The main sequence on the HR diagram is a bare line instead of one marked with nine masses. The sliders don't shade the values that aren't allowed. Nine values can't be typed. No help text. | comments with the presets |
| Exoplanet Transit Simulator (`exoplanet-transit`) | small fix | A second blue line runs straight across the dip at the start. Presets keep unrounded values (depth 0.0202 instead of 0.0201 for HD 189733 b). Nine values can't be typed. No help text. |  |
| Circumstellar Habitable Zone Simulator (`habitable-zone`) | small fix | The view centres on the planet after every change instead of keeping its scale. Choosing a star system puts the planet on the innermost orbit instead of the one nearest to its distance, and dragging doesn't snap to the system's orbits. Choosing one while the animation runs doesn't stop it. A planet held at the edge stops near 2 AU instead of moving on out. Holding the mouse beside the time marker runs past the pointer. Arrow keys don't step the time. The speed slider is logarithmic instead of linear. Star mass and distance can't be typed. | time slider, speed number |
| Lightcurve Simulator (`lightcurve`) | **redo** | Eclipses at phase 0 and 0.5 instead of 0.25 and 0.75. Rounded dips of other depths instead of V shapes. One orbit takes 7.3 s instead of 15 s. The strip shows 2.5 periods instead of 1. Points without scatter. The whole curve shows from the start. Stars of unequal size instead of equal. Reset also erases the points and stops the animation. |  |
| Pulsar Period Simulator (`pulsarperiodsim001`) | small fix | Opens paused, on a circular orbit, with colours, instead of running, standing still, without colours. Speed 0.22–12 times instead of 0.14–3 times. The Earth lies 22° below level instead of 31°. The graph fills from the left with bars instead of moving in from the right as dots, and has no "Time" label. The explanation of the beams is missing. | Reset, readouts, numbers on the graph's scale |
| Exoplanet Radial Velocity Simulator (`radial-velocity`) | small fix | With several views on, the 3-D view has no numbered arrows showing where the other three look from. Every change gives all 150 simulated measurements new phases instead of only 40. Preset 7 computes with 10.35 Jupiter masses instead of 10.4. The nine values can't be typed. The help text is missing. | speed number |
| Extrasolar Planet Radial Velocity Demonstrator (`radialvelocitydemo`) | matches |  | speed slider, two readouts |

### Formula calculators

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Center of Mass Simulator (`center-of-mass`) | small fix | Masses 0.5–15 instead of 1–10. Separation 2–16 instead of 1–20. The balls grow 1.4 times instead of 2.3 times from mass 1 to 10. The grid is only decoration instead of one unit per square. The three values can't be typed. | orbit animation, dragging a mass, two readouts |
| Eccentricity Demonstrator (`ellipsedemo`) | small fix | The semimajor axis goes to 110 instead of 100. The focus distance can reach the semimajor axis, which flattens the ellipse to a line, instead of stopping 1 short. The values can't be typed. | string construction, readouts for the minor axis and the closest and farthest points |
| Flux Simulator (`flux-inverse-square`) | small fix | Every flux is four times too small (500 W at R = 1 shows 9.947 instead of 39.789). Bulb power 20–500 W in steps of 5, starting at 100, instead of six bulbs starting at 25. The second detector starts at R = 2 instead of 1. Distance in steps of 0.1 instead of 0.01. The watts dial can't be dragged. The bulb grows instead of changing colour. | flux ratio, light rays |
| Gravity Algebra (`gravalgebra`) | skipped | Gets a new Original rebuild anyway. | |
| Newton's Law of Gravity Calculator (`gravcalc`) | **redo** | The memory keeps one case instead of a table of three. Other objects and values in both reference lists, and clicking one doesn't set its exact value. Other ranges (distance to 10²³ m instead of 8.8 × 10²⁶). The equation leaves out the units. The values can't be typed. No Reset. | force and acceleration readouts, note on equal forces |
| Kepler's Third Law (`keplers_third`) | skipped | Gets a new Original rebuild anyway. | |
| Parallax Calculator (`parallaxdiag`) | **redo** | The drawing has two sight lines and no marked angle instead of one line and the angle π, and shows 1 AU outside the orbit. Four digits instead of three. An empty box keeps the old results instead of showing three dots. The calculator can stay. | parallax slider, list of real stars, moving diagram |
| Small-Angle Approximation Demonstrator (`small-angle`) | small fix | Distance and diameter can't be typed. |  |
| Snell's Law Demonstrator (`snellslaw`) | skipped | Gets a new Original rebuild anyway. | |
| Stellar Luminosity Calculator (`stellarlum`) | small fix | Another table of spectral types (O0 42,000 K instead of 54,800, M9 2,610 K instead of 2,310), so the luminosities differ too. Temperature to 10 K instead of 1 K. Other digits for radius and luminosity. The star's picture grows 10 times instead of 100 times. | finer radius steps, readouts |
| Distance Modulus Explorer (`stellarmag`) | small fix | The star can't be dragged to set the distance. Distance 1–100,000 pc, starting at 10, instead of 1–1,000 starting at 1. The magnitude sliders keep fixed ends, so at the edges the equation doesn't balance. The star dims with apparent magnitude instead of growing with absolute magnitude. Other digits. No help text. | four readouts, colour key |
| Stellar Velocity Calculator (`stellarvel`) | small fix | The star can't be dragged to set the distance. Proper motion and distance in steps of 0.1 instead of 0.01. A blueshift stays red instead of turning blue. One step of the formula is missing. The space velocity arrow points at another angle. | redshift or blueshift readout, notes on units |
| Synodic Period Calculator (`synodic-period`) | skipped | Gets a new Original rebuild anyway. | |

### Plot and spectrum explorers

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Blackbody Curves and Filters Explorer (`blackbody`) | small fix | The temperature can't be typed, and the slider skips about one in five of the Original's values (7000, 8000 and 5770 K among them). No help text. | number beside the wavelength limit |
| Daylight Hours Explorer (`daylighthoursexplorer`) | small fix | The latitude can't be typed. No help text. |  |
| Earth Orbit Plot (`earthorbitplot`) | small fix | Pointing at a marked orbit doesn't open its card (name, radius, period and speed, with a picture for the cannon, the space station and the Moon). The two formulas aren't on the graph. The Moon's period reads 27.4 days instead of 27.3. | list of orbits, probe slider, altitude, names on the marks, switches for logarithmic axes |
| Eclipse Table (`eclipsetable`) | matches |  | switches for solar and lunar eclipses, season shading, a click keeps a card open, five place names spelled correctly |
| EM Spectrum Module (`em-spectrum`) | matches | One caption that breaks off in the Original ("False color image of the") is completed. | band buttons, wavelength slider, clicking the bar |
| Light and Filters Simulator (`filters`) | **redo** | The U, B, V and R filters are bell curves instead of the Original's measured ones (V lets through 80% at its peak instead of 62%), so stacked filters give other results. The atmosphere's curve is made up. The plots cover 300–900 nm instead of 250–950. Other ranges and starting values for the bell-shaped source. The piecewise source is painted freehand instead of built from points. Filters can't be moved within the rack, and custom ones can't be renamed. Temperature in even steps of 100 K instead of a logarithmic scale. Temperature and peak can't be typed. No Reset, no help text. The bench and the Sun's spectrum can stay. | the Sun as a source and drawn filters (agreed), three readouts |
| Planet Formation Temperatures Plot (`formationtemps`) | small fix | The slider skips 431 of the whole temperatures between 35 and 1520 K, among them the condensation points 680 K and 1200 K. The temperature can't be typed. | distance and count of condensed materials, planet names |
| Full Moon Declination Simulator (`fullmoondec`) | matches |  | latitude and day sliders, four readouts, a click on the plot sets the day |
| Galactic Redshift Simulator (`galacticredshift`) | **redo** | An invented spectrum instead of the Original's measured one. Made-up bell curves instead of the measured filters. Filter bars on a linear scale instead of a logarithmic one. Redshift 0–2.5 instead of 0–1, and it can't be typed. Reset leaves the filters showing. The colour strip hardly shows the absorption lines. | recession speed and two readouts |
| Gas Retention Plot (`gasRetentionPlot`) | small fix | Dropping the red dot on a planet doesn't take over the planet's radius and density (on Earth it reads 6700 km and 5.0 g/cm³ instead of 6380 and 5.5), and its name doesn't turn red. Slider values aren't rounded to the digits shown, so 100 K can read 7.6 AU instead of 7.8. Temperature, density and radius can't be typed. Most of the help text is missing. |  |
| Hertzsprung-Russell Diagram Explorer (`hr-diagram`) | small fix | Temperature and luminosity can't be typed. The help text on the main sequence, the instability strip, the axis scales and the star lists is missing. |  |
| Milky Way Habitability Explorer (`milkyWayHabitability`) | matches |  | distance slider, dragging the ring, clicking the graphs, distance readouts |
| Milky Way Rotational Velocity (`milkywayrotationalvelocity`) | matches |  | three jump buttons, three readouts |
| Ecliptic Simulator (`seasonsim`) | small fix | After an animation, a new day goes with the month the animation reached, not with the month shown in the list. A new date chosen while the animation runs doesn't stop it. A new month keeps the day instead of going back to the 1st. No Reset to go back to the starting date. | three readouts |
| Solar System Properties Explorer (`solarsystemproperties`) | small fix | The coloured dots beside the three planet types, the key to the bars' colours, are missing. In the Satellites chart, pointing above Mercury or Venus shows nothing instead of 0. No Reset. | scale and number of planets as readouts |
| Spectrum Explorer (`spectrum010`) | small fix | Emission lines fade with the spectral type instead of all showing at full strength (helium shows nothing at G2). The temperature ignores the luminosity class (5840 K for every G2 star instead of 5156, 5550 and 5830 K). Class, type and elements can be set in every mode instead of only where they count. Weak lines the Original hides are drawn. The strip runs from 380 to 720 nm instead of 395 to 705. | Reset, line strength bars, buttons to show or hide all |

### Measurement and fitting tools

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Blink Comparator Simulator (`blinkcomparatorsimulator`) | small fix | Blinks 0.5–8 times a second, starting at 2, instead of 1–20 starting at 3. Clicking a queued frame removes it instead of selecting it, and a double-click doesn't show it. A new observation isn't shown when it is added. Lists can't be sorted, scrolled by bar or keys, or marked several at a time. Epochs always show four decimals. | Queue all, Empty the queue, invert, Reset, readouts |
| HR Diagram Star Cluster Fitting Explorer (`clusterFittingExplorer`) | small fix | Reset leaves the horizontal bar switched on. The distance modulus always shows two decimals (5.60 instead of 5.6). Distances above 100,000 pc show in Mpc instead of as powers of ten. The bar can't be dragged by the numbers at its ends. The calculator doesn't show its equation. | button that copies the bar's values |
| Parallax Explorer (`parallax`) | small fix | Presets B and C also hide the boat in the observer's view, instead of only on the map. The measuring error can't be typed. |  |
| Photometry Simulator (`photometrysimulator`) | small fix | Pressing an aperture moves its centre to the pointer instead of keeping the point where it was taken. The arrow keys don't nudge an aperture or step through the magnified views. The count under the cursor is rounded instead of cut off, so it can read 1 higher. | aperture sliders, invert, Reset, two readouts |
| Registration Simulator (`registrationsimulator`) | small fix | Offsets go to 60 pixels instead of 40. A frame that is switched on goes under the others instead of on top, and hiding the top frame doesn't pass the top place on. The arrow keys don't move the top frame. The switch button and the A key that bring the next frame on top are missing, and so is the text about the keys. The offsets can't be typed. The same star field every visit instead of a new one. | a button that lines the frames up, Reset, two readouts |
| Supernova Light Curve Fitting Explorer (`snCurveExplorer`) | small fix | The distance calculator fails for distances up to 100,000 pc (magnitudes 10 and 4 give no answer instead of 158 pc). Before a supernova is chosen, the right-hand scale reads 8 to 20 instead of −22 to −10, and the plot can't be dragged. Choosing another supernova undoes the shift instead of keeping it. Reset keeps the supernova, the bar and the typed numbers. The bar starts at −19.5 instead of −16.0 and can't be dragged by its numbers. The list runs in another order. The modulus always shows two decimals. The calculator doesn't show its equation. | accepted value, fit readouts, button that copies the bar's values |
| Spectroscopic Parallax Simulator (`spectroparallax`) | small fix | Apparent magnitude goes from −10 to 20 instead of −5 to 15, and it can't be typed. The curves of luminosity classes II, III and IV run across all temperatures instead of stopping on the hot side. | spectral type slider, dragging on the HR diagram, distance in light years |
| Variable Star Photometry Analyzer (`variableStarPhotometryAnalyzer`) | matches |  | Reset, three readouts |

### Mechanism and analogy scenes

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Balloon Universe (`balloon`) | skipped | Gets a new Original rebuild anyway. | |
| CCD Simulator (`buckets`) | matches |  | speed list, three readouts |
| Doppler Shift Demonstrator (`dopplershift`) | small fix | The text leaves out that a drag with Ctrl held clears the plots. | speed number |
| Driving Through Snow (`drivingthroughsnow`) | matches |  | five sliders, a mark for the point the snow comes from, Pause, Reset, three readouts |
| Gas Retention Simulator (`gasRetentionSimulator`) | small fix | The text leaves out that the settings are locked while the simulation runs, and that the bars show amounts while the percentages show shares. | clicking the graph moves the cursor |
| Hammer Thrower Comparison (`hammerthrower`) | **redo** | A drawn stick figure instead of the film of a real athlete. One turn takes 3.6 s instead of 1.15 s. The star and planet can stay. | Pause, speed slider, centre-of-mass mark, three readouts |
| Hydrogen Atom Simulator (`hydrogen-atom`) | small fix | The event log scrolls only with the mouse wheel; its arrows and handle do nothing. Nothing marks which spectral line the slider has snapped to. While one photon waits, another can be fired and replaces it. The text leaves out that dragging the electron clears the log, and that a higher level needs less energy to ionize. | energy slider |
| Lookback Time Simulator (`lookbacktimesim`) | small fix | After moving back to before the explosion and resuming, the star vanishes instead of exploding again. The supernova's year can't be typed. No Reset for the distance and the year. The text leaves out what the thought bubble and the growing circle stand for, and what a light-year is. | year and distance sliders |
| Lunar Phase Vocabulary (`lunar_phaser`) | matches |  | four readouts |
| Telescope Simulator (`telescope10`) | matches |  |  |
| Three Views Spectrum Demonstrator (`threeviewsspectra`) | matches |  | a list to aim the telescope, a readout of the kind of spectrum |
| Traffic Density Analogy (`trafficdensity`) | matches |  | Pause, sliders for speed and traffic, density strip, three readouts |
| Aliasing in Wagon Wheels (`wagonwheel`) | matches |  | hold-each-frame checkbox, four readouts |

### Films and timeline movies

| Sim | Result | Differences | The rebuild adds |
|---|---|---|---|
| Proton-Proton Animation (`fusion01`) | small fix | The film runs 5.5 s instead of 8.7 s at the starting speed. | speed slider, two readouts |
| CNO Cycle Animation (`fusion02`) | small fix | Opens and resets with the first carbon nucleus on show instead of an empty picture. | speed slider, labels on the last two nuclei, two readouts |
| Blackbody Curves of Melting (`meltednail`) | matches |  | peak wavelength and power readouts, sidebar slider |
| Union Seasons Demonstrator (`transitmovie`) | matches |  | day slider, buttons for the previous and next day, four readouts |
