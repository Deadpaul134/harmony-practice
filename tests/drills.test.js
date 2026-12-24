// Musical correctness of the eight major-key drills. Run: node tests/drills.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

require('../js/kids-music.js');
require('../js/two-five.js');
const M = globalThis.HP.kidsMusic;

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const core = html.slice(html.indexOf('// ---------- music core'), html.indexOf('// ---------- storage'));
const { EX, DQ, KEYS, kbPlan } = new Function(core + ';return {EX,DQ,KEYS,kbPlan};')();

const TWELVE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARP = ['F#', 'C#'];
const ALL = TWELVE.concat(SHARP);
const WIDE = TWELVE.concat(['F#', 'C#', 'G#', 'D#', 'A#', 'Cb']);
const FN_OF_DEGREE = { 1: 'T', 2: 'SD', 3: 'T', 4: 'SD', 5: 'D', 6: 'T', 7: 'D' };
const INTERVAL = { '9': [1, 2], '11': [3, 5], '13': [5, 9], 'b9': [1, 1], '#11': [3, 6], 'b13': [5, 8] };

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok   ' + name); };
const pcsOf = (sym) => [...new Set(M.chordNotes(sym).map(M.pcOf))].sort((a, b) => a - b);
const sameSet = (a, b) => {
  const x = [...a].map(String).sort();
  const y = [...b].map(String).sort();
  assert.deepStrictEqual(x, y);
};
const visible = (html) => String(html).replace(/<[^>]+>/g, ' ');
const asciiAcc = /[A-G](?:#|b{1,2})|(?:^|[^A-Za-z])(?:#|b)\d/;
const hebrew = /[\u0590-\u05FF]/;
const ids = (topic) => EX[topic].types.map((t) => t.id);
const findType = (id) => {
  for (const topic of Object.values(EX)) {
    const ty = topic.types.find((t) => t.id === id);
    if (ty) return ty;
  }
  throw new Error('missing type ' + id);
};

check('three topics and eight drills are on the practice list', () => {
  assert.deepStrictEqual(Object.keys(EX), ['intervals', 'modes', 'chroma', 'degrees', 'functions', 'chains', 'over']);
  assert.deepStrictEqual(ids('degrees'), ['dg-build', 'dg-mode', 'dg-name']);
  assert.deepStrictEqual(ids('functions'), ['fn-251', 'fn-role']);
  assert.deepStrictEqual(ids('over'), ['av-find', 'tn-what', 'hm-holds']);
  assert.strictEqual(EX.degrees.title, 'דרגות ואקורדים');
  assert.strictEqual(EX.functions.title, 'תפקידים ו־II-V-I');
  assert.strictEqual(EX.over.title, 'מעל אקורד');
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8');
  for (const label of ['דרגות ואקורדים', 'תפקידים ו־II-V-I', 'מעל אקורד']) assert.ok(ui.includes(label), label);
  assert.ok(html.includes('בחר ${nPick} צלילים'), 'keys hint uses the real note count');
  assert.ok(!html.includes('בחר 7 צלילים'), 'hard-coded 7-note hint is gone');
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.ok(/VERSION = "ha-v34"/.test(sw));
  assert.ok(html.indexOf('js/kids-music.js') < html.indexOf('// ---------- music core'));
});

check('chord tones of every degree in all 12 major keys, plus F# and C#', () => {
  for (const key of ALL) {
    const dia = M.diatonicSevenths(key);
    assert.strictEqual(dia.length, 7, key);
    assert.deepStrictEqual(M.iiVI(key), [dia[1].sym, dia[4].sym, dia[0].sym], key);
    dia.forEach((d, i) => {
      const q = DQ.qDgBuild(key, i + 1);
      assert.strictEqual(q.fact.sym, d.sym);
      assert.strictEqual(q.fact.roman, d.roman);
      assert.strictEqual(q.kind, 'keys');
      assert.strictEqual(q.need, 4);
      assert.deepStrictEqual(q.correct, pcsOf(d.sym));
      assert.strictEqual(q.correct.length, 4, key + ' ' + d.sym);
      assert.strictEqual(M.qualityOf(M.chordNotes(d.sym)), d.q, d.sym);
      assert.strictEqual(M.functionOf(d.roman), FN_OF_DEGREE[d.degree], key + ' ' + d.roman);
      const mode = DQ.qDgModeName(key, i + 1);
      assert.strictEqual(mode.correct, M.MODE_HE[i]);
      assert.strictEqual(mode.fact.sym, d.sym);
      const play = DQ.qDgModePlay(key, i + 1);
      const scalePcs = [...new Set(M.modeScale(key, i + 1).slice(0, 7).map(M.pcOf))].sort((a, b) => a - b);
      assert.deepStrictEqual(play.correct, scalePcs);
      assert.strictEqual(play.correct.length, 7, key + ' degree ' + (i + 1));
      assert.strictEqual(play.need, 7);
    });
  }
});

check('II-V-I questions match iiVI in every major key', () => {
  for (const key of ALL) {
    const prog = M.iiVI(key);
    const gap = DQ.qFn251Gap(key);
    assert.strictEqual(gap.correct, prog[1]);
    assert.ok(gap.choices.some((c) => c.value === prog[1]));
    assert.ok(gap.choices.every((c) => c.value !== prog[1] || c.value === gap.correct));
    assert.strictEqual(gap.choices.filter((c) => c.value === gap.correct).length, 1);
    gap.choices.forEach((c) => {
      if (c.value !== gap.correct) assert.notStrictEqual(c.value, prog[1]);
    });
    [0, 1, 2].forEach((slot) => {
      const built = DQ.qFn251Build(key, slot);
      assert.deepStrictEqual(built.correct, pcsOf(prog[slot]));
      assert.strictEqual(built.need, 4);
      assert.strictEqual(built.fact.sym, prog[slot]);
    });
    const chain = DQ.qFn251Chain(key, KEYS[3], false);
    assert.strictEqual(chain.correct, prog.join(' '));
    assert.ok(chain.choices.some((c) => c.value === chain.correct));
    chain.choices.forEach((c) => {
      if (c.value !== chain.correct) assert.notStrictEqual(c.value, prog.join(' '));
    });
    const fromV = DQ.qFn251Chain(key, KEYS[3], true);
    assert.strictEqual(fromV.correct, prog.join(' '));
    assert.ok(fromV.prompt.includes(prog[1].replace(/b/g, '')[0]) || fromV.fact.prog[1] === prog[1]);
    const tonic = DQ.qFn251Tonic(key);
    assert.strictEqual(tonic.correct, M.pcOf(key));
    assert.strictEqual(tonic.fact.sym, prog[1]);
    [0, 1].forEach((slot) => {
      const home = DQ.qFn251FromHome(key, slot);
      assert.deepStrictEqual(home.correct, pcsOf(prog[slot]));
      assert.strictEqual(home.fact.sym, prog[slot]);
    });
  }
});

check('functions T / SD / D, including a chord that can serve two roles', () => {
  for (let degree = 1; degree <= 7; degree++) {
    const q = DQ.qFnRoleRoman(degree);
    const roman = M.diatonicSevenths('C')[degree - 1].roman;
    assert.strictEqual(q.correct, FN_OF_DEGREE[degree]);
    assert.strictEqual(q.fact.roman, roman);
    assert.strictEqual(q.choices.length, 3);
  }
  const mark = { T: ['Imaj7', 'III-7', 'VI-7'], SD: ['II-7', 'IVmaj7'], D: ['V7', 'VII-7b5'] };
  Object.entries(mark).forEach(([fn, romans]) => {
    const q = DQ.qFnRoleMark(fn);
    sameSet(q.correct, romans);
  });
  for (const key of ALL) {
    M.diatonicSevenths(key).forEach((d, i) => {
      const q = DQ.qFnRoleChord(key, i + 1);
      assert.strictEqual(q.correct, FN_OF_DEGREE[i + 1], key + ' ' + d.sym);
      assert.strictEqual(M.chordFunction(d.sym, key), q.correct);
    });
  }
  const fmaj = DQ.qFnRoleCan('Fmaj7', KEYS[3]);
  sameSet(fmaj.correct, ['T', 'SD']);
  const g7 = DQ.qFnRoleCan('G7', KEYS[3]);
  sameSet(g7.correct, ['D']);
  const am = DQ.qFnRoleCan('A-7', KEYS[3]);
  sameSet(am.correct, ['T', 'SD']);
  // every chord the level-3 generator can draw from KEYS[2] keeps the same functions on a wider key list
  const seen = new Set();
  KEYS[2].forEach((key) => {
    M.diatonicSevenths(key).forEach((d) => {
      if (seen.has(d.sym)) return;
      seen.add(d.sym);
      const narrow = DQ.qFnRoleCan(d.sym, KEYS[3]);
      const wideFns = new Set();
      WIDE.forEach((k) => {
        try {
          M.diatonicSevenths(k).forEach((x) => { if (x.sym === d.sym) wideFns.add(M.functionOf(x.roman)); });
        } catch (e) { /* key the speller rejects is outside the question */ }
      });
      sameSet(narrow.correct, wideFns);
    });
  });
});

check('avoid notes per chord type, and natural 11 is avoid on I and V', () => {
  for (const key of ALL) {
    M.diatonicSevenths(key).forEach((d, i) => {
      const degree = i + 1;
      const avoid = M.avoidNotes(d.sym, key);
      const tens = M.tensions(d.sym, key);
      assert.ok(avoid.length >= 1, key + ' ' + d.sym);
      const press = DQ.qAvPress(key, degree);
      const avoidPcs = [...new Set(avoid.map(M.pcOf))].sort((a, b) => a - b);
      assert.deepStrictEqual(press.correct, avoidPcs);
      const tonePcs = new Set(pcsOf(d.sym));
      avoid.forEach((n) => assert.ok(!tonePcs.has(M.pcOf(n)), n + ' is a chord tone of ' + d.sym));
      tens.forEach((t) => {
        assert.ok(avoid.indexOf(t.note) === -1, t.num + ' ' + t.note + ' on ' + d.sym);
        assert.ok(!tonePcs.has(M.pcOf(t.note)));
        assert.ok(INTERVAL[t.num], 'unknown tension ' + t.num);
        assert.strictEqual(M.pcOf(t.note), M.pcOf(M.above(M.bare(d.tones[0]), INTERVAL[t.num][0], INTERVAL[t.num][1])), d.sym + ' ' + t.num);
      });
      const nums = tens.map((t) => t.num);
      if (degree === 1 || degree === 5) {
        assert.ok(nums.includes('9') && nums.includes('13'), d.sym + ' ' + nums);
        assert.ok(!nums.includes('11'), d.sym);
        const eleventh = M.above(M.bare(d.tones[0]), 3, 5);
        assert.ok(avoid.includes(eleventh), key + ' ' + d.sym + ' 11 ' + eleventh);
        const q11 = DQ.qAvEleven(key, degree);
        assert.strictEqual(q11.correct, 'avoid');
        assert.strictEqual(q11.fact.note, eleventh);
        const sweet = tens.find((t) => t.num === '9');
        const clash = DQ.qAvClash(key, degree, eleventh, true);
        const nice = DQ.qAvClash(key, degree, sweet.note, false);
        assert.strictEqual(clash.correct, 'avoid');
        assert.strictEqual(nice.correct, 'sweet');
      }
      if (degree === 2) assert.ok(nums.includes('9') && nums.includes('11') && !nums.includes('13'), d.sym + ' ' + nums);
      if (degree === 3) assert.ok(!nums.includes('9') && !nums.includes('13') && nums.includes('11'), d.sym + ' ' + nums);
      if (degree === 4) assert.ok(nums.includes('9') && nums.includes('13') && !nums.includes('#11'), d.sym + ' ' + nums);
      if (degree === 6) assert.ok(nums.includes('9') && nums.includes('11') && !nums.includes('13'), d.sym + ' ' + nums);
    });
  }
});

check('tensions 9/11/13 that are available, never an avoid note', () => {
  for (const key of ALL) {
    M.diatonicSevenths(key).forEach((d, i) => {
      const degree = i + 1;
      M.tensions(d.sym, key).forEach((t) => {
        if (t.num === '#11') return;
        if ((degree === 1 || degree === 5) && t.num === '11') assert.fail('natural 11 asked on ' + d.sym);
        const one = DQ.qTnKey(key, degree, t.num, false);
        assert.strictEqual(one.correct, M.pcOf(t.note));
        assert.strictEqual(one.fact.note, t.note);
        assert.ok(M.avoidNotes(d.sym, key).indexOf(t.note) === -1);
        const added = DQ.qTnAdd(key, degree, t.num);
        const want = [...new Set(pcsOf(d.sym).concat([M.pcOf(t.note)]))].sort((a, b) => a - b);
        assert.deepStrictEqual(added.correct, want);
        assert.strictEqual(added.need, want.length);
        assert.ok(added.need >= 5);
      });
    });
  }
  // the lesson's two examples
  assert.strictEqual(DQ.qTnKey('C', 1, '9', true).correct, M.pcOf('D'));
  assert.strictEqual(DQ.qTnKey('C', 1, '13', false).correct, M.pcOf('A'));
  assert.strictEqual(DQ.qTnKey('C', 5, '9', false).correct, M.pcOf('A'));
});

check('degree names, reverse lookup, and a chord that belongs to several keys', () => {
  for (const key of ALL) {
    M.diatonicSevenths(key).forEach((d, i) => {
      const named = DQ.qDgRoman(key, i + 1);
      assert.strictEqual(named.correct, d.roman);
      assert.ok(named.choices.some((c) => c.value === d.roman));
      named.choices.forEach((c) => {
        const hit = M.diatonicSevenths(key).find((x) => x.roman === c.value);
        if (c.value === named.correct) assert.strictEqual(hit.sym, d.sym);
        else assert.notStrictEqual(hit.sym, d.sym);
      });
      const which = DQ.qDgWhichKey(key, i + 1, false);
      assert.strictEqual(which.correct, key);
      const press = DQ.qDgWhichKey(key, i + 1, true);
      assert.strictEqual(press.correct, M.pcOf(key));
      assert.strictEqual(press.kind, 'key');
    });
  }
  const multi = DQ.qDgMulti('A-7', KEYS[3]);
  const want = [];
  KEYS[3].forEach((key) => {
    M.diatonicSevenths(key).forEach((d) => {
      if (d.sym === 'A-7') want.push(d.roman + '@' + key);
    });
  });
  sameSet(multi.correct, want);
  assert.ok(want.includes('II-7@G') && want.includes('VI-7@C') && want.includes('III-7@F'));
  multi.choices.forEach((c) => {
    const [roman, key] = c.value.split('@');
    const hit = M.diatonicSevenths(key).find((d) => d.roman === roman);
    const isThis = hit && hit.sym === 'A-7';
    assert.strictEqual(multi.correct.includes(c.value), !!isThis, c.value);
  });
  // every true role inside the scanned keys is offered
  want.forEach((id) => assert.ok(multi.choices.some((c) => c.value === id), id));
});

check('which diatonic chord holds a melody note, in every major key', () => {
  for (const key of ALL) {
    const scale = M.majorScale(key + '4').slice(0, 7).map(M.bare);
    scale.forEach((note) => {
      const has = M.diatonicSevenths(key).filter((d) => M.chordNotes(d.sym).some((t) => M.pcOf(t) === M.pcOf(note))).map((d) => d.sym);
      assert.strictEqual(has.length, 4, key + ' ' + note);
      sameSet(M.chordsWithNote(note, key).map((d) => d.sym), has);
      const all = DQ.qHmAll(key, note);
      sameSet(all.correct, has);
      assert.strictEqual(all.choices.length, 7);
      const one = DQ.qHmOne(key, note);
      assert.ok(has.includes(one.correct), one.correct);
      assert.strictEqual(one.choices.length, 3);
      one.choices.forEach((c) => {
        if (c.value === one.correct) assert.ok(has.includes(c.value));
        else assert.ok(!has.includes(c.value), c.value + ' should not hold ' + note);
      });
      const not = DQ.qHmNot(key, note);
      assert.ok(!has.includes(not.correct), not.correct);
      not.choices.forEach((c) => {
        if (c.value === not.correct) assert.ok(!has.includes(c.value));
        else assert.ok(has.includes(c.value));
      });
    });
  }
  // the plan's B example: G7 holds it, D-7 and Fmaj7 do not
  const holders = M.chordsWithNote('B', 'C').map((d) => d.sym);
  assert.ok(holders.includes('G7'));
  assert.ok(!holders.includes('D-7') && !holders.includes('Fmaj7'));
});

check('mode without a key is only the unique qualities, V7 and VII-7b5', () => {
  for (const key of ALL) {
    const five = DQ.qDgModeBare(key, 5);
    const seven = DQ.qDgModeBare(key, 7);
    assert.strictEqual(five.correct, 'מיקסולידי');
    assert.strictEqual(seven.correct, 'לוקרי');
    assert.ok(five.prompt.includes('אין צורך בסולם'), five.prompt);
    assert.ok(five.prompt.includes('איזה מודוס מתאים לאקורד'));
    assert.strictEqual(five.fact.sym, M.diatonicSevenths(key)[4].sym);
    assert.ok(five.choices.some((c) => c.value === 'מיקסולידי'));
    assert.strictEqual(five.choices.filter((c) => c.value === five.correct).length, 1);
  }
});

check('generated questions stay inside their level and agree with the builders', () => {
  const limits = {
    'dg-build': {
      1: { keys: ['C'], degs: [1, 2, 4, 5] },
      2: { keys: KEYS[1], degs: [1, 2, 3, 4, 5, 6, 7] },
      3: { keys: KEYS[2].concat(KEYS[3]), degs: [1, 2, 3, 4, 5, 6, 7] },
    },
    'fn-251': {
      1: { keys: ['C', 'F'], asks: ['gap'] },
      2: { keys: KEYS[1], asks: ['gap', 'build', 'chain'] },
      3: { keys: KEYS[2], asks: ['gap', 'build', 'chain-v', 'tonic', 'from-home'] },
    },
  };
  const seen = {};
  const kinds = new Set(['choice', 'multi', 'key', 'keys']);
  for (const id of ['dg-build', 'dg-mode', 'dg-name', 'fn-251', 'fn-role', 'av-find', 'tn-what', 'hm-holds']) {
    const ty = findType(id);
    seen[id] = { 1: new Set(), 2: new Set(), 3: new Set() };
    for (const lv of [1, 2, 3]) {
      for (let n = 0; n < 250; n++) {
        const q = ty.gen(lv);
        assert.ok(q && q.fact && q.fact.id === id, id);
        assert.ok(kinds.has(q.kind), q.kind);
        assert.ok(typeof q.explain === 'function');
        const text = visible(q.prompt + q.explain() + (q.choices ? q.choices.map((c) => c.label).join(' ') : ''));
        assert.ok(hebrew.test(text), id + ' ' + text);
        assert.ok(!asciiAcc.test(text), id + ' ASCII accidental: ' + text);
        assert.ok(!/undefined|NaN/.test(text), text);
        if (q.kind === 'keys') assert.strictEqual(q.need, new Set(q.correct).size);
        if (q.kind === 'choice') {
          assert.strictEqual(q.choices.filter((c) => c.value === q.correct).length, 1, id);
        }
        if (q.kind === 'multi') {
          q.correct.forEach((v) => assert.ok(q.choices.some((c) => c.value === v), id + ' ' + v));
        }
        const f = q.fact;
        if (id === 'dg-build') {
          seen[id][lv].add(f.key + ':' + f.degree);
          assert.ok(limits[id][lv].keys.includes(f.key), f.key);
          assert.ok(limits[id][lv].degs.includes(f.degree), String(f.degree));
          assert.deepStrictEqual(q.correct, pcsOf(f.sym));
        }
        if (id === 'fn-251') {
          seen[id][lv].add(f.ask + ':' + f.key);
          assert.ok(limits[id][lv].keys.includes(f.key), f.key + ' lv ' + lv);
          assert.ok(limits[id][lv].asks.includes(f.ask), f.ask);
          const prog = M.iiVI(f.key);
          assert.deepStrictEqual(f.prog, prog);
          if (f.ask === 'gap') assert.strictEqual(q.correct, prog[1]);
          if (f.ask === 'build' || f.ask === 'from-home') assert.deepStrictEqual(q.correct, pcsOf(prog[f.slot]));
          if (f.ask === 'chain' || f.ask === 'chain-v') assert.strictEqual(q.correct, prog.join(' '));
          if (f.ask === 'tonic') assert.strictEqual(q.correct, M.pcOf(f.key));
          if (lv === 1) assert.strictEqual(q.kind, 'choice');
        }
        if (id === 'fn-role') {
          seen[id][lv].add(f.ask);
          if (lv === 1) {
            assert.strictEqual(f.ask, 'roman');
            assert.strictEqual(q.correct, M.functionOf(f.roman));
          }
          if (f.ask === 'chord') {
            assert.ok(KEYS[1].includes(f.key));
            assert.strictEqual(q.correct, M.chordFunction(f.sym, f.key));
          }
          if (f.ask === 'mark') {
            sameSet(q.correct, M.diatonicSevenths('C').filter((d) => M.functionOf(d.roman) === f.fn).map((d) => d.roman));
          }
          if (f.ask === 'can') {
            const again = DQ.qFnRoleCan(f.sym, KEYS[3]);
            sameSet(q.correct, again.correct);
            q.correct.forEach((fn) => assert.ok(['T', 'SD', 'D'].includes(fn)));
          }
        }
        if (id === 'dg-mode') {
          seen[id][lv].add(f.ask + ':' + f.degree + ':' + f.key);
          assert.strictEqual(q.kind === 'keys' ? f.ask : f.ask, f.ask);
          assert.strictEqual(f.he, M.MODE_HE[f.degree - 1]);
          if (q.kind === 'choice') assert.strictEqual(q.correct, f.he);
          if (q.kind === 'keys') {
            const scalePcs = [...new Set(M.modeScale(f.key, f.degree).slice(0, 7).map(M.pcOf))].sort((a, b) => a - b);
            assert.deepStrictEqual(q.correct, scalePcs);
          }
          if (lv === 1) {
            assert.strictEqual(f.key, 'C');
            assert.ok([1, 2, 4, 5, 6].includes(f.degree));
            assert.strictEqual(q.kind, 'choice');
          }
          if (f.ask === 'bare') {
            assert.ok(f.degree === 5 || f.degree === 7);
            assert.ok(q.prompt.includes('אין צורך בסולם'));
            assert.ok(q.prompt.indexOf('class="formula"') < q.prompt.indexOf('איזה מודוס'));
          }
          if (lv === 2) assert.ok(KEYS[1].includes(f.key));
        }
        if (id === 'av-find') {
          seen[id][lv].add(f.ask + ':' + f.degree + ':' + f.key);
          const avoid = M.avoidNotes(f.sym, f.key);
          const tens = M.tensions(f.sym, f.key);
          if (lv === 1) {
            assert.strictEqual(f.key, 'C');
            assert.ok(f.degree === 1 || f.degree === 5);
          }
          if (lv === 2) {
            assert.ok(KEYS[1].includes(f.key));
            assert.ok(f.degree === 1 || f.degree === 5);
          }
          if (lv === 3) assert.ok(KEYS[1].includes(f.key));
          if (f.ask === 'press') {
            sameSet(q.correct, avoid.map(M.pcOf));
          }
          if (f.ask === 'eleven') {
            assert.ok(f.degree === 1 || f.degree === 5);
            assert.ok(avoid.includes(f.note));
            assert.strictEqual(q.correct, 'avoid');
          }
          if (f.ask === 'clash') {
            if (f.clash) assert.ok(avoid.includes(f.note));
            else assert.ok(tens.some((t) => t.note === f.note));
            assert.strictEqual(q.correct, f.clash ? 'avoid' : 'sweet');
          }
        }
        if (id === 'tn-what') {
          seen[id][lv].add(f.num + ':' + f.degree + ':' + f.key);
          const hit = M.tensions(f.sym, f.key).find((t) => t.num === f.num);
          assert.ok(hit && hit.note === f.note, f.sym + ' ' + f.num);
          assert.ok(M.avoidNotes(f.sym, f.key).indexOf(f.note) === -1);
          assert.notStrictEqual(f.num, '#11');
          if (f.degree === 1 || f.degree === 5) assert.notStrictEqual(f.num, '11');
          if (lv === 1) {
            assert.ok(['C', 'G', 'F'].includes(f.key));
            assert.ok(f.degree === 1 || f.degree === 5);
            assert.strictEqual(f.num, '9');
            assert.strictEqual(q.kind, 'key');
          }
          if (lv === 2) {
            assert.ok(KEYS[1].includes(f.key));
            if (f.degree === 2) assert.ok(f.num === '9' || f.num === '11');
            else {
              assert.ok(f.degree === 1 || f.degree === 5);
              assert.ok(f.num === '9' || f.num === '13');
            }
          }
          if (q.kind === 'key') assert.strictEqual(q.correct, M.pcOf(f.note));
          if (q.kind === 'keys') {
            const want = [...new Set(pcsOf(f.sym).concat([M.pcOf(f.note)]))].sort((a, b) => a - b);
            assert.deepStrictEqual([...q.correct].sort((a, b) => a - b), want);
          }
        }
        if (id === 'dg-name') {
          seen[id][lv].add(f.ask + ':' + (f.key || ''));
          if (lv === 1) {
            assert.strictEqual(f.ask, 'roman');
            assert.strictEqual(f.key, 'C');
            assert.strictEqual(q.correct, M.diatonicSevenths('C')[f.degree - 1].roman);
          }
          if (f.ask === 'roman' || f.ask === 'which' || f.ask === 'press') {
            const d = M.diatonicSevenths(f.key)[f.degree - 1];
            assert.strictEqual(f.sym, d.sym);
            assert.strictEqual(f.roman, d.roman);
          }
          if (f.ask === 'which') assert.strictEqual(q.correct, f.key);
          if (f.ask === 'press') assert.strictEqual(q.correct, M.pcOf(f.key));
          if (lv === 2) assert.ok(KEYS[1].includes(f.key));
          if (f.ask === 'multi') {
            assert.ok(f.roles.length >= 2, f.sym);
            const trueIds = new Set();
            KEYS[3].forEach((key) => {
              M.diatonicSevenths(key).forEach((d) => {
                if (d.sym === f.sym) trueIds.add(d.roman + '@' + key);
              });
            });
            sameSet(q.correct, trueIds);
            q.choices.forEach((c) => {
              const [roman, key] = c.value.split('@');
              const hit = M.diatonicSevenths(key).find((d) => d.roman === roman);
              assert.strictEqual(hit.sym === f.sym, q.correct.includes(c.value), c.value);
            });
          }
        }
        if (id === 'hm-holds') {
          seen[id][lv].add(f.ask + ':' + f.key);
          const has = M.chordsWithNote(f.note, f.key).map((d) => d.sym);
          if (lv < 3) assert.strictEqual(f.key, 'C');
          else assert.ok(KEYS[1].includes(f.key));
          if (f.ask === 'one') {
            assert.strictEqual(q.kind, 'choice');
            assert.ok(has.includes(q.correct));
          }
          if (f.ask === 'all') sameSet(q.correct, has);
          if (f.ask === 'not') {
            assert.ok(!has.includes(q.correct));
            assert.strictEqual(lv, 3);
          }
          if (lv === 1) assert.strictEqual(f.ask, 'one');
          if (lv === 2) assert.strictEqual(f.ask, 'all');
        }
      }
    }
  }
  // every legal bucket showed up at least once
  assert.ok([...seen['dg-build'][1]].some((s) => s.endsWith(':7') === false));
  ['C:1', 'C:2', 'C:4', 'C:5'].forEach((s) => assert.ok(seen['dg-build'][1].has(s), s));
  KEYS[1].forEach((key) => assert.ok([...seen['dg-build'][2]].some((s) => s.startsWith(key + ':')), key));
  [1, 2, 3, 4, 5, 6, 7].forEach((d) => assert.ok([...seen['dg-build'][2]].some((s) => s.endsWith(':' + d)), 'degree ' + d));
  assert.ok([...seen['dg-build'][3]].some((s) => s.endsWith(':7')));
  ['gap', 'build', 'chain'].forEach((ask) => assert.ok([...seen['fn-251'][2]].some((s) => s.startsWith(ask + ':')), ask));
  ['gap', 'build', 'chain-v', 'tonic', 'from-home'].forEach((ask) => assert.ok([...seen['fn-251'][3]].some((s) => s.startsWith(ask + ':')), ask));
  assert.ok(seen['fn-role'][2].has('mark') && seen['fn-role'][2].has('chord'));
  assert.ok(seen['fn-role'][3].has('can'));
  assert.ok([...seen['dg-mode'][2]].some((s) => s.startsWith('play:')));
  assert.ok([...seen['dg-mode'][2]].some((s) => s.startsWith('name:')));
  assert.ok([...seen['dg-mode'][3]].some((s) => s.startsWith('bare:')));
  [2, 3, 4, 6, 7].forEach((d) => assert.ok([...seen['av-find'][3]].some((s) => s.includes(':' + d + ':')), 'degree ' + d));
  assert.ok([...seen['tn-what'][2]].some((s) => s.startsWith('11:2:')));
  assert.ok([...seen['tn-what'][2]].some((s) => s.startsWith('13:')));
  assert.ok([...seen['dg-name'][3]].some((s) => s.startsWith('multi:')));
  assert.ok(seen['hm-holds'][3].has('not:C') || [...seen['hm-holds'][3]].some((s) => s.startsWith('not:')));
});

check('new drill copy, SVG accidentals, and en dash chains', () => {
  const uni = /[♭♯\u2192]/;
  const strip = (s) => String(s).replace(/aria-label="[^"]*"/g, '');
  for (const id of ['dg-build', 'dg-mode', 'dg-name', 'fn-251', 'fn-role', 'av-find', 'tn-what', 'hm-holds']) {
    const ty = findType(id);
    for (const lv of [1, 2, 3]) {
      for (let n = 0; n < 30; n++) {
        const q = ty.gen(lv);
        const blob = strip(q.prompt + q.explain() + (q.choices ? q.choices.map((c) => c.label + (c.sub || '')).join('\n') : ''));
        assert.ok(!uni.test(blob), id + ' unicode accidental or arrow');
        if (q.kind === 'choice' || q.kind === 'multi') {
          const long = q.choices.some((c) => strip(c.label).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length > 10);
          if (id === 'fn-role' && q.fact.ask !== 'mark') assert.ok(long, 'function names are long labels');
        }
      }
    }
  }
  const flat = DQ.qDgBuild('Bb', 2);
  assert.ok(flat.prompt.includes('acc-flat'));
  assert.ok(flat.prompt.includes('בנו את ארבעת הצלילים של האקורד בסולם.'));
  const gap = DQ.qFn251Gap('C');
  const qAt = gap.prompt.search(/מה חסר|מה האקורד האמצעי/);
  assert.ok(qAt > 0 && gap.prompt.indexOf('class="formula"') < qAt);
  assert.ok(gap.prompt.includes('acc-go'));
  assert.ok(gap.prompt.includes('stroke="currentColor"'));
  assert.ok(!gap.prompt.includes('\u2192'));
  assert.ok(!gap.prompt.includes('\u2013'));
  const chain = DQ.qFn251Chain('Bb', KEYS[2], false);
  assert.ok(chain.prompt.includes('מהו ה־II-V-I בסולם הזה?'));
  assert.ok(chain.choices.some((c) => c.label.includes('acc-flat')));
  assert.ok(chain.choices.every((c) => c.label.includes('acc-go') && c.label.includes('dir="ltr"') && !uni.test(strip(c.label))));
  assert.ok(chain.explain().includes('acc-go'));
  const fromV = DQ.qFn251Chain('C', KEYS[2], true);
  assert.ok(fromV.prompt.includes('זו הדומיננטה. מה המהלך המלא?'));
  const role = DQ.qFnRoleRoman(5);
  assert.deepStrictEqual(role.choices.map((c) => c.label), ['טוניקה', 'סאב־דומיננטה', 'דומיננטה']);
  assert.deepStrictEqual(role.choices.map((c) => c.sub), ['בית', 'טיול', 'דרך הביתה']);
  assert.ok(role.prompt.includes('מה התפקיד של הדרגה הזו במז׳ור?'));
  const eleven = DQ.qAvEleven('C', 1);
  assert.ok(eleven.prompt.includes('ה־11 הטבעית: מתנגשת או מתאימה?'));
  assert.deepStrictEqual(eleven.choices.map((c) => c.label), ['מתנגש (צליל מנע)', 'מתאים (טנשן זמין)']);
  const root9 = DQ.qTnKey('C', 1, '9', true);
  assert.ok(root9.prompt.includes('איזה צליל הוא ה־'));
  assert.ok(root9.prompt.includes('של '));
  assert.ok(!root9.prompt.includes('מה הטנשן'));
  const hold = DQ.qHmOne('C', 'E');
  assert.ok(hold.prompt.includes('בסולם '));
  assert.ok(hold.prompt.includes('איזה אקורד מכיל את הצליל '));
  assert.ok(hold.prompt.includes('data-sym="C"') && hold.prompt.includes('data-sym="E"'));
  assert.ok(!hold.prompt.includes('class="formula"'));
  assert.ok(hold.explain().includes('נמצא ב־'));
  const holdAll = DQ.qHmAll('C', 'E');
  assert.ok(holdAll.prompt.includes('אילו אקורדים מכילים את הצליל '));
  assert.ok(holdAll.prompt.includes('סמנו את כולם'));
  assert.strictEqual(findType('dg-build').title, 'בניית אקורד הדרגה');
  assert.strictEqual(findType('dg-name').title, 'זיהוי דרגה וסולם');
  assert.strictEqual(findType('fn-251').title, 'השלמת II-V-I');
  assert.strictEqual(findType('tn-what').title, 'טנשנים');
  assert.strictEqual(findType('hm-holds').title, 'איזה אקורד מכיל את הצליל');
  const built = DQ.qFn251Build('C', 2);
  assert.ok(built.prompt.includes('בנו את אקורד הבית.'));
  assert.ok(built.prompt.includes('data-sym="Imaj7"'));
  assert.ok(!built.prompt.includes('הבית ('));
  assert.ok(DQ.qFn251Build('C', 0).prompt.includes('בנו את אקורד הטיול.'));
  assert.ok(!DQ.qFn251Build('C', 0).prompt.includes('הטיול ('));
  assert.ok(DQ.qFn251Build('C', 1).prompt.includes('בנו את האקורד שמוביל הביתה.'));
  assert.ok(!DQ.qFn251Build('C', 1).prompt.includes('הביתה ('));
  assert.ok(DQ.qFn251FromHome('C', 0).prompt.includes('זה הבית. בנו את אקורד הטיול שלו.'));
  assert.ok(!DQ.qFn251FromHome('C', 0).prompt.includes('שלו ('));
  assert.ok(DQ.qFn251FromHome('C', 1).prompt.includes('זה הבית. בנו את האקורד שמוביל אליו.'));
  assert.ok(!DQ.qFn251FromHome('C', 1).prompt.includes('אליו ('));
  const mode = DQ.qDgModeName('C', 1).explain();
  assert.ok(mode.includes('ולכן המודוס'));
  assert.ok(!mode.includes('הוא דרגה'));
  const named = DQ.qDgRoman('C', 4).explain();
  assert.ok(named.includes('בסולם '));
  assert.ok(!named.includes('הוא דרגה'));
  const roleChord = DQ.qFnRoleChord('E', 5).explain();
  assert.ok(roleChord.startsWith('<span class="said">בסולם ') || roleChord.includes('בסולם '));
  assert.ok(roleChord.includes(': '));
  assert.ok(!roleChord.includes('הוא דרגה'));
  const ninth = DQ.qTnKey('C', 5, '9', false).explain();
  assert.ok(ninth.includes('data-sym="A"') && ninth.includes('data-sym="G"') && ninth.includes('data-sym="2"'));
  assert.ok(ninth.includes('(ה־') && ninth.includes('אוקטבה למעלה).'));
  assert.ok(!ninth.includes(': ה־'));
  assert.ok(DQ.qTnKey('C', 2, '11', false).explain().includes('data-sym="4"'));
  assert.ok(DQ.qTnKey('C', 1, '13', false).explain().includes('data-sym="6"'));
  assert.ok(html.includes('בחרו ${nPick} צלילים, באיזו אוקטבה שתרצו, ולחצו «בדקו»'));
  assert.ok(html.includes('.choice > span'));
  assert.ok(html.includes("pluralDrill() ? 'בדקו'"));
  assert.ok(html.includes('<p class="sub">מרווחים, מודוסים, דרגות ותפקידים'));
  assert.ok('סאב־דומיננטה'.length > 10);
  assert.ok('מיקסולידי'.length <= 10);
});

check('II-V-I chains and degree-key pairs render full width', () => {
  const plain = (label) => String(label).replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  const chain = DQ.qFn251Chain('C', ['C', 'F', 'G'], false);
  const fromV = DQ.qFn251Chain('Bb', KEYS[2], true);
  const pairs = DQ.qDgMulti('A-7', ['C', 'F', 'G']);
  assert.strictEqual(chain.wide, true);
  assert.strictEqual(fromV.wide, true);
  assert.strictEqual(pairs.wide, true);
  const home = chain.choices.find((c) => c.value === 'D-7 G7 Cmaj7');
  assert.ok(home, 'C major chain is offered');
  assert.ok(plain(home.label).length <= 10, plain(home.label));
  assert.ok(pairs.choices.some((c) => plain(c.label).length <= 10));
  assert.ok(html.includes('q.wide || choicesWide'));
  assert.ok(html.includes('bdi.chain { white-space: nowrap; }'));
  assert.ok(chain.choices.every((c) => c.label.includes('class="chain"')));
  assert.ok(html.includes('.choices.wide { grid-template-columns: 1fr; }'));
});

check('drill keyboard opens on the low C and the scroll ignores the answer', () => {
  assert.strictEqual(kbPlan(360).whites, 15);
  assert.strictEqual(kbPlan(390).blacks, 10);
  assert.ok(html.includes('class="key w"'));
  assert.ok(!html.includes('kb.place([pc(q.steps'));
  const sets = [[], [0], [0, 4, 7, 11], [10, 2, 5, 9], [1, 3, 6, 8, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
  for (const view of [360, 390, 944, 1165]) {
    const plans = sets.map((pcs) => kbPlan(view, pcs));
    assert.ok(plans.every((p) => p.scroll === 0), 'scroll follows the answer at ' + view);
    assert.ok(plans.every((p) => p.scroll === plans[0].scroll && p.fit === plans[0].fit && p.keyW === plans[0].keyW));
    assert.ok(plans[0].keyW >= 40);
    if (view >= 600) assert.strictEqual(plans[0].fit, 15);
    else assert.strictEqual(plans[0].fit, 9);
  }
});

console.log(`\n${passed} checks passed`);
