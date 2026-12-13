# Break-it tests (step 5)

Slide 22 asks for five cases: airplane mode, a search with no results, a very long title, the largest font,
and many fast taps. Nothing may crash and no raw error text may show.

The tests were done in two parts, kept apart here:

1. **Code and logic review plus automated tests** (Claude, 2026-12-12). Each case was traced through the
   code, odd inputs were sent to the real museum API, and the logic was covered with unit tests. That
   review found 7 problems, which are fixed in commits `60c5819` and `33c906d` (after the `before-test` tag).
2. **On the phone** (Ammar, iPhone, Expo Go). Ammar reported B1–B15 as passed and added one screenshot per
   test on 2026-12-13. Each image was then compared with the expected result. **The images do not support
   every reported pass, and B10 showed a real problem (P1), since fixed**; see "Phone results" below.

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
| F4 | Long title | Real API: 234-character titles (`sutra`) | "Saved …" / "Removed …" bar contained the full title and could cover the screen | `shortTitle` (48 characters) in `components/labels.ts` | `B14.PNG` ("Removed …" bar with a shortened title) |
| F5 | Fast taps | Code review | Two fast taps on Remove could run two removals; Undo after a save → remove done while the picture was still copying lost the offline picture | In-flight guard per artwork; Undo looks up the picture by id; picture deleted only if not saved again (`useRemoveWithUndo`) | code review; `B15.PNG` does not show this |
| F6 | Largest font | Code review | The Undo bar was a fixed 72 dp above the bottom; a taller tab bar at large font could be covered | Distance grows with the phone's font scale (`components/Toast.tsx`) | not yet shown: `B14.PNG` is at normal font size |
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
| `npm test` | 38 / 38 pass on 2026-12-13 (API mapping, errors, cancel, timeout, saved-row mapping, 8 search hook break-it cases, 16 tab bar and Undo bar cases) |
| `npm run test:live` | 4 / 4 pass against the real API |
| `npm run typecheck`, `npx expo lint` | clean |
| `npx expo-doctor` | 20 / 20 |
| `node scripts/contrast.mjs` | every text pair ≥ 7:1 in both themes, borders ≥ 3:1 |

## Phone results

Run by Ammar on an iPhone in Expo Go; screenshots taken 2026-12-13, 16:49–17:06, and `B10-after-fix.PNG` at 17:27 on the version with the P1 fix. "Reported" is what Ammar
reported. "Screenshot check" is what the image itself shows (checked by Claude). No screenshot shows a
crash or raw error text.

| ID | Case | Expected | Reported | Screenshot check | File in `docs/screenshots/` | What the image shows |
|---|---|---|---|---|---|---|
| B1 | Airplane mode, search | "No internet connection" + Try again + Open saved works; banner | Passed | ✅ Verified | `B1-airplane-search.PNG` | Airplane icon, search `cat`, banner, friendly error, both buttons |
| B2 | Airplane mode, saved work | Picture and facts from the phone, "Showing your saved copy" | Passed | ✅ Verified (picture, banner) | `B2-offline-saved-artwork.PNG` | Airplane icon, banner, Cat and Butterfly picture. The facts are below the edge of the image |
| B3 | Airplane mode, restart | Last search in the field, offline message | Passed | 🟡 Unclear | `B3-airplane-restart.PNG` | Airplane icon, `cat` in the field and the banner, but also "Showing 20 of 84 results". Results are not stored, so a start without a network should show the offline error. The image fits results that were loaded before the network went off; it does not prove a restart |
| B4 | Network back | Results appear without a tap | Passed | 🟡 Partial | `B4-network-restored.PNG` | Wi-Fi on, banner gone, 20 of 84 `cat` results. A still image cannot show that nobody tapped; the automatic retry is covered by a unit test |
| B5 | No results `zzqqxx` | "No artworks found for…" + Clear search | Passed | ✅ Verified | `B5.PNG` | Message, advice and **Clear search** |
| B6 | `&&&` | "Type at least 2 letters", no request | Passed | ✅ Verified (message) | `B6.PNG` | The message. That no request is sent is covered by a unit test |
| B7 | `<script>` | "The museum could not search for this" | Passed | ✅ Verified | `B7.PNG` | Message, advice, **Try again**, **Open saved works** |
| B8 | Long title list (`page from`, Load more) | Whole title wraps, nothing cut, "Artist unknown" where missing | Passed | ✅ Verified (long title) | `B8.PNG` | A title of nine lines, complete, with its artist. "Artist unknown" is not in this image but is in `B4-network-restored.PNG` |
| B9 | Long title detail + Saved bar | Title wraps; bar shows a shortened title | Passed | 🟡 Partial | `B9.PNG` | The **Saved list** with the complete long title, not the detail screen or the "Saved …" bar. `B14.PNG` shows a shortened title in the "Removed …" bar |
| B10 | Largest font, search | Nothing cut off, tab labels readable | Passed | ✅ Verified after the fix (P1) | `B10.PNG` (before), `B10-after-fix.PNG` (after) | Before: text wraps and stays readable, but each tab label is cut to the top of an "S". After: icon and the complete words Search, Saved and Settings, one row each. The after image shows the empty search screen, not results |
| B11 | Largest font, detail | Save button and facts reachable, nothing cut off | Passed | ⚠️ Not supported | `B11.PNG` | Save button and facts, but at **normal** font size |
| B12 | Largest font, settings | Both switches and labels readable and reachable | Passed | ⚠️ Not supported | `B12.PNG` | Settings at **normal** font size (same text size as `S13-settings-high-contrast.png`) |
| B13 | Largest font + High contrast | Nothing cut off, high-contrast colours | Passed | 🟡 Partial | `B13.PNG`, `B10-after-fix.PNG` | `B13.PNG` is the Settings screen at **normal** font size. `B10-after-fix.PNG` does show largest font with High contrast and complete tab labels, but no results screen |
| B14 | Largest font, Undo bar | Bar above the tab bar | Passed | ⚠️ Not supported | `B14.PNG` | The Undo bar is above the tab bar, but at **normal** font size |
| B15 | Fast taps | 40 results after 5 taps; one "Saved" bar | Passed | 🟡 Partial | `B15.PNG` | Detail screen with "Saved – tap to remove". No result counter and no "Saved" bar, so neither expected result is visible. Load more ×5 is covered by a unit test |
| B16 | Android TalkBack | Card read as "title, artist, button"; picture read as "Picture of the artwork …" | **Not tested** | ⬜ Not tested | none | Ammar only has an iPhone |

