// The Next-gen framework's contract: everything a sim can say, and everything it gets back.
// Only the type checker reads this file. A learner never downloads it.
// How to use it: docs/next-gen/framework.md.
//
// A sim is three declarations, one per file:  Next.model({…})   Next.strings({…})   Next.sim({…})
// It says what it is. It never builds the page, never keeps a copy of a value, and never sets one itself:
// a function that changes something returns the new values, and the framework puts them in place.

declare namespace Next {
  /* ---------------------------------------------------------------- 1. variables */

  /** A number. Its control is a slider with a box to type in. */
  interface Range {
    start: number;
    /** Leave both out for a clock that runs on without end. */
    min?: number; max?: number;
    /** What the slider and the box go by. A drag, a Challenge and the clock may set any number in between. */
    step?: number;
    unit?: string;
    /** Decimals on show. Without it, as many as `step` has. */
    digits?: number;
    /** Significant figures on show, instead of `digits`. */
    figures?: number;
    /** "tens" spaces the slider by powers of ten. */
    spaced?: "tens";
  }
  /** One of a few values. Its control is a row of cells, or the browser's own list when there are more than five.
   *  When the options are numbers, a number between two of them goes to the nearest. */
  interface Choice { start: string | number; options: readonly (string | number)[] }
  /** On or off. Its control is a switch. */
  interface Switch { start: boolean }
  type Variables = Record<string, Range | Choice | Switch>;

  type ValueOf<V> = V extends { options: readonly (infer X)[] } ? X : V extends { start: boolean } ? boolean : number;
  type Values<Vs> = { readonly [K in keyof Vs]: ValueOf<Vs[K]> };
  /** New values for some of the variables. This is the only way anything in a sim changes. */
  type Change<Vs> = { readonly [K in keyof Vs]?: ValueOf<Vs[K]> };

  /* ---------------------------------------------------------------- 2. model.js */

  interface Model<Vs, R, S extends string> {
    variables: Vs;
    /** Everything that follows from the values. The same values always give the same result. */
    compute(v: Values<Vs>): R;
    /** Limits that depend on other variables, and presets. Runs after every change. */
    settle?(v: Values<Vs>, changed: readonly (keyof Vs)[]): Change<Vs>;
    /** What `seconds` of running time change. A sim with a tick can be played. */
    tick?(v: Values<Vs>, seconds: number): Change<Vs>;
    /** The way back: which values give this result? Drags and Challenges use it. */
    solve?: { [K in S]: (v: Values<Vs>, ...given: number[]) => Change<Vs> };
  }
  function model<const Vs extends Variables, R extends object, S extends string = never>(m: Model<Vs, R, S>): Model<Vs, R, S>;

  /* ---------------------------------------------------------------- 3. strings.js */

  interface Words { readonly [key: string]: string | readonly string[] | Words }
  type Same<T> = { readonly [K in keyof T]: T[K] extends string ? string : Same<T[K]> };       // a list keeps its length
  /** Both languages, with the same keys. `{x}` in a text is a gap that `fill` fills. */
  interface Strings<T> { en: T; id: Same<T> }
  function strings<const T extends Words & { title: string; about: string }>(s: { en: T; id: Same<NoInfer<T>> }): Strings<T>;

  /** What a variable's words must hold before it can have a control: a name, and a name for each option that is a word. */
  type NeedsWords<V> = V extends { options: readonly (infer X)[] }
    ? [X] extends [string] ? { name: string; options: { [K in X & string]: string } } : { name: string }
    : { name: string };
  type Worded<Vs, T> = { [K in keyof Vs & keyof T]: T[K] extends NeedsWords<Vs[K]> ? K : never }[keyof Vs & keyof T];

  /* ---------------------------------------------------------------- 4. what a sim's functions are given */

