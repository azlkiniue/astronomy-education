# Small faults

What is wrong in the finished Next-gen sims and their framework, and can wait. [When a sim is done](done.md#serious-and-small-faults) says when a fault is small. A serious one doesn't belong here, because it is fixed right away.

- **Whoever finds one adds a row**, on the branch they are working on. It gets no issue and no pull request of its own.
- **The maintainer reads the new rows once in each batch**, before it goes live, and says "fix" or "leave". Until then the last cell has a "–".
- **"Fix"** is the first work of the next batch. The row goes when the fault is gone.
- **"Leave"** stays here, so that nobody reports it again.

| Where | What is wrong | What could be done | Found in | The maintainer |
|---|---|---|---|---|
| Framework | On a phone held sideways, the explanation and "Another one" can be below the window after an answer | Bring them into view, as the question is | [#42](https://github.com/azlkiniue/astronomy-education/pull/42) | – |
| Framework | On a phone held sideways, a fold that is opened near the bottom stays below the window. No finished sim has folds yet | Bring it into view | [#42](https://github.com/azlkiniue/astronomy-education/pull/42) | – |
| Framework | In the phone's layout, Shift+Tab from About can put the focus on a card behind the picture | Bring the card into view | [#42](https://github.com/azlkiniue/astronomy-education/pull/42) | – |
| Framework | On a laptop with a touch screen, after a scroll that starts with a finger on a number box, the next press of the mouse in it can select the whole number once more | Not known | [#41](https://github.com/azlkiniue/astronomy-education/pull/41) | – |
| Framework | On a phone, the Indonesian sentence at the top while help is open has three lines, and the first and last are partly cut off | Shorten it | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| Framework | On a phone, the "?" of Numbers covers the end of the phase's name while help is open | Give it a row of its own | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | A screen reader calls the "?" of the eye, of Numbers and of Why only "Help:" | Give them names | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | The eye is cut off at the edge of the picture | Leave room for it. The picture on a phone gets about 8% smaller | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | From the Sun on day 0, the arrow runs through the word "Earth" | Keep names clear of the arrow | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | On a phone, "Matahari" and "Bulan" touch on day 17.5 | More room between names | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | The time bar says "Day 16" while Numbers says "17.0 of 28", because only one of them rounds down | Round both down | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| `moonphases` | The Inventory doesn't mention the ClassAction logo | Add it as "left out", also in the Brief | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
| [Orbit views](orbit-views.md) | V24 doesn't say that the viewpoint stays where a Challenge asks from | Add it | [#40](https://github.com/azlkiniue/astronomy-education/pull/40) | – |
