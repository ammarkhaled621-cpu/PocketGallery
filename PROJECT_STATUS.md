# Pocket Gallery — project status

Source of truth: `Graded_UI_Exercise.pptx` (29 slides, UI Programming, Savonia, autumn 2026).
Legend: ✅ done and verified · 🟡 in progress / built but not yet verified on a phone · ⬜ not started.
"Verified" names how: **tsc/lint/unit test** (run by Claude) or **phone** (run by Ammar in Expo Go).

## Environment
- Expo SDK **58** (`expo ~58.1.3`), React Native 0.88.2, React 19.3, TypeScript 6.0, Node 26.15 (Homebrew).
- Runs in **Expo Go** (no custom native code, no web support).
- Repo: https://github.com/ammarkhaled621-cpu/PocketGallery (public).

## Open questions for the teacher ⚠️
1. **Two or three personas?** The brief and slides 2, 7–9 describe two personas (Raili, Mikko), and
   the programming grade 4 says "all two personas". The report grade 1 (slide 26) says "the three
   personas", and step 2 (slide 17) asks for "three scenarios" but "3 test tasks, one per persona".
   Current approach: two personas, two scenarios, three test tasks (T1 Raili, T2 + T3 Mikko).
2. **"Five UX rules from the course"** (slides 21, 26, 29): the slides do not list them. Seen in the
   slides: *errors are the system's problem*, *undo is better than "Are you sure?"*, *no
   mystery-meat navigation (no icon without a word)*, *real-world navigation / conventions*,
   *feedback / silence is the wrong feedback*. **Ammar: confirm the official list from the course material.**
3. **Step 6 "comparison of two versions"** (slide 5) and "Mark one record as the decision you compare
   in step 6" (slide 21): step 6 on slide 23 does not describe the comparison. Chosen: **D9**, the same
   `<script>` search in `before-test` and the final version (screenshots V1, V2). Slide 18 also suggests
   comparing the sketches with the finished app; the report can do both.
4. **`npm run reset-project`** (slide 16): this script exists only in the default Expo template. The
   project was created with `--template blank-typescript`, which is already empty, so the first
   commit is an empty Expo project without running it.

## Hand-in: repository (slide 24, 29)
| Item | Status |
|---|---|
| Public repo, first commit = empty Expo project | ✅ `a42a40c Initial commit`, repo public (verified with `gh repo view`) |
| `design/` sketches committed before screen code | ✅ `640f248` sketches; first screen code in `ea51bed` (verified with `git log`) |
| README: how to run + Expo SDK version | ✅ README.md (SDK 58, Node versions from `expo` package engines) |
| ≥ 8 commits with clear messages | ✅ more than 8 (13 before this update); count with `git rev-list --count main` |
| Tag `before-test` | ✅ on `c900a96` (the version Ammar tested), pushed; verified with `git ls-remote --tags` |
| Tag `v1-final` | ⬜ waiting for B11–B14 at the largest font, repeated break-it screenshots, final checks and Ammar's go-ahead |
| No fetch / no SQL in screen files | ✅ grep of `src/screens/` finds no fetch, drizzle, db or SQL (re-check before each tag) |

## Requirements C1–C8 (slide 10)
Phone status: main flow passed on Ammar's phone (`before-test`), and Ammar reported B1–B15 as passed on an iPhone. The screenshots confirm 7 of them. B10 showed problem P1 (tab labels cut off at the largest font); **`B10-after-fix.PNG` confirms the labels are complete on the iPhone**; see `docs/break-it.md`. ✅ = code checks by Claude + phone test by Ammar.

