// Display numbers follow path order. Ids, book field `n`, and unlock stay put.
// Run: node tests/display-numbers.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
require('../js/kids-music.js');
const { WORLDS, LESSONS } = require('../js/kids-lessons.js');
const K = require('../js/kids-core.js');

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok   ' + name); };
const byId = (id) => LESSONS.find((l) => l.id === id);
const MAIN = ['L08', 'L13', 'L14', 'L15', 'L16', 'L19', 'L20', 'L21'];
const PATH_WORLD_IDS = [2, 3, 4, 6];

check('path worlds are 1..4 and main lessons are 1..8; L31 has no number', () => {
  const worlds = K.pathWorlds(WORLDS, LESSONS);
  assert.deepStrictEqual(worlds.map((ws) => ws.world.id), PATH_WORLD_IDS);
  assert.deepStrictEqual(PATH_WORLD_IDS.map((id) => K.worldDisplayNumber(WORLDS, LESSONS, id)), [1, 2, 3, 4]);
  [1, 5, 7, 8].forEach((id) => assert.strictEqual(K.worldDisplayNumber(WORLDS, LESSONS, id), null, 'off path ' + id));
  assert.deepStrictEqual(MAIN.map((id) => K.lessonDisplayNumber(LESSONS, byId(id))), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.strictEqual(K.lessonDisplayNumber(LESSONS, byId('L31')), null);
  assert.strictEqual(K.lessonDisplayLabel(LESSONS, byId('L31')), 'שיעור צד');
  assert.strictEqual(K.lessonDisplayLabel(LESSONS, byId('L08')), 'שיעור 1');
  assert.strictEqual(K.lessonDisplayLabel(LESSONS, byId('L21')), 'שיעור 8');
  assert.strictEqual(K.lessonDisplayNumber(LESSONS, byId('L01')), null);
});

check('ids and the book number on each lesson stay the id', () => {
  assert.deepStrictEqual(WORLDS.map((w) => w.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepStrictEqual(K.mainLessons(LESSONS).map((l) => l.id), MAIN);
  assert.strictEqual(byId('L31').id, 'L31');
  assert.strictEqual(byId('L31').side, true);
  assert.strictEqual(byId('L08').n, 8);
  assert.strictEqual(byId('L13').n, 13);
  assert.strictEqual(byId('L31').n, 31);
  assert.strictEqual(K.statId('L08'), 'kids-L08');
  assert.strictEqual(K.statId('L31'), 'kids-L31');
  MAIN.forEach((id, i) => {
    assert.strictEqual(byId(id).id, id);
    assert.notStrictEqual(K.lessonDisplayNumber(LESSONS, byId(id)), byId(id).n);
    assert.strictEqual(K.lessonDisplayNumber(LESSONS, byId(id)), i + 1);
  });
});

function buttonAround(html, title) {
  const cut = title.indexOf(':');
  const needle = cut >= 0 ? title.slice(cut + 1).trim() : title;
  const at = html.indexOf(needle);
  assert.ok(at >= 0, 'missing ' + needle);
  const start = html.lastIndexOf('<button', at);
  const end = html.indexOf('</button>', at);
  assert.ok(start >= 0 && end > start, title);
  return html.slice(start, end);
}
function numsIn(html) {
  return [...html.matchAll(/<span class="n">(\d+)<\/span>/g)].map((m) => +m[1]);
}

check('home, progress, and the map show path numbers; L31 is unnumbered', () => {
  const uiSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8');
  assert.ok(!uiSrc.includes('${l.n}'), 'row still prints the id number');
  assert.ok(!uiSrc.includes('lesson.n'), 'header still prints the id number');
  assert.ok(!uiSrc.includes('${anchor.n}'));
  assert.ok(!uiSrc.includes('${nxt.n}'));
  assert.ok(!uiSrc.includes('שיעור 31'));
  assert.ok(uiSrc.includes('שיעור הצד לא נכלל.'));
  assert.ok(uiSrc.includes('שיעור הצד הוא תוספת ולא נכלל.'));
  assert.ok(!uiSrc.includes('הוא שיעור תוספת'));
  assert.ok(uiSrc.includes('שיעור צד · '));
  assert.ok(!uiSrc.includes('עולם ${w.id}'));
  assert.ok(!uiSrc.includes('${ws.world.id}'));

  const els = {};
  const closeBtn = { onclick: null };
  const bar = {
    className: '',
    innerHTML: '',
    querySelector(sel) { return sel === '.k-close' ? closeBtn : null; },
  };
  const stage = {
    className: '',
    innerHTML: '',
    querySelector() { return null; },
    querySelectorAll() { return []; },
  };
  function make(id) {
    const node = {
      id: id, innerHTML: '', className: '', hidden: false, style: {},
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute() {},
      querySelector() { return null; },
      querySelectorAll() { return []; },
    };
    return node;
  }
  const screenLesson = make('screen-lesson');
  screenLesson.querySelector = (sel) => (sel === '.k-lbar' ? bar : null);
  const context = vm.createContext({
    console: console,
    setTimeout() { return 0; },
    clearTimeout() {},
    scrollTo() {},
    document: {
      readyState: 'loading',
      addEventListener() {},
      createElement() {
        const node = { className: '', innerHTML: '', style: {} };
        node.setAttribute = function () {};
        node.querySelector = function () { return null; };
        node.querySelectorAll = function () { return []; };
        Object.defineProperty(node, 'outerHTML', { get() { return '<div>' + node.innerHTML + '</div>'; } });
        return node;
      },
      getElementById(id) {
        if (id === 'screen-lesson') return screenLesson;
        if (id === 'kStage') return stage;
        if (!els[id]) els[id] = make(id);
        return els[id];
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      body: {
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        appendChild(node) { (this.nodes = this.nodes || []).push(node); },
      },
    },
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState() {}, length: 1, back() {} },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  });
  context.window = context;
  context.HP = { kidsMusic: require('../js/kids-music.js'), kidsLessons: { WORLDS, LESSONS }, kidsCore: K };
  context.__hp = { st: { stats: {}, points: 0, streak: { best: 0 }, days: {}, log: [] }, persist() {} };
  context.HPGame = {
    route() {},
    syncShell() {},
    exitLessonHome() { context.HPKids.renderHome(); },
  };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  context.HPKids.renderHome();
  context.HPKids.renderProgress();
  const home = els.kidsHome.innerHTML;
  const prog = els.progKids.innerHTML;
  const worldTitles = PATH_WORLD_IDS.map((id) => WORLDS.find((w) => w.id === id).title);
  const wh = [...home.matchAll(/<div class="wh"><span class="n">(\d+)<\/span><span class="tx">([^<]+)/g)];
  assert.deepStrictEqual(wh.map((m) => +m[1]), [1, 2, 3, 4]);
  assert.deepStrictEqual(wh.map((m) => m[2]), worldTitles);
  const lessonNums = MAIN.map((id) => {
    const row = buttonAround(home, byId(id).title);
    const m = row.match(/<span class="n">(\d+)<\/span>/);
    assert.ok(m, id);
    return +m[1];
  });
  assert.deepStrictEqual(lessonNums, [1, 2, 3, 4, 5, 6, 7, 8]);
  const side = buttonAround(home, byId('L31').title);
  assert.ok(side.includes('חדש'), 'L31 keeps the new tag');
  assert.ok(/<span class="n"><\/span>/.test(side), 'L31 keeps the slot with no digit');
  assert.ok(!/<span class="n">\d/.test(side), 'L31 has no number on the home sheet');
  assert.ok(!side.includes('31'));
  assert.ok(!home.includes('>31<') && !home.includes('שיעור 31'));
  const shownNums = numsIn(home);
  assert.deepStrictEqual(shownNums, [1, 1, 2, 2, 3, 3, 4, 5, 4, 6, 7, 8]);
  const pnums = [...prog.matchAll(/<bdi dir="ltr">(\d+)<\/bdi>/g)].map((m) => +m[1]);
  assert.deepStrictEqual(pnums, [1, 2, 3, 4]);
  worldTitles.forEach((title, i) => {
    const at = prog.indexOf(title);
    assert.ok(at > prog.indexOf('>' + (i + 1) + '<'), title);
  });
  const i8 = LESSONS.findIndex((l) => l.id === 'L08');
  assert.ok(home.includes('data-open="' + i8 + '"'), 'open still uses the lesson slot, not the display number');

  context.HPKids.open(i8);
  assert.ok(bar.innerHTML.includes('שיעור <span dir="ltr">1</span> · ' + byId('L08').title), bar.innerHTML);
  assert.ok(!bar.innerHTML.includes('>8<'));
  closeBtn.onclick();
  const map8 = els.kidsHome.innerHTML;
  assert.ok(map8.includes('עולם 1</p>'), map8);
  assert.ok(map8.includes('שיעור 1'), map8);
  assert.ok(!map8.includes('עולם 2</p>'));

  const i31 = LESSONS.findIndex((l) => l.id === 'L31');
  context.HPKids.open(i31);
  assert.ok(bar.innerHTML.includes('שיעור צד · ' + byId('L31').title), bar.innerHTML);
  assert.ok(!bar.innerHTML.includes('dir="ltr"'), 'side lesson header has no number');
  assert.ok(!bar.innerHTML.includes('31'));
  closeBtn.onclick();
  const map = els.kidsHome.innerHTML;
  assert.ok(map.includes('עולם 3</p>'), map);
  assert.ok(map.includes('אחרי עולם 3'), map);
  assert.ok(map.includes('עולם 4 · ' + WORLDS.find((w) => w.id === 6).title), map);
  const list = map.split('<div class="list">')[1].split('</main>')[0];
  assert.deepStrictEqual(numsIn(list), [3, 4, 5]);
  const sideMap = buttonAround(list, byId('L31').title);
  assert.ok(/<span class="n"><\/span>/.test(sideMap), 'L31 keeps the slot with no digit');
  assert.ok(!/<span class="n">\d/.test(sideMap), 'L31 has no number on the map');
  assert.ok(!list.includes('>31<') && !list.includes('שיעור 31'));

  function segCount(html) {
    const m = html.match(/<div class="seg" aria-hidden="true">([\s\S]*?)<\/div>/);
    assert.ok(m, 'missing strip');
    const tags = m[1].match(/<i\b/g);
    return tags ? tags.length : 0;
  }
  ['L08', 'L13', 'L14', 'L19'].forEach((id) => {
    const lesson = byId(id);
    context.HPKids.open(LESSONS.findIndex((l) => l.id === id));
    closeBtn.onclick();
    const html = els.kidsHome.innerHTML;
    const mains = K.displayOrder(LESSONS).filter((l) => l.world === lesson.world && !l.side);
    const onMap = K.displayOrder(LESSONS).filter((l) => l.world === lesson.world);
    assert.strictEqual(segCount(html), mains.length, id + ' strip matches the main count');
    assert.ok(html.includes('מתוך ' + mains.length + ' הושלמו'), html);
    if (onMap.some((l) => l.side)) assert.ok(segCount(html) < onMap.length, id + ' strip skips the side lesson');
  });

  assert.strictEqual(context.HPKids.applyRestore('#restore-kids=14'), true);
  const note = context.document.body.nodes[0].textContent;
  assert.strictEqual(note, 'ההתקדמות שוחזרה: שיעורים 1 עד 3 מסומנים כגמורים');
  const saved = context.__hp.st;
  assert.strictEqual(K.parseRestore('#restore-kids=14', LESSONS), 14);
  for (let i = 0; i < 14; i++) assert.ok(K.played(saved, LESSONS[i].id), LESSONS[i].id);
  assert.strictEqual(K.done(saved, 'L15'), false);
  assert.strictEqual(K.done(saved, 'L31'), false);
  assert.strictEqual(saved.stats['kids-L31'], undefined);
  assert.strictEqual(byId('L14').id, 'L14');
  assert.strictEqual(byId('L14').n, 14);
  assert.strictEqual(context.HPKids.applyRestore('#restore-kids=21'), true);
  assert.strictEqual(context.document.body.nodes[0].textContent, 'ההתקדמות שוחזרה: שיעורים 1 עד 8 מסומנים כגמורים');
  assert.strictEqual(K.played(saved, 'L21'), true);
  assert.strictEqual(K.done(saved, 'L22'), false);
  assert.strictEqual(K.done(saved, 'L31'), false);
});

console.log(passed + ' passed');
