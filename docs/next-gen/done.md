# When a Next-gen sim is done

What has to be true before a Next-gen sim counts as done, and before a batch goes live. Every batch's spec links to this page. It says who checks what; the rules themselves are in the pages it links to. The terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md).

Decided on 2026-12-30 in [How is a Next-gen sim checked and shipped after the pilot?](https://github.com/azlkiniue/astronomy-education/issues/23)

## A sim is done when

| | What | Who |
|---|---|---|
| 1 | Its rebuild has been compared with the Original, and fixed where it differs ([how](../inventory/README.md#the-model-run)). | the builder |
| 2 | Its [Inventory](../inventory/README.md) and its [Brief](standard.md#the-brief) are complete. | the builder, and `npm run check` |
| 3 | The Inventory has been compared with the running Original, and the Brief has been read. **Signed off.** | the second checker |
| 4 | The Brief has a yes. **Signed off.** The build waits for it. | the maintainer |
| 5 | `npm run check` and `npm run check:browser` pass. | the builder |
| 6 | Every view has been compared with the Original, in every option it has. The pictures are in the pull request. | the second checker |
| 7 | Every requirement that needs an eye has been gone through, in [the standard](standard.md) and in the Family pattern, on a phone and a laptop screen and in both languages. **Signed off.** | the second checker |
| 8 | Its Indonesian has been read, as decided in [How is the Indonesian written and checked for 103 sims?](https://github.com/azlkiniue/astronomy-education/issues/24) **Signed off.** | the reader |

Each sign-off is a row in the table at the top of the sim's Inventory file ([how to write one](../inventory/README.md#signed-off)). When one is missing, the checks fail on the pull request and before a deploy.

A check doesn't go on until nothing is found. It goes on until [nothing serious](#serious-and-small-faults) is left.

## A batch is done when

1. All of its sims are done.
2. The code review is finished, and the second checker has looked again at every sim it changed.
3. The second checker has looked again at every earlier sim [whose pictures changed](#when-a-shared-drawing-or-the-framework-changes).
4. No [serious fault](#serious-and-small-faults) is left, and the small ones are on [the list](small-faults.md).
5. What the batch taught is written into the standard, its Family pattern and [the batches](batches.md).
6. The maintainer has tried every sim, has read the part of the Indonesian that is theirs and the list of small faults, and says yes to the merge. That yes is the last sign-off, and the merge records it.
7. After the deploy, an agent has opened every sim of the batch on the live site without an error.

## Serious and small faults

Someone who looks at a page with fresh eyes nearly always finds something. On 30 December 2026 that led to three pull requests in a row for the pilot, each for what the check before it had found. So only a serious fault is fixed when it is found. The others wait on a list.

**A fault is serious when at least one of these is true:**

1. It teaches something false.
2. It keeps a learner from something: a control doesn't work, a Challenge can't be answered, or a row of the Inventory doesn't hold.
3. On an upright phone or a laptop, a learner can't read or reach something they need, because it is covered, cut off or out of sight. It doesn't count when that passes by itself or with one press, such as a name that is covered while help is open.

**Every other fault is small**, also when it breaks a requirement that is checked by eye. When it isn't clear which of the two it is, it is small.

| | A serious fault | A small fault |
|---|---|---|
| in a batch that is being built | is fixed on the batch's branch | gets a row in [the list](small-faults.md), on the same branch |
| in a live sim or the framework | gets [an issue and a pull request](#a-live-sim-turns-out-wrong) | gets a row in the list, on the next branch that there is anyway |

- **A small fault gets nothing of its own**: no issue, no pull request, no session, and no question to the maintainer.
- **The check after a fix has two questions**: does the fix hold, and did it break anything? It isn't a new search. What turns up on the way is serious or small like any other fault.
- **The maintainer reads the list once in each batch**, before it goes live, and says "fix" or "leave" for each new row. The rows with "fix" are the first work of the next batch.
- **The maintainer's yes to the merge covers the small faults on the list.** The Brief doesn't need an exemption for them.

What stays as it was: the machine checks always have to pass, the Inventory and the Brief are put right in full before the build, and the maintainer can have anything fixed at any time.

## How the second checker works

It is an agent with a fresh context that didn't build the sim.

- **Before the build, it starts from the running Original, not from the Inventory.** It tries every control and every option, and writes down what it sees and what it can do. Only then does it read the Inventory and compare the two. A row that is missing shows up only this way.
- **After the build, it opens the Original and the sim side by side** and goes through every option, not only the opening one. The first version of the pilot's Moon passed every check and never turned. The maintainer saw it, on a phone.
- **It takes the requirements one at a time**, and says for each one whether it holds.
- **It never changes the sim, its Inventory or its Brief.** The builder repairs what is [serious](#serious-and-small-faults), and the same checker looks again at that part. If they still disagree after two rounds, the maintainer decides. The other sims go on meanwhile.

Its full instructions, with its tool and what to say to start one, are in [What the second checker does](second-checker.md).

They were tried on 30 December 2026, on a copy of the pilot with 11 mistakes planted in it, which the machine checks all let through. A fresh agent found every one, and also faults that were really there ([the list](https://github.com/azlkiniue/astronomy-education/issues/35)). For both checks together, it needed a little over half an hour.

## What the maintainer does

The maintainer looks twice in each batch:

1. **Before the build**, at the Briefs, all in one sitting. In the batch's tickets this is a ticket of its own, labelled `ready-for-human`, and every ticket that builds a sim waits for it.
2. **Before the batch goes live**, at every sim, once, on a phone or a laptop. The batch has one private page on claude.ai for this. It lists the sims, each with a picture of its Original, a link to the running Original, and what is new to try. Under them are the new rows of [the list of small faults](small-faults.md), to say "fix" or "leave" to.

When the maintainer has found nothing in two batches in a row that the second checker missed, the second look covers only the sims with something new and the ones the checker flagged.

### What always waits for the maintainer

1. Anything that goes to `main`, because that puts it live. Small fixes count too.
2. An exemption, from the standard or from the Inventory check.
3. Correcting something that the Original gets wrong.
4. Leaving out something that a learner could see or do in the Original.
5. A change to the standard, the look, a Family pattern or the glossary.
6. Downloading a file, or adding a package.

The Brief lists 2, 3 and 4, so one yes covers them. If one comes up during the build, that sim waits for an answer and the others go on. The builder and the second checker settle everything else.

## When something changes after a sign-off

### The maintainer wants something changed

1. The batch isn't merged yet. All of it waits.
2. An agent writes the maintainer's points in the pull request, and makes the changes on the batch's branch.
3. All checks run again.
4. The second checker looks at what changed, and adds a row to that sim's table.
5. The maintainer tries the changed sims again, and says yes or asks for another round.

| The change | Where it is written, besides the sim |
|---|---|
| only this sim | nowhere |
| what the sim teaches | its Brief, which needs the maintainer's yes again |
| something every sim should have | the standard or the look |

### When a shared drawing or the framework changes

Every sim that uses it changes too, also the ones that are live. Before a batch is merged, pictures of every finished sim are taken from before and after the change, on the same machine. The second checker looks at each sim whose pictures differ, and adds a row to its table. The pictures go into the pull request, for the maintainer.

```bash
npm run pictures
```

It takes the pictures in WebKit, from the commit where the branch left `main` and from the folder as it is now: every option of every choice, and everything that can be opened, on a phone and a laptop screen and in both languages. It lists the sims whose pictures differ, and saves each pair in `stills/compare/`. Then it prints the command that puts up to 50 of them into the pull request, with some from every sim. One sim takes about 20 seconds.

### A live sim turns out wrong

This is for [a serious fault](#serious-and-small-faults). A small one only gets a row in the list.

It gets an issue, and a small pull request of its own that waits for the maintainer's yes. The checks run, and the second checker looks at what changed and adds a row.

The sim stays live meanwhile, because taking it down breaks every link that people have shared. If it shows something false and the fix takes long, the maintainer decides whether to take it down.
