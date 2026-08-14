# Film Ledger

A personal film archive — Expo-managed React Native port of the web version.
Matches feature-parity with the HTML ledger: region / genre / franchise views,
expandable cards, favorite toggles with AsyncStorage persistence, and full
import / export of library data (JSON + CSV).

**Author:** Tanmay Kulkarni

---

## Quick start

```bash
# Install deps (uses Expo CLI)
npm install

# Launch
npx expo start
```

Then either:

- Scan the QR code with **Expo Go** on your phone (iOS / Android), or
- Press **i** for iOS simulator (Xcode required on macOS), or
- Press **a** for Android emulator (Android Studio required)

The first launch of the release app can take 30–60 seconds as Metro bundles
all 331 films + the UI code.

---

## ⚠ Before you run — assets required

This repo ships with **placeholder assets** that you must replace before
building for the stores. The app will still run in dev with the placeholders,
but they look bad.

### Fonts (required for correct look; app falls back to system fonts if missing)

Download these TTF files and drop them into `assets/fonts/`:

| Font family       | Weights needed | Source |
| ----------------- | -------------- | ------ |
| Fraunces          | Regular, Italic, SemiBold, Bold | https://fonts.google.com/specimen/Fraunces |
| JetBrains Mono    | Regular, Medium | https://fonts.google.com/specimen/JetBrains+Mono |

Exact filenames expected (see `app.json` and `App.js`):

```
assets/fonts/Fraunces-Regular.ttf
assets/fonts/Fraunces-Italic.ttf
assets/fonts/Fraunces-SemiBold.ttf
assets/fonts/Fraunces-Bold.ttf
assets/fonts/JetBrainsMono-Regular.ttf
assets/fonts/JetBrainsMono-Medium.ttf
```

### Icon + splash (required for publishing)

Replace these flat placeholder PNGs with proper artwork:

```
assets/icon.png             # 1024 × 1024 — iOS/Android app icon
assets/adaptive-icon.png    # 1024 × 1024 — Android adaptive foreground
assets/splash.png           # 1284 × 2778 — splash screen
assets/favicon.png          # 48 × 48 — web favicon
```

---

## Project layout

```
film-ledger/
├── App.js                        # Entry — loads fonts, wires provider
├── app.json                      # Expo config (stores metadata, fonts plugin)
├── package.json
├── babel.config.js
├── assets/
│   ├── fonts/                    # Drop Fraunces + JetBrains Mono TTFs here
│   ├── icon.png
│   ├── adaptive-icon.png
│   ├── splash.png
│   └── favicon.png
└── src/
    ├── data/
    │   └── movies.json           # 331 baked-in films
    ├── theme/
    │   └── tokens.js             # Colors, fonts, spacing
    ├── lib/
    │   ├── FilmsContext.js       # Single source of truth for films
    │   ├── storage.js            # AsyncStorage wrappers
    │   ├── films.js              # Pure classification helpers
    │   ├── io.js                 # Import/export: JSON, CSV parsing & building
    │   └── fileio.js             # DocumentPicker + Sharing wrappers
    ├── components/
    │   ├── Masthead.js
    │   ├── StatsStrip.js
    │   ├── ViewSwitch.js
    │   ├── TabBar.js
    │   ├── FilterBar.js
    │   ├── FilmRow.js            # Memoized row with heart toggle
    │   ├── DecadeSection.js      # Collapsible decade group
    │   ├── FranchiseCard.js      # Card with expandable film list
    │   └── Footer.js             # Export/import action group
    └── screens/
        └── LedgerScreen.js       # Main screen that composes everything
```

---

## Feature map (parity with the web version)

| Feature                                  | Where                     |
| ---------------------------------------- | ------------------------- |
| Masthead + date                          | `components/Masthead.js`  |
| Live stats (total / watched / fav / un-watched) | `StatsStrip.js`      |
| By Region / Genre / Franchise            | `ViewSwitch.js`           |
| Horizontal scrollable tab bar            | `TabBar.js`               |
| Search input + filter chips              | `FilterBar.js`            |
| Decade-grouped list (collapsible)        | `DecadeSection.js`        |
| Franchise / Genre cards (expandable)     | `FranchiseCard.js`        |
| Row tap → IMDb                           | `FilmRow.js` (`Linking`)  |
| Heart toggle with persistence            | `FilmsContext` + storage  |
| Export favorites JSON                    | `io.buildFavoritesExportJson` |
| Export full JSON                         | `io.buildFullExportJson`  |
| Export CSV (Excel-safe, BOM + escaping)  | `io.buildFullExportCsv`   |
| Import (JSON or CSV), Merge vs Replace   | `io.applyFullImport`      |
| Reset local data                         | `storage.resetAll`        |

---

## Data model

All films share this shape in memory (internal):

```js
{
  uuid: "…",
  title: "Project Hail Mary",
  year: 2026,
  bucket: "usa",                 // 'usa' | 'uk' | 'bollywood' | 'intl'
  country: null,                 // set for International only
  genre: "Sci-Fi & Fantasy",
  franchise: null,
  fav: true,
  watched: true,
  imdb: "tt12042730",
}
```

Export uses a longer schema (`isFavorite`, `isWatched`, `imdbId`, `region`)
for compatibility with the web version and spreadsheet apps.

---

## Publishing

### iOS App Store / Google Play

```bash
# Install EAS CLI (once)
npm install -g eas-cli

# Sign in & configure
eas login
eas build:configure

# Build for production
eas build --platform ios
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

Before submitting, update `app.json`:

- Change `ios.bundleIdentifier` and `android.package` to yours.
- Bump `version`.
- Replace icon / splash / fonts (see above).

### Privacy / data use note

This app stores **all data locally on device** via AsyncStorage. Nothing
leaves the phone unless you explicitly use the Share Sheet via
"Export JSON" / "Export CSV" / "Export favorites". No network requests, no
analytics, no accounts. When you list it on a store, the data-safety
sections should reflect this.

---

## Dev notes

### Why not Redux / Zustand?

Only a handful of action types (toggle favorite, apply import, reset) and the
heavy lifting is all pure functions in `src/lib/io.js`. `FilmsContext` with a
mutable ref + version bump gives us O(1) updates without Redux overhead.

### Rendering 331 rows

Lists are wrapped in a single `ScrollView` (not `FlatList`) because the decade
and card sections have structural boundaries that don't fit cleanly into a
flat data source. `FilmRow` is `React.memo`'d so toggling one heart doesn't
re-render the other 330.

If the list feels sluggish on older phones, swap `ScrollView` in
`LedgerScreen.js` for a `SectionList` with `initialNumToRender` tuning.

### CSV import edge cases

`parseCsv` (in `lib/io.js`) handles quoted fields with commas/newlines, the
`""` quote escape, and the UTF-8 BOM. It does **not** handle Excel's
European locale quirks (semicolon delimiters). If you need that, export
CSVs using the built-in "Export CSV" button — it's round-trip safe.

### Known limitations vs the web version

- No CSS grain overlay (RN doesn't support SVG filters as backgrounds).
- No hard drop-shadow on card hover (RN's shadow API is simpler).
- Deep-linking (`filmledger://` URLs) is declared in `app.json` but no
  routes are wired up. Add an `expo-linking` handler if you want to open
  specific films from external links.

---

## License

Personal project. Adapt freely.
