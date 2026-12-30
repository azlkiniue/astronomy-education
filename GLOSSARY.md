# Astronomy Education

A bilingual (English and Indonesian) static site that recreates the University of Nebraska–Lincoln astronomy Flash applets (ClassAction and NAAP) as HTML interactives.

## Language

### The sims

**Sim**:
One of the 104 entries in the site's catalog, known by its id (such as `blackbody`). It has one or two Originals, one Original rebuild and, once built, one Next-gen sim.
_Avoid_: animation (UNL's word for an Original; they count 126, we have 104 sims)

**Original**:
One of the UNL Flash applets (a `.swf`), as its authors published it. It is the ground truth for what a sim conveys.
_Avoid_: old SWF, Flash sim, legacy sim

**Original rebuild**:
The HTML recreation of an Original that matches it in look, model and behaviour.
_Avoid_: faithful rebuild, HTML port, current sim, classic sim

**Next-gen sim**:
A modern redesign of an Original that conveys everything the Original conveyed and teaches more than it did. Its look, layout and controls may differ, but the Original's Main picture stays recognisable in it and its model agrees with the Original's everywhere the Original went.
_Avoid_: v2 sim, modern sim, remake

**Family**:
One of the nine groups the Sims are sorted into, by what the learner does with them and how they are built. Every Sim has exactly one.
_Avoid_: category, type, topic (a topic is one of the catalog's 14 subjects)

### Proving nothing was lost

**Inventory**:
The written list, one per Sim, of everything its Original conveys: the model, the controls, the readouts and text a learner sees, and the views.
_Avoid_: manifest, spec, checklist, parity record

**Inventory check**:
The proof that a Next-gen sim keeps every item on its Sim's Inventory.
_Avoid_: parity check, fidelity check, nothing-lost test

**Second checker**:
Whoever compares a Next-gen sim with its Original and with the Next-gen standard without having built it. By default it is an agent with a fresh context.
_Avoid_: reviewer, tester, reader (the reader checks the Indonesian)

### The next-gen standard

**Next-gen standard**:
What a Next-gen sim must have beyond its Inventory. The universal part holds for every Next-gen sim; a Family pattern completes it for one Family.
_Avoid_: guidelines, style guide, playbook

**Family pattern**:
The part of the Next-gen standard that holds for one Family. It adds to the universal part and never waives any of it.
_Avoid_: template, family standard

**Batch**:
A group of 4 to 10 Sims, nearly always from one Family, whose Next-gen sims are built together and go live together. It is complete only when all of them are.
_Avoid_: wave, milestone, sprint

**Term list**:
The one list of the Indonesian words every Next-gen sim uses for the same thing: astronomy terms, control words and the words titles are made of.
_Avoid_: glossary (that is this page), dictionary, word list

**Main picture**:
The view someone who knows an Original would recognise it by: its central scene or, for a bare calculator, its equation with the numbers written in.
_Avoid_: main view, hero, stage

**Brief**:
The short page written before a Next-gen sim is designed: its learning goals, the Wrong ideas it targets, its Main picture, its first action, its Challenges if it has any, what it adds to, leaves out of or corrects in what the Original shows, and any Model extension or exemption from the standard it needs.
_Avoid_: spec, design doc, teaching plan

**Wrong idea**:
A belief or a slip that leads learners to a wrong answer, such as thinking summer comes when Earth is closest to the Sun, or forgetting to square the distance.
_Avoid_: misconception (it leaves out slips), error, mistake

**Model extension**:
Anything a Next-gen sim's model can do that its Original's could not: a new variable, a wider range or a finer step.
_Avoid_: enhancement, extra

### Inside a Next-gen sim

**Explore**:
How a Next-gen sim opens: every item on its Inventory is in reach and nothing is asked of the learner.
_Avoid_: free play, sandbox, default mode

**Challenge**:
A question or goal a Next-gen sim may set in its own quantities and check with its own model. A prediction, where the learner commits to an answer before seeing the result, is one kind.
_Avoid_: quiz, game, exercise

**Why view**:
A view that shows how the answer comes out as it does, such as the force line in `gravalgebra`.
_Avoid_: second representation, explanation panel
