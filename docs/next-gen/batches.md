# The batches

Which Next-gen sims are built together, and in what order. The pilot, Three Views Simulator (`moonphases`), is done, so this is about the other 103 Sims. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-28 in [What is the batch roster and order?](https://github.com/azlkiniue/astronomy-education/issues/13)

## The rules

- **A batch comes from one Family** and has 4 to 10 sims. The four biggest families are split in two, by the drawings their sims share. The one exception is Lunar Phase Simulator, an Orbit view that needs the sky sphere and so waits for batch 5.
- **A batch is one spec, built on one branch.** The spec links to [when a sim and a batch are done](done.md). It goes live all at once, when that branch is merged.
- **A batch is complete only when all of its sims are.** If one gets stuck, the batch waits for it. No sim is moved to another batch to get around that.
- **Batches run one at a time**, in the order below, because two at once could both change the framework.
- **A batch leaves behind what it learned.** Before it is merged, it writes that into the standard, its Family pattern and this page.

## Before batch 1

Every job is finished.

Settled, both on 2026-12-30:

- [when a sim and a batch are done](done.md), and what waits for the maintainer
- [how the Indonesian is written and checked](indonesian.md)

Done:

- [**The second checker, the picture comparison and the sign-off check**](https://github.com/azlkiniue/astronomy-education/issues/35), on 2026-12-30. The [instructions for the second checker](second-checker.md) were tried on the pilot with mistakes planted in it. [`npm run pictures`](done.md#when-a-shared-drawing-or-the-framework-changes) compares every sim before and after a change, and a sim that isn't signed off can't go live.
- [**The Indonesian for batch 1**](https://github.com/azlkiniue/astronomy-education/issues/34), on 2026-12-30. The words it needs are on [the Term list](terms.md), [`npm run check` holds every text against that list](indonesian.md#what-the-machine-checks), 29 titles have new names, and the pilot is translated again.
- [**The foundation**](https://github.com/azlkiniue/astronomy-education/issues/21), on 2026-12-28. The [browser checks](framework.md#in-a-browser) are in the repo, and all checks run on every pull request and before each deploy. The starting-list tool reads the 13 Originals in ActionScript 3, and the harness runs all 104 rebuilds.
- [**The early rebuild fixes**](https://github.com/azlkiniue/astronomy-education/issues/22), on 2026-12-28. The 13 rebuilds that showed something false or didn't work are fixed, and 26 sims got a box to type values in.

**The other Family patterns** hold up nothing yet. Each has to exist before its family's first batch, and batches 1 and 2 already have theirs. For the others, the links under [The sims](#the-sims) go to the ticket that settles it.

## Inside a batch

1. **The first sims make the shared drawings**, finished, for all the sims after them. The tables below list them first and say what each one makes. The others wait for them, then run side by side.
2. **Redos and new rebuilds can start right away**, because they don't touch the framework. Each is a ticket of its own, before its Next-gen sim.
3. **Each sim goes through the same steps:**
   1. Compare the rebuild with its Original and fix what differs ([how](../inventory/README.md#the-model-run)). This holds for every sim, also where the table says *matches* or *fixed early*: the pilot's rebuild had three differences nobody knew of.
   2. Write the Inventory, then the Brief. They are written here and not ahead of the batches, because whoever builds the sim has to read the Original anyway.
   3. A second checker reads both, and the maintainer says yes to the Brief.
   4. Build the sim with its English, and have [its Indonesian](indonesian.md) translated.
   5. Run the checks, have the second checker compare the sim with the Original, and have the Indonesian read.

   [The full list](done.md#a-sim-is-done-when) says who does what, and where it is signed off.
4. **A sim that is already richer than its Original** gets a true Original rebuild first ([ADR 0001](../adr/0001-next-gen-sims-beside-frozen-original-rebuilds.md)): write the Inventory, build the rebuild, check it against the Original, then check the richer sim against the rebuild.

The pilot took about 30 minutes of an agent's working time. Later sims won't make the version switch or the first drawings again, but many have more controls and more text.

## The order

| # | Batch | Sims | Redos | New rebuilds |
|---|---|---|---|---|
| 1 | [Orbit views: planets](#1-orbit-views-planets) | 8 | 1 | – |
| 2 | [Orbit views: Moon and Earth](#2-orbit-views-moon-and-earth) | 9 | 1 | – |
| 3 | [Formula calculators: gravity and orbits](#3-formula-calculators-gravity-and-orbits) | 6 | 1 | 3 |
| 4 | [Formula calculators: light and distance](#4-formula-calculators-light-and-distance) | 7 | 1 | 1 |
| 5 | [Sky spheres: the basics](#5-sky-spheres-the-basics) | 7 | – | – |
| 6 | [Sky spheres: globes and big simulators](#6-sky-spheres-globes-and-big-simulators) | 7 | 1 | – |
| 7 | [Geometry diagrams and maps](#7-geometry-diagrams-and-maps) | 10 | 2 | – |
| 8 | [Plots: light and stars](#8-plots-light-and-stars) | 6 | 2 | – |
| 9 | [Plots: the rest](#9-plots-the-rest) | 10 | – | – |
| 10 | [Orbit-and-curve simulators](#10-orbit-and-curve-simulators) | 8 | 1 | – |
| 11 | [Measurement and fitting tools](#11-measurement-and-fitting-tools) | 8 | – | – |
| 12 | [Scenes: light, atoms and instruments](#12-scenes-light-atoms-and-instruments) | 6 | – | – |
| 13 | [Scenes: analogies](#13-scenes-analogies) | 7 | 1 | 1 |
| 14 | [Films and timeline movies](#14-films-and-timeline-movies) | 4 | – | – |
| | **All** | **103** | **11** | **5** |

Why this order:

- **Orbit views** first, because their pattern exists. The planets go before the Moon because they test more of what the pilot couldn't.
- **Formula calculators** next. Their rebuilds are the furthest from their Originals, and `gravalgebra`, the sim the standard is drawn from, is among them.
- **Sky spheres** before every other sim that uses the sphere.
- **Geometry diagrams** after them, to reuse the world map and the clock.
- **Plots** before the orbit-and-curve and measurement sims, which reuse the graphs and the star diagram.
- **Scenes and Films** last, because nothing waits for them.

## The sims

"Its rebuild" says what the Original rebuild needs before its Next-gen sim is checked. It comes from [the comparison of December 2026](https://github.com/azlkiniue/astronomy-education/blob/research/rebuild-differences/docs/research/rebuild-differences.md), which lists every difference.

| | |
|---|---|
| matches | no difference was found |
| small fix | a few edits in the rebuild's script |
| fixed early | a small fix, already made in [the early rebuild fixes](https://github.com/azlkiniue/astronomy-education/issues/22) |
| redo | built again from the Original's code; some of it may stay |
| new rebuild | the sim is already richer than its Original and has no true rebuild yet |
| rebuilt already | redone in December 2026, after the comparison had started |

Which sim makes which drawing is a starting point. Only the planet, the zodiac strip, the path and the sunlight arrows come from a finished Family pattern. The rest is a reading of the rebuilds, and each family's pattern may change its own rows.

### 1. Orbit views: planets

Family pattern: [Orbit views](orbit-views.md). It tests what the pilot could not: long text, typed boxes, equations, graphs, and panels that take turns.

| Sim | Its rebuild | Notes |
|---|---|---|
| Ptolemaic System Simulator (`ptolemaic`) | rebuilt already | Makes the plain planet, the zodiac strip and the path behind a body; long text, typed boxes |
| Planetary Orbit Simulator (`kepler`) | small fix | Makes the graph with axes; equations, graphs, panels that take turns |
| Ptolemaic Orbit of Mars (`marsorbit`) | small fix | |
| Epicycles Demo (`pathtracer`) | small fix | |
| Influence of Planets on the Sun (`ca_extrasolarplanets_starwobble`) | small fix | |
| Ptolemaic Phases of Venus (`ptolemaicvenus`) | matches | |
| Phases of Venus (`venusphases`) | rebuilt already | |
| Planetary Configurations Simulator (`configurationssimulator`) | redo | |

### 2. Orbit views: Moon and Earth

Family pattern: [Orbit views](orbit-views.md).

| Sim | Its rebuild | Notes |
|---|---|---|
| Basketball Phases Simulator (`basketball`) | matches | Makes the sunlight arrows |
| Sidereal and Solar Time Simulator (`siderealSolarTime`) | fixed early | Makes the clock with hands; Original in ActionScript 3 |
| Phase Positions Demonstrator (`phaseDemonstrator`) | small fix | |
| Lunar Phase Quizzer (`lunarphasequizzer`) | matches | Its Original is a quiz; Original in ActionScript 3 |
| Moon Bisector Demo (`moonbisector`) | fixed early | Original in ActionScript 3 |
| Moon Inclination (`mooninc`) | matches | |
| Synodic Lag (`synodiclag`) | matches | |
| Tidal Bulge Simulation (`tidesim`) | matches | |
| Retrograde Motion (`retrograde`) | redo | |

### 3. Formula calculators: gravity and orbits

Family pattern: [Formula calculators](https://github.com/azlkiniue/astronomy-education/issues/25). No rebuild that was compared in this family matches its Original, and four of the five richer sims are in it.

| Sim | Its rebuild | Notes |
|---|---|---|
| Gravity Algebra (`gravalgebra`) | new rebuild | Makes the equation with the numbers written in |
| Newton's Law of Gravity Calculator (`gravcalc`) | redo | |
| Kepler's Third Law (`keplers_third`) | new rebuild | |
| Synodic Period Calculator (`synodic-period`) | new rebuild | |
| Eccentricity Demonstrator (`ellipsedemo`) | small fix | |
| Center of Mass Simulator (`center-of-mass`) | small fix | |

### 4. Formula calculators: light and distance

Family pattern: [Formula calculators](https://github.com/azlkiniue/astronomy-education/issues/25).

| Sim | Its rebuild | Notes |
|---|---|---|
| Stellar Luminosity Calculator (`stellarlum`) | small fix | Makes the star with its colour and size |
| Flux Simulator (`flux-inverse-square`) | fixed early | |
| Distance Modulus Explorer (`stellarmag`) | fixed early | |
| Stellar Velocity Calculator (`stellarvel`) | fixed early | |
| Small-Angle Approximation Demonstrator (`small-angle`) | small fix | |
| Snell's Law Demonstrator (`snellslaw`) | new rebuild | |
| Parallax Calculator (`parallaxdiag`) | redo | |

### 5. Sky spheres: the basics

Family pattern: [Sky spheres and globes](https://github.com/azlkiniue/astronomy-education/issues/26); [Orbit views](orbit-views.md) for `lunar-phases`. 14 rebuilds use the shared sky sphere. Four of them come later, in batches 9, 10 and 14.

| Sim | Its rebuild | Notes |
|---|---|---|
| Azimuth/Altitude Demonstrator (`altazimuth`) | small fix | Makes the sky sphere, with horizon and observer |
| Celestial-Equatorial (RA/Dec) Demonstrator (`radecdemo`) | small fix | Makes the Earth globe that turns |
| Sidereal Time and Hour Angle Demonstrator (`siderealtimeandhourangledemo`) | small fix | |
| Paths of the Sun (`sunpaths`) | matches | |
| Sun Motions Overview (`sunmotionsoverview`) | small fix | |
| Moon Phases and the Horizon Diagram (`positionsdemonstrator`) | small fix | |
| Lunar Phase Simulator (`lunar-phases`) | matches | An Orbit view; waits here for the sky sphere |

### 6. Sky spheres: globes and big simulators

Family pattern: [Sky spheres and globes](https://github.com/azlkiniue/astronomy-education/issues/26).

| Sim | Its rebuild | Notes |
|---|---|---|
| Motions of the Sun Simulator (`sun-motions`) | fixed early | Makes the flat world map |
| Longitude/Latitude Demonstrator (`longlat`) | small fix | |
| Big Dipper 3D (`bigdipper`) | matches | |
| Celestial and Horizon Systems Comparison (`celestialhorizon`) | small fix | |
| Heliacal Rising Simulator (`heliacalrisingsim`) | small fix | |
| Rotating Sky Explorer (`ce_hc`) | small fix | |
| Seasons and Ecliptic Simulator (`seasons_ecliptic`) | redo | |

### 7. Geometry diagrams and maps

Family pattern: [Geometry diagrams and maps](https://github.com/azlkiniue/astronomy-education/issues/27). They reuse the globe, the world map and the clock.

| Sim | Its rebuild | Notes |
|---|---|---|
| Declination Ranges Simulator (`latsim`) | fixed early | Makes the side view of the ground and an observer |
| Meridional Altitude Simulator (`meridaltdiagram`) | small fix | |
| Antipodes Explorer (`antipodesexplorer`) | fixed early | |
| Daylight Simulator (`daylightsimulator`) | matches | |
| Big Dipper Clock (`dipperclock`) | small fix | |
| Sun's Position on Horizon (`horizon`) | small fix | |
| Obliquity Simulator (`obliquity`) | matches | |
| Eclipse Shadow Simulator (`shadowsim`) | matches | |
| Sun's Rays Simulator (`sunsrays`) | redo | |
| Ecliptic (Zodiac) Simulator (`zodiac`) | redo | |

### 8. Plots: light and stars

Family pattern: [Plot and spectrum explorers](https://github.com/azlkiniue/astronomy-education/issues/28). Batches 10 and 11 reuse the star diagram.

| Sim | Its rebuild | Notes |
|---|---|---|
| Blackbody Curves and Filters Explorer (`blackbody`) | small fix | Makes the spectrum strip and curve |
| Hertzsprung-Russell Diagram Explorer (`hr-diagram`) | small fix | Makes the star diagram |
| Spectrum Explorer (`spectrum010`) | fixed early | |
| EM Spectrum Module (`em-spectrum`) | matches | |
| Light and Filters Simulator (`filters`) | redo | |
| Galactic Redshift Simulator (`galacticredshift`) | redo | Original in ActionScript 3 |

### 9. Plots: the rest

Family pattern: [Plot and spectrum explorers](https://github.com/azlkiniue/astronomy-education/issues/28).

| Sim | Its rebuild | Notes |
|---|---|---|
| Daylight Hours Explorer (`daylighthoursexplorer`) | small fix | Uses the sky sphere |
| Earth Orbit Plot (`earthorbitplot`) | small fix | Original in ActionScript 3 |
| Eclipse Table (`eclipsetable`) | matches | |
| Full Moon Declination Simulator (`fullmoondec`) | matches | Uses the sky sphere |
| Ecliptic Simulator (`seasonsim`) | fixed early | |
| Planet Formation Temperatures Plot (`formationtemps`) | small fix | |
| Gas Retention Plot (`gasRetentionPlot`) | small fix | |
| Milky Way Habitability Explorer (`milkyWayHabitability`) | matches | |
| Milky Way Rotational Velocity (`milkywayrotationalvelocity`) | matches | |
| Solar System Properties Explorer (`solarsystemproperties`) | small fix | |

### 10. Orbit-and-curve simulators

Family pattern: [Orbit-and-curve simulators](https://github.com/azlkiniue/astronomy-education/issues/29).

| Sim | Its rebuild | Notes |
|---|---|---|
| Eclipsing Binary Simulator (`eclipsing-binary`) | small fix | Makes the light curve tied to an orbit |
| Exoplanet Transit Simulator (`exoplanet-transit`) | fixed early | |
| Exoplanet Radial Velocity Simulator (`radial-velocity`) | small fix | Uses the sky sphere |
| Extrasolar Planet Radial Velocity Demonstrator (`radialvelocitydemo`) | matches | |
| Radial Velocity Graph (`ca_extrasolarplanets_graph`) | matches | |
| Circumstellar Habitable Zone Simulator (`habitable-zone`) | small fix | Original in ActionScript 3 |
| Pulsar Period Simulator (`pulsarperiodsim001`) | small fix | Original in ActionScript 3 |
| Lightcurve Simulator (`lightcurve`) | redo | |

### 11. Measurement and fitting tools

Family pattern: [Measurement and fitting tools](https://github.com/azlkiniue/astronomy-education/issues/30).

| Sim | Its rebuild | Notes |
|---|---|---|
| Photometry Simulator (`photometrysimulator`) | small fix | Makes the star field to measure on; Original in ActionScript 3 |
| Registration Simulator (`registrationsimulator`) | small fix | Original in ActionScript 3 |
| Blink Comparator Simulator (`blinkcomparatorsimulator`) | small fix | Original in ActionScript 3 |
| Variable Star Photometry Analyzer (`variableStarPhotometryAnalyzer`) | matches | Original in ActionScript 3 |
| HR Diagram Star Cluster Fitting Explorer (`clusterFittingExplorer`) | small fix | |
| Spectroscopic Parallax Simulator (`spectroparallax`) | small fix | |
| Parallax Explorer (`parallax`) | fixed early | |
| Supernova Light Curve Fitting Explorer (`snCurveExplorer`) | fixed early | |

### 12. Scenes: light, atoms and instruments

Family pattern: [Mechanism and analogy scenes](https://github.com/azlkiniue/astronomy-education/issues/31).

| Sim | Its rebuild | Notes |
|---|---|---|
| Doppler Shift Demonstrator (`dopplershift`) | small fix | Original in ActionScript 3 |
| Hydrogen Atom Simulator (`hydrogen-atom`) | small fix | |
| Three Views Spectrum Demonstrator (`threeviewsspectra`) | matches | |
| Gas Retention Simulator (`gasRetentionSimulator`) | small fix | |
| Telescope Simulator (`telescope10`) | matches | |
| CCD Simulator (`buckets`) | matches | |

### 13. Scenes: analogies

Family pattern: [Mechanism and analogy scenes](https://github.com/azlkiniue/astronomy-education/issues/31).

| Sim | Its rebuild | Notes |
|---|---|---|
| Balloon Universe (`balloon`) | new rebuild | |
| Driving Through Snow (`drivingthroughsnow`) | matches | Original in ActionScript 3 |
| Hammer Thrower Comparison (`hammerthrower`) | redo | |
| Lookback Time Simulator (`lookbacktimesim`) | small fix | |
| Lunar Phase Vocabulary (`lunar_phaser`) | matches | |
| Traffic Density Analogy (`trafficdensity`) | matches | |
| Aliasing in Wagon Wheels (`wagonwheel`) | matches | |

### 14. Films and timeline movies

Family pattern: [Films and timeline movies](https://github.com/azlkiniue/astronomy-education/issues/31).

| Sim | Its rebuild | Notes |
|---|---|---|
| Blackbody Curves of Melting (`meltednail`) | matches | Makes the film player |
| Union Seasons Demonstrator (`transitmovie`) | matches | Uses the sky sphere |
| Proton-Proton Animation (`fusion01`) | small fix | |
| CNO Cycle Animation (`fusion02`) | small fix | |
