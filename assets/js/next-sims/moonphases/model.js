/* Three Views Simulator: where Earth and the Moon are, and how much of the lit half shows from each place.
   Units are the Original's: the Sun at (0, 0), y down, Earth 203 away, the Moon 61 from Earth. Everything goes round
   anticlockwise. What each part comes from is in docs/inventory/moonphases.md. */
const MoonphasesModel = Next.model({
  variables: {
    day:   { start: 0, digits: 0 },                                        // days since the start; one trip of the Moon is 28
    from:  { start: "earth", options: ["earth", "sun", "space"] },
    eyeX:  { start: 260, min: -280, max: 280, step: 1 },
    eyeY:  { start: 260, min: -280, max: 280, step: 1 },                   // up is positive
    speed: { start: 50, min: 1, max: 100, step: 1 }
  },

  tick: (v, seconds) => ({ day: v.day + 28 * v.speed / 510 * seconds }),   // at 50, one trip takes 10.2 s

  compute(v) {
    const trip = v.day / 28 * 360, RAD = Math.PI / 180, { mod } = Next;
    // the directions Sun → Earth and Earth → Moon. The Original starts Earth at exactly 0, 0.016° off its own line
    const a = trip === 0 ? 0 : ((360 - trip) * 28 / 365 - 27.6) * RAD, b = a - trip * RAD;
    const earth = { x: 203 * Math.cos(a), y: 203 * Math.sin(a) }, moon = { x: earth.x + 61 * Math.cos(b), y: earth.y + 61 * Math.sin(b) };
    const eye = v.from === "earth" ? earth : v.from === "sun" ? { x: 0, y: 0 } : { x: v.eyeX, y: -v.eyeY };
    // From Earth the Sun counts as very far away, so the phase follows the Moon's angle alone. From space it is where it is drawn.
    const toSun = v.from === "earth" ? a + Math.PI : Math.atan2(-moon.y, -moon.x), toEye = v.from === "earth" ? b + Math.PI : Math.atan2(eye.y - moon.y, eye.x - moon.x);
    // The Moon always keeps the same face to Earth. `turn` is how far the middle of the view lies to the west of that face.
    const turn = v.from === "earth" ? 0 : mod((v.from === "sun" ? a + Math.PI : toEye) - (b + Math.PI), 2 * Math.PI);
    const angle = v.from === "sun" ? 0 : mod(toSun - toEye, 2 * Math.PI), p = mod(angle / RAD + 180, 360), NEAR = 12 * 360 / (29.5 * 24);
    const quarter = Math.round(p / 90) * 90, phase = Math.abs(p - quarter) <= NEAR ? quarter / 45 % 8 : Math.floor(p / 90) * 2 + 1;
    return { earth, moon, eye, toSun, toEye, earthSpin: 28 * trip * RAD - a, earthLight: a + Math.PI,
      angle, turn, lit: (1 + Math.cos(angle)) / 2, phase, dayOfMonth: mod(v.day, 28), dayOfYear: Math.floor(mod(v.day, 365)) };
  },

  solve: {
    /** The day on which the Moon stands in the direction of (x, y) from Earth. Earth moves along, so it goes round a few times.
     *  With `stations`, it is the nearest of that many places on the Moon's orbit. */
    facing(v, x, y, stations = 0) {
      let day = v.day;
      for (let i = 0; i < 4; i++) {
        const { earth, moon } = MoonphasesModel.compute({ ...v, day }), d = Math.atan2(moon.y - earth.y, moon.x - earth.x) - Math.atan2(y - earth.y, x - earth.x);
        day += (Next.mod(d + Math.PI, 2 * Math.PI) - Math.PI) / (2 * Math.PI) * 28 / (1 + 28 / 365);
      }
      return { day: stations ? Math.round(day / 28 * stations) * 28 / stations : day };
    }
  }
});
