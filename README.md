# Pocket Gallery

A React Native + Expo app for exploring the open collection of the
[Cleveland Museum of Art](https://openaccess-api.clevelandart.org). Search artworks, see the pictures big,
read the facts and save favourites that open without a network.

Graded assignment for UI Programming, Savonia University of Applied Sciences (autumn 2026).

**Expo SDK 58** (`expo ~58.1.2`), React Native 0.88, React 19.3, TypeScript 6.0. Runs in **Expo Go**.

## Run the app

Requirements: Node.js 22.13+, 24.3+ or 26+ (what Expo SDK 58 supports; developed with Node 26), and the
**Expo Go** app (for SDK 58) on an Android or iOS phone.

```bash
git clone https://github.com/ammarkhaled621-cpu/PocketGallery.git
cd PocketGallery
npm install
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). The phone and the computer must be on the
same network; if they are not, use `npx expo start --tunnel`.

## Checks

```bash
npm run typecheck        # TypeScript
npx expo lint            # ESLint
npm test                 # unit tests (API mapping, errors, cancel, timeout; saved-row mapping)
npm run test:live        # calls the real museum API
node scripts/contrast.mjs  # WCAG contrast of every theme colour pair
```

## Features

| | |
|---|---|
| Search (C1) | Starts 0.6 s after typing stops or on the keyboard's Search key; 20 results per page; **Load more results** button |
| Detail (C2) | Big picture, title, artist, date and every fact the museum has; missing facts are not shown |
| Saved works (C3) | SQLite + Drizzle; the picture is copied to the phone, so saved works open offline |
| Feedback (C4) | Loading, empty, error (with *Try again*) and success messages; Undo after removing |
| Settings (C5) | **High contrast** and **Data saver**, stored in the database |
| Comfort view (Raili) | The picture alone, full screen, with a big *Close* button |
| Data saver (Mikko) | Result pictures load only when tapped (pictures already on the phone show at once) |
| Continue (Mikko) | The app opens at the last search after a restart |

Data: Cleveland Museum of Art Open Access API, CC0. No API key needed.

## Project structure (C6)

```
App.tsx                 start-up: migrations, settings, navigation
src/api/                museum.ts – the only code that calls the museum (fetch), types.ts
src/db/                 Drizzle schema, migrations, repositories, offline picture files
src/hooks/              view-models: search, detail, saved works, settings, toasts
src/components/         buttons, artwork card and image, status panels, toast
src/screens/            Search, ArtworkDetail, ComfortView, Saved, Settings (no fetch, no SQL)
src/navigation/         tabs + stack
src/theme/              standard and high-contrast themes
design/                 the three wireframe sketches (made before the screen code)
docs/                   report material (personas, journey, test tasks, decision records)
```

After changing `src/db/schema.ts`, run `npm run db:generate` to create a new migration.
