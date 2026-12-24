/* Offline mode: service worker caches the whole app, all piano samples and the pinned
   Firebase SDK; answers given offline by a signed-in user are queued for the cloud. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const SM = require('../js/sync-math.js');
const P = require('../js/piano-sampler.js');

let fails = 0, passes = 0;
async function check(name, fn) {
  try { await fn(); passes++; console.log('ok  ', name); }
  catch (e) { fails++; console.log('FAIL', name, '\n     ', e && e.message); }
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* a tiny fake browser for sw.js: Cache Storage + fetch that can go offline */
function fakeWorker() {
  const stores = new Map();
  const net = { online: true, hits: [] };
  const keyOf = (r) => new URL(typeof r === 'string' ? r : r.url, 'https://example.test/').href;
  const cache = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      match: async (r) => m.get(keyOf(r).split('?')[0]),
      put: async (r, res) => { m.set(keyOf(r), res); },
      addAll: async (list) => { for (const r of list) m.set(keyOf(r), await fetchFn(r)); },
    };
  };
  const res = (url) => ({ ok: true, status: 200, url, clone() { return this; } });
  async function fetchFn(r) {
    const url = keyOf(r);
    net.hits.push(url);
    if (!net.online) throw new TypeError('offline');
    return res(url);
  }
  const listeners = {};
  const self = {
    location: new URL('https://example.test/'),
    addEventListener: (t, f) => { listeners[t] = f; },
    skipWaiting: async () => {}, clients: { claim: async () => {} },
  };
  const caches = {
    open: async (n) => cache(n),
    keys: async () => [...stores.keys()],
    delete: async (n) => stores.delete(n),
    match: async (r) => { for (const n of stores.keys()) { const h = await cache(n).match(r); if (h) return h; } },
  };
  class Request { constructor(u) { this.url = keyOf(u); this.method = 'GET'; this.mode = 'cors'; this.headers = { get: () => null }; } }
  vm.runInNewContext(read('sw.js'), { self, caches, fetch: fetchFn, Request, URL, Promise, console });
  async function run(type, extra) {
    let p = null;
    const e = Object.assign({ waitUntil: (x) => { p = x; }, respondWith: (x) => { p = x; } }, extra);
    listeners[type](e);
    return p ? await p : undefined;
  }
  const get = (url, mode) => run('fetch', { request: { url: keyOf(url), method: 'GET', mode: mode || 'cors', headers: { get: () => null } } });
  return { stores, net, run, get, keyOf };
}