  interface Now<Vs, R, S extends string, T> {
    /** The values. Read only. */
    v: Values<Vs>;
    /** What the model made of them. */
    r: R;
    /** The words, in the page's language. */
    text: Same<T>;
    lang: "en" | "id";
    solve: { [K in S]: (...given: number[]) => Change<Vs> };
    playing: boolean;
    /** A Challenge is running and its answer is still covered. */
    covered: boolean;
    /** The running Challenge: what the learner is after, what they picked, what was right. */
    asked: { id: string; goal?: number; picked?: number; right?: number } | null;
    /** A variable's value, written the way its control writes it. */
    show(name: keyof Vs): string;
    /** A number in the page's language. */
    num(x: number, digits?: number): string;
    figures(x: number, n: number): string;
    percent(x: number): string;
    /** Fills each `{x}`. One that was forgotten stays in the text. */
    fill(text: string, gaps: Record<string, string | number>): string;
    /** For an equation: the variable's value on a tint of its colour. Pressing it opens its values. */
    pick(name: keyof Vs): string;
  }

  /* ---------------------------------------------------------------- 5. pictures */

  type Colour = "first" | "second" | "distance" | "result" | "you" | "right"
    | "ink" | "quiet" | "line" | "before" | "ground" | "page";

  interface Place {
    /** The thing's radius in px. */
    r?: number;
    /** Where its name goes: a direction away from it. Down if left out. */
    side?: readonly [number, number];
    /** Its orbit, in px. Pressing anywhere on it moves the thing there. */
    ring?: { x: number; y: number; r: number };
    /** Pressing anywhere in the picture moves the thing there. */
    anywhere?: boolean;
    /** A touch area larger than the thing, in px. It is never under 44 × 44. */
    w?: number; h?: number;
    /** The name to write, when it isn't the one in strings.js. "" writes none. */
    name?: string;
  }
  interface Pic<Name extends string = string> {
    /** Cleared before each draw. One unit is one CSS px. */
    ctx: CanvasRenderingContext2D;
    /** The size the picture is shown at, in CSS px. */
    w: number; h: number;
    /** 1, or more in full screen. Multiply every fixed size by it: line widths, smallest radii, gaps. */
    u: number;
    /** Px for one unit of `area`. */
    k: number;
    /** From the units of `area` to px. */
    at(x: number, y: number): { x: number; y: number };
    /** Say where a thing is. Its name, help, touch area, ring, bubble and cue follow by themselves. */
    place(name: Name, x: number, y: number, how?: Place): void;
    /** Any other words in the picture. They are white, and on an axis grey. They never leave the picture. */
    label(text: string, x: number, y: number, how?: { colour?: Colour; align?: "left" | "centre" | "right"; valign?: "top" | "middle" | "bottom"; kind?: "name" | "axis" | "maths" }): void;
    /** A value that glides to `to` when that changes. At once for a learner who asked for less motion, and in a test. */
    ease(name: string, to: number): number;
    colour: Readonly<Record<Colour, string>>;
  }
  interface Thing<N, C, K> {
    /** The learner drags it to (x, y), in the units of `area`. Return what that changes. If running time changes the same, the
     *  animation pauses. */
    drag?(x: number, y: number, now: N): C;
    /** What the bubble above the finger says. */
    says?(now: N): string;
    /** A tap on it opens this variable's values. */
    opens?: K;
    /** The sim's first action: it gets the ring and the words in `text.<thing>.cue`. */
    first?: boolean;
  }
  interface View<N, C, K, Things extends string> {
    /** The part of the sim's own space to show, left to right and top to bottom. Without it, one unit is one px. */
    area?: {
      x: readonly [number, number]; y: readonly [number, number];
      /** Fill the whole picture, each direction on its own scale, as a graph does. Otherwise it is fitted in and keeps its shape. */
      stretch?: boolean;
      /** Room to leave free at the top, right, bottom and left, in px. */
      inset?(w: number, h: number, u: number): readonly [number, number, number, number];
    };
    things?: { [T in Things]: Thing<N, C, K> };
    draw(pic: Pic<Things>, now: N): void;
  }
  interface SideView<N, C, K, Things extends string> extends View<N, C, K, Things> {
    /** Whose view it is. Shown in pink with an eye. */
    from?(now: N): string;
    /** A graph: as wide as the main picture, and under it on a phone. */
    wide?: boolean;
    /** Leave the view out, or cover it, when this says so. */
    hidden?(now: N): boolean;
  }

