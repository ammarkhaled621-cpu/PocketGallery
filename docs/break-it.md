# Break-it tests (step 5)

Slide 22 asks for five cases: airplane mode, a search with no results, a very long title, the largest font,
and many fast taps. Nothing may crash and no raw error text may show.

The tests were done in two parts, kept apart here:

1. **Code and logic review plus automated tests** (Claude, 2026-12-12). Each case was traced through the
   code, odd inputs were sent to the real museum API, and the logic was covered with unit tests. That
   review found 7 problems, which are fixed in commits `60c5819` and `33c906d` (after the `before-test` tag).
2. **On the phone** (Ammar, Expo Go, current `main` with fixes F1–F7). Ammar reported on 2026-12-12 that
   all 16 cases B1–B16 **passed**: no crash, no raw error text. Screenshot IDs refer to
   `docs/screenshots.md`; the screenshot files are not in the repository yet (`docs/screenshots/`).

## Before break-it: main flow on the phone

Reported by Ammar on 2026-12-12 for the `before-test` version (`c900a96`): all six main scenarios passed
on his phone. They covered search, load more, detail, full screen, save / remove / undo, High contrast,
Data saver, settings and the last search kept after a restart, saved works offline, and the largest
font size.

## Problems found and fixed

| # | Case | Found by | Problem in `before-test` | Fix | Proof |
|---|---|---|---|---|---|
| F1 | No results | Real API: `q=&&&` | Punctuation-only search returned the whole collection (41,905 works) | At least 2 letters or digits needed (`meaningfulLength` in `hooks/useArtworkSearch.ts`) | test "punctuation-only input…" |
| F2 | Errors | Real API: `q=<script>` | Museum firewall answers HTTP 403 + HTML; app said "problem on the museum's side" | New error kind `rejected` (400/403/422) → "The museum could not search for this. Try plain words" | test "a refused search…"; B7, V1/V2 |
| F3 | Airplane mode | Code review | After a network error, results did not come back by themselves when the network returned | Auto-retry when `useIsOffline` goes from true to false and the error was offline/timeout | test "restores the last search and retries…"; B4 |
| F4 | Long title | Real API: 234-character titles (`sutra`) | "Saved …" / "Removed …" bar contained the full title and could cover the screen | `shortTitle` (48 characters) in `components/labels.ts` | B9 |
| F5 | Fast taps | Code review | Two fast taps on Remove could run two removals; Undo after a save → remove done while the picture was still copying lost the offline picture | In-flight guard per artwork; Undo looks up the picture by id; picture deleted only if not saved again (`useRemoveWithUndo`) | B15 |
| F6 | Largest font | Code review | The Undo bar was a fixed 72 dp above the bottom; a taller tab bar at large font could be covered | Distance grows with the phone's font scale (`components/Toast.tsx`) | B14 |
| F7 | Long title | Real API: artwork 170823 | A title contained a line break | Titles and artist names are collapsed to one line (`cleanLine` in `api/museum.ts`) | test "turns line breaks in titles…"; B8 |

Checked and **not** a problem:

- **Double tap on a result card or on "View full screen":** React Navigation 7.5's `navigate` reuses the
  current screen when it has the same name (`StackRouter`, `NAVIGATE` case), so a second tap cannot open
  the detail screen twice.
- **Fast taps on Save:** `busyRef` in `useSavedArtwork` ignores taps while a save runs, and saving is an
  upsert, so a repeat can never create a duplicate row.
- **Fast typing:** one request, for the last word only (test "fast typing sends one request…").
- **A new search while one is loading:** the old request is aborted and its results never show (test "a
  new search cancels the old one…").
- **Fast taps on Load more:** one page loads (test "tapping Load more five times…").
- **Settings switched fast:** every change is written in order on the same SQLite connection, and the
  screen changes at once.
- **Odd characters** (`"`, `'`, `\`, `%`, `*`, emoji, 400 letters): the API answers 200 with zero results,
  which shows the empty state.

## Automated evidence (re-run at any time)

| Command | Result on 2026-12-12 |
|---|---|
| `npm test` | 22 / 22 pass (API mapping, errors, cancel, timeout, saved-row mapping, 8 search hook break-it cases) |
| `npm run test:live` | 4 / 4 pass against the real API |
| `npm run typecheck`, `npx expo lint` | clean |
| `npx expo-doctor` | 20 / 20 |
| `node scripts/contrast.mjs` | every text pair ≥ 7:1 in both themes, borders ≥ 3:1 |

## Phone results

Run by Ammar in Expo Go on the current `main` version (with fixes F1–F7). Expected = what the code is
built to do. Result = as reported by Ammar on 2026-12-12; no case needed a further fix.

| ID | Case | Expected | Result | Crash / raw error? | Screenshot |
|---|---|---|---|---|---|
| B1 | Airplane mode, search | "No internet connection" + Try again + Open saved works; banner | ✅ PASSED | No | B1: to add |
| B2 | Airplane mode, saved work | Picture and facts from the phone, "Showing your saved copy" | ✅ PASSED | No | B2: to add |
| B3 | Airplane mode, restart | Last search in the field, offline message | ✅ PASSED | No | B3: to add |
| B4 | Network back | Results appear without a tap | ✅ PASSED | No | B4: to add |
| B5 | No results `zzqqxx` | "No artworks found for…" + Clear search | ✅ PASSED | No | B5: to add |
| B6 | `&&&` | "Type at least 2 letters", no request | ✅ PASSED | No | B6: to add |
| B7 | `<script>` | "The museum could not search for this" | ✅ PASSED | No | B7: to add |
| B8 | Long title list (`page from`, Load more) | Whole title wraps, nothing cut, "Artist unknown" where missing | ✅ PASSED | No | B8: to add |
| B9 | Long title detail + Saved bar | Title wraps; bar shows a shortened title | ✅ PASSED | No | B9: to add |
| B10 | Largest font, search | Nothing cut off, tab labels readable | ✅ PASSED | No | B10: to add |
| B11 | Largest font, detail | Save button and facts reachable, nothing cut off | ✅ PASSED | No | B11: to add |
| B12 | Largest font, settings | Both switches and labels readable and reachable | ✅ PASSED | No | B12: to add |
| B13 | Largest font + High contrast | Nothing cut off, high-contrast colours | ✅ PASSED | No | B13: to add |
| B14 | Largest font, Undo bar | Bar above the tab bar | ✅ PASSED | No | B14: to add |
| B15 | Fast taps | 40 results after 5 taps; one "Saved" bar | ✅ PASSED | No | B15: to add |
| B16 | TalkBack | Card read as "title, artist, button"; picture read as "Picture of the artwork …" | ✅ PASSED | No | B16a, B16b: to add |

**Summary:** 16 / 16 passed on the phone; 0 crashes; 0 raw error messages; no new problems found, so no
code changed after this round.

**Evidence status:** the results above are Ammar's report. Slide 22 and report grade 3 ask for a
screenshot of every case, so B1–B16 (B16 as B16a and B16b) still have to be added to
`docs/screenshots/` and to the report.
