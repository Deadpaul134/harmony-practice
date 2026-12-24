/* Harmona service worker: versioned app-shell cache for offline; network-first HTML.
   Bump VERSION on every release that changes cached files. */
"use strict";
var VERSION = "ha-v34";
var APP = "ha-app-" + VERSION;
// piano samples live in their own cache that survives app version bumps;
// rename it only when the sample files themselves change.
var PIANO = "ha-piano-v1";
var PIANO_RE = /\/assets\/piano\/[A-Za-z0-9]+\.mp3$/;
// best-effort precache of the core samples (~230 KB); the rest are cached on first use
var PIANO_CORE = ["Fs3", "A3", "C4", "Ds4", "Fs4", "A4", "C5", "Ds5"].map(function (n) {
  return "assets/piano/" + n + ".mp3";
});
// the remaining samples are fetched in the background once the new version is active,
// so the whole piano works offline (all 22 samples, ~612 KB)
var PIANO_REST = ["A1", "C2", "Ds2", "Fs2", "A2", "C3", "Ds3", "Fs5", "A5", "C6", "Ds6", "Fs6", "A6", "C7"].map(function (n) {
  return "assets/piano/" + n + ".mp3";
});
// Firebase SDK files (sign-in + progress sync), pinned to one version, kept in their own
// cache so the sign-in module also loads offline and answers given offline still sync later.
// Rename LIBS when the version in index.html changes.
var LIBS = "ha-lib-firebase-13.1.0";
var FIREBASE_SDK = ["app", "auth", "firestore"].map(function (n) {
  return "https://www.gstatic.com/firebasejs/13.1.0/firebase-" + n + ".js";
});
var FILES = [
  "./",
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "css/kids.css",
  "js/game-core.js",
  "js/sync-math.js",
  "js/piano-sampler.js",
  "js/game-audio.js",
  "js/game-ui.js",
  "js/kids-music.js",
  "js/two-five.js",
  "js/kids-lessons.js",
  "js/kids-core.js",
  "js/kids-ui.js",
  "assets/icons/logo.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/maskable-192.png",
  "assets/icons/maskable-512.png",
  "assets/icons/favicon-32.png",
  "assets/icons/apple-touch-180.png",
  "fonts/noto-sans-hebrew-hebrew.woff2",
  "fonts/noto-sans-hebrew-latin.woff2"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(APP).then(function (c) {
      return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); }));
    }).then(precachePiano).then(precacheLibs).then(function () { return self.skipWaiting(); })
  );
});

// fetch only samples not cached yet; never fails
function precachePiano(list) {
  if (!Array.isArray(list)) list = PIANO_CORE;
  return caches.open(PIANO).then(function (c) {
    return Promise.all(list.map(function (f) {
      return c.match(f).then(function (hit) {
        if (hit) return;
        return fetch(f).then(function (r) { if (r && r.ok && r.status === 200) return c.put(f, r); });
      }).catch(function () {});
    }));
  }).catch(function () {});
}

// best-effort copy of the Firebase SDK files; never fails the install
function precacheLibs() {
  return caches.open(LIBS).then(function (c) {
    return Promise.all(FIREBASE_SDK.map(function (u) {
      return c.match(u).then(function (hit) {
        if (hit) return;
        return fetch(u, { mode: "cors" }).then(function (r) { if (r && r.ok && r.status === 200) return c.put(u, r); });
      }).catch(function () {});
    }));
  }).catch(function () {});
}

// cache-first for the pinned SDK files (same URL = same file)
function libFetch(req) {
  return caches.open(LIBS).then(function (c) {
    return c.match(req.url).then(function (hit) {
      return hit || fetch(req).then(function (r) {
        if (r && r.ok && r.status === 200) c.put(req.url, r.clone()).catch(function () {});
        return r;
      });
    });
  });
}

function pianoFetch(req) {
  return caches.open(PIANO).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (r) {
        if (r && r.ok && r.status === 200) c.put(req, r.clone()).catch(function () {});
        return r;
      });
    });
  });
}

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== APP && k !== PIANO && k !== LIBS; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
      .then(function () { return precachePiano(PIANO_REST); })
  );
});

function isAuthOrFirebase(url) {
  return /googleapis\.com|gstatic\.com|firebaseio\.com|firebaseapp\.com|firestore\.googleapis\.com|identitytoolkit|securetoken|accounts\.google\.com/.test(url);
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = req.url;
  if (FIREBASE_SDK.indexOf(url) !== -1) { e.respondWith(libFetch(req)); return; } // SDK code only
  if (isAuthOrFirebase(url)) return; // never cache Google/Firebase auth or API
  if (new URL(url).origin !== self.location.origin) return;

  if (PIANO_RE.test(new URL(url).pathname)) { e.respondWith(pianoFetch(req)); return; } // cache-first

  if (req.mode === "navigate" || req.headers.get("accept") && req.headers.get("accept").indexOf("text/html") !== -1) {
    // network-first for HTML so updates arrive; offline → cached shell
    e.respondWith(
      fetch(req).then(function (r) {
        var cp = r.clone();
        caches.open(APP).then(function (c) {
          var path = new URL(req.url).pathname;
          if (path === "/" || path.endsWith("/index.html") || path.endsWith("/")) c.put("index.html", cp);
          else if (path.indexOf("privacy") !== -1) c.put("privacy.html", cp);
        });
        return r;
      }).catch(function () {
        var path = new URL(req.url).pathname;
        if (path.indexOf("privacy") !== -1) {
          return caches.match("privacy.html", { ignoreSearch: true }).then(function (h) {
            return h || caches.match("index.html", { ignoreSearch: true });
          });
        }
        return caches.match("index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (r) {
        // cache same-origin static assets on first use
        if (r && r.ok) {
          var cp = r.clone();
          caches.open(APP).then(function (c) { c.put(req, cp); });
        }
        return r;
      });
    })
  );
});
