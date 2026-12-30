// What the framework's own files share with each other. A sim can't use any of it: the type check of a sim doesn't
// load this file. The contract with the sims is next.d.ts.

declare namespace Next {
  type Lang = "en" | "id";
  type Variable = Range | Choice | Switch;
  type AnyNow = Now<any, any, any, any> & { text: any };
  type AnyControl = string | { of: string | readonly [string, string]; named?: string; when?(now: AnyNow): boolean; off?(now: AnyNow): boolean };
  type AnyView = View<AnyNow, any, any, any>;
  type AnySideView = SideView<AnyNow, any, any, any>;
  type AnyChallenge = PickChallenge<AnyNow, any, any> | ReachChallenge<AnyNow, any, any>;

  /** A declared sim, once its own names no longer matter. */
  interface Sim {
    id: string; original: string;
    model: Model<any, any, any>;
    strings: { en: any; id: any };
    settings?: Variables;
    looks?: { [variable: string]: { colour?: Colour; write?(x: any): string } | undefined };
    equation?(now: AnyNow): string | [when: string, says: string][];
    main: AnyView; second?: AnySideView; third?: AnySideView;
    time?: Time<any, AnyNow>;
    why?: AnyView & { asks(now: AnyNow): string; says?(now: AnyNow): string };
    controls: readonly AnyControl[];
    folds?: { [name: string]: readonly AnyControl[] };
    numbers: { [name: string]: (now: AnyNow) => string };
    challenges?: { [name: string]: AnyChallenge };
  }

  /** A Challenge that is running. */
  interface Ask {
    id: string;
    is: AnyChallenge;
    /** `reach`: what the learner is after. */
    goal?: number;
    /** `pick`: the answers in the order they are shown, and which one was picked. */
    answers: readonly { is: number; right?: true; idea?: string }[];
    choice: number;
    /** Empty while the answer is still covered. */
    verdict: { ok: boolean; idea?: string } | null;
    /** Its first try has been counted. */
    counted: boolean;
  }

  /** One learner with one sim: the values, the clock, the language and the running Challenge. There is no page in it. */
  interface Visit {
    readonly sim: Sim;
    /** The model's variables and the view's settings together. */
    readonly vars: Variables;
    readonly v: { readonly [name: string]: any };
    readonly now: AnyNow;
    lang: Lang;
    readonly playing: boolean;
    /** Nothing has been done yet, so the first action is still cued. */
    readonly fresh: boolean;
    readonly ask: Ask | null;
    /** How the running Challenge has gone so far. */
    readonly score: { right: number; tries: number };
    /** Nothing in the picture or the panel can be changed: the learner is picking an answer. */
    readonly locked: boolean;
    /** The words under a name, or none. */
    words(name: string): any;
    /** A value as its control writes it. */
    show(name: string, x?: any): string;
    covers(name: string): boolean;
    set(change: object): void;
    /** The learner takes hold of what this changes. If running time changes the same, the animation pauses (S18). */
    hold(change: object): void;
    play(): void;
    pause(): void;
    /** Running time has passed. */
    tick(seconds: number): void;
    /** The opening screen again. */
    reset(): void;
    pose(challenge: string): void;
    answer(i: number): void;
    check(): void;
    /** Back to Explore, with the values from before the Challenge. */
    leave(): void;
  }

  /** What a picture needs from the page round it. */
  interface Host {
    now(): AnyNow;
    words(name: string): any;
    helping(): boolean;
    locked(): boolean;
    /** The first action is still to be done, so it is cued. */
    cueing(): boolean;
    redraw(): void;
    helpButton(name: string): HTMLElement;
    /** A drag starts, with what it is about to change, or ends. */
    held(on: boolean, change?: object): void;
    change(c: object): void;
    /** Show a variable's values beside an element. */
    open(variable: string, from: Element): void;
  }
  interface Picture { root: HTMLElement; pic: Pic; frame(): void }

  const _: {
    // core.js
    kind(d: Variable): "range" | "choice" | "switch";
    clamp(x: number, min: number, max: number): number;
    /** A number as the slider and the box allow it: on a step, and with no more digits than are on show. */
    snap(d: Range, x: number): number;
    /** The next number on show, up (1) or down (-1). */
    next(d: Range, x: number, way: number): number;
    num(lang: Lang, x: number, digits?: number): string;
    figures(lang: Lang, x: number, n: number): string;
    /** What a learner typed, or null when it isn't a number. */
    read(lang: Lang, text: string): number | null;
    write(lang: Lang, d: Range, x: number): string;
    fill(text: string, gaps: Record<string, string | number>): string;
    /** The text without its tags. */
    plain(html: string): string;
    /** The framework's own words. */
    own: Readonly<Record<Lang, Readonly<Record<string, string>>>>;
    /** The one list of colours. */
    colour: Readonly<Record<Colour, string>>;
    visit(sim: Sim, lang: Lang, random: Random, changed?: () => void): Visit;
    /** From the units of a view's `area` to px: `x + kx × …`. Null when the view has no area of its own. */
    fit(view: AnyView, w: number, h: number, u: number): { k: number; kx: number; ky: number; x: number; y: number } | null;
    // page.js puts itself here. Without it, a sim is only declared.
    open?(sim: Sim): void;
    // picture.js
    el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string): HTMLElementTagNameMap[K];
    /** The site's root, wherever the page is. */
    root: string;
    /** 1, or more in full screen. */
    unit(): number;
    calm(): boolean;
    /** A picture file by its path from the site's root, or a picture that came in a script ("data:…"), once it has loaded. It is
     *  drawn again when it has. */
    photo(path: string): HTMLImageElement | null;
    Picture(view: AnyView, host: Host, cls?: string): Picture;
    /** drawings/moon-map.js: the whole Moon as one picture. */
    moonMap: string;
  };
}

/** The coastlines in assets/js/sims/_earth.js, as unit vectors. `place` says where a point is drawn, and what is in front (z > 0). */
declare const EARTH: { landPath(ctx: CanvasRenderingContext2D, place: (x: number, y: number, z: number) => { x: number; y: number; z: number }, r: number, x: number, y: number): void };