| # | Requirement | Status | Where |
|---|---|---|---|
| C1 | Search: picture, title, artist; load more | ✅ | `screens/SearchScreen.tsx`, `hooks/useArtworkSearch.ts`, `components/ArtworkCard.tsx` |
| C2 | Detail: big picture, all facts, missing facts hidden | ✅ | `screens/ArtworkDetailScreen.tsx`, `api/museum.ts` (`toDetail` keeps only facts with a value; unit-tested) |
| C3 | Saved works: SQLite + Drizzle, survive restart, open offline | ✅ | `db/schema.ts`, `db/savedRepo.ts`, `db/imageFiles.ts`, `hooks/useSavedArtworks.ts`, `screens/SavedScreen.tsx` |
| C4 | Loading / empty / error / success everywhere; no raw errors, no crashes | ✅ | `components/StatusView.tsx`, `hooks/errorMessages.ts`, `hooks/useToast.tsx` |
| C5 | High contrast + Data saver as control → state → style, saved in DB | ✅ | control `screens/SettingsScreen.tsx` → state `hooks/useSettings.tsx` → style `theme/theme.ts` + `useTheme()`; stored in `settings` table |
| C6 | screens / components / hooks / api / db folders; no fetch/SQL in screens | ✅ | folder layout under `src/`; grep check above |
| C7 | Labels on pictures + icon buttons; big buttons; contrast; largest font | 🟡 | `components/labels.ts`, 56 dp min touch, contrast ✅ (`node scripts/contrast.mjs`: all text ≥ 7:1); largest font: tab labels (P1) confirmed on the iPhone; 🟡 until B11, B12 and B14 are shown at the largest font |
| C8 | Page size, debounce/button, cancel old requests, data source shown | ✅ | `PAGE_SIZE = 20`, 600 ms debounce + Search key, `AbortController` (cancel unit-tested), `DataSourceNote` on every screen |

## Persona features (slides 7–9)
| Persona | Feature | Status | Where |
|---|---|---|---|
| Raili | Comfort view (picture full screen) | ✅ | `screens/ComfortViewScreen.tsx` (tap picture or "View full screen") |
| Raili | High contrast | ✅ | `theme/theme.ts` `highContrastTheme` |
| Raili | Main task works at largest font + screen reader | 🟡 | labels/roles on all controls; tab labels at the largest font (P1) confirmed on the iPhone; detail, Settings and Undo bar at that size not shown yet; TalkBack **not tested** (no Android phone); iPhone VoiceOver reported successful by Ammar, as separate evidence |
| Mikko | Data saver (list pictures load only on tap) | ✅ | `components/ArtworkImage.tsx` `deferred`, `ArtworkCard` "Load picture" a11y action |
| Mikko | Continue: app opens at the last search after restart | ✅ | `settings.last_query`, `useArtworkSearch` initial query |
| Mikko | Saved works open without network | ✅ | picture copied to `Documents/saved-images/`, detail JSON stored, `useArtworkDetail` falls back to saved copy |

## Report material (Ammar writes the PDF; drafts live in `docs/`)
| Item | Status |
|---|---|
| Personas in own words, scenarios, Mermaid journey ≥ 6 steps, 3 test tasks | 🟡 draft in `docs/users.md`; personas must be rewritten in Ammar's own words |
| 3 digital sketches with first decisions | ✅ `design/` |
| Decision records D1–D13, E1–E3 (7 fields each) | 🟡 `docs/decisions.md`: all 16 × 7 fields; every Code reference checked to exist; phone results filled in; Evidence still needs screenshots (marked "to add") and T1–T3 measurements ("to measure") |
| D8 state table + Mermaid state diagram | ✅ in `docs/decisions.md` |
| D12 ER diagram | ✅ in `docs/decisions.md` |
| All 7 design principles + 5 UX rules used; ISO 25010 in every record | 🟡 coverage table in `docs/decisions.md`; the 5 UX rules still need confirming (open question 2) |
| Break-it tests with screenshots | 🟡 review, fixes F1–F7, automated tests and phone round in `docs/break-it.md`. Screenshots B1–B15 are in: 7 verified (B10 after the P1 fix), 5 partial or unclear (B3, B4, B9, B13, B15), B11, B12 and B14 at the wrong font size. B16 not tested. S screenshots: `docs/screenshots.md`, "Status by ID" |
| Reflection (decisions that held up, ISO 9241-210, what testing could not show) | ⬜ Ammar |

## Tests
Claude cannot run the app on a phone or simulator (no Xcode on this Mac); every phone test is run by Ammar.

