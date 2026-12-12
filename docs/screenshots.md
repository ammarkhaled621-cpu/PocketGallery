# Screenshots needed from the phone

Take these on the **current `main` version** (after `git pull`, `npm install`, `npm start`). Save them as
`docs/screenshots/<ID>.png` (e.g. `docs/screenshots/S2.png`) so the decision records and break-it
results can point to them. Android: Power + Volume down.

## Status (2026-12-12)

No screenshot files are in the repository yet (`docs/screenshots/` does not exist).

| Group | Test done? | Screenshot |
|---|---|---|
| S1–S16 main flow | ✅ main flow passed on the phone (Ammar, 2026-12-12) | ⬜ 16 to add |
| B1–B16 break-it | ✅ all 16 passed on the phone (Ammar, 2026-12-12) | ⬜ 17 to add (B16a, B16b) — **required for report grade 3** |
| V1 `before-test`, `<script>` | ⬜ not run yet | ⬜ to take |
| V2 current, `<script>` | ✅ same as B7 | ⬜ reuse B7 |
| T1–T3 test tasks | ⬜ taps and time not measured yet | ⬜ 3 to take |

If you already took the B screenshots during the break-it round, just copy them into
`docs/screenshots/` with these names; there is no need to repeat the tests.

Unless a line says otherwise: standard theme, Data saver **off**, normal font size, network **on**.

## Main flow and design (evidence for D1–D13)

| ID | Screen | How to get there |
|---|---|---|
| S1 | Search, empty | Tap **Clear** in the search field. Shows the suggestion buttons. |
| S2 | Search results | Search `cat`. Top of the list with "Showing 20 of 84 results…" and the first cards. |
| S3 | Load more | Scroll to the bottom of the `cat` results: **Load more results** button and the data source line. |
| S4 | After Load more | Tap **Load more results**; the counter says "Showing 40 of …". |
| S5 | Detail, top | Open **Cat and Butterfly** (Min Zhen): picture, title, artist, date, **Save** button. |
| S6 | Detail, facts | Same artwork, scrolled down: Facts, About the work, **Open on clevelandart.org**, data source. |
| S7 | Comfort view | Tap **View full screen**. |
| S8 | Saved toast | Back on the detail screen, tap **Save**: the "Saved … opens without a network too" bar. |
| S9 | Saved list | Save two or three works, then open the **Saved** tab. |
| S10 | Undo bar | In Saved, tap **Remove** on one work: the "Removed … UNDO" bar. |
| S11 | Saved, empty | Remove all saved works (let the Undo bar disappear). |
| S12 | Settings | Settings tab, both settings off. |
| S13 | High contrast, Settings | Turn **High contrast** on. |
| S14 | High contrast, results | With High contrast on, search `cat`. |
| S15 | High contrast, detail | Open an artwork with High contrast on. |
| S16 | Data saver, results | High contrast off, **Data saver** on, search `flowers`. Tap **Tap to load picture** on one card only, then take the screenshot (one loaded, the others waiting). |

## Break-it tests (slide 22)

| ID | Case | How |
|---|---|---|
| B1 | Airplane mode, search | Airplane mode **on**, search `horse`: error message, **Try again** and the "No connection" banner. |
| B2 | Airplane mode, saved work | Still offline: Saved tab → open a saved work. Picture and facts show, with the banner "Showing your saved copy". |
| B3 | Airplane mode, restart | Still offline: close Pocket Gallery completely (swipe it away in Expo Go too) and open it again. The last search is in the field, with the offline error. |
| B4 | Network comes back | From B3, turn airplane mode **off** and wait, without touching the app: the results appear by themselves. |
| B5 | No results | Search `zzqqxx`. |
| B6 | Punctuation only | Search `&&&`: "Type at least 2 letters". |
| B7 | Refused search | Search `<script>`: "The museum could not search for this". |
| B8 | Very long title, list | Search `page from`, tap **Load more results**, scroll to results 22–25 (very long titles, one with no artist). |
| B9 | Very long title, detail | Open one of those works. Save it and screenshot the shortened title in the "Saved …" bar. |
| B10 | Largest font, search | Phone settings → Display → Font size **and** Display size both to the largest. Search `cat`. Include the tab bar. |
| B11 | Largest font, detail | Open an artwork; scroll so the Save button and facts show. |
| B12 | Largest font, settings | Settings tab. |
| B13 | Largest font + High contrast | High contrast on, any results screen. |
| B14 | Largest font, Undo bar | Saved tab, tap **Remove**: the Undo bar must sit above the tab bar, not over it. |
| B15 | Fast taps | Search `cat`, tap **Load more results** five times as fast as you can. The counter must say 40, not 60–120. Also tap **Save** many times fast: only one "Saved" bar. |
| B16 | Screen reader | TalkBack on (with "Display speech output" on in TalkBack settings → Advanced/Developer settings, so the spoken text shows on screen). Focus a result card, then the detail picture. One screenshot each (B16a, B16b). |

Write down in the table in `docs/break-it.md` what happened in each case, especially anything that
looked wrong, even if it did not crash.

## Comparison of two versions (step 6, decision D9)

Two screenshots of the same case, one per version.

| ID | Version | How |
|---|---|---|
| V1 | `before-test` | `git checkout before-test`, `npm install`, `npm start`, search `<script>`. Screenshot. |
| V2 | current | `git checkout main`, `npm install`, `npm start`, search `<script>`. (Same as B7, so B7 can be reused.) |

Afterwards make sure you are back on `main` (`git status` says "On branch main").

## Test tasks with time and taps (T1–T3 in docs/users.md)

Do each task once, as if you were the persona, and write down the number of taps, the time, and
whether the "it works if…" criterion was met. A screenshot of the end state of each is enough
(T1.png, T2.png, T3.png).

## Already done earlier?

Step 1 asked for "a screenshot of the first pictures on your phone" at the very start. If you did
not take one then, do not recreate it now: S2 shows the same thing, and the report can say honestly
when it was taken.