**Summary of the screenshot check:** 7 verified (B1, B2, B5, B6, B7, B8, and B10 after the fix) · 5 partial or
unclear (B3, B4, B9, B13, B15) · 3 not supported (B11, B12, B14: normal font size) · 1 not tested (B16).

### Problem P1: tab labels are cut off at the largest font (B10) – labels confirmed fixed on the iPhone, navigation picture pending

- **Seen in:** `B10.PNG`. Only the top of the first letter of Search, Saved and Settings is visible.
- **Cause (from the code before the fix):** the labels follow the phone's font size (`tabBarAllowFontScaling: true` in
  `src/navigation/AppNavigator.tsx`), but React Navigation's tab bar keeps a fixed height (49 plus the safe
  area) and the app does not override it.
- **Who it hurts:** Raili, who uses the largest font. The icons stay visible, but the words do not.
- **Fix (2026-12-13):** `src/navigation/tabBarLayout.ts` calculates the bar from the phone's font size and
  width. The bar grows with the text; when the words no longer fit side by side, `src/navigation/AppTabBar.tsx`
  gives each tab its own full-width row (icon + word). Dynamic Type is not limited. The Undo bar
  (`src/components/Toast.tsx`) uses the same height, so it stays above the tabs, and its message scrolls if
  it is too long, so Undo is always on the screen.
- **Cost:** at the largest size the tab bar takes about a third of Ammar's screen (242 of 678 points).
- **Checked by Claude (2026-12-13), not on a phone:** 16 automated tests (`src/navigation/__tests__/tabBar.test.tsx`).
  The real tab bar and Undo bar were also rendered in Chrome with text scaled like iOS: 9 font sizes from normal
  to the maximum (3.571×), 3 phone shapes, both themes. The old code showed the cut-off labels there; the new
  code showed every label complete at all enlarged sizes, and was pixel-identical to the old code at normal size
  on the two phone shapes compared. This is a simulation, not an iPhone.
- **Seen on the iPhone after the fix:** `B10-after-fix.PNG` (17:27, largest font, High contrast). All three words
  are complete. The bar is 244 points high, the same as in the Chrome simulation.
- **Status:** the cut-off labels are **confirmed fixed on the iPhone**. Not shown by a picture yet: opening another
  tab at the largest font, and the standard theme. Switching tabs in the stacked bar is covered by the automated
  tests. One picture of the Saved or Settings tab at the largest font closes P1 completely.

### Screen readers

- **B16, Android TalkBack: not tested.** Ammar only has an iPhone, so nothing is claimed about TalkBack.
- **Additional accessibility evidence, iPhone VoiceOver:** Ammar reported a successful VoiceOver test on the
  iPhone. There is no screenshot or recording of it. It is a separate check and does **not** replace B16.

### Still needed

- B3: close the app completely in airplane mode, open it again, and take the screenshot before the network
  returns. If Expo Go cannot load the project without a network, write that down instead.
- B9: the detail screen of the long-title work with the "Saved …" bar showing.
- B11, B12, B14: at the largest font, on the version with the P1 fix. B12 (Settings tab) or B14 (Saved tab) also
  closes P1. B14 must show the Undo bar above the stacked tabs.
- B13: a results screen at the largest font with High contrast.
- B15: the counter after five fast taps on Load more ("Showing 40 of 84"), and the single "Saved" bar.
