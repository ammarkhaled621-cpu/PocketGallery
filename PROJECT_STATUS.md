# Pocket Gallery — project status

Source of truth: `Graded_UI_Exercise.pptx` (29 slides, UI Programming, Savonia, autumn 2026).
Legend: ✅ done and verified · 🟡 in progress / built but not yet verified on a phone · ⬜ not started.
"Verified" names how: **tsc/lint/unit test** (run by Claude) or **phone** (run by Ammar in Expo Go).

## Environment
- Expo SDK **58** (`expo ~58.1.2`), React Native 0.88.2, React 19.3, TypeScript 6.0, Node 26.15 (Homebrew).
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
   in step 6" (slide 21): step 6 on slide 23 does not describe the comparison. Planned: compare the
   sketch with the built app for one record (e.g. D4 or E2) and/or before-test vs v1-final.
4. **`npm run reset-project`** (slide 16): this script exists only in the default Expo template. The
   project was created with `--template blank-typescript`, which is already empty, so the first
   commit is an empty Expo project without running it.

## Hand-in: repository (slide 24, 29)
| Item | Status |
|---|---|
| Public repo, first commit = empty Expo project | ✅ `a42a40c Initial commit`, repo public (verified with `gh repo view`) |
| `design/` sketches committed before screen code | ✅ `640f248` sketches; first screen code in `ea51bed` (verified with `git log`) |
| README: how to run + Expo SDK version | ✅ README.md (SDK 58, Node versions from `expo` package engines) |
| ≥ 8 commits with clear messages | 🟡 8 after this commit |
| Tag `before-test` | ⬜ after Ammar's first phone run confirms the app works |
| Tag `v1-final` | ⬜ |
| No fetch / no SQL in screen files | ✅ grep of `src/screens/` finds no fetch, drizzle, db or SQL (re-check before each tag) |

## Requirements C1–C8 (slide 10)
🟡 = built, type-checked, linted and bundled, **not yet tried on a phone**.

| # | Requirement | Status | Where |
|---|---|---|---|
| C1 | Search: picture, title, artist; load more | 🟡 | `screens/SearchScreen.tsx`, `hooks/useArtworkSearch.ts`, `components/ArtworkCard.tsx` |
| C2 | Detail: big picture, all facts, missing facts hidden | 🟡 | `screens/ArtworkDetailScreen.tsx`, `api/museum.ts` (`toDetail` keeps only facts with a value; unit-tested) |
| C3 | Saved works: SQLite + Drizzle, survive restart, open offline | 🟡 | `db/schema.ts`, `db/savedRepo.ts`, `db/imageFiles.ts`, `hooks/useSavedArtworks.ts`, `screens/SavedScreen.tsx` |
| C4 | Loading / empty / error / success everywhere; no raw errors, no crashes | 🟡 | `components/StatusView.tsx`, `hooks/errorMessages.ts`, `hooks/useToast.tsx` |
| C5 | High contrast + Data saver as control → state → style, saved in DB | 🟡 | control `screens/SettingsScreen.tsx` → state `hooks/useSettings.tsx` → style `theme/theme.ts` + `useTheme()`; stored in `settings` table |
| C6 | screens / components / hooks / api / db folders; no fetch/SQL in screens | ✅ | folder layout under `src/`; grep check above |
| C7 | Labels on pictures + icon buttons; big buttons; contrast; largest font | 🟡 | `components/labels.ts`, 56 dp min touch, contrast ✅ (`node scripts/contrast.mjs`: all text ≥ 7:1); largest font **needs phone test** |
| C8 | Page size, debounce/button, cancel old requests, data source shown | 🟡 | `PAGE_SIZE = 20`, 600 ms debounce + Search key, `AbortController` (cancel unit-tested), `DataSourceNote` on every screen |

## Persona features (slides 7–9)
| Persona | Feature | Status | Where |
|---|---|---|---|
| Raili | Comfort view (picture full screen) | 🟡 | `screens/ComfortViewScreen.tsx` (tap picture or "View full screen") |
| Raili | High contrast | 🟡 | `theme/theme.ts` `highContrastTheme` |
| Raili | Main task works at largest font + screen reader | 🟡 | no fixed heights, labels/roles on all controls; **needs phone test with TalkBack** |
| Mikko | Data saver (list pictures load only on tap) | 🟡 | `components/ArtworkImage.tsx` `deferred`, `ArtworkCard` "Load picture" a11y action |
| Mikko | Continue: app opens at the last search after restart | 🟡 | `settings.last_query`, `useArtworkSearch` initial query |
| Mikko | Saved works open without network | 🟡 | picture copied to `Documents/saved-images/`, detail JSON stored, `useArtworkDetail` falls back to saved copy |

## Report material (Ammar writes the PDF; drafts live in `docs/`)
| Item | Status |
|---|---|
| Personas in own words, scenarios, Mermaid journey ≥ 6 steps, 3 test tasks | 🟡 draft in `docs/users.md`; personas must be rewritten in Ammar's own words |
| 3 digital sketches with first decisions | ✅ `design/` |
| Decision records D1–D13, E1–E3 (7 fields each) | ⬜ next; Evidence fields need Ammar's screenshots |
| D8 state table + Mermaid state diagram | ⬜ |
| D12 ER diagram | ⬜ |
| All 7 design principles + 5 UX rules used; ISO 25010 in every record | ⬜ (5 UX rules: see open question 2) |
| Break-it tests with screenshots | ⬜ needs Ammar's phone |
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
| Everything on the phone (search, detail, save, restart, offline, settings, font, TalkBack) | Expo Go | Ammar | ⬜ |

## Log
- 2026-12-10 — Expo blank-typescript project created and committed; public GitHub repo created and pushed.
- 2026-12-10 — Sketches (design/), PROJECT_STATUS.md and draft user material added.
- 2026-12-10 — API layer + tests, SQLite/Drizzle data layer, hooks, components, all five screens, README. Waiting for the first phone run.
