# A Next-gen sim is declarations; the framework builds the page and changes the values

A Next-gen sim hands the framework three plain objects: its model, its strings and its view. The framework builds the page from them. A function in a sim that changes something, such as a drag, returns the new values, and only the framework puts them in place. We chose this because everything a sim has can then be read without running a page: a test in Node lists its controls, compares its two languages and plays hundreds of cases of its Challenges. It also leaves one place to fix a control, a touch area or a layout for all 104 sims.

Decided in [What does the Next-gen framework give every sim?](https://github.com/azlkiniue/astronomy-education/issues/15). How to write a sim this way is in [`docs/next-gen/framework.md`](../next-gen/framework.md).

## Considered options

- **A build function that makes calls**, as the Original rebuilds do with `sim.js`: `S.slider(…)`, `S.button(…)`, and a handler that sets values. Rejected: what a sim has is then known only after its page has run. Every sim also decides for itself when to redraw and what to keep, which is where copies of a value drift apart.

## Consequences

- A sim can only do what the contract has a word for. When one needs more, the contract grows first, and every sim can use it.
- The contract is one type file, `assets/js/next/next.d.ts`. A change to it that breaks a sim shows up in the type check.
- A shared change reaches all sims at once, for better or worse, so the checks run on every sim and not only on the one being edited.
- A sim's file has little to step through when something goes wrong: the code that runs is mostly the framework's.
