# Next-gen sims sit beside frozen Original rebuilds

Every sim keeps its Original rebuild at `sims/<id>.html` and gets its Next-gen sim at `next-sims/<id>.html`, under the same id. The Original rebuild is frozen: it changes only to fix a place where it differs from its Original. The two share no per-sim code. The Next-gen sim has its own copy of the model, and the proof that nothing from the Original was lost shows the two agree. We chose this so the reference every Next-gen sim is checked against never moves or changes, old links keep working, and the Next-gen sims are free to take a different stack.

Decided in [How do the Original rebuild and the Next-gen sim sit side by side?](https://github.com/azlkiniue/astronomy-education/issues/6).

## Considered options

- **The Next-gen sim takes `sims/<id>.html` and the Original rebuild moves.** Rejected: old links would start showing something else, and for the whole rollout `sims/` would hold a mix of the two kinds.
- **One model file per sim that both versions load.** Rejected: it means editing all 104 Original rebuilds, many of them checked pixel by pixel against their Original in Ruffle, and it ties the Next-gen sims to the Original rebuilds' coding style.

## Consequences

- The freeze covers the sim itself: its canvas, controls, model and behaviour. The page around it may change (the version switch goes in through `assets/js/sim.js`). So may things a learner never sees, such as a hook a test uses to read the model, as long as the sim behaves exactly as before.
- A rebuild's Indonesian is ours, not the Original's. It stays as it is, except for spelling mistakes, even when the Next-gen sims settle on another word. A title isn't part of the freeze, because every version of a sim shows the one in the catalog.
- A Next-gen sim never loads an Original rebuild's own script (`assets/js/sims/<id>.js`). It may load the shared files unchanged: the `assets/js/sims/_*.js` helpers and the data files. It never edits them; when it needs something different, it takes its own copy.
- `gravalgebra`, `keplers_third`, `synodic-period`, `snellslaw` and `balloon` were already richer than their Originals, so they count as early Next-gen sims. Each one moves to `next-sims/` in the same change that builds it a true Original rebuild at `sims/<id>.html`.
