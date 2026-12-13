# Screenshots needed from the phone

Take these on the **current `main` version** (after `git pull`, `npm install`, `npm start`). Save them as
`docs/screenshots/<ID>-<short-description>.png` (e.g. `docs/screenshots/S2-cat-results.png`) so the
decision records and break-it results can point to them. Android: Power + Volume down; iPhone: Side button + Volume up.

## Main-flow screenshots (added 2026-12-12)

Nine phone screenshots were added on 2026-12-12 (taken 17:31–17:36, Expo Go). Each one was opened and
compared with the list below. They were renamed from the phone's `IMG_0264–0272.PNG` names; the image
bytes are unchanged (same MD5 before and after).

| File | Original | What it actually shows | Counts as |
|---|---|---|---|
| `S1-search-empty.png` | IMG_0264 | Search tab, empty field, the five suggestion buttons, data source line, tab bar with icon + word | **S1** ✅ full |
| `S2-cat-results-partial.png` | IMG_0266 | `cat` results scrolled down: "Cat Coffin – Artist unknown" and "Cat and Butterfly – Min Zhen …" cards | **S2** 🟡 partial: not the top of the list, so the "Showing 20 of 84 results" counter is not visible. Also shows the missing-artist case ("Artist unknown") |
| `S2-cat-results-partial-duplicate.png` | IMG_0265 | Same list and same moment, scrolled a little less (artist line of the second card is under the tab bar) | Duplicate of the file above; not needed in the report |
| `S5-detail-top-partial.png` | IMG_0267 | Detail of **Cat and Butterfly**: Back, picture, **View full screen**, title, artist, date 1788 | **S5** 🟡 partial: the **Save** button is below the edge of the screenshot |
| `S7-comfort-view.png` | IMG_0272 | Comfort view: picture alone on black, **Close full screen** button | **S7** ✅ full |
| `S9-saved-list-high-contrast.png` | IMG_0269 | Saved tab in High contrast: "1 saved · open without a network", Cat and Butterfly with **Remove** | **S9** 🟡 partial: one work (S9 asks for 2–3) and High contrast instead of the standard theme. Also usable as High contrast evidence for D7 / E1 |
| `S10b-undo-restored-saved-list.png` | IMG_0271 | Saved tab in High contrast, Cat and Butterfly back in the list ("1 saved"). Ammar confirmed on 2026-12-13 that he took it **after tapping UNDO** on the bar in `S10-undo-bar-high-contrast.png` | **S10b: Undo restoration**, evidence for **D6** (remove → Undo → work restored). Main-flow evidence, **not** a break-it test |
| `S10-undo-bar-high-contrast.png` | IMG_0270 | Saved tab in High contrast right after **Remove**: "Removed "Cat and Butterfly" from saved works" + **UNDO**; the bar sits above the tab bar; empty state behind it | **S10** ✅ (High contrast, not standard). The empty state behind the bar is **S11** 🟡 partial (S11 asks for it after the bar has gone) |
| `S13-settings-high-contrast.png` | IMG_0268 | Settings in High contrast, **High contrast On**, **Data saver On**, font-size note, data source | **S13** ✅ (Data saver is also on, which the screenshot shows openly) |

None of these nine files is break-it evidence.

## Break-it screenshots (added 2026-12-13)

Fifteen iPhone screenshots, B1–B15, with their original file names and unchanged contents. Each image matches
its file name's place in the test order, but not every image shows the expected result. The full comparison
is in `docs/break-it.md`.

