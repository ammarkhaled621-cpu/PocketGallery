# Decision records D1–D13 and E1–E3

> **Draft for the report.** Each record has the seven fields from slide 20. The **Code** field names
> files and functions that exist in the repository (checked against `main`, 2026-12-12). The **Evidence**
> field names automated tests that were run, phone tests Ammar reported, and screenshot IDs
> from `docs/screenshots.md`. A record counts only when its evidence is real, so before the report put
> the actual screenshot in place of each "to add" and the measured taps/time in place of each "to measure".
> Which screenshot IDs already have a file (and which are only partial) is tracked in `docs/screenshots.md`
> ("Status by ID"), and what each B screenshot really shows in `docs/break-it.md`. Files are in `docs/screenshots/`.
>
> **Compared record for step 6: D9** (the `before-test` and `v1-final` versions behave differently;
> screenshots V1 and V2).

Theory used, from the course slides:

- **Seven design principles:** alignment, hierarchy, contrast, repetition, proximity, balance, space.
- **Five UX rules.** The slides name these but do not list them in one place, so this list is still to be
  confirmed (see PROJECT_STATUS open question 2):
  - **U1** Follow real-world conventions in navigation.
  - **U2** No mystery-meat navigation (no icon without a word).
  - **U3** Give feedback for everything; silence is the wrong feedback.
  - **U4** Errors are the system's problem.
  - **U5** Undo is better than "Are you sure?".
- **ISO 25010** (2023 names, as on the slides): e.g. *inclusivity*, *user error protection*, *time
  behaviour*, *resource utilization*, *capacity*, *functional correctness*, *learnability*,
  *self-descriptiveness*, *recoverability*, *fault tolerance*, *modularity*, *testability*.

---

## D1 Navigation: how the user moves between screens
- **Need:** Raili gets lost in menus (journey steps 1–5). Mikko holds the phone in one hand and needs to
  reach the main places with his thumb.
- **Options:** 1) a home screen with buttons to each part; 2) a side drawer (hamburger menu); 3) a bottom
  tab bar with three tabs, plus a stack for the detail screen.
- **Choice:** bottom tabs **Search · Saved · Settings**, each an icon **and** a word. The detail screen
  and Comfort view open on top, with a **"‹ Back"** button that has a word. The Android back button also
  works.
- **Why:** U1, real-world conventions: the bottom tab bar is the standard pattern on both platforms. U2,
  no mystery meat: every tab and the back button has a word. Proximity and space: three big targets
  within thumb reach. ISO 25010: *appropriateness recognizability* and *operability*.
- **Cost:** the tab bar always takes a strip at the bottom of every main screen. At the largest font
  the three tabs are stacked in rows and take about a third of the screen (P1 in `docs/break-it.md`). The search
  field sits at the top, which is the hardest place for Mikko's thumb to reach.
- **Code:** `src/navigation/AppNavigator.tsx` (`Tabs`, `TAB_ICONS`, `AppNavigator`),
  `src/navigation/AppTabBar.tsx`, `src/navigation/tabBarLayout.ts`,
  `src/components/Common.tsx` (`BackButton`).
- **Evidence:** `S1-search-empty.png` and `B14.PNG`: icon and word on every tab at normal font size; `B15.PNG`: the
  "‹ Back" button. Largest font, before and after the P1 fix:
  `B10.PNG` (labels cut off) → `B10-after-fix.PNG` (all three words complete). Switching tabs in the stacked bar:
  `tabBar.test.tsx` (pass); a phone picture of another tab at that size is still to add. S12 to add.

## D2 When search runs: after a pause, or on a button
- **Need:** Mikko wants quick browsing without wasting data. Raili types slowly (journey step 2).
- **Options:** 1) search on every key press; 2) a Search button only; 3) search after a pause in typing,
  **and** the keyboard's Search key for "now".
- **Choice:** option 3: search runs **600 ms** after the last key press, or at once with the keyboard's
  Search key. A new search cancels the one that is still running. Fewer than 2 letters or digits gives
  "Type at least 2 letters" instead of a request.
- **Why:** U3, feedback: results follow typing without an extra step, and "Searching the collection…"
  shows at once. Each request has a cost, so one request per word, not per letter. ISO 25010: *time
  behaviour* and *resource utilization*.
