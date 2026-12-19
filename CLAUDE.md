# harmony-practice (Harmona): instructions for Claude

Interactive drills for the course "Jazz & Pop Harmony 1" (Rimon): intervals, modes, chromatic degrees, chord
degrees and functions, plus a kids section with a lesson path. Progress is kept in the browser; Google sign-in
syncs it through Firebase Auth + Cloud Firestore (one doc per user, `users/{uid}`). Full details: `README.md`.

## Layout
| Path | What |
|---|---|
| `index.html` | The app shell; loads `js/*` with no build step |
| `js/` | `game-*` (main drills), `kids-*` (kids section), `piano-sampler.js`, `sync-math.js` |
| `sw.js` | Service worker: full offline mode. Rename the cache when files change |
| `firestore.rules` | Firestore rules. Published by hand in the Firebase console; keep both in sync |
| `tests/` | Plain Node test files, no dependencies |
| `shots/`, `shots-game/` | Committed screenshots |

## Commands
```bash
npm test        # runs every file in tests/ with plain node; no install needed
```
To look at the app, serve the folder (`python3 -m http.server 8000`) and open it in
Playwright/Chromium.

## Rules
- Work on a branch, push it, and let Paul review and merge. Never push to or rewrite `main`, never force-push.
- Do not change the Firebase project, its rules in the console, or create Google resources. If `firestore.rules`
  changes, say so: Paul publishes it by hand.
- No build step and no runtime dependencies; the app must work from a static host.
- UI text in Hebrew, RTL; code, comments and commit messages in English.
- Commit identity:
  `git -c user.name=Deadpaul134 -c user.email=166498949+Deadpaul134@users.noreply.github.com commit ...`
- Replies to Paul in short, plain Hebrew.
