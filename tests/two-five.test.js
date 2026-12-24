// II-V pairs, chains and V7/X labels. Run: node tests/two-five.test.js
// Expected chords are written by hand here, not derived from the code under test.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

require('../js/kids-music.js');
const T = require('../js/two-five.js');
const M = globalThis.HP.kidsMusic;

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const core = html.slice(html.indexOf('// ---------- music core'), html.indexOf('// ---------- storage'));
const { EX, DQ, KEYS } = new Function(core + ';return {EX,DQ,KEYS};')();

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok   ' + name); };
const visible = (h) => String(h).replace(/<[^>]+>/g, ' ');
const asciiAcc = /[A-G](?:#|b{1,2})|(?:^|[^A-Za-z])(?:#|b)\d/;

// target: far pair, near pair
const BOOK = {
  Cmaj7: 'A-7 D7 D-7 G7', Dmaj7: 'B-7 E7 E-7 A7', Fmaj7: 'D-7 G7 G-7 C7', Gmaj7: 'E-7 A7 A-7 D7',
  Bbmaj7: 'G-7 C7 C-7 F7', Amaj7: 'F#-7 B7 B-7 E7', Dbmaj7: 'Bb-7 Eb7 Eb-7 Ab7', Ebmaj7: 'C-7 F7 F-7 Bb7',
  Abmaj7: 'F-7 Bb7 Bb-7 Eb7', Emaj7: 'C#-7 F#7 F#-7 B7', Bmaj7: 'G#-7 C#7 C#-7 F#7', Gbmaj7: 'Eb-7 Ab7 Ab-7 Db7',
  'D-7': 'B-7 E7 E-7b5 A7', 'E-7': 'C#-7 F#7 F#-7b5 B7', 'G-7': 'E-7 A7 A-7b5 D7', 'A-7': 'F#-7 B7 B-7b5 E7',
  'C-7': 'A-7 D7 D-7b5 G7', 'F-7': 'D-7 G7 G-7b5 C7', 'Bb-7': 'G-7 C7 C-7b5 F7', 'B-7': 'G#-7 C#7 C#-7b5 F#7',
  'Eb-7': 'C-7 F7 F-7b5 Bb7', 'F#-7': 'D#-7 G#7 G#-7b5 C#7', 'C#-7': 'A#-7 D#7 D#-7b5 G#7',
  G7: 'E-7 A7 A-7 D7', D7: 'B-7 E7 E-7 A7', C7: 'A-7 D7 D-7 G7', E7: 'C#-7 F#7 F#-7 B7', A7: 'F#-7 B7 B-7 E7',
  F7: 'D-7 G7 G-7 C7', Bb7: 'G-7 C7 C-7 F7', B7: 'G#-7 C#7 C#-7 F#7', Eb7: 'C-7 F7 F-7 Bb7',
  Ab7: 'F-7 Bb7 Bb-7 Eb7', 'F#7': 'D#-7 G#7 G#-7 C#7',
};

check('pairs and chains match the hand-written table', () => {
  Object.entries(BOOK).forEach(([target, line]) => {
    const want = line.split(' ');
    assert.deepStrictEqual(T.chain(target), want, target);
    assert.deepStrictEqual(T.pair(target), want.slice(2), target);
  });
});

check('every target a drill can ask is in the table, with ordinary note names', () => {
  [T.PAIR_TARGETS, T.CHAIN_TARGETS].forEach((pool) => [1, 2, 3].forEach((lv) => pool[lv].forEach((x) => {
    assert.ok(BOOK[x], x);
    const list = pool === T.PAIR_TARGETS ? T.pair(x) : T.chain(x);
    list.forEach((s) => {
      assert.ok(!/^(E#|B#|Cb|Fb|[A-G](##|bb))/.test(s), x + ' ' + s);
      if (lv === 1) assert.ok(/^[A-G](-|7|maj)/.test(s), 'level 1 stays on natural roots: ' + s);
    });
  })));
});

check('two pairs to the II and then home', () => {
  const line = (key) => T.homeCells(key).map((c) => c.sym).join(' ');
  assert.strictEqual(line('Ab'), 'G-7 C7 C-7b5 F7 Bb-7 Eb7 Abmaj7');
  assert.strictEqual(line('C'), 'B-7 E7 E-7b5 A7 D-7 G7 Cmaj7');
  assert.strictEqual(line('F'), 'E-7 A7 A-7b5 D7 G-7 C7 Fmaj7');
  assert.strictEqual(line('G'), 'F#-7 B7 B-7b5 E7 A-7 D7 Gmaj7');
  T.HOME_KEYS.forEach((k) => T.homeCells(k).forEach((c) => assert.ok(!/^(E#|B#|Cb|Fb|[A-G](##|bb))/.test(c.sym), k + ' ' + c.sym)));
});

check('any name that sounds right is accepted, the type must match', () => {
  assert.ok(T.same('Db-7', 'C#-7'));
  assert.ok(T.same('E#7', 'F7'));
  assert.ok(!T.same('C7', 'C-7'));
  assert.ok(!T.same('E-7', 'E-7b5'));
  assert.ok(!T.same(null, 'C7'));
});

check('each slip gets its own explanation', () => {
  const minor = T.pairCells('A-7'), major = T.pairCells('Cmaj7');
  assert.strictEqual(T.slip(minor[0], 'B-7b5'), '');
  assert.strictEqual(T.slip(minor[0], 'B-7'), 'two-minor-target');
  assert.strictEqual(T.slip(minor[0], 'C-7b5'), 'two-root');
  assert.strictEqual(T.slip(major[0], 'D7'), 'two-type');
  assert.strictEqual(T.slip(major[0], 'D-7b5'), 'two-not-minor');
  assert.strictEqual(T.slip(major[0], 'C#-7'), 'two-half');
  assert.strictEqual(T.slip(major[1], 'G-7b5'), 'five-b5');
  assert.strictEqual(T.slip(major[1], 'Gmaj7'), 'five-type');
  assert.strictEqual(T.slip(major[1], 'F7'), 'five-root');
  const toE = T.chainCells('E-7');                       // C#-7 F#7 | F#-7b5 B7 | E-7
  assert.strictEqual(T.slip(toE[0], 'A-7'), 'two-below'); // a whole step below B
  assert.strictEqual(T.slip(toE[0], 'C-7'), 'two-half');  // B to C is a half step
  assert.strictEqual(T.slip(T.homeCells('Ab')[6], 'Ab7'), 'home');
  // every slip code has its own Hebrew line
  const q = DQ.qTfChain('E-7');
  [['A-7', 'F#7', 'F#-7b5', 'B7'], ['C-7', 'F#7', 'F#-7', 'B-7'], ['C#7', 'F7', 'F#7', 'B-7b5']].forEach((got) => {
    const text = visible(q.explain(got));
    assert.ok(!/undefined/.test(text), text);
    assert.ok(/צריך/.test(text), text);
  });
  assert.ok(visible(q.explain(['C-7', 'F#7', 'F#-7b5', 'B7'])).includes('יש רק חצי טון'));
});

check('right chords in the wrong order are named as an order slip', () => {
  const pair = T.pairCells('A7');
  assert.strictEqual(T.misplaced(pair, ['E7', 'B-7']), 'order');
  assert.strictEqual(T.misplaced(pair, ['B-7', 'E7']), '');
  assert.strictEqual(T.misplaced(pair, ['B7', 'E-7']), '');   // types swapped, not places
  const chain = T.chainCells('G7');
  assert.strictEqual(T.misplaced(chain, ['A-7', 'D7', 'E-7', 'A7']), 'pairs');
  assert.strictEqual(T.misplaced(chain, ['A7', 'E-7', 'D7', 'A-7']), 'order');
});

check('labels name the degree of the target, and the trap is the dominant\'s own degree', () => {
  const find = (key, dom) => T.labels(key).find((d) => d.dom === dom);
  assert.deepStrictEqual(find('Ab', 'F7'), { of: 'II', target: 'Bb-7', dom: 'F7', label: 'V7/II', trap: 'V7/VI' });
  assert.deepStrictEqual(find('C', 'B7'), { of: 'III', target: 'E-7', dom: 'B7', label: 'V7/III', trap: 'V7/VII' });
  assert.deepStrictEqual(find('F', 'A7'), { of: 'VI', target: 'D-7', dom: 'A7', label: 'V7/VI', trap: 'V7/III' });
  assert.strictEqual(find('Bb', 'A7').label, 'V7/III');
  assert.strictEqual(find('F', 'E7').label, 'V7/III');
  assert.strictEqual(find('C', 'D7').label, 'V7/V');
  KEYS[3].forEach((key) => T.labels(key).forEach((d) => {
    assert.notStrictEqual(d.label, d.trap);
    const target = M.diatonicSevenths(key).find((x) => x.roman.replace(/[^IV]/g, '') === d.of).sym;
    assert.strictEqual(d.target, target);
    assert.strictEqual((M.pcOf(T.rootOf(d.dom)) - M.pcOf(T.rootOf(target)) + 12) % 12, 7);
    const q = DQ.qTfLabel(key, d, true);
    assert.strictEqual(q.correct, d.label);
    assert.ok(q.choices.some((c) => c.value === d.trap), 'the usual slip is always offered');
    assert.strictEqual(new Set(q.choices.map((c) => c.value)).size, 4);
  }));
});

check('the topic is on the practice list, in the learning order', () => {
  assert.strictEqual(EX.chains.title, 'שרשראות II-V');
  assert.deepStrictEqual(EX.chains.types.map((t) => t.id), ['tf-step', 'tf-types', 'tf-pair', 'tf-chain', 'tf-label']);
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8');
  assert.strictEqual((ui.match(/^ {4}chains: /gm) || []).length, 2, 'title and description');
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.ok(sw.includes('"js/two-five.js"'), 'works offline');
  assert.ok(html.indexOf('js/two-five.js') < html.indexOf('// ---------- music core'));
});

check('generated questions: answers, stages and copy at every level', () => {
  const asks = {};
  EX.chains.types.forEach((ty) => [1, 2, 3].forEach((lv) => {
    const seen = asks[ty.id + lv] = new Set();
    for (let n = 0; n < 600; n++) {
      const q = ty.gen(lv), f = q.fact;
      assert.strictEqual(f.id, ty.id);
      seen.add(f.ask);
      const text = visible(q.prompt + q.explain() + (q.notes || []).join(' ') + (q.choices || []).map((c) => c.label).join(' '));
      assert.ok(!asciiAcc.test(text), text);
      assert.ok(!/undefined|NaN/.test(text), text);
      if (q.kind === 'choice') assert.strictEqual(q.choices.filter((c) => c.value === q.correct).length, 1);
      if (q.kind === 'key') {
        const up = /^two/.test(f.ask) ? 2 : 7, back = /back$/.test(f.ask);
        assert.strictEqual(q.correct, (M.pcOf(f.from) + (back ? 12 - up : up)) % 12, f.ask + ' ' + f.from);
      }
      if (q.kind === 'chords') {
        const asked = q.stages.flat();
        assert.strictEqual(new Set(asked).size, asked.length);
        assert.deepStrictEqual([...asked].sort((a, b) => a - b), q.cells.map((c, i) => (c.given ? -1 : i)).filter((i) => i >= 0));
        assert.deepStrictEqual(q.correct, asked.map((i) => q.cells[i].sym));
        if (q.notes) assert.strictEqual(q.notes.length, q.stages.length);
        // the prompt never shows an answer
        const shown = (q.prompt.match(/data-sym="[^"]+"/g) || []).map((s) => s.slice(10, -1));
        if (f.ask !== 'write') q.correct.forEach((s) => assert.ok(!shown.includes(s) || q.cells.some((c) => c.given && c.sym === s), s));
        // the full right answer is accepted without a slip line
        assert.ok(!/צריך/.test(visible(q.explain(q.cells.map((c) => c.sym)))));
        M.events({ prog: q.prog.join(' ') });
      }
    }
  }));
  assert.deepStrictEqual([...asks['tf-chain1']], ['rounds']);
  assert.deepStrictEqual([...asks['tf-chain2']], ['chain']);
  assert.deepStrictEqual([...asks['tf-chain3']].sort(), ['chain', 'home']);
  assert.deepStrictEqual([...asks['tf-label1']].sort(), ['degree', 'label']);
  assert.deepStrictEqual([...asks['tf-label3']].sort(), ['label-bare', 'write']);
});

check('two rounds: the near pair first, then the pair to its V', () => {
  const q = DQ.qTfRounds('Dmaj7');
  assert.deepStrictEqual(q.stages.map((s) => s.map((i) => q.cells[i].sym)), [['E-7', 'A7'], ['B-7', 'E7']]);
  assert.ok(q.notes[1].includes('data-sym="A7"'), 'round 2 names the new target');
});

console.log(`\n${passed} checks passed`);
