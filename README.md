# Harmony Practice (Rimon, Harmony 1)

Interactive drills for the course "Jazz & Pop Harmony 1", based on the book
*Foundations of Jazz and Pop Harmony* (Benkut & Kimelman).

Topics:
- **Intervals** – semitone counts, naming, building, interval chains (like page 119).
- **Modes** – build, identify, parent scale, characteristic note.
- **Chromatic degrees** – "B = #2 of which major scale?" and the reverse.
- **II-V chains** – the II-V pair of any target chord, chains of two pairs (near pair first,
  then the pair to its V), two pairs to the II and home, and secondary dominant labels (V7/II).
  Logic in `js/two-five.js`; the learner writes chords on a letter / accidental / type pad.

Answers are checked the book's way: any note name that sounds right is accepted.
Progress is stored in the browser on each device. Signing in with Google
syncs it across devices (Firebase Auth + Cloud Firestore, project
`concrete-spider-453418-s2`, free Spark plan). Each user has one doc,
`users/{uid}`, and `firestore.rules` lets only that user read or write it.
The rules are published in the Firebase console (Firestore > Rules); keep
the file and the console in sync.

## Run

Open `index.html` in a browser. No build step.

## Deploy

Every push to `main` goes live in two places:
- **GitHub Pages** (`deadpaul134.github.io/harmony-practice`), by GitHub's own Pages build.
- **Cloudflare Pages** (`harmona-music.pages.dev`, the address the share button uses), by
  `.github/workflows/deploy-cloudflare.yml`: it runs the tests, copies only the site files
  into `_site/`, finds the Cloudflare Pages project that serves `harmona-music.pages.dev`
  and uploads `_site/` with `wrangler pages deploy`.

The workflow needs one repository secret, `CLOUDFLARE_API_TOKEN`, with the permission
Account → Cloudflare Pages → Edit (Settings → Secrets and variables → Actions). Without it
the tests still run, nothing is uploaded, and the run shows a warning. To redeploy without a
code change: Actions → "Deploy to harmona-music.pages.dev" → Run workflow.

## Test

```
npm test
```

(or `node tests/logic.test.js`)

## Piano sound

Lessons play a sampled grand piano (`js/piano-sampler.js`, samples in
`assets/piano/`, one every minor third A1–C7, 22 mono MP3 files, ~612 KB).
Samples load lazily after the first tap, octaves C3–C6 first; until a sample is
decoded (or if it fails) that note uses the small built-in synth. The service
worker precaches 8 core samples on install and fetches the other 14 in the
background once it is active (`ha-piano-v1` cache, kept across app versions).

## Offline

After one visit online, `sw.js` serves the whole app offline: pages, scripts,
the bundled Noto Sans Hebrew font (no Google Fonts request), icons, all 22 piano
samples, and the pinned Firebase SDK files (`ha-lib-firebase-13.1.0` cache; rename
it when the SDK version in `index.html` changes). Google sign-in and Firestore
calls are never cached. A signed-in user who practises offline keeps their
answers: they are queued in `harmony-practice-sync-v1` (even if the sign-in
module could not load) and sent when the connection is back. Still online-only:
the first visit, a fresh Google sign-in, and syncing between devices.
`tests/offline.test.js` runs `sw.js` against a fake cache and network.

## Credits / קרדיטים

- צלילי פסנתר: Salamander Grand Piano V3 מאת Alexander Holm, ברישיון CC BY 3.0
  (https://creativecommons.org/licenses/by/3.0/). See `assets/piano/LICENSE.txt`.
- Piano sounds: Salamander Grand Piano V3 by Alexander Holm, licensed
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Samples trimmed to
  3.5 s with a fade-out and converted to mono 64 kbps MP3.
