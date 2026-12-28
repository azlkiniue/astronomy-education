# The Inventory comes from the Original; the model run drives the frozen Original rebuild

Every Next-gen sim is checked against an Inventory written from its Original: the decompiled ActionScript for the model, the live `.swf` for what the learner sees and controls. Its model is run side by side with the Original rebuild's on the same inputs. The test loads the rebuild's own script, unchanged, into a harness with a fake page and canvas, drives it through its own controls, and reads what it shows. No expected values are stored. The Inventory comes from the Original because the Original is the ground truth and some Original rebuilds depart from it. The run uses the frozen rebuild because it is runnable, never changes, and under ADR 0001 must not be edited.

Decided in [How do we prove nothing from the Original was lost?](https://github.com/azlkiniue/astronomy-education/issues/7).

## Considered options

- **Write the Inventory from the Original rebuild.** Rejected: it is quicker to read, but it carries over the rebuild's departures (`seasonsim` has no step at day 186) and has nothing to work from for the five sims that have no Original rebuild yet.
- **Store expected values once and test against them.** Rejected: the rebuild is frozen, so a stored copy adds nothing, and it would go stale when a departure is fixed.
- **Split each rebuild's model into its own file.** Rejected, as in ADR 0001: it edits all 104 frozen rebuilds.
- **Drive the real pages in a browser on every run.** Rejected for the model run: it is slower, and 25 rebuilds show their numbers only on the canvas. A browser is used once per sim, to check that the harness agrees with the real page.
- **Prove sameness by reading the code only.** Rejected: reading misses the slips a run catches (a dropped clamp, changed rounding, a wrong unit) and gives an agent no pass or fail to work against. Reading covers only what can't be run.

## Consequences

- A rebuild that differs from its Original on an Inventory item is fixed before its Next-gen sim is checked. That is the one change ADR 0001 allows.
- Where the Original itself is wrong, the rebuild keeps the mistake and the Next-gen sim corrects it. The Brief lists the correction, and the run takes it off before comparing. Added on 2026-12-28, after the [pilot](https://github.com/azlkiniue/astronomy-education/issues/12).
- A test hook goes into a rebuild only for a value that is only drawn, or for a data table.
- Every Next-gen model must be callable by a test without its page. The run stays in CI for good, so a later edit can't drift from the Original.
- The method was tried before it was chosen: a throwaway harness in Node built and drew 95 of the 104 rebuilds unchanged on the first try. The other 9 failed on gaps in the fake page, not in the rebuilds.
