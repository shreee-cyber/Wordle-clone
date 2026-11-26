# Wordle Clone

A responsive, accessible Wordle-style game built with **React, TypeScript, and Vite**. It includes a date-based daily puzzle, unlimited practice mode, persistent progress, statistics, hard mode, dark mode, colorblind-friendly colors, and offline app-shell caching.

## Features

- Six guesses per game; five letters per word.
- Duplicate-letter-safe feedback (greens are resolved before yellows).
- Separate answer and valid-guess dictionaries.
- Daily puzzle derived from a fixed UTC epoch; unlimited random practice games.
- Physical and on-screen QWERTY keyboards.
- Green/yellow/gray keyboard memory, with green taking priority.
- Hard mode checks revealed positions and minimum letter counts.
- Pop, staggered reveal, invalid-guess shake, and win animations; reduced-motion support.
- Local persistence for daily/practice progress, settings, and daily statistics.
- Statistics: games played, win percentage, current/max streak, and guess distribution.
- Shareable emoji result without exposing the answer.
- Countdown to the next UTC daily puzzle.
- System/light/dark appearance and orange/blue high-contrast palette.
- Keyboard-accessible dialogs, visible focus, tile labels, and live announcements.
- PWA manifest and service worker for offline app-shell caching.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

## Tests and quality checks

```bash
npm test
npm run test:watch
npm run lint
npm run format:check
npm run build
```

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Deploy to Vercel

1. Push this project to a Git repository.
2. Import the repository into Vercel.
3. Set the framework preset to **Vite**.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Deploy. No environment variables are required.

## Deploy to Netlify

1. Push this project to a Git repository and import it into Netlify.
2. Set the build command to `npm run build`.
3. Set the publish directory to `dist`.
4. Deploy. No environment variables are required.

## Design decisions

- **Pure game rules:** answer evaluation, daily-word selection, hard-mode validation, and statistics live in `src/lib/`, independently of React.
- **Reducer-driven state:** `useWordle` owns guess entry and transitions, keeping game updates predictable.
- **UTC daily cycle:** all players receive the same puzzle number and answer for a UTC calendar date.
- **Local-first persistence:** game progress and settings remain on the user's device; no account or server is needed.
- **Small components:** board rows, tiles, keyboard keys, modals, and toast messages are isolated for maintainability.
- **Accessible feedback:** status labels, live regions, keyboard controls, focus styles, and reduced-motion support are built in.

## Word lists

`src/data/words.ts` contains a compact starter answer list and a larger starter valid-guess list. For a public production release, replace or expand these with a carefully curated dictionary and review word-list licensing and content suitability.

## Screenshots

_Add screenshots here after running the app._

- `screenshots/game-light.png`
- `screenshots/game-dark.png`
- `screenshots/statistics.png`

## Notes

- The daily puzzle changes at **00:00 UTC**.
- Practice mode is unlimited and does not affect daily statistics.
- Progress is stored in browser `localStorage`; clearing site data clears local progress.
- The included service worker caches the application shell and same-origin assets after first load. It is not a substitute for testing offline behavior on the final hosting platform.