- **Cost:** a 0.6 s wait before results. A slow typist (Raili) may trigger a search halfway through a
  word; it is cancelled when she continues.
- **Code:** `src/hooks/useArtworkSearch.ts` (`SEARCH_DEBOUNCE_MS`, `run`, `submit`, `meaningfulLength`),
  `src/hooks/useDebouncedValue.ts`.
- **Evidence:** tests "fast typing sends one request, for the final word only", "a new search cancels
  the old one", "punctuation-only input…" (`npm test`, pass); `B6.PNG` ("Type at least 2 letters").

## D3 Results: list or grid, what each item shows
- **Need:** Raili needs big pictures and big text. Mikko scrolls with his thumb (journey step 4).
- **Options:** 1) a grid of thumbnails with no text; 2) a two-column grid with small titles; 3) a
  one-column list of large cards: picture, title, artist.
- **Choice:** a one-column list of cards. Every card has the same order: picture (up to 260 dp high),
  **title** (24 dp, bold), **artist** (18 dp), or "Artist unknown". The whole card is one button.
- **Why:** alignment: picture, title and artist share one left edge. Repetition: every card is built
  the same way, so the eye knows where to look. Space: padding inside and 16 dp between cards. ISO 25010:
  *appropriateness recognizability*.
- **Cost:** only one or two works fit on the screen, so Mikko scrolls more than with a grid.
- **Code:** `src/components/ArtworkCard.tsx`, `src/screens/SearchScreen.tsx` (`FlatList`),
  `src/components/labels.ts` (`artistText`).
- **Evidence:** `B8.PNG` (a nine-line title wraps completely), `B4-network-restored.PNG` (large card, "Artist
  unknown", counter); S2 in the standard theme is partial.

## D4 Page size and how more results load
- **Need:** Mikko's small data plan and patchy connection (journey step 4).
- **Options:** 1) no `limit` (the API then sends up to 1000 records); 2) infinite scroll that loads
  pages by itself; 3) 20 per page with a **Load more results** button.
- **Choice:** `PAGE_SIZE = 20`, and the request asks only for `id,title,creators,images`. More results
  load only when the user taps **Load more results**. A counter ("Showing 20 of 84 results") and "That's
  all 84 results" at the end show where you are. Duplicate ids are dropped, and if a page brings nothing
  new the button disappears.
- **Why:** ISO 25010 *resource utilization* and *capacity*: about 20 small records per request. U3,
  feedback: the counter shows how much is left. The user decides when to spend data.
- **Cost:** one extra tap every 20 results.
- **Code:** `src/api/museum.ts` (`PAGE_SIZE`, `searchUrl`), `src/hooks/useArtworkSearch.ts` (`loadMore`,
  `hasMore`), `src/screens/SearchScreen.tsx` (footer).
- **Evidence:** `searchUrl` test "always sends limit…"; live test "searches cat and pages with skip" (no
  repeated ids between pages); test "tapping Load more five times fast loads one page"; `B4-network-restored.PNG`
  ("Showing 20 of 84 results"). Screenshots S3, S4 and the counter at 40 after fast taps (B15) to add.

## D5 Detail screen: order of information, missing data
- **Need:** Raili wants to see the picture big and read about the work (journey steps 5–6). The data is
  uneven: many fields are empty.
- **Options:** 1) show every API field, with "–" for empty ones; 2) a table of all facts first, then the
  picture; 3) picture first, then title, artist and date, then **Save**, then only the facts that exist.
- **Choice:** option 3. The order is picture → title, artist, date → Save → Facts (label above value)
  → About the work → Did you know? → museum link → data source. A missing fact is left out completely.
  A missing artist says "Artist unknown"; a missing picture says "No picture available". HTML tags in the
  texts are removed.
- **Why:** hierarchy: the art is the biggest thing, then the title. Proximity: each label sits directly
  above its value. ISO 25010: *functional correctness* (no empty or wrong facts).
- **Cost:** the facts come in a second request, so they appear a moment after the picture. A work with
  few facts gives a short page.
- **Code:** `src/api/museum.ts` (`toDetail`, `cleanText`, `cleanLine`),
  `src/screens/ArtworkDetailScreen.tsx`.
- **Evidence:** test "keeps only facts that exist and strips HTML" (pass); `B15.PNG` (picture, title, artist, date, Save, in that order) and
  `B11.PNG` (facts), both in High contrast; `S5-detail-top-partial.png` (standard theme).