  /* ---------------------------------------------------------------- 6. controls, time, Challenges */

  /** A variable's name is enough. The variable's kind decides which control it gets. */
  type Control<K, V, F, N> = K | ({ of: K; named?: undefined }
    /** Two sliders under one name, for a place in the picture: left to right, then bottom to top. */
    | { of: readonly [V, V]; named: F }) & {
    /** Leave it out unless this says so. */
    when?(now: N): boolean;
    /** Show it, but dimmed. */
    off?(now: N): boolean;
  };
  interface Time<Vs, N> {
    /** The clock. Its name and help are the time bar's. The model needs a `tick` that moves it. */
    of: keyof Vs;
    /** Pressing Play is the sim's first action. Until the learner does something, the button says so. */
    first?: true;
    /** How much of the clock the bar covers before it starts over. Without it, the clock's own min to max. */
    lap?: number;
    step?: number;
    /** A button back to the start. */
    back?: boolean;
    says(now: N): string;
    /** Moments worth finding, marked under the bar. `at` is a place on the bar. */
    marks?(now: N): { at: number; says: string }[];
  }
  /** One number between 0 and 1, evenly spread. Everything left to chance in a sim comes from here. */
  type Random = () => number;

  /** Pick one of the answers. The words are in `text.<challenge>`: name, says, ask, right, and one sentence per idea in `ideas`. */
  interface PickChallenge<N, C, T> {
    kind: "pick";
    /** A new case. The model works out the right answer; every other one comes from a Wrong idea. */
    pose(random: Random): { set: C; answers: ({ is: number; right: true } | { is: number; idea: string })[] };
    /** What stays covered until the learner has answered: "second", "third", and numbers by name. The Why view waits by itself. */
    covers?: readonly string[];
    /** An answer in words, or drawn. */
    says?(is: number, now: N): string;
    draw?(pic: Pic, is: number, now: N): void;
  }
  /** Reach a goal with the picture and the controls, then press Check. Its words are the same, and `rule` explains a miss that no idea does. */
  interface ReachChallenge<N, C, T> {
    kind: "reach";
    /** A goal that is met already is never asked: the framework poses another case. */
    pose(random: Random): { set?: C; goal: number };
    says(goal: number, now: N): string;
    met(goal: number, now: N): boolean;
    /** The Wrong idea that leads to where the learner is now, if there is one. */
    idea?(goal: number, now: N): string | undefined;
    covers?: readonly string[];
  }

  /* ---------------------------------------------------------------- 7. view.js */