| Test | How | Who | Result |
|---|---|---|---|
| API mapping: missing artist/picture/title, bad width/height, items without id | `npm test` (mocked fetch) | Claude | ✅ pass |
| API errors: offline, HTTP 500, bad JSON, 404 → friendly kinds | `npm test` | Claude | ✅ pass |
| Stale request cancelled → AbortError, not an error for the user | `npm test` | Claude | ✅ pass |
| Hanging request → timeout after 15 s | `npm test` (fake timers) | Claude | ✅ pass |
| Detail keeps only existing facts, strips HTML | `npm test` | Claude | ✅ pass |
| Saved row → detail, broken JSON falls back | `npm test` | Claude | ✅ pass |
| Real API: "cat" paging without duplicates, no-result query, detail, 404 | `npm run test:live` | Claude | ✅ pass (2026-12-10) |
| TypeScript, ESLint | `npm run typecheck`, `npx expo lint` | Claude | ✅ clean |
| iOS + Android bundles build | `npx expo export` | Claude | ✅ |
| SDK / Expo Go compatibility | `npx expo-doctor` | Claude | ✅ 20/20 |
| Contrast of all theme pairs | `node scripts/contrast.mjs` | Claude | ✅ all text ≥ 7:1, borders ≥ 3:1 |
| Main flow: search, load more, detail, full screen, save/remove/undo, High contrast, Data saver, restart, offline, largest font | Expo Go | Ammar | ✅ passed, 2026-12-12 (`before-test`) |
| Search hook break-it logic: fast typing, stale requests, 5× Load more, punctuation, no results, 403, restore + auto-retry, clear | `npm test` | Claude | ✅ pass (verified the tests fail when fixes are reverted) |
| Odd inputs against the real API (`" ' \\ % * &&& <script> emoji`, 400 chars) | curl | Claude | ✅ led to fixes F1, F2 |
| Break-it round B1–B16 on the phone | Expo Go | Ammar | 🟡 B1–B15 reported passed; screenshots verify 7 (B10 after the P1 fix); B16 (TalkBack) not tested |
| iPhone VoiceOver (additional, not a substitute for B16) | Expo Go | Ammar | ✅ reported successful; no screenshot |
| Test tasks T1–T3 with taps and time | Expo Go | Ammar | ⬜ not measured yet |
| V1: `<script>` on `before-test` | Expo Go | Ammar | ⬜ |

## Log
- 2026-12-10 — Expo blank-typescript project created and committed; public GitHub repo created and pushed.
- 2026-12-10 — Sketches (design/), PROJECT_STATUS.md and draft user material added.
- 2026-12-10 — API layer + tests, SQLite/Drizzle data layer, hooks, components, all five screens, README. Waiting for the first phone run.
- 2026-12-12 — Ammar: main flow passed on the phone. Tag `before-test` on `c900a96`. Break-it review: 7 problems fixed (F1–F7), hook tests added, SDK 58 patch updates. Decision records, break-it doc and screenshot list written.
- 2026-12-12 — Ammar: break-it round B1–B16 passed on the phone (16/16, no crash, no raw error). Docs updated; no app code changed. Remaining: screenshots, T1–T3 measurements, V1, report, then `v1-final`.
- 2026-12-12 — 9 phone screenshots added, renamed to descriptive names (bytes unchanged) and mapped to S IDs in `docs/screenshots.md`; none shows a break-it case. The screenshots look like an iPhone, so the B16 screen reader was probably VoiceOver rather than TalkBack (Ammar to confirm).
- 2026-12-13 — Ammar confirmed IMG_0271 was taken after tapping UNDO: renamed `S10b-undo-restored-saved-list.png` (bytes unchanged) and used as D6 evidence (main flow, not break-it).
- 2026-12-13 — B1–B15 iPhone screenshots added and compared with the expected results. This corrects the 2026-12-12 entry "16/16 passed": 6 verified, 4 partial or unclear, 4 at the wrong font size, and B10 shows the tab labels cut off (P1, open). B16 corrected to not tested: the phone is an iPhone, so TalkBack could not be used; VoiceOver recorded separately. No app code changed.
- 2026-12-13 — P1 fixed in code: the tab bar grows with the font and stacks its tabs when the words no longer fit; the Undo bar follows. 38/38 unit tests (16 new), tsc, lint, expo-doctor 20/20, iOS and Android bundles OK; rendered in Chrome at 9 font sizes in both themes. iPhone retest pending.
- 2026-12-13 — `B10-after-fix.PNG` (iPhone, 17:27, largest font, High contrast) confirms complete tab labels after the P1 fix. Only this post-fix screenshot was available; B11–B14 at the largest font are still missing, so C7 and Raili's largest-font row stay 🟡.
- 2026-12-13 — Final report PDF written (14 pages + 2 appendix pages). Final checks: 38/38 unit tests, 4/4 live API tests, tsc, lint, expo-doctor 20/20. User journey diagram corrected (colons broke two-part step names). Not done: T1–T3 measurements, V1 screenshot, post-fix B11–B14 screenshots, TalkBack. `v1-final` not created yet.