## D6 Save and remove: how the controls look; undo or confirm
- **Need:** Raili saves favourites and dislikes icons without words. Mikko taps with one thumb on a
  bumpy bus, so mistakes happen (journey step 7).
- **Options:** 1) a small heart icon in the corner; 2) a big **Save** button with a word, and an "Are you
  sure?" dialog on remove; 3) a big Save button, and an **Undo** bar after remove.
- **Choice:** option 3. **Save** is a full-width filled button (56 dp or more) with a heart and the word.
  Once saved it reads "Saved – tap to remove". **Remove** in the Saved list is a full-width button. After
  removing, an Undo bar stays for **6 s**. The sketch had 5 s; it was raised so Raili has time to read
  and reach the bar.
- **Why:** U5, undo is better than "Are you sure?". U2, a word on the button. Contrast: the dark filled
  Save button is the strongest element under the title. Balance: one full-width action, centred in the
  layout. ISO 25010: *user error protection*.
- **Cost:** the button takes a full row. The hook must keep the removed row and its picture file until
  the Undo time is over.
- **Code:** `src/components/AppButton.tsx`, `src/screens/ArtworkDetailScreen.tsx` (Save button),
  `src/screens/SavedScreen.tsx` (Remove), `src/hooks/useSavedArtworks.ts` (`useRemoveWithUndo`,
  `useSavedArtwork`), `src/hooks/useToast.tsx` (`UNDO_TIME_MS`).
- **Evidence:** main-flow test "save / remove / undo" passed on Ammar's phone 2026-12-12.
  Undo sequence on the phone (2026-12-12, 17:36, High contrast): `docs/screenshots/S9-saved-list-high-contrast.png`
  (Cat and Butterfly saved) → `S10-undo-bar-high-contrast.png` (after Remove: "Removed … UNDO" bar above the
  tab bar) → `S10b-undo-restored-saved-list.png` (after tapping UNDO: the work is back in Saved works).
  `B11.PNG` shows **Save** and `B15.PNG` shows "Saved – tap to remove". Still to add: S8 (the "Saved" bar) and proof of
  fast taps (B15 shows only the saved state).

## D7 Visual style: colours, text sizes, spacing (theme file)
- **Need:** Raili: "grey text on white", tiny buttons. Everyone: a calm museum feel.
- **Options:** 1) style each screen separately; 2) a dark gallery look with light grey text; 3) one
  theme file with a warm light background, near-black text, one blue accent, base text 18 dp, an
  8-point spacing scale and a 56 dp minimum touch size.
- **Choice:** option 3. All colours, sizes and spacing come from `theme.ts`. Secondary text is #454545
  (9.6:1), not light grey. High contrast is a second theme with the same keys.
- **Why:** repetition: one button style and one card style everywhere. Contrast: every text pair is at
  least 7:1 (AAA). Space: the scale is 4 / 8 / 16 / 24 / 32. ISO 25010: *inclusivity*.
- **Cost:** big text and spacing mean less fits on one screen. One accent colour is a quiet look.
- **Code:** `src/theme/theme.ts` (`standardTheme`, `highContrastTheme`), `src/hooks/useSettings.tsx`
  (`useTheme`).
- **Evidence:** `node scripts/contrast.mjs`: every text pair from 8.7:1 to 21:1, borders 4.3:1 (run
  2026-12-12); `S2-cat-results-partial.png` (standard) and `B4-network-restored.PNG` (High contrast) show the two themes.

## D8 Feedback for every action (state table and diagram)
- **Need:** Mikko dislikes endless spinners and silence; Raili needs to know what is happening (all
  journey steps).
- **Options:** 1) a spinner only while loading; 2) a different message on every screen; 3) one shared
  status component (loading, empty, error with a way out, info) and a toast for success, every message
  also announced to the screen reader.
- **Choice:** option 3. Every state in the table below has a visible message and, when something is
  wrong, a button that leads on.
- **Why:** U3, feedback, and "silence is also feedback, usually the wrong kind" (slide 22). ISO 25010:
  *self-descriptiveness*.
- **Cost:** more code in the hooks (status values) and more text to keep short.
- **Code:** `src/components/StatusView.tsx`, `src/hooks/useToast.tsx`, `src/components/Toast.tsx`,
  `src/hooks/useArtworkSearch.ts` (`SearchStatus`, `MoreStatus`), `src/hooks/useArtworkDetail.ts`
  (`DetailStatus`).
