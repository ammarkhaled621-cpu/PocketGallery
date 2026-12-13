# Screenshots needed from the phone

Take these on the **current `main` version** (after `git pull`, `npm install`, `npm start`). Save them as
`docs/screenshots/<ID>-<short-description>.png` (e.g. `docs/screenshots/S2-cat-results.png`) so the
decision records and break-it results can point to them. Android: Power + Volume down; iPhone: Side button + Volume up.

## Evidence available (checked 2026-12-12)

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

What these screenshots do **not** show:

- **No break-it case (B1–B16).** Wi-Fi is on in every image, there is no error, no `zzqqxx` / `&&&` /
  `<script>` search, no long title, no Load more counter, and nothing proves the largest font size or a
  screen reader. They are therefore **not** used as break-it evidence.
- **The phone looks like an iPhone/iOS device** (Expo Go's blue tools button, iOS status icons on the
  right). The B16 instructions say TalkBack (Android); on iOS the screen reader is **VoiceOver**. The
  report should name the screen reader that was actually used.

## Status by ID

| ID | Status | File |
|---|---|---|
| S1 | ✅ | `S1-search-empty.png` |
| S2 | 🟡 partial (no counter) | `S2-cat-results-partial.png` |
| S3 | ⬜ missing | |
| S4 | ⬜ missing | |
| S5 | 🟡 partial (no Save button) | `S5-detail-top-partial.png` |
| S6 | ⬜ missing | |
| S7 | ✅ | `S7-comfort-view.png` |
| S8 | ⬜ missing | |
| S9 | 🟡 partial (1 work, High contrast) | `S9-saved-list-high-contrast.png` |
| S10 | ✅ (High contrast) | `S10-undo-bar-high-contrast.png` |
| S10b | ✅ Undo restored the work (D6) | `S10b-undo-restored-saved-list.png` |
| S11 | 🟡 partial (Undo bar still showing) | `S10-undo-bar-high-contrast.png` |
| S12 | ⬜ missing (both settings off) | |
| S13 | ✅ | `S13-settings-high-contrast.png` |
| S14 | ⬜ missing (results in High contrast) | |
| S15 | ⬜ missing (detail in High contrast) | |
| S16 | ⬜ missing (Data saver results) | |
| B1–B16 | ⬜ missing: tests **passed** on the phone (Ammar's report), but no screenshot yet; **required for report grade 3** | |
| V1 | ⬜ not run yet (`<script>` on `before-test`) | |
| V2 | ⬜ missing (can reuse B7) | |
| T1–T3 | ⬜ not measured yet (taps, time, end-state screenshot) | |

Totals: S1–S16 → 5 full, 4 partial, 7 missing, plus S10b (Undo restored, D6). B1–B16 → 0 of 17 files. V → 0 of 2. T → 0 of 3.

The most important gap for the grade is B1–B16. If you took any of them during the break-it round,
copy them in as `docs/screenshots/B<n>-<short-description>.png`; there is no need to repeat the tests.
For the partial S screenshots, one extra screenshot each is enough (e.g. scroll to the top of `cat`
for S2, scroll down a little on the detail screen for S5 and S6).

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
