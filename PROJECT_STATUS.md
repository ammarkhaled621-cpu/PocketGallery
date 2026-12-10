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
| `design/` sketches committed before screen code | 🟡 committed in the commit after the initial one; no screen code exists yet |
| README: how to run + Expo SDK version | ⬜ |
| ≥ 8 commits with clear messages | ⬜ (1 so far) |
| Tag `before-test` | ⬜ |
| Tag `v1-final` | ⬜ |
| No fetch / no SQL in screen files | ⬜ (to be checked with grep before each tag) |

## Requirements C1–C8 (slide 10)
| # | Requirement | Status | Notes / evidence |
|---|---|---|---|
| C1 | Search: picture, title, artist; load more | ⬜ | |
| C2 | Detail: big picture, all facts, missing facts hidden | ⬜ | |
| C3 | Saved works: SQLite + Drizzle, survive restart, open offline | ⬜ | |
| C4 | Loading / empty / error / success everywhere; no raw errors, no crashes | ⬜ | |
| C5 | High contrast + Data saver as control → state → style, saved in DB | ⬜ | |
| C6 | screens / components / hooks / api / db folders; no fetch/SQL in screens | ⬜ | |
| C7 | Labels on pictures + icon buttons; big buttons; contrast; largest font | ⬜ | |
| C8 | Page size, debounce/button, cancel old requests, data source shown | ⬜ | |

## Persona features (slides 7–9)
| Persona | Feature | Status |
|---|---|---|
| Raili | Comfort view (picture full screen) | ⬜ |
| Raili | High contrast | ⬜ |
| Raili | Main task works at largest font + screen reader | ⬜ |
| Mikko | Data saver (list pictures load only on tap) | ⬜ |
| Mikko | Continue: app opens at the last search after restart | ⬜ |
| Mikko | Saved works open without network | ⬜ |

## Report material (Ammar writes the PDF; drafts live in `docs/`)
| Item | Status |
|---|---|
| Personas in own words, scenarios, Mermaid journey ≥ 6 steps, 3 test tasks | 🟡 draft in `docs/users.md`; personas must be rewritten in Ammar's own words |
| 3 digital sketches with first decisions | 🟡 `design/` |
| Decision records D1–D13, E1–E3 (7 fields each) | ⬜ |
| D8 state table + Mermaid state diagram | ⬜ |
| D12 ER diagram | ⬜ |
| All 7 design principles + 5 UX rules used; ISO 25010 in every record | ⬜ |
| Break-it tests with screenshots | ⬜ needs Ammar's phone |
| Reflection (decisions that held up, ISO 9241-210, what testing could not show) | ⬜ Ammar |

## Tests
Nothing has been tested yet. Tests are listed here with who ran them and the result.

| Test | How | Result |
|---|---|---|

## Log
- 2026-12-10 — Expo blank-typescript project created and committed; public GitHub repo created and pushed.
- 2026-12-10 — Sketches (design/), PROJECT_STATUS.md and draft user material added.