- **Evidence:** hook tests (pass); `S1-search-empty.png` (idle), `B6.PNG` (too short), `B5.PNG` (empty), `B1-airplane-search.PNG`
  (error), `B4-network-restored.PNG` (success), `S10-undo-bar-high-contrast.png` (Undo bar). S4 and S8 to add.

### State table

| Where | State | What the user sees | Way on |
|---|---|---|---|
| Search | idle | "Find art from the Cleveland Museum of Art" + 5 suggestion buttons | tap a suggestion / type |
| Search | tooShort | "Type at least 2 letters" | keep typing |
| Search | loading | spinner + "Searching the collection…" | wait (old request cancelled on new input) |
| Search | success | "Showing 20 of 84 results for 'cat'" + cards | Load more / open a card |
| Search | empty | "No artworks found for 'x'" + hint | Clear search |
| Search | error | title + plain message by kind (offline / timeout / refused / museum) | Try again · Open saved works · auto-retry when network returns |
| Load more | loading | button "Loading more…" with spinner, disabled | wait |
| Load more | error | message; earlier results stay | Try again |
| Load more | end | "That's all N results." | — |
| Any picture | loading / error / none / data saver | spinner / "Picture could not be loaded. Tap to try again" / "No picture available" / "Tap to load picture" | tap |
| Detail | loading facts | picture + title at once, "Loading details…" | wait |
| Detail | error (not saved) | message by kind | Try again (not for 404) |
| Detail | offline but saved | saved copy + banner "Showing your saved copy" | — |
| Save / Remove | busy | button spinner, disabled | — |
| Save / Remove | success | "Saved '…'. It opens without a network too." / "Removed '…'" + UNDO (6 s) | Undo |
| Save / Remove | failed | "Could not save / remove the artwork. Please try again." | tap again |
| Saved list | loading / empty / error | "Opening your saved works…" / "No saved works yet…" + Go to Search / "could not be opened…" | Go to Search |
| Settings | save failed | "The setting works now but could not be stored…" | — |
| Whole app | offline | banner "No connection. …" on Search and Detail | Saved works |

### State diagram (search)

```mermaid
stateDiagram-v2
    [*] --> Idle: no last search
    [*] --> Loading: last search restored (E3)
    Idle --> TooShort: fewer than 2 letters
    TooShort --> Loading: 2+ letters, 600 ms pause
    Idle --> Loading: type + 600 ms pause / Search key / suggestion
    Loading --> Loading: new input (old request aborted)
    Loading --> Success: results
    Loading --> Empty: 0 results
    Loading --> Error: offline / timeout / refused / museum error
    Error --> Loading: Try again / network returns
    Empty --> Idle: Clear search
    Success --> LoadingMore: Load more results
    LoadingMore --> Success: next 20 added
    LoadingMore --> MoreError: request failed
    MoreError --> LoadingMore: Try again
    Success --> Loading: new search
    Success --> Idle: Clear
```

## D9 Error messages and how the user recovers ⭐ compared in step 6
- **Need:** Mikko loses the network on the bus and dislikes unclear errors (journey step 3).
- **Options:** 1) show the error text from the system ("Network request failed", "HTTP 403"); 2) one
  general "Something went wrong"; 3) a plain message for each kind of failure, saying what happened and
  what to do, with a button.
- **Choice:** option 3. `api/museum.ts` turns every failure into one of six kinds: offline, timeout
  (15 s), server, notFound, rejected, badData. `errorMessages.ts` gives each kind a title and an action.
  Raw error text is never shown. After a network error the search runs again by itself when the
  connection returns.
- **Why:** U4, errors are the system's problem: the message never blames the user and always offers a
  way on ("Try again", "Open saved works"). ISO 25010: *recoverability* and *fault tolerance*.
- **Cost:** the kinds have to be guessed from HTTP codes. A 403 can come from the museum's firewall,
  which the app cannot tell apart from other refusals.
- **Code:** `src/api/museum.ts` (`getJson`, `ApiError`, `REQUEST_TIMEOUT_MS`), `src/api/types.ts`
  (`ApiErrorKind`), `src/hooks/errorMessages.ts` (`friendlyError`), `src/hooks/useArtworkSearch.ts`
  (auto-retry).
