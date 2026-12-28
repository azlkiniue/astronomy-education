/* The starting list of an Inventory (tools/starting-list.py), for the 13 Originals in ActionScript 3: it names their own
   classes with the functions in them, and gives the settings of their buttons. The pilot's Inventory checks a list in
   ActionScript 2 (inventory.test.js). */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict"), path = require("node:path"), { promisify } = require("node:util"), { execFile } = require("node:child_process");
const { root } = require("./load.js"), run = promisify(execFile);

/** Each Original with one of its classes and a function in it, read by hand from its code, and one of its parts. */
const KNOWN = {
  "classaction/animations/lunarcycles/lunarphasequizzer": ["Diagram", "modeTransitionStopTime", "part: toggleAnswerButton in sprite119 (label = 'show answer'"],
  "classaction/animations/lunarcycles/moonbisector": ["PhaseDisc", "setPhaseAngleDeg", "part: sunLinesCheckbox in root (label = 'Step 1 - show Sun direction'"],
  "classaction/animations/coordsmotion/siderealSolarTime": ["DayOfYearSlider", "onStageMouseMoveForThumb", "part: noonButton in root (label = 'noon'"],
  "naap/habitablezones/animations/stellarHabitableZone": ["SHZHRDiagram", "getLogLumFromLogTempAndClass", "part: showGridCheckbox in root (label = 'show scale grid'"],
  "classaction/animations/extrasolarplanets/pulsarPeriodSim001": ["Pulsar", "onEnterFrameFunc", "part: colorCheckBox in root (label = 'use color coding'"],
  "classaction/animations/renaissance/earthorbitplot": ["EarthOrbitPlot", "addSpecialPoint", "part: xIsLogCheckBox in root (label = 'x is log'"],
  "classaction/animations/cosmology/galacticredshift": ["GalacticRedshift", "updateFiltersTransition", "part: showHideFiltersButton in root (label = 'hide'"],
  "naap/vsp/animations/blinkComparatorSimulator": ["MainTimeline", "goForwardInQueue", "part: speedSlider in root (direction = 'horizontal', liveDragging = true, maximum = 10, minimum = 1"],
  "naap/vsp/animations/photometrySimulator": ["PixelDisplay", "getPixelFromMouseLocation", "part: showLabelsCheckBox in root (label = 'label the apertures'"],
  "naap/vsp/animations/registrationSimulator": ["MainTimeline", "generateStarList", "part: invertColorsCheckBox in root (label = 'invert colors'"],
  "naap/vsp/animations/variableStarPhotometryAnalyzer": ["DeltaMagOverlay", "startBarDragging", "part: undoLastZoomButton in root (label = 'undo last zoom'"],
  "classaction/animations/light/dopplershift": ["CircleCropper", "drawArc", "part: showPathsCheckBox in root (label = 'show paths'"],
  "classaction/animations/solarsystemdebris/drivingthroughsnow": ["SnowField", "initializeFlakeField", "part: f in root"]
};

test("the lists of the Originals in ActionScript 3 have their code", async t => {
  assert.equal(Object.keys(KNOWN).length, 13);
  const lists = await Promise.all(Object.keys(KNOWN).map(file => run("python3", [path.join(root, "tools/starting-list.py"), path.join(root, "originals", file + ".swf")]).then(x => x.stdout.split(/\r?\n/), e => e)));
  if (lists.some(x => x.code === "ENOENT")) return t.skip("there is no python3 here");
  for (const [i, [file, [name, inside, part]]] of Object.entries(KNOWN).entries()) await t.test(file, () => {
    const list = lists[i];
    assert.ok(Array.isArray(list), String(list.stderr ?? list));
    const code = list.find(x => x.startsWith(`code: ${name} (`));
    assert.ok(code, `it doesn't name the class ${name}`);
    assert.ok(code.slice(code.indexOf("(") + 1, -1).split(", ").includes(inside), `${name} is there without ${inside}: ${code}`);
    assert.ok(list.some(x => x.startsWith(part)), `it has no "${part}"`);
    assert.ok(!list.some(x => x.includes("__setProp_")), "the settings of a part are left among the functions");
    assert.ok(list.some(x => /^code: \d+ class(es)? of the buttons and lists that come with Flash$/.test(x)), "Flash's own classes aren't put together");
  });
});