  function sim<Vs extends Variables, R extends object, S extends string, T extends Words,
    const Ws extends Variables = {}, M extends string = string, D extends string = string, E extends string = string>(sim: {
    id: string;
    /** Its Original's file under `originals/`, the one the catalog lists. The version switch opens it. */
    original: string;
    model: Model<Vs, R, S>;
    strings: Strings<T>;
    /** Variables that only change what is shown. */
    settings?: Ws;
    /** A variable's colour, and how to write its value when a plain number won't do. */
    looks?: { [V in keyof (Vs & Ws)]?: { colour?: Colour; write?(x: ValueOf<(Vs & Ws)[V]>): string } };

    /** One line, or several with a word in front of each. `now.pick` puts in a number that can be pressed. */
    equation?(now: Now<Vs & Ws, R, S, T>): string | [when: string, says: string][];
    main: View<Now<Vs & Ws, R, S, T>, Change<Vs & Ws>, keyof (Vs & Ws), M>;
    second?: SideView<Now<Vs & Ws, R, S, T>, Change<Vs & Ws>, keyof (Vs & Ws), D>;
    /** Takes turns with the second. */
    third?: SideView<Now<Vs & Ws, R, S, T>, Change<Vs & Ws>, keyof (Vs & Ws), E>;
    time?: Time<Vs, Now<Vs & Ws, R, S, T>>;
    why?: View<Now<Vs & Ws, R, S, T>, never, never, never> & { asks(now: Now<Vs & Ws, R, S, T>): string; says?(now: Now<Vs & Ws, R, S, T>): string };

    controls: readonly Control<Worded<Vs & Ws, T>, keyof (Vs & Ws), keyof T, Now<Vs & Ws, R, S, T>>[];
    folds?: { [F in keyof T]?: readonly Control<Worded<Vs & Ws, T>, keyof (Vs & Ws), keyof T, Now<Vs & Ws, R, S, T>>[] };
    numbers: { [F in keyof T]?: (now: Now<Vs & Ws, R, S, T>) => string };
    challenges?: { [F in keyof T]?: PickChallenge<Now<Vs & Ws, R, S, T>, Change<Vs & Ws>, T> | ReachChallenge<Now<Vs & Ws, R, S, T>, Change<Vs & Ws>, T> };
  }): void;

  /* ---------------------------------------------------------------- 8. for equations, and for tests */

  /** The remainder that is never negative: mod(-1, 360) is 359. */
  function mod(a: number, n: number): number;
  /** Set in HTML. A fraction reads as "1/4" to a script and a screen reader. */
  const maths: {
    /** A letter that stands for a quantity. In strings.js it is written `<i>M</i>`. */
    sym(s: string): string;
    sub(s: string | number): string;
    sup(s: string | number): string;
    frac(top: string | number, bottom: string | number): string;
    /** 1/3, 4/9, 27 … as a small stacked fraction, or else a number in the page's language. */
    ratio(x: number): string;
    /** The result, in its colour. */
    result(s: string): string;
  };
  /** A model's starting values. */
  function start<Vs, R, S extends string>(m: Model<Vs, R, S>): Values<Vs>;
  /** The values after a change: kept in range, then settled. The page uses this same function. */
  function change<Vs, R, S extends string>(m: Model<Vs, R, S>, v: Values<Vs>, c: Change<Vs>): Values<Vs>;
  /** The same numbers every time, from one seed. */
  function random(seed: number): Random;
  /** Every sim that was declared. A test reads a view.js through this, without a page. */
  const declared: { id: string; [part: string]: unknown }[];

  /* ---------------------------------------------------------------- 9. shared drawings (one file each, in assets/js/next/drawings/) */

  const draw: {
    sun(pic: Pic, x: number, y: number, r: number): void;
    /** From above the north pole. `light` is the direction the light comes from, in radians. */
    earth(pic: Pic, x: number, y: number, r: number, how: { light: number; spin?: number }): void;
    moon(pic: Pic, x: number, y: number, r: number, how: { light: number }): void;
    /** A ball as it looks from somewhere. `angle` is between the Sun and the learner, seen from the ball: 0 is full.
     *  `moon` gives it the Moon's surface, and says how far the middle of the view lies to the west of the face that Earth sees, in
     *  radians: 0 is the view from Earth. Without it, it is a plain ball. `dark` is how dark the part without light is, up to 1. */
    lit(pic: Pic, x: number, y: number, r: number, how: { angle: number; moon?: number; dark?: number }): void;
    /** The learner's eye: a pink badge, or with `plain` only the eye. */
    eye(pic: Pic, x: number, y: number, plain?: boolean): void;
    /** The pink arrow from who looks to what they look at, stopping `gap` px short. */
    gaze(pic: Pic, x1: number, y1: number, x2: number, y2: number, gap: number, from?: number): void;
    /** The Why view "Two halves": the body enlarged, from above. `light` and `eye` are the directions to the Sun and to the learner. */
    halves(pic: Pic, how: { light: number; eye: number; you: string; sunlight: string }): void;
  };
}