- **Evidence:** tests: offline, HTTP 500, bad JSON, 404, timeout, abort, refused, auto-retry (all pass);
  `B1-airplane-search.PNG` (offline) and `B7.PNG` (refused search). `B4-network-restored.PNG` shows the results after
  the network returned; that this happened without a tap is Ammar's report plus the unit test. V1 to add.
- **Comparison of two versions:** in `before-test`, searching `<script>` (the firewall answers 403)
  showed "The museum could not answer – a problem on the museum's side, not yours". That is wrong, because
  the cause is the search text. In `v1-final` (fix F2, commit `60c5819`) it shows "The museum could not
  search for this – Some characters are not accepted. Try plain words". Screenshot V1 still to take on `before-test`; V2 = `B7.PNG`.

## D10 Accessibility: screen reader texts, button and font sizes
- **Need:** Raili uses the largest font and sometimes TalkBack. The API gives no alt text for pictures.
- **Options:** 1) default labels (the screen reader says "image"); 2) use the title as the picture label;
  3) describe the picture with what is known ("Picture of the artwork *title*, by *artist*"), give every
  control a role and label, and let text grow with no fixed heights.
- **Choice:** option 3. Pictures say "Picture of the artwork …". A card is one button: "*title*, *artist*,
  opens the artwork". In Data saver mode the card also offers a "Load picture" screen-reader action.
  Settings rows are switches with a state. Messages are announced. The touch minimum is 56 dp, text is
  never limited to a number of lines, and the app's own components have no fixed height. The
  navigation library's tab bar did have one, so it is now calculated from the font size (P1).
- **Why:** inclusivity; contrast (D7); U2, every icon button has a word. ISO 25010: *inclusivity*.
- **Cost:** long labels take longer to hear. Big text means long titles make tall cards.
- **Code:** `src/components/labels.ts` (`pictureLabel`, `artistText`), `src/components/ArtworkImage.tsx`,
  `src/components/ArtworkCard.tsx` (`accessibilityActions`), `src/screens/SettingsScreen.tsx`
  (`accessibilityRole="switch"`), `src/hooks/useToast.tsx` (`announceForAccessibility`),
  `src/theme/theme.ts` (`minTouch`), `src/navigation/tabBarLayout.ts` (`tabBarLayout`).
- **Evidence:** `B10.PNG` (largest font): the search screen's text grows and wraps, but the tab labels were cut off
  (P1); `B10-after-fix.PNG` shows them complete after the fix. B11, B12 and B14 were photographed at normal font size, so the detail screen,
  Settings and the Undo bar at the largest font are still to show.
  Android TalkBack (B16) was **not tested**, because only an iPhone was available. Additional evidence: Ammar
  reported a successful iPhone VoiceOver test (no screenshot); it does not replace TalkBack.

## D11 Settings: where they are, and their defaults
- **Need:** Raili's High contrast and Mikko's Data saver must be easy to find, easy to understand, and
  kept after a restart.
- **Options:** 1) settings hidden in a gear icon on the search screen; 2) a quick toggle in the header;
  3) a **Settings** tab with one big row per setting: name, one-line explanation, "On/Off" in words, and a
  switch.
- **Choice:** option 3. Both settings are **off** by default, so the first view is the ordinary app. The
  whole row is the target. Built as **control → state → style**: the switch (control) calls
  `setHighContrast`; the settings context (state) updates at once and writes to SQLite; `useTheme()`
  (style) picks the theme that every component styles itself from.
- **Why:** learnability: each setting explains itself in one line. Proximity: the explanation sits
  under its name. ISO 25010: *learnability*.
- **Cost:** Raili has to find the Settings tab once. Defaults are not chosen per person.
- **Code:** `src/screens/SettingsScreen.tsx` (`SettingRow`), `src/hooks/useSettings.tsx`
  (`SettingsProvider`, `useTheme`), `src/db/settingsRepo.ts` (`DEFAULT_SETTINGS`, `updateSettings`),
  `src/db/schema.ts` (`settings`).
- **Evidence:** main-flow test "settings kept after restart" passed on Ammar's phone (2026-12-12);
  `S13-settings-high-contrast.png`; S12 (both off, the defaults) to add.