| ID | File | Check |
|---|---|---|
| B1 | `B1-airplane-search.PNG` | ✅ Verified |
| B2 | `B2-offline-saved-artwork.PNG` | ✅ Verified (picture, banner) |
| B3 | `B3-airplane-restart.PNG` | 🟡 Unclear |
| B4 | `B4-network-restored.PNG` | 🟡 Partial |
| B5 | `B5.PNG` | ✅ Verified |
| B6 | `B6.PNG` | ✅ Verified (message) |
| B7 | `B7.PNG` | ✅ Verified |
| B8 | `B8.PNG` | ✅ Verified (long title) |
| B9 | `B9.PNG` | 🟡 Partial |
| B10 | `B10.PNG` (before the fix), `B10-after-fix.PNG` (after) | ✅ Verified after the fix (P1) |
| B11 | `B11.PNG` | ⚠️ Not supported |
| B12 | `B12.PNG` | ⚠️ Not supported |
| B13 | `B13.PNG`, `B10-after-fix.PNG` | 🟡 Partial |
| B14 | `B14.PNG` | ⚠️ Not supported |
| B15 | `B15.PNG` | 🟡 Partial |
| B16 | none | ⬜ Not tested |

`B10-after-fix.PNG` was taken on 2026-12-13 at 17:27 (original name `IMG_0302.PNG`, contents unchanged). The
earlier `B10.PNG` is kept as the "before" picture.

The iPhone VoiceOver test was reported as successful by Ammar, without a screenshot. It is additional
accessibility evidence and not a substitute for TalkBack (B16).

## Status by ID

| ID | Status | File |
|---|---|---|
| S1 | ✅ | `S1-search-empty.png` |
| S2 | 🟡 partial (no counter; `B4-network-restored.PNG` shows it, in High contrast) | `S2-cat-results-partial.png` |
| S3 | ⬜ missing | |
| S4 | ⬜ missing | |
| S5 | 🟡 partial (no Save button) | `S5-detail-top-partial.png` |
| S6 | 🟡 partial (facts of another artwork, High contrast; no About text or museum link) | `B11.PNG` |
| S7 | ✅ | `S7-comfort-view.png` |
| S8 | ⬜ missing | |
| S9 | 🟡 partial (High contrast; B9 has 2 works) | `S9-saved-list-high-contrast.png`, `B9.PNG` |
| S10 | ✅ (High contrast) | `S10-undo-bar-high-contrast.png` |
| S10b | ✅ Undo restored the work (D6) | `S10b-undo-restored-saved-list.png` |
| S11 | 🟡 partial (Undo bar still showing) | `S10-undo-bar-high-contrast.png` |
| S12 | ⬜ missing (both settings off) | |
| S13 | ✅ | `S13-settings-high-contrast.png` |
| S14 | ✅ | `B4-network-restored.PNG` |
| S15 | ✅ | `B15.PNG` |
| S16 | 🟡 partial (pictures waiting, none loaded by a tap; High contrast) | `B8.PNG` |
| B1–B16 | see the table above | |
| V1 | ⬜ not run yet (`<script>` on `before-test`) | |
| V2 | ✅ (same as B7) | `B7.PNG` |
| T1–T3 | ⬜ not measured yet (taps, time, end-state screenshot) | |

Totals: S1–S16 → 6 full, 6 partial, 4 missing (S3, S4, S8, S12), plus S10b. (An earlier version of this file
said 5 full and 7 missing before the B files were added; the right count then was 4 full, 4 partial, 8 missing.)
B1–B15 → 16 files: 7 verified (B10 after the fix), 5 partial or unclear, 3 at the wrong font size. B16 → not
tested. V → 1 of 2. T → 0 of 3.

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
| B10 | Largest font, search | iPhone: Settings → Accessibility → Display & Text Size → Larger Text, slider to the end (Android: Display → Font size and Display size). Keep it on for B10–B14. Search `cat`. Include the tab bar. |
| B11 | Largest font, detail | Open an artwork; scroll so the Save button and facts show. |
| B12 | Largest font, settings | Settings tab. |
| B13 | Largest font + High contrast | High contrast on, any results screen. |
| B14 | Largest font, Undo bar | Saved tab, tap **Remove**: the Undo bar must sit above the tab bar, not over it. |
| B15 | Fast taps | Search `cat`, tap **Load more results** five times as fast as you can. The counter must say 40, not 60–120. Also tap **Save** many times fast: only one "Saved" bar. |
| B16 | Screen reader (Android only) | TalkBack on. Focus a result card, then the detail picture. **Not tested: no Android phone.** VoiceOver on the iPhone is recorded separately. |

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