(async () => {
  await check('queueAdd queues a delta only for a signed-in account', () => {
    assert.strictEqual(SM.queueAdd(null, 'iv-count', 1, 1), null);
    assert.strictEqual(SM.queueAdd({ uid: null, pending: {} }, 'iv-count', 1, 1), null);
    assert.strictEqual(SM.queueAdd({ uid: 'u1', pending: {} }, 'iv-count', 0, 0), null);
    const m = SM.queueAdd({ uid: 'u1', pending: { a: { r: 1, t: 2 } }, reset: false }, 'a', 1, 1);
    assert.deepStrictEqual(m, { uid: 'u1', pending: { a: { r: 2, t: 3 } }, reset: false });
    const m2 = SM.queueAdd(m, 'b', 0, 1);
    assert.deepStrictEqual(m2.pending.b, { r: 0, t: 1 });
  });

  await check('drills and lessons queue answers even before the sign-in module loads', () => {
    const html = read('index.html');
    assert.ok(/const SYNC_KEY = 'harmony-practice-sync-v1'/.test(html), 'same key as the sign-in module');
    assert.ok(html.includes("const MKEY = 'harmony-practice-sync-v1'"));
    assert.ok(/const sync = \{ onSave: null, onRec: \(id, ok\) => queueOffline\(id, ok \? 1 : 0, 1\), onAdd: queueOffline/.test(html));
    assert.ok(html.includes('sync.onAdd = (id, dr, dt) =>'), 'module still takes over when it loads');
  });

  await check('an empty offline snapshot does not wipe local progress', () => {
    const html = read('index.html');
    const a = html.indexOf('unsub = onSnapshot(ref, snap => {');
    const g = html.indexOf('if (snap.metadata.fromCache && !snap.exists()) return;', a);
    const d = html.indexOf('const d = snap.data();', a);
    assert.ok(a > 0 && g > a && g < d);
  });

  await check('pages use only the bundled font (no Google Fonts request)', () => {
    for (const f of ['index.html', 'privacy.html']) {
      const html = read(f);
      assert.ok(!/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html), f + ' has no Google Fonts link');
      assert.ok(html.includes('url(fonts/noto-sans-hebrew-hebrew.woff2)') && html.includes('url(fonts/noto-sans-hebrew-latin.woff2)'), f + ' has local @font-face');
    }
  });

  await check('sw lists every piano sample exactly once and the same SDK files index.html imports', () => {
    const sw = read('sw.js');
    const list = (name) => new RegExp(name + ' = \\[([^\\]]*)\\]').exec(sw)[1].match(/"([^"]+)"/g).map((s) => s.slice(1, -1));
    const all = list('PIANO_CORE').concat(list('PIANO_REST'));
    assert.deepStrictEqual(all.slice().sort(), P.SAMPLES.slice().sort());
    assert.strictEqual(new Set(all).size, all.length, 'no sample twice');
    const imports = [...read('index.html').matchAll(/'(https:\/\/www\.gstatic\.com\/firebasejs\/[^']+)'/g)].map((m) => m[1]);
    const ver = /firebasejs\/([\d.]+)\//.exec(imports[0])[1];
    assert.ok(imports.length === 3 && imports.every((u) => u.includes('/' + ver + '/')), 'one pinned version');
    assert.ok(sw.includes('var LIBS = "ha-lib-firebase-' + ver + '"'), 'lib cache named after the version');
    assert.ok(sw.includes('"https://www.gstatic.com/firebasejs/' + ver + '/firebase-"'));
    assert.ok(+/VERSION = "ha-v(\d+)"/.exec(sw)[1] >= 33);
  });

  await check('after one online visit the app, all samples and the SDK load offline', async () => {
    const w = fakeWorker();
    await w.run('install');
    await w.run('activate');
    const names = [...w.stores.keys()];
    assert.ok(names.includes('ha-piano-v1') && names.some((n) => n.startsWith('ha-lib-firebase-')));
    assert.strictEqual(w.stores.get('ha-piano-v1').size, P.SAMPLES.length, 'all 22 samples cached');
    w.net.online = false;
    for (const f of ['https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js',
                     'https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js',
                     'https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js',
                     'assets/piano/A1.mp3', 'assets/piano/C7.mp3', 'js/game-ui.js', 'fonts/noto-sans-hebrew-hebrew.woff2']) {
      const r = await w.get(f);
      assert.ok(r && r.ok, 'offline: ' + f);
    }
    const page = await w.get('/', 'navigate');
    assert.ok(page && page.ok, 'offline: the page itself');
  });

  await check('Google sign-in and Firestore API calls are never cached', async () => {
    const w = fakeWorker();
    await w.run('install');
    for (const u of ['https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel',
                     'https://identitytoolkit.googleapis.com/v1/accounts:lookup',
                     'https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js']) {
      assert.strictEqual(await w.get(u), undefined, 'passes through: ' + u);
    }
  });

  await check('an old app cache is dropped on update, piano and SDK caches are kept', async () => {
    const w = fakeWorker();
    w.stores.set('ha-app-ha-v32', new Map());
    await w.run('install');
    await w.run('activate');
    const names = [...w.stores.keys()];
    assert.ok(!names.includes('ha-app-ha-v32'));
    assert.ok(names.includes('ha-piano-v1') && names.includes('ha-lib-firebase-13.1.0') && names.includes('ha-app-ha-v34'));
  });

  if (fails) { console.error(fails + ' failed'); process.exit(1); }
  console.log('\n' + passes + ' offline checks passed');
})();