## D12 What is stored, what is fetched, old data (ER diagram)
- **Need:** Mikko's saved works must open without a network and survive a restart. Settings and the last
  search must also survive a restart.
- **Options:** 1) store nothing and fetch everything; 2) store only the ids of saved works and fetch
  them when opened; 3) store everything needed to show a saved work (fields, facts as JSON, a copy of the
  picture), plus a settings row; fetch everything else.
- **Choice:** option 3, in SQLite with Drizzle. Table `saved_artworks` holds one row per saved work;
  `settings` is a single row. The picture is copied to `Documents/saved-images/<id>.jpg`, from
  expo-image's cache when it is there (no extra data), otherwise downloaded. Only the file name is
  stored, because the folder path can change after an app update. Search results are never stored.
- **Why:** where data lives. CAP: when the network is gone (a partition), the app chooses
  **availability** (it shows the saved copy) over **consistency** (the museum's newest data). ISO 25010:
  *availability* and *recoverability*.
- **Cost:** a saved copy can go out of date when the museum changes a record (the app does not write
  fresh data back). Pictures take about 0.3 MB each on the phone (e.g. 0.27 MB and 0.35 MB for the two `cat` works checked).
- **Code:** `src/db/schema.ts`, `src/db/savedRepo.ts`, `src/db/imageFiles.ts` (`storeImageForOffline`,
  `cleanupOrphanImages`), `src/db/migrations/0000_init.sql`, `src/hooks/useArtworkDetail.ts` (saved copy
  first).
- **Evidence:** test "saved row mapping" (pass); main-flow offline test passed on Ammar's phone
  (2026-12-12); `B2-offline-saved-artwork.PNG` (a saved work opens in airplane mode, picture included).

```mermaid
erDiagram
    SAVED_ARTWORKS {
        integer id PK "museum artwork id"
        text title "not null"
        text creator "null = Artist unknown"
        text creation_date
        text image_url "remote web picture"
        real image_aspect_ratio
        text local_image_file "e.g. 152829.jpg"
        text detail_json "facts and texts for offline"
        integer saved_at "ms, newest first"
    }
    SETTINGS {
        integer id PK "always 1"
        integer high_contrast "boolean, default false"
        integer data_saver "boolean, default false"
        text last_query "continuity, default ''"
    }
    PICTURE_FILE {
        text name PK "Documents/saved-images/<id>.jpg"
    }
    SAVED_ARTWORKS |o--o| PICTURE_FILE : "local_image_file"
```

`SETTINGS` has no relation to `SAVED_ARTWORKS`: it is a single row of app state. `PICTURE_FILE` is a file
on the phone, not a table.

## D13 Code structure: layers and pattern
- **Need:** the app must be easy to change and check. The teacher checks that no screen fetches or runs
  SQL (C6).
- **Options:** 1) everything in the screen components; 2) screens plus one big helper file; 3) layers
  in MVVM: **api** and **db** (model), **hooks** (view-model), **screens** and **components** (view).
- **Choice:** option 3. Only `api/museum.ts` calls `fetch`. Only `db/` uses Drizzle or the file system.
  Hooks hold the state and call api and db. Screens only render hook state and call hook functions.
- **Why:** MVVM and separation of concerns. ISO 25010: *modularity* and *testability* (the hooks and the
  API are unit-tested without a phone).
- **Cost:** more files, and a change to one feature touches three layers.
- **Code:** folders `src/api`, `src/db`, `src/hooks`, `src/components`, `src/screens`; `App.tsx`.
- **Evidence:** a search of `src/screens/` for `fetch(`, `drizzle`, `expo-sqlite`, `db/` and SQL finds
  nothing (2026-12-12); 38 unit tests run without a phone.

---

## E1 Raili: Comfort view
- **Need:** Raili has reduced central vision and wants to see the picture big and clear (journey
  step 6).
- **Options:** 1) pinch-to-zoom on the detail picture; 2) a bigger picture on the detail screen; 3) a
  separate full-screen view: the picture alone on black, with one big **Close** button.
- **Choice:** option 3. Tap the picture or the **View full screen** button. The picture fills the screen
  and keeps its shape. **Close full screen** is a 56 dp white button at the bottom.
- **Why:** balance and space: one centred thing, nothing else, calm. Contrast: the picture on black. U2:
  the button has a word. ISO 25010: *inclusivity*.
- **Cost:** no zoom beyond the screen size; it uses the about 900 px web picture, not the 3400 px print
  version, to save data.
- **Code:** `src/screens/ComfortViewScreen.tsx`, `src/screens/ArtworkDetailScreen.tsx`
  (`openComfortView`), `src/components/AppButton.tsx` (`onDark`).
- **Evidence:** main-flow "full-screen view" passed on Ammar's phone (2026-12-12); screenshot S7 (`docs/screenshots/S7-comfort-view.png`); test task T1 (taps, time) to measure.

## E2 Mikko: Data saver
- **Need:** a small data plan that runs out quickly (journey step 4).
- **Options:** 1) always load the small picture; 2) load no pictures at all; 3) a setting that stops
  pictures in the result list from loading until tapped, while pictures already on the phone still show.
- **Choice:** option 3. With Data saver on, each card shows "Data saver: picture not loaded – Tap to load
  picture". A tap loads that one picture. A picture already in the cache or saved on the phone shows
  without a tap, because it costs no data. Titles and artists always show. The detail screen loads its
  picture, because opening an artwork is the user asking for it.
- **Why:** ISO 25010 *resource utilization*. Control → state → style (D11). U3: the placeholder says why
  there is no picture.
- **Cost:** a list without pictures is less attractive and slower to scan by eye. It takes an extra tap
  per picture.
- **Code:** `src/components/ArtworkImage.tsx` (`deferred`, `getCachePathAsync`),
  `src/components/ArtworkCard.tsx` (`loadRequested`, "Load picture" action), `src/screens/SavedScreen.tsx`
  (no tap needed for local files).
- **Evidence:** main-flow "Data Saver" passed on Ammar's phone (2026-12-12); `B8.PNG` shows a picture waiting for a tap; S16 with
  one picture loaded to add; test task T2 (taps, time) to measure.

## E3 Mikko: Continue where he left off
- **Need:** Mikko dislikes apps that forget where he was (journey step 1).
- **Options:** 1) always open on an empty search; 2) store the last results and show them; 3) store
  the last search word and run it again at start.
- **Choice:** option 3. Every search that runs is written to `settings.last_query`, and clearing the
  search empties it. At start the field already holds the last word, and the search runs again. Offline,
  he sees the word with a clear message, and the results come by themselves when the network returns.
- **Why:** ISO 25010 *recoverability*: the user's place is restored after a restart. U3: he sees at once
  that the app remembered.
- **Cost:** a request at every start (about 20 small records). Results are fresh but the scroll position
  is not kept. Offline he sees the word but no results.
- **Code:** `src/hooks/useArtworkSearch.ts` (initial `query` from `settings.lastQuery`, `setLastQuery`,
  auto-retry), `src/hooks/useSettings.tsx`, `src/db/schema.ts` (`last_query`).
- **Evidence:** test "restores the last search and retries by itself…" (pass); main-flow "persistence
  after restart" passed on Ammar's phone (2026-12-12); `B3-airplane-restart.PNG` shows the last
  search `cat` in the field, but its loaded results mean it does not prove an offline restart (to repeat); test task T3
  (taps, time) to measure.

---

## Coverage check (slide 21: all seven principles, all five UX rules, ISO 25010 in every record)

| Record | Design principles | UX rules | ISO 25010 |
|---|---|---|---|
| D1 | proximity, space | U1, U2 | appropriateness recognizability, operability |
| D2 | — | U3 | time behaviour, resource utilization |
| D3 | alignment, repetition, space | — | appropriateness recognizability |
| D4 | — | U3 | resource utilization, capacity |
| D5 | hierarchy, proximity | — | functional correctness |
| D6 | contrast, balance | U2, U5 | user error protection |
| D7 | repetition, contrast, space | — | inclusivity |
| D8 | — | U3 | self-descriptiveness |
| D9 | — | U4 | recoverability, fault tolerance |
| D10 | contrast | U2 | inclusivity |
| D11 | proximity | — | learnability |
| D12 | — | — | availability, recoverability |
| D13 | — | — | modularity, testability |
| E1 | balance, space, contrast | U2 | inclusivity |
| E2 | — | U3 | resource utilization |
| E3 | — | U3 | recoverability |

Every principle (alignment, hierarchy, contrast, repetition, proximity, balance, space) and every rule
(U1–U5) appears at least once.
