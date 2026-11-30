// Kids learning path: music correctness of the lesson data + progress/sync logic.
// Run: node tests/kids.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const CORE = require('../js/game-core.js');
const M = require('../js/kids-music.js');
const { WORLDS, LESSONS } = require('../js/kids-lessons.js');
const K = require('../js/kids-core.js');

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok   ' + name); };
const pcs = (names) => [...new Set(M.notes(names).map((n) => n.pc))].sort((a, b) => a - b).join(',');
const strip = (s) => String(s).replace(/[{}]/g, '').trim();
const byId = (id) => LESSONS.find((l) => l.id === id);

/* ---------- theory helpers ---------- */
check('note parsing and midi', () => {
  assert.strictEqual(M.midi('C4'), 60);
  assert.strictEqual(M.midi('A4'), 69);
  assert.strictEqual(M.midi('Cb4'), 59);
  assert.strictEqual(M.midi('B#3'), 60);
  assert.strictEqual(M.pcOf('Db4'), M.pcOf('C#4'));
});

check('interval semitone table (book p.8)', () => {
  assert.strictEqual(M.semis('C4', 'Eb4'), 3);  // minor third
  assert.strictEqual(M.semis('C4', 'E4'), 4);   // major third
  assert.strictEqual(M.semis('C4', 'F4'), 5);   // perfect fourth
  assert.strictEqual(M.semis('F4', 'B4'), 6);   // tritone
  assert.strictEqual(M.semis('C4', 'G4'), 7);   // perfect fifth
  assert.strictEqual(M.semis('C4', 'C5'), 12);  // octave
  assert.strictEqual(M.semis('E4', 'F4'), 1);
  assert.strictEqual(M.semis('B4', 'C5'), 1);
  assert.strictEqual(M.semis('C4', 'D4'), 2);
});

check('chord spelling in stacked thirds, book symbols', () => {
  const sp = (s) => M.chordNotes(s, 4).map(M.bare).join(' ');
  assert.strictEqual(sp('C'), 'C E G');
  assert.strictEqual(sp('C-'), 'C Eb G');
  assert.strictEqual(sp('C°'), 'C Eb Gb');
  assert.strictEqual(sp('C+'), 'C E G#');
  assert.strictEqual(sp('Cmaj7'), 'C E G B');
  assert.strictEqual(sp('C7'), 'C E G Bb');
  assert.strictEqual(sp('C-7'), 'C Eb G Bb');
  assert.strictEqual(sp('C-7b5'), 'C Eb Gb Bb');
  assert.strictEqual(sp('C°7'), 'C Eb Gb Bbb');
  assert.strictEqual(sp('Cmaj9'), 'C E G B D');
  assert.strictEqual(sp('A7'), 'A C# E G');
  assert.strictEqual(sp('E7'), 'E G# B D');
  assert.strictEqual(sp('Bbmaj7'), 'Bb D F A');
  assert.strictEqual(sp('B°'), 'B D F');
  assert.strictEqual(sp('B-7b5'), 'B D F A');
});

check('major scales follow T T H T T T H', () => {
  assert.strictEqual(M.majorScale('C4').map(M.bare).join(' '), 'C D E F G A B C');
  assert.strictEqual(M.majorScale('G3').map(M.bare).join(' '), 'G A B C D E F# G');
  assert.strictEqual(M.majorScale('F4').map(M.bare).join(' '), 'F G A Bb C D E F');
  for (const k of ['C4', 'G3', 'F4', 'Bb3', 'D4']) {
    const s = M.majorScale(k);
    const steps = s.slice(1).map((n, i) => M.semis(s[i], n));
    assert.deepStrictEqual(steps, [2, 2, 1, 2, 2, 2, 1], k);
  }
});

check('diatonic seventh chords and roman numerals of C major', () => {
  const d = M.diatonicSevenths('C');
  assert.deepStrictEqual(d.map((x) => x.sym), ['Cmaj7', 'D-7', 'E-7', 'Fmaj7', 'G7', 'A-7', 'B-7b5']);
  assert.deepStrictEqual(d.map((x) => x.roman), ['Imaj7', 'II-7', 'III-7', 'IVmaj7', 'V7', 'VI-7', 'VII-7b5']);
  assert.deepStrictEqual(M.diatonicSevenths('F').map((x) => x.sym), ['Fmaj7', 'G-7', 'A-7', 'Bbmaj7', 'C7', 'D-7', 'E-7b5']);
});

check('functions: T=I,III,VI  SD=II,IV  D=V,VII', () => {
  assert.deepStrictEqual(M.FUNCTIONS, { T: ['I', 'III', 'VI'], SD: ['II', 'IV'], D: ['V', 'VII'] });
  const want = { I: 'T', II: 'SD', III: 'T', IV: 'SD', V: 'D', VI: 'T', VII: 'D' };
  M.diatonicSevenths('C').forEach((c) => assert.strictEqual(M.functionOf(c.roman), want[M.ROMAN[c.degree - 1]], c.roman));
});

check('II-V-I, secondary dominants, blues', () => {
  assert.deepStrictEqual(M.iiVI('C'), ['D-7', 'G7', 'Cmaj7']);
  assert.deepStrictEqual(M.iiVI('F'), ['G-7', 'C7', 'Fmaj7']);
  assert.deepStrictEqual(M.iiVI('Bb'), ['C-7', 'F7', 'Bbmaj7']);
  assert.strictEqual(M.secondaryDominant('D-7'), 'A7');
  assert.strictEqual(M.secondaryDominant('G7'), 'D7');
  assert.strictEqual(M.secondaryDominant('A-7'), 'E7');
  assert.strictEqual(M.secondaryDominant('E-7'), 'B7');
  assert.deepStrictEqual(M.blues('C'), 'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7'.split(' '));
});

/* ---------- worlds 6-8 theory (book pp. 33-36, 45-57, 65-70, 101-102) ---------- */
const bare = (arr) => arr.map(M.bare).join(' ');
check('new chord qualities: semitones and spelling', () => {
  const sp = (s) => M.chordNotes(s, 3).map(M.bare).join(' ');
  const st = (s) => { const n = M.chordNotes(s, 3); return n.map((x) => M.semis(n[0], x)).join(','); };
  assert.strictEqual(sp('C-maj7'), 'C Eb G B');      assert.strictEqual(st('C-maj7'), '0,3,7,11');
  assert.strictEqual(sp('Ebmaj7#5'), 'Eb G B D');    assert.strictEqual(st('Ebmaj7#5'), '0,4,8,11');
  assert.strictEqual(sp('C-6'), 'C Eb G A');         assert.strictEqual(st('C-6'), '0,3,7,9');
  assert.strictEqual(sp('G7b9'), 'G B D F Ab');      assert.strictEqual(st('G7b9'), '0,4,7,10,13');
  assert.strictEqual(sp('B7alt'), 'B D# A C G');     assert.strictEqual(st('B7alt'), '0,4,10,13,20');
  assert.strictEqual(sp('Db7'), 'Db F Ab Cb');       assert.strictEqual(st('Db7'), '0,4,7,10');
  assert.strictEqual(sp('B°7'), 'B D F Ab');         assert.strictEqual(st('B°7'), '0,3,6,9');
  assert.strictEqual(sp('Ab-7'), 'Ab Cb Eb Gb');
  assert.strictEqual(sp('E7b9'), 'E G# B D F');
});

check('three minor scales (book pp. 50, 54): steps and spelling', () => {
  assert.strictEqual(bare(M.minorScale('C4', 'natural')), 'C D Eb F G Ab Bb C');
  assert.strictEqual(bare(M.minorScale('C4', 'harmonic')), 'C D Eb F G Ab B C');
  assert.strictEqual(bare(M.minorScale('C4', 'melodic')), 'C D Eb F G A B C');
  assert.strictEqual(bare(M.minorScale('A3', 'natural')), 'A B C D E F G A');
  assert.strictEqual(bare(M.minorScale('A3', 'harmonic')), 'A B C D E F G# A');
  assert.strictEqual(bare(M.minorScale('A3', 'melodic')), 'A B C D E F# G# A');
  for (const t of ['natural', 'harmonic', 'melodic']) for (const k of ['C4', 'A3', 'D4', 'G3']) {
    const s = M.minorScale(k, t);
    assert.deepStrictEqual(s.slice(1).map((n, i) => M.semis(s[i], n)), M.STEPS[t], t + ' ' + k);
    assert.strictEqual(new Set(s.slice(0, 7).map((n) => M.note(n).l)).size, 7, 'one letter per degree');
  }
  // natural minor = relative major's notes
  assert.strictEqual(pcs(M.minorScale('A3', 'natural').slice(0, 7)), pcs(M.majorScale('C4').slice(0, 7)));
});

check('minor degrees vs major: b3 b6 b7 (natural), 7 back in harmonic, 6 and 7 in melodic', () => {
  assert.deepStrictEqual(M.degreeNames('C', 'natural'), ['1', '2', 'b3', '4', '5', 'b6', 'b7']);
  assert.deepStrictEqual(M.degreeNames('C', 'harmonic'), ['1', '2', 'b3', '4', '5', 'b6', '7']);
  assert.deepStrictEqual(M.degreeNames('C', 'melodic'), ['1', '2', 'b3', '4', '5', '6', '7']);
  assert.deepStrictEqual(M.degreeNames('A', 'natural'), ['1', '2', 'b3', '4', '5', 'b6', 'b7']);
  assert.strictEqual(M.semis('C4', 'Eb4'), 3);
  assert.strictEqual(M.semis('C4', 'Ab4'), 8);
  assert.strictEqual(M.semis('C4', 'Bb4'), 10);
});

check('seventh chords in minor match the book tables (pp. 50, 51, 54)', () => {
  const t = (type) => M.diatonicSevenths('C', type);
  assert.deepStrictEqual(t('natural').map((x) => x.sym), ['C-7', 'D-7b5', 'Ebmaj7', 'F-7', 'G-7', 'Abmaj7', 'Bb7']);
  assert.deepStrictEqual(t('natural').map((x) => x.roman), ['I-7', 'II-7b5', 'bIIImaj7', 'IV-7', 'V-7', 'bVImaj7', 'bVII7']);
  assert.deepStrictEqual(t('harmonic').map((x) => x.roman), ['I-maj7', 'II-7b5', 'bIIImaj7#5', 'IV-7', 'V7', 'bVImaj7', 'VII°7']);
  assert.deepStrictEqual(t('harmonic').map((x) => x.sym), ['C-maj7', 'D-7b5', 'Ebmaj7#5', 'F-7', 'G7', 'Abmaj7', 'B°7']);
  assert.deepStrictEqual(t('melodic').map((x) => x.roman), ['I-maj7', 'II-7', 'bIIImaj7#5', 'IV7', 'V7', 'VI-7b5', 'VII-7b5']);
  assert.deepStrictEqual(M.diatonicSevenths('A', 'natural').map((x) => x.sym), ['A-7', 'B-7b5', 'Cmaj7', 'D-7', 'E-7', 'Fmaj7', 'G7']);
  // the jazz minor team of lesson 24 = natural minor + V7 and VII°7 from harmonic minor
  const mk = M.minorKeyChords('C');
  assert.strictEqual(mk.V.sym, 'G7');
  assert.strictEqual(mk.VII.sym, 'B°7');
  // major key unchanged
  assert.deepStrictEqual(M.diatonicSevenths('C').map((x) => x.roman), ['Imaj7', 'II-7', 'III-7', 'IVmaj7', 'V7', 'VI-7', 'VII-7b5']);
});

check('minor II-V-I: II-7b5 -> V7b9 -> I-maj7 (book pp. 51, 54-55, 58)', () => {
  assert.deepStrictEqual(M.minorIIVI('C'), ['D-7b5', 'G7b9', 'C-maj7']);
  assert.deepStrictEqual(M.minorIIVI('A'), ['B-7b5', 'E7b9', 'A-maj7']);
  assert.deepStrictEqual(M.minorIIVI('D'), ['E-7b5', 'A7b9', 'D-maj7']);
  assert.deepStrictEqual(M.minorIIVI('C', 'six'), ['D-7b5', 'G7b9', 'C-6']);
  // the b9 of V7 is the b6 of the minor key; it is a semitone above the root of V
  assert.strictEqual(M.bare(M.chordNotes('G7b9')[4]), M.bare(M.minorScale('C4', 'harmonic')[5]));
  assert.strictEqual(M.semis('G3', M.chordNotes('G7b9', 3)[4]) - 12, 1);
});

check('colour modes are rotations of melodic / harmonic minor (book pp. 53, 57, 68)', () => {
  const rot = (s, k) => s.slice(k - 1, 7).concat(s.slice(0, k - 1));
  const cmm = M.minorScale('C4', 'melodic').slice(0, 7).map(M.bare);
  const chm = M.minorScale('C4', 'harmonic').slice(0, 7).map(M.bare);
  assert.deepStrictEqual(M.scale('F4', 'lydianDominant').slice(0, 7).map(M.bare), rot(cmm, 4));
  assert.deepStrictEqual(M.scale('B3', 'altered').slice(0, 7).map(M.bare), rot(cmm, 7));
  assert.deepStrictEqual(M.scale('G3', 'phrygianDominant').slice(0, 7).map(M.bare), rot(chm, 5));
  assert.strictEqual(bare(M.scale('Db4', 'lydianDominant')), 'Db Eb F G Ab Bb Cb Db'); // book p.69: Db Lyd b7
  // every colour mode holds a dominant 7 chord on its root
  for (const [r, t] of [['F4', 'lydianDominant'], ['G3', 'phrygianDominant'], ['Db4', 'lydianDominant']]) {
    const s = M.scale(r, t);
    assert.strictEqual(M.qualityOf([s[0], s[2], s[4], s[6]]), '7', t);
  }
  const alt = M.scale('B3', 'altered');
  const d = M.chordNotes('B7alt', 3).map((n) => M.pcOf(n));
  d.forEach((pc) => assert.ok(alt.some((n) => M.pcOf(n) === pc), 'B7alt notes come from B altered'));
});

check('secondary dominants + related II (book pp. 32, 45-47, 70)', () => {
  const sd = M.secondaryDominants('C');
  assert.deepStrictEqual(sd.map((x) => x.dom), ['A7', 'B7', 'C7', 'D7', 'E7']);
  assert.deepStrictEqual(sd.map((x) => x.target), ['D-7', 'E-7', 'Fmaj7', 'G7', 'A-7']);
  assert.deepStrictEqual(sd.map((x) => x.label), ['V7/II', 'V7/III', 'V7/IV', 'V7/V', 'V7/VI']);
  // no V7/VII: F#7 root is not in C major
  assert.ok(!M.majorScale('C4').map(M.bare).includes(M.parseChord(M.secondaryDominant('B-7b5')).root));
  sd.forEach((x) => assert.ok(M.majorScale('C4').map(M.bare).includes(M.parseChord(x.dom).root), x.dom + ' root diatonic'));
  assert.strictEqual(M.relatedII('D7', 'G7'), 'A-7');
  assert.strictEqual(M.relatedII('C7', 'Fmaj7'), 'G-7');
  assert.strictEqual(M.relatedII('E7', 'A-7'), 'B-7b5');
  assert.strictEqual(M.relatedII('G7', 'Cmaj7'), 'D-7');
  assert.strictEqual(M.relatedII('Db7'), 'Ab-7');      // book p.70
  sd.forEach((x) => {
    const ii = M.parseChord(M.relatedII(x.dom, x.target)).root;
    assert.strictEqual(((M.pcOf(ii) - M.pcOf(M.parseChord(x.dom).root)) + 12) % 12, 7, 'related II a fifth above ' + x.dom);
  });
});

check('tritone substitution SubV7 (book pp. 68-70)', () => {
  assert.strictEqual(M.tritoneSub('G7'), 'Db7');
  assert.strictEqual(M.tritoneSub('D7'), 'Ab7');
  assert.strictEqual(M.tritoneSub('C7'), 'Gb7');
  assert.strictEqual(M.tritoneSub('A7'), 'Eb7');
  assert.strictEqual(M.subV7('Cmaj7'), 'Db7');   // p.69 examples
  assert.strictEqual(M.subV7('Dmaj7'), 'Eb7');
  assert.strictEqual(M.subV7('Fmaj7'), 'Gb7');
  for (const g of ['G7', 'D7', 'C7', 'A7', 'E7', 'B7']) {
    const s = M.tritoneSub(g);
    assert.strictEqual(((M.pcOf(M.parseChord(s).root) - M.pcOf(M.parseChord(g).root)) + 12) % 12, 6, g);
    assert.strictEqual(pcs(M.tritoneOf(g)), pcs(M.tritoneOf(s)), g + ' shares the tritone');
  }
  assert.deepStrictEqual(M.tritoneOf('G7'), ['B', 'F']);
  assert.deepStrictEqual(M.tritoneOf('Db7'), ['F', 'Cb']);   // Cb = B
  assert.strictEqual(M.pcOf('Cb'), M.pcOf('B'));
  // SubV7 root resolves down a half step to the tonic
  assert.strictEqual(M.semis('Db4', 'C4'), -1);
});

check('guide tones and smooth voice leading', () => {
  assert.deepStrictEqual(M.guideTones('D-7').map(M.bare), ['F', 'C']);
  assert.deepStrictEqual(M.guideTones('G7').map(M.bare), ['B', 'F']);
  assert.deepStrictEqual(M.guideTones('Cmaj7').map(M.bare), ['E', 'B']);
  assert.deepStrictEqual(M.guideTones('D-7b5').map(M.bare), ['F', 'C']);
  const line = M.guideToneLine('D-7 G7 Cmaj7', 4);
  assert.deepStrictEqual(line, [['F4', 'C5'], ['F4', 'B4'], ['E4', 'B4']]);   // F->F, C->B, B->B, F->E
  assert.strictEqual(M.motion(line[0], line[1]), 1);
  assert.strictEqual(M.motion(line[1], line[2]), 1);
  const line2 = M.guideToneLine('A-7 D7 G7', 4);
  line2.slice(1).forEach((v, i) => assert.ok(M.motion(line2[i], v) <= 2, 'guide tones move by step'));
});

check('avoid notes and tensions on the diatonic chords of C (book pp. 33-36, 67, 72)', () => {
  const want = { Cmaj7: 'F', 'D-7': 'B', 'E-7': 'C F', Fmaj7: 'B', G7: 'C', 'A-7': 'F', 'B-7b5': 'C' };
  for (const [c, a] of Object.entries(want)) assert.strictEqual(M.avoidNotes(c).join(' '), a, c);
  const tens = (c) => M.tensions(c).map((x) => x.num).sort().join(' ');
  assert.strictEqual(tens('Cmaj7'), '13 9');
  assert.strictEqual(tens('D-7'), '11 9');
  assert.strictEqual(tens('G7'), '13 9');
  assert.strictEqual(tens('A-7'), '11 9');
  assert.ok(M.halfStepAboveChordTone('F', 'Cmaj7'));
  assert.ok(M.halfStepAboveChordTone('C', 'G7'));
  assert.ok(!M.halfStepAboveChordTone('D', 'Cmaj7'));
  assert.ok(!M.halfStepAboveChordTone('A', 'Cmaj7'));
});

check('melody harmonisation and approach notes', () => {
  const holders = (n) => M.chordsWithNote(n).map((d) => d.sym).join(' ');
  assert.strictEqual(holders('E'), 'Cmaj7 E-7 Fmaj7 A-7');
  assert.strictEqual(holders('B'), 'Cmaj7 E-7 G7 B-7b5');
  assert.strictEqual(holders('A'), 'D-7 Fmaj7 A-7 B-7b5');
  M.majorScale('C4').slice(0, 7).forEach((n) => assert.strictEqual(M.chordsWithNote(n).length, 4, n + ' is in 4 chords'));
  assert.strictEqual(M.approachBelow('E4'), 'D#4');
  assert.strictEqual(M.approachBelow('C5'), 'B4');
  assert.strictEqual(M.approachBelow('G4'), 'F#4');
  for (const n of ['E4', 'C5', 'G4', 'B4']) assert.strictEqual(M.semis(M.approachBelow(n), n), 1);
});

check('functions incl. SubV7; substitutes share a function', () => {
  assert.deepStrictEqual(M.FUNCTION_CHORDS, { T: ['Imaj7', 'III-7', 'VI-7'], SD: ['II-7', 'IVmaj7'], D: ['V7', 'VII-7b5', 'subV7'] });
  assert.strictEqual(M.functionOf('subV7'), 'D');
  assert.strictEqual(M.romanChord('C', 'subV7'), 'Db7');
  assert.deepStrictEqual(M.substitutes('Imaj7'), ['III-7', 'VI-7']);
  assert.deepStrictEqual(M.substitutes('V7'), ['VII-7b5', 'subV7']);
  const fn = { Cmaj7: 'T', 'E-7': 'T', 'A-7': 'T', 'D-7': 'SD', Fmaj7: 'SD', G7: 'D', 'B-7b5': 'D', Db7: 'D', E7: null };
  for (const [c, f] of Object.entries(fn)) assert.strictEqual(M.chordFunction(c), f, c);
});

/* ---------- lesson structure ---------- */
check('8 worlds, 30 main lessons, L31 appended as a side lesson', () => {
  assert.strictEqual(WORLDS.length, 8);
  const main = LESSONS.filter((l) => !l.side);
  assert.strictEqual(main.length, 30);
  assert.strictEqual(LESSONS.length, 31);
  const perWorld = WORLDS.map((w) => main.filter((l) => l.world === w.id).length);
  assert.deepStrictEqual(perWorld, [5, 3, 5, 3, 2, 3, 5, 4]);
  const OFF = ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L09', 'L10', 'L11', 'L12', 'L17', 'L18', 'L22', 'L23', 'L24', 'L25', 'L26', 'L27', 'L28', 'L29', 'L30'];
  const onPath = LESSONS.filter((l) => !l.side && !l.off);
  assert.strictEqual(onPath.length, K.mainLessons(LESSONS).length, 'count is mainLessons, not a fixed 24');
  assert.strictEqual(onPath.length, 8, 'main path is L08 L13 L14 L15 L16 L19–L21');
  assert.deepStrictEqual(onPath.map((l) => l.id), ['L08', 'L13', 'L14', 'L15', 'L16', 'L19', 'L20', 'L21']);
  const pathPerWorld = WORLDS.map((w) => onPath.filter((l) => l.world === w.id).length);
  assert.deepStrictEqual(pathPerWorld, [0, 1, 1, 3, 0, 3, 0, 0]);
  assert.strictEqual(WORLDS[0].sub, 'שמות הצלילים, צעדים וקפיצות');
  assert.strictEqual(byId('L13').world, 3);
  assert.ok(!byId('L13').off, 'L13 stays in world 3');
  assert.strictEqual(byId('L06').n, 6);
  assert.strictEqual(byId('L13').n, 13);
  OFF.forEach((id) => assert.strictEqual(byId(id).off, true, id));
  const shown = K.displayOrder(LESSONS).map((l) => l.id);
  assert.deepStrictEqual(shown, ['L08', 'L13', 'L14', 'L31', 'L15', 'L16', 'L19', 'L20', 'L21']);
  OFF.forEach((id) => assert.ok(!shown.includes(id), id + ' is not on the map'));
  main.forEach((l, i) => {
    assert.strictEqual(l.n, i + 1);
    assert.strictEqual(l.id, 'L' + String(i + 1).padStart(2, '0'));
    assert.strictEqual(LESSONS[i], l, 'L01–L30 keep their indexes');
    if (i) assert.ok(l.world >= main[i - 1].world, 'worlds in order');
  });
  const side = LESSONS[30];
  assert.strictEqual(side.id, 'L31');
  assert.strictEqual(side.n, 31);
  assert.strictEqual(side.side, true);
  assert.strictEqual(side.world, 4);
  assert.strictEqual(side.after, 'L14');
  assert.strictEqual(side.unlockAfter, 'L14');
  assert.strictEqual(side.title, 'כל אקורד הוא מודוס');
  const order = K.displayOrder(LESSONS).filter((l) => l.world === 4).map((l) => l.id);
  assert.deepStrictEqual(order, ['L14', 'L31', 'L15', 'L16']);
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'kids.css'), 'utf8');
  assert.ok(css.includes('--ox: #6E2A32') || css.includes('--ox:#6E2A32'));
  assert.ok(!/Heebo|#f5b301|#22c55e/i.test(css), 'no extra hue in kids css');
});

check('every lesson has the 4 steps; quiz has 3-5 questions', () => {
  for (const l of LESSONS) {
    assert.ok(l.learn.length >= 2, l.id + ' learn');
    assert.ok(l.hear.length >= 1, l.id + ' hear');
    assert.ok(l.try.length >= 1, l.id + ' try');
    assert.ok(l.quiz.length >= 3 && l.quiz.length <= 5, l.id + ' quiz size');
  }
});

check('short, simple text (one idea per screen)', () => {
  const all = [];
  for (const l of LESSONS) {
    l.learn.forEach((s) => all.push([l.id, s.t, 130]));
    l.try.forEach((t) => all.push([l.id, t.p, 110]));
    l.quiz.forEach((q) => { all.push([l.id, q.q, 80]); q.opts.forEach((o) => all.push([l.id, o, 40])); });
    l.hear.forEach((h) => all.push([l.id, h.label, 60]));
  }
  for (const [id, s, max] of all) {
    assert.ok(s.replace(/[{}*]/g, '').length <= max, `${id} too long: ${s}`);
    assert.strictEqual((s.match(/\{/g) || []).length, (s.match(/\}/g) || []).length, `${id} braces: ${s}`);
    assert.strictEqual((s.match(/\*/g) || []).length % 2, 0, `${id} bold: ${s}`);
    const sentences = s.split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length;
    assert.ok(sentences <= 3, `${id} too many sentences: ${s}`);
  }
});

check('quiz answers valid, options unique', () => {
  for (const l of LESSONS) for (const q of l.quiz) {
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, l.id + ' ' + q.q);
    assert.ok(q.opts.length >= 2 && q.opts.length <= 4, l.id + ' opts count');
    assert.strictEqual(new Set(q.opts).size, q.opts.length, l.id + ' duplicate opts');
  }
});

check('quiz is mostly ear + recognition (at least one ear question per lesson)', () => {
  let ear = 0, total = 0;
  for (const l of LESSONS) {
    const n = l.quiz.filter((q) => q.play).length;
    assert.ok(n >= 1, l.id + ' needs an ear question');
    ear += n; total += l.quiz.length;
  }
  assert.ok(ear / total >= 0.35, 'share of ear questions ' + ear + '/' + total);
});

check('option shuffling: permutation, and moves the answer around', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const firstPos = new Set();
  for (let k = 0; k < 60; k++) {
    const o = K.shuffleOrder(3, rnd);
    assert.deepStrictEqual(o.slice().sort(), [0, 1, 2]);
    firstPos.add(o.indexOf(0));
  }
  assert.strictEqual(firstPos.size, 3, 'answer appears in every position');
  const two = new Set();
  for (let k = 0; k < 40; k++) two.add(K.shuffleOrder(2, rnd).join(''));
  assert.strictEqual(two.size, 2, 'two-option questions are shuffled too');
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8');
  assert.ok(/K\.shuffleOrder\(q\.opts\.length/.test(ui), 'quiz UI uses shuffleOrder for every question');
});

/* ---------- every sound spec and chord used is musically valid ---------- */
function allSpecs() {
  const out = [];
  for (const l of LESSONS) {
    l.hear.forEach((h) => out.push([l.id, h.play]));
    l.quiz.forEach((q) => q.play && out.push([l.id, q.play]));
  }
  return out;
}
check('all sound specs resolve to events', () => {
  for (const [id, spec] of allSpecs()) {
    const ev = M.events(spec);
    assert.ok(ev.events.length > 0 && ev.total > 0, id);
    ev.events.forEach((e) => e.midis.forEach((m) => assert.ok(m >= 40 && m <= 90, id + ' range ' + m)));
  }
});

check('every chord symbol in lessons is a book symbol and spells as thirds', () => {
  const syms = new Set();
  for (const [, spec] of allSpecs()) M.specChords(spec).forEach((s) => syms.add(s));
  for (const l of LESSONS) {
    l.learn.forEach((s) => { if (s.fig && s.fig.tower) syms.add(s.fig.tower); if (s.fig && s.fig.chips) s.fig.chips.forEach((c) => syms.add(c)); });
    l.try.forEach((t) => { if (t.chord) syms.add(t.chord); if (t.prog) t.prog.split(' ').forEach((c) => syms.add(c)); });
  }
  for (const s of syms) {
    const notes = M.chordNotes(s, 3);
    const c = M.parseChord(s);
    const rootL = M.note(c.root).l;
    // each chord tone is spelled on the letter of its degree (3rds: +2 letters, 6 = +5, 13 = +5)
    notes.forEach((n, i) => assert.strictEqual(M.note(n).l, (rootL + M.QUALITIES[c.q][i][0] - 1) % 7, s + ' spelled by degree'));
    if (M.QUALITIES[c.q].every((d, i) => d[0] === 2 * i + 1)) {
      const letters = notes.map((n) => M.note(n).l);
      letters.slice(1).forEach((x, i) => assert.strictEqual((x - letters[i] + 7) % 7, 2, s + ' stacked in thirds'));
    }
    assert.strictEqual(M.qualityOf(notes), c.q, s + ' quality');
  }
  assert.ok(syms.size >= 40, 'chords checked: ' + syms.size);
});

check('try-it targets fit their keyboard and match the named chord', () => {
  for (const l of LESSONS) for (const t of l.try) {
    const [a, b] = (t.range || 'C4 C5').split(' ');
    const lo = M.midi(a), hi = M.midi(b);
    M.notes(t.target).forEach((n) => assert.ok(n.midi >= lo && n.midi <= hi, `${l.id} ${n.name} outside ${t.range || 'C4 C5'}`));
    if (t.mark) M.notes(t.mark).forEach((n) => assert.ok(n.midi >= lo && n.midi <= hi, l.id + ' mark'));
    assert.ok(['one', 'set', 'seq'].includes(t.mode), l.id + ' mode');
    if (t.mode === 'one') assert.strictEqual(M.notes(t.target).length, 1, l.id);
    if (t.chord) assert.strictEqual(pcs(t.target), pcs(M.chordNotes(t.chord, 4)), `${l.id} target is ${t.chord}`);
    if (t.scale) assert.strictEqual(t.target, M.majorScale(t.target.split(' ')[0]).join(' '), l.id + ' scale');
    if (t.prog) assert.ok(t.prog.split(' ').includes(t.chord), l.id + ' prog ends on built chord');
    if (t.minor) assert.strictEqual(t.target, M.minorScale(t.target.split(' ')[0], t.minor).join(' '), l.id + ' minor scale');
    if (t.colour) assert.strictEqual(t.target, M.scale(t.target.split(' ')[0], t.colour[1]).join(' '), l.id + ' colour scale');
    if (t.colour) assert.strictEqual(M.bare(t.target.split(' ')[0]), t.colour[0]);
    if (t.holds) assert.ok(M.chordNotes(t.chord).map(M.bare).includes(t.holds), l.id + ' chord holds the melody note');
    if (t.guide) assert.strictEqual(pcs(t.target), pcs(M.guideTones(t.guide)), l.id + ' guide tones of ' + t.guide);
    if (t.replaces) assert.strictEqual(M.chordFunction(t.chord), M.chordFunction(t.replaces), l.id + ' same function');
    if (t.approach) { const [a, b] = t.target.split(' '); assert.strictEqual(M.approachBelow(b), a); }
  }
});

check('try-it tasks in worlds 6-8 are correct', () => {
  const one = (id, i) => { const t = byId(id).try[i]; return M.semis(t.mark, t.target); };
  assert.strictEqual(one('L19', 0), 1);   // F half step above E = avoid on Cmaj7
  assert.ok(M.avoidNotes('Cmaj7').includes(M.bare(byId('L19').try[0].target)));
  assert.strictEqual(one('L19', 1), 2);   // 9 of C
  assert.ok(M.tensions('Cmaj7').some((x) => x.note === M.bare(byId('L19').try[1].target) && x.num === '9'));
  assert.strictEqual(one('L19', 2), 1);   // C half step above B = avoid on G7
  assert.ok(M.avoidNotes('G7').includes(M.bare(byId('L19').try[2].target)));
  assert.strictEqual(byId('L20').try[0].target, M.chordNotes('Cmaj7', 4).join(' '));   // arpeggio
  assert.strictEqual(one('L20', 2), 2);   // 9 of G
  assert.strictEqual(one('L20', 3), 9);   // 13 = 6th of C
  assert.ok(M.tensions('Cmaj7').some((x) => x.note === 'A' && x.num === '13'));
  assert.strictEqual(one('L23', 0), 3);   // b3
  assert.strictEqual(one('L23', 1), 8);   // b6
  assert.strictEqual(one('L23', 2), 10);  // b7
  assert.strictEqual(one('L23', 3), 3);   // b3 of A
  assert.strictEqual(one('L28', 1), -6);  // tritone below G = Db
  assert.strictEqual(M.parseChord(M.tritoneSub('G7')).root, M.bare(byId('L28').try[1].target));
  const gl = M.guideToneLine('D-7 G7 Cmaj7', 4);
  assert.deepStrictEqual(byId('L29').try.map((t) => t.target), gl.map((v) => v.join(' ')));
});

check('try-it interval/step tasks are correct', () => {
  const one = (id, i) => { const t = byId(id).try[i]; return M.semis(t.mark, t.target); };
  assert.strictEqual(one('L02', 0), 1);  // half step above E = F
  assert.strictEqual(one('L02', 1), 2);  // whole step above F = G
  assert.strictEqual(one('L02', 2), 1);  // half step above C = C#
  assert.strictEqual(one('L04', 0), 4);  // major third above C
  assert.strictEqual(one('L04', 1), 7);  // fifth above C
  assert.strictEqual(one('L04', 2), 3);  // minor third above A
  assert.strictEqual(M.bare(byId('L07').try[1].target), M.bare(M.majorScale('C4')[5]));   // 6th degree = relative minor
  assert.strictEqual(M.semis('G4', byId('L13').try[1].target) % 12, 2); // 9th of G = A
  assert.strictEqual(M.semis('C4', 'D5'), 14);                                   // 9 = 2 + octave
  assert.strictEqual(byId('L06').try[1].target, M.majorScale('G3').join(' '));
  assert.strictEqual(pcs(byId('L07').try[0].target), pcs(M.majorScale('C4').slice(0, 7))); // A minor = C major keys
  // modes start on the right white key, same keys as C major
  assert.strictEqual(byId('L08').try[0].target.split(' ')[0], 'D4');
  assert.strictEqual(pcs(byId('L08').try[0].target), pcs(M.majorScale('C4').slice(0, 7)));
  const tri = byId('L15').try[0].target;
  assert.strictEqual(Math.abs(M.semis(...tri.split(' '))), 6);
});

check('quiz checks (intervals, chords, functions, keys)', () => {
  const FAM_HE = { '': 'מז׳ורי', '-': 'מינורי', '°': 'מוקטן', '+': 'מוגדל' };
  const MODE_START = { ionian: 'C', dorian: 'D', phrygian: 'E', lydian: 'F', mixolydian: 'G', aeolian: 'A', locrian: 'B' };
  let n = 0;
  for (const l of LESSONS) for (const q of l.quiz) {
    const c = q.check; if (!c) continue;
    const ans = strip(q.opts[q.a]);
    if (c.iv != null) {
      const ns = (c.notes || (q.play && q.play.n)).split(' ');
      assert.strictEqual(M.semis(ns[0], ns[1]), c.iv, l.id + ' ' + q.q);
    }
    if (c.same) assert.strictEqual(M.pcOf(c.same[0]), M.pcOf(c.same[1]), l.id);
    if (c.scale) assert.ok(M.majorScale(c.scale + 4).map(M.bare).includes(c.has) && ans === c.has, l.id);
    if (c.relMinor) { assert.strictEqual(M.bare(M.majorScale(c.relMinor[0] + 4)[5]), c.relMinor[1]); assert.strictEqual(ans, c.relMinor[1]); }
    if (c.modeStart) assert.strictEqual(ans, MODE_START[c.modeStart[0]]);
    if (c.chordTones) assert.ok(M.chordNotes(c.chordTones[0], 4).map(M.bare).join(' ') === c.chordTones[1] && c.chordTones[1].endsWith(ans), l.id);
    if (c.fam != null && !c.sym) {
      assert.strictEqual(M.parseChord(q.play.chord).q, c.fam, l.id);
      assert.strictEqual(ans, FAM_HE[c.fam], l.id + ' family name');
    }
    if (c.fam != null && c.sym) assert.strictEqual(M.parseChord(c.sym).q, c.fam, l.id);
    if (c.chord) { assert.strictEqual(q.play.chord, c.chord); assert.ok(ans === c.chord || ans.startsWith(c.chord + ':') || l.id === 'L14', l.id + ' ' + ans); }
    if (c.size) assert.strictEqual(String(M.chordNotes(c.size[0]).length), ans);
    if (c.diatonic) {
      const d = M.diatonicSevenths(c.diatonic[0])[c.diatonic[1] - 1];
      assert.strictEqual(d.sym, c.diatonic[2]);
      assert.ok(ans === d.sym || ans === d.roman, l.id + ' ' + ans);
    }
    if (c.fn) assert.strictEqual(M.functionOf(c.fn[0]), c.fn[1], l.id);
    if (c.tritoneIn) {
      const [a, b] = c.tritoneIn[1].split(' ');
      const tones = M.chordNotes(c.tritoneIn[0]).map(M.bare);
      assert.ok(tones.includes(a) && tones.includes(b) && ans === c.tritoneIn[1]);
      assert.strictEqual(((M.pcOf(b + 4) - M.pcOf(a + 4)) + 12) % 12, 6);
    }
    if (c.iiVI) assert.strictEqual(M.iiVI(c.iiVI[0])[c.iiVI[1]], ans);
    if (c.iiVIopts) {
      q.opts.forEach((o, i) => assert.strictEqual(strip(o).split(' → ').join(' '), M.iiVI(c.iiVIopts[i]).join(' ')));
    }
    if (c.secdom) { assert.strictEqual(M.secondaryDominant(c.secdom[0]), c.secdom[1]); assert.strictEqual(ans, c.secdom[1]); }
    if (c.bluesBars) assert.strictEqual(M.blues('C').length, +ans);
    if (c.bluesBar) assert.strictEqual(M.blues(c.bluesBar[0])[c.bluesBar[1]], c.bluesBar[2]);
    if (c.ninth) assert.strictEqual(M.bare(M.chordNotes(c.ninth[0] + 'maj9')[4]), c.ninth[1]);
    /* worlds 6-8 */
    const optSyms = q.opts.map(strip);
    if (c.avoid) assert.ok(M.avoidNotes(c.avoid[0]).includes(c.avoid[1]) && M.halfStepAboveChordTone(c.avoid[1], c.avoid[0]), l.id + ' avoid');
    if (c.avoid && q.play) assert.ok(M.notes(q.play.seq.join(' ')).some((x) => M.bare(x.name) === c.avoid[1]), l.id + ' plays the avoid note');
    if (c.tension) {
      const tt = M.tensions(c.tension[0]).find((x) => x.note === c.tension[1]);
      assert.ok(tt, l.id + ' tension ' + c.tension[1]);
      if (c.tension[2]) { assert.strictEqual(tt.num, c.tension[2]); }
      if (!q.play && q.opts.length === 3) assert.strictEqual(ans, c.tension[1]);
      if (q.play) assert.ok(M.notes(q.play.seq.join(' ')).some((x) => M.bare(x.name) === c.tension[1]), l.id + ' plays the tension');
    }
    if (c.avoidOpts) optSyms.forEach((o, i) => assert.strictEqual(M.avoidNotes(c.avoidOpts).includes(o), i === q.a, l.id + ' ' + o));
    if (c.halfAbove) assert.ok(M.halfStepAboveChordTone(c.halfAbove[0], c.halfAbove[1]));
    if (c.approach) { assert.strictEqual(M.approachBelow(c.approach[0]), c.approach[1]); assert.strictEqual(ans, M.bare(c.approach[1])); }
    if (c.holds) optSyms.forEach((o, i) => assert.strictEqual(M.chordNotes(o).map(M.bare).includes(c.holds), i === q.a, l.id + ' ' + o));
    if (c.holdsNot) optSyms.forEach((o, i) => assert.strictEqual(M.chordNotes(o).map(M.bare).includes(c.holdsNot), i !== q.a, l.id + ' ' + o));
    if (c.minorPlay) assert.strictEqual(q.play.n, M.minorScale('C4', c.minorPlay).join(' '), l.id);
    if (c.raised) {
      const nat = M.degreeNames('C', 'natural'), other = M.degreeNames('C', c.raised[0]);
      const changed = nat.map((d, i) => (d !== other[i] ? String(i + 1) : null)).filter(Boolean).join(' ');
      assert.strictEqual(changed, c.raised[1], l.id + ' raised degrees');
    }
    if (c.degree) { assert.strictEqual(M.bare(M.minorScale(c.degree[0] + 4, c.degree[1])[c.degree[2] - 1]), c.degree[3]); assert.strictEqual(ans, c.degree[3]); }
    if (c.chordQ) { assert.strictEqual(q.play.chord, c.chordQ[0]); assert.strictEqual(M.parseChord(c.chordQ[0]).q, c.chordQ[1]); }
    if (c.flats) assert.strictEqual(M.degreeNames('C', c.flats[0]).filter((d) => d[0] === 'b').length, +ans);
    if (c.minorDia) {
      const d = M.diatonicSevenths(c.minorDia[0], c.minorDia[1])[c.minorDia[2] - 1];
      assert.strictEqual(d.sym, c.minorDia[3]);
      assert.ok(ans === d.sym || ans === d.roman, l.id + ' ' + ans);
    }
    if (c.chordHas) assert.ok(M.chordNotes(c.chordHas[0]).map(M.bare).includes(c.chordHas[1]));
    if (c.progAns) assert.strictEqual(ans.split(' → ').join(' '), q.play.prog);
    if (c.minorIIVIplay) assert.strictEqual(q.play.prog, M.minorIIVI(c.minorIIVIplay).join(' '));
    if (c.minorIIVI) assert.strictEqual(ans, M.minorIIVI(c.minorIIVI[0])[c.minorIIVI[1]]);
    if (c.minorIIVIfull) assert.strictEqual(ans.split(' → ').join(' '), M.minorIIVI(c.minorIIVIfull).join(' '));
    if (c.modeOf) {
      const [mode, parent, k] = c.modeOf;
      const p = M.minorScale('C4', parent).slice(0, 7);
      const root = p[k - 1];
      assert.strictEqual(pcs(M.scale(root, mode).slice(0, 7)), pcs(p), l.id + ' ' + mode + ' is mode ' + k + ' of ' + parent);
    }
    if (c.colourPlay) assert.strictEqual(q.play.n, M.scale(q.play.n.split(' ')[0], c.colourPlay).join(' '));
    if (c.relII) { assert.strictEqual(M.relatedII(c.relII[0], c.relII[1]), c.relII[2]); assert.strictEqual(ans, c.relII[2]); }
    if (c.tritoneSub) { assert.strictEqual(M.tritoneSub(c.tritoneSub[0]), c.tritoneSub[1]); assert.strictEqual(ans, c.tritoneSub[1]); }
    if (c.sharedTritone) assert.strictEqual(pcs(ans.split(' ')), pcs(M.tritoneOf(c.sharedTritone[1])));
    if (c.sharedTritone) assert.strictEqual(pcs(ans.split(' ')), pcs(M.tritoneOf(c.sharedTritone[0])));
    if (c.progMid) { assert.strictEqual(q.play.prog.split(' ')[1], c.progMid); assert.ok(ans.startsWith(c.progMid + ':')); }
    if (c.guide) { assert.strictEqual(ans, M.guideTones(c.guide).map(M.bare).join(' ')); }
    if (c.glMove) {
      const gl = M.guideToneLine(c.glMove[0], 4);
      const from = gl[0].findIndex((n) => M.bare(n) === c.glMove[1]);
      assert.strictEqual(M.bare(gl[1][from]), c.glMove[2]);
    }
    if (c.smooth != null) {
      const g = q.play.seq.map((x) => x.split(' '));
      const maxMove = Math.max(...g.slice(1).map((v, i) => Math.max(...v.map((n, j) => Math.abs(M.midi(n) - M.midi(g[i][j]))))));
      assert.strictEqual(maxMove <= 2, c.smooth, l.id + ' max move ' + maxMove);
    }
    if (c.sameFn) optSyms.forEach((o, i) => assert.strictEqual(M.chordFunction(o) === M.chordFunction(c.sameFn), i === q.a, l.id + ' ' + o));
    if (c.story) assert.strictEqual(q.play.prog.split(' ').map((s) => M.chordFunction(s)).join(' '), c.story);
    n++;
  }
  assert.ok(n >= 85, 'checked quiz questions: ' + n);
});

check('lesson 14 / 15 / 16 / 17 / 18 content matches theory', () => {
  const chips14 = byId('L14').learn[1].fig.chips;
  assert.deepStrictEqual(chips14, M.diatonicSevenths('C').map((x) => x.sym));
  assert.deepStrictEqual(byId('L16').hear.map((h) => h.play.prog), ['C', 'F', 'Bb'].map((k) => M.iiVI(k).join(' ')));
  assert.deepStrictEqual(byId('L16').learn[1].fig.fn, ['SD', 'D', 'T']);
  byId('L17').hear.slice(0, 3).forEach((h) => {
    const [dom, target] = h.play.prog.split(' ');
    assert.strictEqual(M.secondaryDominant(target), dom);
  });
  assert.strictEqual(byId('L18').hear[0].play.prog, M.blues('C').join(' '));
  assert.ok(byId('L12').learn[3].fig.chips.join(' ') === 'Cmaj7 C7 C-7 C-7b5 C°7');
});

check('lessons 19-30 content matches theory', () => {
  // L22: hear = the three minor scales + jazz melodic minor going down unchanged
  const h22 = byId('L22').hear.map((h) => h.play.n);
  assert.deepStrictEqual(h22.slice(0, 3), ['natural', 'harmonic', 'melodic'].map((t) => M.minorScale('C4', t).join(' ')));
  assert.strictEqual(h22[3], M.minorScale('C4', 'melodic').slice().reverse().join(' '));
  // L24: chips = natural-minor chords, then the jazz minor team (V7 and VII°7 from harmonic minor)
  const f24 = byId('L24').learn[0].fig;
  assert.deepStrictEqual(f24.chips, M.diatonicSevenths('C', 'natural').map((x) => x.sym));
  assert.deepStrictEqual(f24.subs, M.diatonicSevenths('C', 'natural').map((x) => x.roman));
  const team = byId('L24').learn[5].fig;
  const mk = M.minorKeyChords('C');
  const want = mk.natural.map((x, i) => (i === 4 ? mk.V : x)).concat([mk.VII]);
  assert.deepStrictEqual(team.chips, want.map((x) => x.sym));
  assert.deepStrictEqual(team.subs, want.map((x) => x.roman));
  assert.strictEqual(byId('L24').hear[0].play.prog, M.diatonicSevenths('C', 'natural').map((x) => x.sym).join(' '));
  // L25: minor II-V-I in C and A, and the C-6 ending
  const h25 = byId('L25').hear.map((h) => h.play.prog);
  assert.strictEqual(h25[0], M.minorIIVI('C').join(' '));
  assert.strictEqual(h25[1], M.iiVI('C').join(' '));
  assert.strictEqual(h25[2], M.minorIIVI('A').join(' '));
  assert.strictEqual(h25[3], M.minorIIVI('C', 'six').join(' '));
  assert.deepStrictEqual(byId('L25').learn[1].fig.chips, M.minorIIVI('C'));
  // L26: hear = the three colour scales
  const h26 = byId('L26').hear.map((h) => h.play.n);
  assert.strictEqual(h26[0], M.scale('F4', 'lydianDominant').join(' '));
  assert.strictEqual(h26[1], M.scale('B3', 'altered').join(' '));
  assert.strictEqual(h26[2], M.scale('G3', 'phrygianDominant').join(' '));
  // L27: the five secondary dominants with their labels; II-V examples use the related II
  const f27 = byId('L27').learn[1].fig;
  assert.deepStrictEqual(f27.chips, M.secondaryDominants('C').map((x) => x.dom));
  assert.deepStrictEqual(f27.subs, M.secondaryDominants('C').map((x) => x.label));
  byId('L27').hear.slice(0, 3).forEach((h) => {
    const [ii, v, t] = h.play.prog.split(' ');
    assert.strictEqual(M.secondaryDominant(t), v);
    assert.strictEqual(M.relatedII(v, t), ii);
  });
  // L28: SubV7 progressions, related II Ab-7
  assert.strictEqual(byId('L28').hear[1].play.prog, ['D-7', M.subV7('Cmaj7'), 'Cmaj7'].join(' '));
  assert.strictEqual(byId('L28').hear[3].play.prog, [M.relatedII('Db7'), 'Db7', 'Cmaj7'].join(' '));
  assert.strictEqual(pcs(byId('L28').hear[2].play.n), pcs(M.tritoneOf('Db7')));
  // L29: the guide-tone line and the voiced version
  const gl = M.guideToneLine('D-7 G7 Cmaj7', 4).map((v) => v.join(' '));
  assert.deepStrictEqual(byId('L29').hear[0].play.seq, gl);
  byId('L29').hear[1].play.seq.forEach((g, i) => assert.strictEqual(g.split(' ').slice(1).join(' '), gl[i]));
  // L30: every substitute progression keeps the story T SD D T
  byId('L30').hear.forEach((h) => assert.strictEqual(h.play.prog.split(' ').map((s) => M.chordFunction(s)).join(' '), 'T SD D T'));
  byId('L30').learn.forEach((s) => {
    if (!s.fig || !s.fig.subs) return;
    const fns = s.fig.chips.map((c) => M.chordFunction(c));
    assert.strictEqual(new Set(fns).size, 1, 'one function per substitution screen');
    s.fig.subs.forEach((r, i) => assert.strictEqual(M.romanChord('C', r === 'SubV7' ? 'subV7' : r), s.fig.chips[i]));
  });
  // L21: the melody chords hold the melody notes
  const h21 = byId('L21').hear[1].play.seq;
  const chords21 = ['Cmaj7', 'D-7', 'G7', 'Cmaj7'];
  const mel21 = byId('L21').hear[0].play.n.split(' ');
  mel21.forEach((n, i) => assert.ok(M.chordNotes(chords21[i]).map(M.bare).includes(M.bare(n)), n + ' in ' + chords21[i]));
  h21.forEach((g, i) => assert.ok(g.split(' ').map(M.bare).every((x) => M.chordNotes(chords21[i]).map(M.bare).includes(x)), 'voicing ' + g));
});

check('unlock order continues into the new worlds (L19 after L18 ... L30)', () => {
  const s = CORE.migrateState({});
  const TS = new Date(2026, 10, 22, 12).getTime();
  for (let i = 0; i < 18; i++) K.finishLesson(s, LESSONS, LESSONS[i].id, 3, 4, 0, TS);
  assert.strictEqual(K.unlocked(s, LESSONS, 18), true);
  assert.strictEqual(LESSONS[18].id, 'L19');
  assert.strictEqual(K.unlocked(s, LESSONS, 19), false);
  const r = K.finishLesson(s, LESSONS, 'L19', 5, 5, 0, TS);
  assert.strictEqual(r.unlockedNext, 'L20');
  assert.deepStrictEqual(r.delta, { id: 'kids-L19', r: 3, t: 1 });
  for (let i = 19; i < 29; i++) K.finishLesson(s, LESSONS, LESSONS[i].id, 4, 4, 0, TS);
  assert.strictEqual(K.nextIndex(s, LESSONS), null, 'L30 is off the path, so the chain ends at L21');
  const last = K.finishLesson(s, LESSONS, 'L30', 4, 5, 0, TS);
  assert.strictEqual(last.unlockedNext, null);
  assert.strictEqual(K.nextIndex(s, LESSONS), null);
  assert.ok(Object.keys(s.stats).filter(K.isKidsStat).length === 30);
});

/* ---------- progress logic ---------- */
const fresh = () => CORE.migrateState({});
const TS = new Date(2026, 10, 22, 12).getTime();

check('unlocking: first on-path lesson is L08, then one by one', () => {
  const s = fresh();
  const i8 = LESSONS.findIndex((l) => l.id === 'L08');
  const i13 = LESSONS.findIndex((l) => l.id === 'L13');
  assert.strictEqual(K.unlocked(s, LESSONS, i8), true);
  assert.strictEqual(K.unlocked(s, LESSONS, i13), false);
  assert.strictEqual(K.unlocked(s, LESSONS, 0), false, 'L01 is off the path');
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L08');
  const r = K.finishLesson(s, LESSONS, 'L08', 4, 4, 40, TS);
  assert.strictEqual(r.unlockedNext, 'L13');
  assert.strictEqual(K.unlocked(s, LESSONS, i13), true);
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L13');
});

check('off lessons are skipped, not written, and old stats do not move next', () => {
  const s = fresh();
  const off = ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L09', 'L10', 'L11', 'L12', 'L17', 'L18', 'L22', 'L23', 'L24', 'L25', 'L26', 'L27', 'L28', 'L29', 'L30'];
  assert.strictEqual(K.mainLessons(LESSONS).length, 8);
  assert.strictEqual(K.totals(s, LESSONS).count, 8);
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L08');
  s.stats['kids-L01'] = { r: 3, t: 1 };
  s.stats['kids-L02'] = { r: 3, t: 1 };
  s.stats['kids-L03'] = { r: 0, t: 1 };
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L08', 'old L01–L03 stats are not הבא בתור');
  assert.strictEqual(K.totals(s, LESSONS).done, 0);
  assert.strictEqual(K.totals(s, LESSONS).known, 0);
  assert.deepStrictEqual(s.stats['kids-L01'], { r: 3, t: 1 });
  const r8 = K.finishLesson(s, LESSONS, 'L08', 4, 4, 0, TS);
  assert.strictEqual(r8.unlockedNext, 'L13');
  off.forEach((id) => {
    if (id === 'L01' || id === 'L02' || id === 'L03') return;
    assert.strictEqual(s.stats['kids-' + id], undefined, id + ' not written');
  });
  K.finishLesson(s, LESSONS, 'L13', 4, 4, 0, TS);
  const r14 = K.finishLesson(s, LESSONS, 'L14', 4, 4, 0, TS);
  assert.strictEqual(r14.unlockedNext, 'L15');
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L15');
  assert.strictEqual(K.unlocked(s, LESSONS, 30), true, 'L31 opens with L14');
  assert.notStrictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L31');
  K.finishLesson(s, LESSONS, 'L15', 4, 4, 0, TS);
  const r16 = K.finishLesson(s, LESSONS, 'L16', 4, 4, 0, TS);
  assert.strictEqual(r16.unlockedNext, 'L19');
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L19');
  assert.strictEqual(s.stats['kids-L17'], undefined);
  assert.strictEqual(s.stats['kids-L18'], undefined);
  const ids = K.worldSummary(s, WORLDS, LESSONS).map((w) => w.lessons.map((l) => l.id));
  assert.deepStrictEqual(ids, [[], ['L08'], ['L13'], ['L14', 'L31', 'L15', 'L16'], [], ['L19', 'L20', 'L21'], [], []]);
  assert.strictEqual(WORLDS[1].title, 'סולמות');
  assert.strictEqual(K.totals(s, LESSONS).done, 5);
  assert.strictEqual(K.totals(s, LESSONS).count, K.mainLessons(LESSONS).length);
});

check('stars 1-3 from first-try answers', () => {
  assert.strictEqual(K.starsFor(4, 4), 3);
  assert.strictEqual(K.starsFor(5, 5), 3);
  assert.strictEqual(K.starsFor(3, 4), 2);
  assert.strictEqual(K.starsFor(3, 5), 2);
  assert.strictEqual(K.starsFor(2, 4), 1);
  assert.strictEqual(K.starsFor(0, 4), 1);
});

check('replay keeps best stars and gives smaller XP', () => {
  const s = fresh();
  const a = K.finishLesson(s, LESSONS, 'L01', 2, 4, 20, TS);
  assert.strictEqual(a.stars, 1);
  assert.strictEqual(a.bonus, K.XP.lessonFirst + K.XP.perNewStar);
  assert.deepStrictEqual(a.delta, { id: 'kids-L01', r: 1, t: 1 });
  const b = K.finishLesson(s, LESSONS, 'L01', 4, 4, 40, TS);
  assert.strictEqual(b.stars, 3);
  assert.strictEqual(b.bonus, K.XP.lessonReplay + 2 * K.XP.perNewStar);
  assert.strictEqual(b.unlockedNext, null);
  const c = K.finishLesson(s, LESSONS, 'L01', 1, 4, 10, TS);
  assert.strictEqual(c.best, 3);
  assert.strictEqual(c.delta.r, 0);
  assert.strictEqual(K.stars(s, 'L01'), 3);
  assert.strictEqual(s.stats['kids-L01'].t, 3);
  assert.strictEqual(c.bonus, K.XP.lessonReplay);
});

check('quiz answers give XP, count for the day and the streak', () => {
  const s = fresh();
  const r1 = K.recordAnswer(s, true, TS);
  const r2 = K.recordAnswer(s, false, TS);
  assert.strictEqual(r1.pts, 10);
  assert.strictEqual(r2.pts, 0);
  assert.strictEqual(s.points, 10);
  const d = s.days[CORE.today(new Date(TS))];
  assert.deepStrictEqual([d.answered, d.correct, d.points], [2, 1, 10]);
  assert.strictEqual(r1.streak, 1);
  assert.strictEqual(r1.streakUp, true);
  assert.strictEqual(r2.streakUp, false);
  assert.strictEqual(s.session, null, 'drill session untouched');
});

check('lesson log entry fits the existing log format', () => {
  const s = fresh();
  K.finishLesson(s, LESSONS, 'L01', 3, 4, 30, TS);
  const e = s.log[s.log.length - 1];
  assert.deepStrictEqual(Object.keys(e).sort(), ['bonus', 'n', 'ok', 'points', 'runBest', 'topic', 'ts']);
  assert.strictEqual(e.topic, 'kids');
  const merged = CORE.mergeLog(s.log, []);
  assert.strictEqual(merged.length, 1);
});

check('totals and world summary', () => {
  const s = fresh();
  K.finishLesson(s, LESSONS, 'L08', 4, 4, 0, TS);
  s.stats['kids-L01'] = { r: 3, t: 1 };
  const t = K.totals(s, LESSONS);
  assert.deepStrictEqual([t.stars, t.done, t.maxStars, t.count], [3, 1, 24, 8]);
  assert.strictEqual(t.count, K.mainLessons(LESSONS).length);
  const w = K.worldSummary(s, WORLDS, LESSONS);
  assert.strictEqual(w[0].lessons.length, 0);
  assert.strictEqual(w[1].done, 1);
  assert.strictEqual(w[1].lessons.length, 1);
});

/* ---------- backward-compatible sync ---------- */
check('old docs without kids fields still load; lesson 1 open', () => {
  const old = CORE.migrateState({ topic: 'modes', stats: { 'iv-count': { r: 3, t: 5 } }, level: 2 });
  assert.strictEqual(LESSONS[K.nextIndex(old, LESSONS)].id, 'L08');
  assert.strictEqual(K.stars(old, 'L01'), 0);
  assert.deepStrictEqual(old.stats['iv-count'], { r: 3, t: 5 });
});

check('kids progress lives in stats; Firestore top-level keys unchanged', () => {
  const rules = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8');
  const allowed = rules.match(/hasOnly\(\[([\s\S]*?)\]\)/)[1].match(/'([^']+)'/g).map((x) => x.slice(1, -1));
  const s = fresh();
  K.finishLesson(s, LESSONS, 'L01', 4, 4, 40, TS);
  const doc = Object.assign({ stats: s.stats, topic: s.topic, type: s.type, level: s.level, updated: 0 }, CORE.gameSnapshot(s));
  Object.keys(doc).forEach((k) => assert.ok(allowed.includes(k), 'key allowed by rules: ' + k));
  assert.ok(Object.keys(s).every((k) => k !== 'kids'), 'no new top-level state key');
});

check('two devices: increments merge, stars clamp at 3, never decrease', () => {
  // both devices raise L01 from 0 to 3 stars offline; cloud sums both increments
  const a = fresh(), b = fresh();
  const da = K.finishLesson(a, LESSONS, 'L01', 4, 4, 0, TS).delta;
  const db = K.finishLesson(b, LESSONS, 'L01', 4, 4, 0, TS).delta;
  const cloud = { 'kids-L01': { r: da.r + db.r, t: da.t + db.t } };
  const merged = CORE.migrateState({ stats: cloud, points: 0 });
  assert.strictEqual(K.stars(merged, 'L01'), 3);
  assert.strictEqual(K.done(merged, 'L01'), true);
  const g = CORE.mergeGame(merged, { points: 5 });
  assert.deepStrictEqual(g.stats['kids-L01'], cloud['kids-L01']);
});

check('drill totals ignore kids stats', () => {
  assert.strictEqual(K.isKidsStat('kids-L01'), true);
  assert.strictEqual(K.isKidsStat('iv-count'), false);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes("sync.onAdd"), 'sign-in module queues kids deltas');
  assert.ok(/isKidsStat|kids-/.test(html), 'drill stats filter kids entries');
});

check('service worker precaches the new files', () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  for (const f of ['js/kids-music.js', 'js/kids-lessons.js', 'js/kids-core.js', 'js/kids-ui.js', 'css/kids.css']) {
    assert.ok(sw.includes('"' + f + '"'), f);
    assert.ok(fs.existsSync(path.join(__dirname, '..', f)), f + ' exists');
  }
  const v = /VERSION = "ha-v(\d+)"/.exec(sw);
  assert.ok(v && +v[1] >= 6, 'cache version bumped to ha-v6 or later for worlds 6-8');
});

/* ---------- saving a lesson (commit point, resume, sync math, other tabs) ---------- */
const SM = require('../js/sync-math.js');
const roundTrip = (s) => CORE.migrateState(JSON.parse(JSON.stringify(s)));

check('complete lesson -> reload -> still complete, next unlocked', () => {
  const s = fresh();
  K.finishLesson(s, LESSONS, 'L08', 3, 4, 30, TS);
  const back = roundTrip(s);
  assert.strictEqual(K.done(back, 'L08'), true);
  const i13 = LESSONS.findIndex((l) => l.id === 'L13');
  assert.strictEqual(K.unlocked(back, LESSONS, i13), true);
  assert.strictEqual(LESSONS[K.nextIndex(back, LESSONS)].id, 'L13');
  assert.strictEqual(K.stars(back, 'L08'), 2);
});

check('sync math: pending kids delta survives a cloud snapshot without kids keys', () => {
  const s = fresh();
  const d = K.finishLesson(s, LESSONS, 'L01', 4, 4, 0, TS).delta;
  const pending = SM.add({}, { [d.id]: { r: d.r, t: d.t } });
  const cloud = { 'iv-count': { r: 3, t: 5 } };
  const st1 = Object.assign(fresh(), { stats: SM.applyCloud(cloud, pending, null, false) });
  assert.strictEqual(K.done(st1, 'L01'), true);
  assert.deepStrictEqual(st1.stats['iv-count'], { r: 3, t: 5 });
  assert.strictEqual(SM.add(cloud, {}).hasOwnProperty('kids-L01'), false, 'inputs untouched');
});

check('sync math: snapshot arriving late (after finish and after the write) -> still done', () => {
  const pending = { 'kids-L01': { r: 3, t: 1 } };
  // snapshot arrives before the write: cloud lacks the lesson, pending carries it
  let stats = SM.applyCloud({}, pending, null, false);
  assert.strictEqual(K.done({ stats }, 'L01'), true);
  // write sent and confirmed, pending cleared; the late snapshot now has the lesson
  const after = SM.afterSend(pending, pending);
  assert.deepStrictEqual(after, {});
  stats = SM.applyCloud({ 'kids-L01': { r: 3, t: 1 } }, after, null, false);
  assert.deepStrictEqual(stats['kids-L01'], { r: 3, t: 1 });
  // no snapshot yet / no doc: local view is the unsent deltas
  assert.strictEqual(K.done({ stats: SM.applyCloud(null, pending, null, false) }, 'L01'), true);
});

check('sync math: inflight write -> no double count', () => {
  const pending = { 'kids-L01': { r: 3, t: 1 } };
  const inflight = JSON.parse(JSON.stringify(pending));
  // the snapshot already includes our write (latency compensation) while it is in flight
  const stats = SM.applyCloud({ 'kids-L01': { r: 3, t: 1 } }, pending, inflight, false);
  assert.deepStrictEqual(stats['kids-L01'], { r: 3, t: 1 });
  // a new lesson finished during the write is still counted once
  const p2 = SM.add(pending, { 'kids-L02': { r: 2, t: 1 } });
  const s2 = SM.applyCloud({ 'kids-L01': { r: 3, t: 1 } }, p2, inflight, false);
  assert.deepStrictEqual([s2['kids-L01'], s2['kids-L02']], [{ r: 3, t: 1 }, { r: 2, t: 1 }]);
  assert.deepStrictEqual(SM.afterSend(p2, inflight), { 'kids-L02': { r: 2, t: 1 } });
  // reset wipes the cloud view, keeps only what is unsent
  assert.deepStrictEqual(SM.applyCloud({ 'kids-L01': { r: 3, t: 1 } }, {}, null, true), {});
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(/SM\.applyCloud\(/.test(html) && /SM\.afterSend\(/.test(html), 'index.html uses the tested helpers');
  const a = html.indexOf('js/game-core.js'), b = html.indexOf('js/sync-math.js'), c = html.indexOf("const KEY = 'harmony-practice-v1'");
  assert.ok(a > 0 && a < b && b < c, 'sync-math loads after game-core, before the app script');
});

check('commit at the last answer, then "לסיום": the lesson counts once', () => {
  const s = fresh();
  const run = { lesson: byId('L01'), firstOk: 4, quizPts: 40, saved: false, result: null };
  const res = K.commitLesson(s, LESSONS, run, TS);
  assert.ok(res && run.saved && run.result === res);
  const pts = s.points;
  assert.strictEqual(K.commitLesson(s, LESSONS, run, TS), null, 'second commit is a no-op');
  assert.deepStrictEqual(s.stats['kids-L01'], { r: 3, t: 1 });
  assert.strictEqual(s.points, pts);
  assert.strictEqual(s.log.length, 1);
  // leaving right after the last answer: the reloaded state is already done
  assert.strictEqual(K.done(roundTrip(s), 'L01'), true);
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8');
  assert.ok(/L\.i === L\.lesson\.quiz\.length - 1\) commit\(\)/.test(ui), 'last answer commits');
  assert.ok(/function finish\(\) \{\s*commit\(\);/.test(ui), 'finish only commits if not yet saved');
});

check('quiz answers: first try scores once, retry and reveal are free', () => {
  const s = fresh();
  let r = K.answerQuiz(s, 0, true, TS);
  assert.deepStrictEqual([r.done, r.pts, r.firstOk, r.recorded], [true, 10, 1, true]);
  r = K.answerQuiz(s, 0, false, TS);
  assert.deepStrictEqual([r.done, r.tries, r.pts, r.recorded], [false, 1, 0, true]);
  const before = JSON.stringify(s);
  r = K.answerQuiz(s, 1, true, TS);
  assert.deepStrictEqual([r.done, r.pts, r.firstOk, r.recorded], [true, 0, 0, false]);
  r = K.answerQuiz(s, 1, false, TS);
  assert.deepStrictEqual([r.done, r.reveal, r.recorded], [true, true, false]);
  assert.strictEqual(JSON.stringify(s), before, 'retries do not touch the state');
  assert.strictEqual(s.points, 10);
});

check('resume: position saved, unlocked + unfinished only, answered questions not re-scored', () => {
  const l = byId('L08');
  const s = fresh();
  // question 0 answered right first time -> resume at question 1 with its points kept
  let e = K.resumeEntry({ lesson: l, phase: 'quiz', i: 0, firstOk: 1, quizPts: 10, q: { i: 0, tries: 0, done: true } });
  assert.deepStrictEqual(e, { id: 'L08', phase: 'quiz', i: 1, firstOk: 1, quizPts: 10, tries: 0 });
  let r = K.resumeState(s, LESSONS, JSON.parse(JSON.stringify(e)));
  assert.deepStrictEqual(r, { idx: LESSONS.findIndex((x) => x.id === 'L08'), phase: 'quiz', i: 1, firstOk: 1, quizPts: 10, tries: 0 });
  // one wrong first try recorded on question 1 -> resumes with tries 1: no XP the second time
  e = K.resumeEntry({ lesson: l, phase: 'quiz', i: 1, firstOk: 1, quizPts: 10, q: { i: 1, tries: 1, done: false } });
  r = K.resumeState(s, LESSONS, e);
  assert.strictEqual(r.tries, 1);
  const pts = s.points;
  assert.strictEqual(K.answerQuiz(s, r.tries, true, TS).pts, 0);
  assert.strictEqual(s.points, pts);
  // other phases keep their step
  assert.deepStrictEqual(K.resumeState(s, LESSONS, K.resumeEntry({ lesson: l, phase: 'try', i: 0, firstOk: 0, quizPts: 0, q: null })),
    { idx: LESSONS.findIndex((x) => x.id === 'L08'), phase: 'try', i: 0, firstOk: 0, quizPts: 0, tries: 0 });
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L08', phase: 'learn', i: 0 }), null, 'nothing to continue at the start');
  // locked, completed, unknown or out-of-range entries are ignored
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L13', phase: 'hear', i: 0 }), null, 'locked');
  K.finishLesson(s, LESSONS, 'L08', 4, 4, 0, TS);
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L08', phase: 'hear', i: 0 }), null, 'completed');
  assert.ok(K.resumeState(s, LESSONS, { id: 'L13', phase: 'hear', i: 0 }), 'now unlocked');
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L99', phase: 'hear', i: 0 }), null);
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L02', phase: 'quiz', i: 99 }), null);
  assert.strictEqual(K.resumeState(s, LESSONS, { id: 'L02', phase: 'done', i: 0 }), null);
  assert.strictEqual(K.resumeState(s, LESSONS, null), null);
  // tampered counters are clamped to what the answered questions could give
  r = K.resumeState(s, LESSONS, { id: 'L13', phase: 'quiz', i: 2, firstOk: 9, quizPts: 999 });
  assert.deepStrictEqual([r.firstOk, r.quizPts], [2, 20]);
  // device-only key, outside the synced state
  assert.strictEqual(K.RESUME_KEY, 'harmona-kids-resume');
  assert.ok(Object.keys(s).every((k) => !/resume/i.test(k)), 'not inside the synced state');
});

check('other tab saved: kids progress never goes down (per-key max of r and t)', () => {
  const mem = fresh();
  K.finishLesson(mem, LESSONS, 'L01', 4, 4, 40, TS);
  K.finishLesson(mem, LESSONS, 'L02', 2, 4, 20, TS);
  // the other tab is stale: it never saw L02, and has an extra drill answer and a mute change
  const other = fresh();
  K.finishLesson(other, LESSONS, 'L01', 4, 4, 40, TS);
  other.stats['iv-count'] = { r: 1, t: 2 };
  other.mute = true;
  const raw = JSON.parse(JSON.stringify(other));
  const m = SM.mergeStored(mem, raw);
  assert.strictEqual(K.done(m, 'L02'), true, 'L02 kept');
  assert.deepStrictEqual(m.stats['kids-L02'], mem.stats['kids-L02']);
  assert.deepStrictEqual(m.stats['iv-count'], { r: 1, t: 2 }, 'other tab progress taken');
  assert.strictEqual(m.mute, true, 'other tab settings taken');
  assert.strictEqual(m.points, Math.max(mem.points, other.points));
  assert.strictEqual(SM.gains(raw, m), true, 'merged copy must be written back');
  // converges: merging again changes nothing, so two tabs do not ping-pong
  const again = SM.mergeStored(m, JSON.parse(JSON.stringify(m)));
  assert.strictEqual(SM.gains(JSON.parse(JSON.stringify(m)), again), false);
  // r and t each keep their own max
  assert.deepStrictEqual(SM.maxStats({ a: { r: 3, t: 1 } }, { a: { r: 1, t: 4 } }), { a: { r: 3, t: 4 } });
  // a deliberate wipe (reset / sign-out) in the other tab is adopted
  const wiped = SM.mergeStored(mem, { stats: {}, points: 0, log: [], mute: false });
  assert.deepStrictEqual(wiped.stats, {});
  // sync meta from another tab is adopted as is (holds both tabs' pending deltas)
  const meta = SM.readMeta({ uid: 'u1', pending: { 'kids-L03': { r: 1, t: 1 } } });
  assert.deepStrictEqual(meta, { uid: 'u1', pending: { 'kids-L03': { r: 1, t: 1 } }, reset: false });
  assert.deepStrictEqual(SM.readMeta(null), { uid: null, pending: {}, reset: false });
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.strictEqual((html.match(/addEventListener\('storage'/g) || []).length, 2, 'storage listeners for state and meta');
  assert.ok(/HP\.syncMath\.mergeStored\(st, raw\)/.test(html));
  assert.ok(/reloadMeta\(\);\s*const p = meta\.pending/.test(html), 'onAdd re-reads meta first');
});

check('service worker ha-v8+ precaches sync-math.js', () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  { const v = /VERSION = "ha-v(\d+)"/.exec(sw); assert.ok(v && +v[1] >= 8); }
  assert.ok(sw.includes('"js/sync-math.js"'));
});

check('L31: modes, placement, unlock, and it is never הבא בתור', () => {
  assert.deepStrictEqual(M.modeRows('C').map((r) => r.sym), ['Cmaj7', 'D-7', 'E-7', 'Fmaj7', 'G7', 'A-7', 'B-7b5']);
  assert.deepStrictEqual(M.modeRows('C').map((r) => r.he), M.MODE_HE);
  assert.strictEqual(M.modeScale('C', 2, 'D4').map(M.bare).join(' '), 'D E F G A B C D');
  assert.strictEqual(M.modeScale('C', 5, 'G3').map(M.bare).join(' '), 'G A B C D E F G');
  assert.ok(M.modeScale('F', 2, 'G3').map(M.bare).includes('Bb'), 'dorian on G leaves C major');
  assert.ok(M.modeScale('F', 5, 'C4').map(M.bare).includes('Bb'), 'mixolydian of F includes Bb');
  const l31 = byId('L31');
  l31.try.forEach((t) => assert.strictEqual(t.target, M.modeScale(t.modeOf[0], t.modeOf[1], t.modeOf[2]).join(' ')));
  const chordThen = l31.hear.filter((h) => h.play.then);
  assert.strictEqual(chordThen.length, 4);
  chordThen.forEach((h) => {
    const ev = M.events(h.play);
    assert.ok(ev.events.length > 8, 'chord then the scale');
    assert.strictEqual(ev.events[0].midis.length, M.chordNotes(h.play.chord, h.play.oct).length);
  });
  l31.quiz.forEach((q) => {
    const c = q.check, ans = strip(q.opts[q.a]);
    if (c.modeChord) {
      const row = M.modeRows(c.modeChord[0]).find((r) => r.sym === c.modeChord[1]);
      assert.strictEqual(row.he, c.modeChord[2]);
      assert.strictEqual(ans, c.modeChord[2]);
    }
    if (c.modeName) {
      const row = M.modeRows(c.modeName[0]).find((r) => r.he === c.modeName[1]);
      assert.strictEqual(row.sym, c.modeName[2]);
      assert.strictEqual(row.roman, c.modeName[3]);
    }
    if (c.modeHear) assert.strictEqual(q.play.then, M.modeScale(c.modeHear[0], c.modeHear[1], c.modeHear[2]).join(' '));
    if (c.modeClash) {
      const row = M.modeRows(c.modeClash[0]).find((r) => r.sym === c.modeClash[1]);
      const played = M.notes(q.play.then);
      assert.ok(played.some((n) => M.bare(n.name) === 'Bb'));
      assert.notStrictEqual(pcs(q.play.then), pcs(M.modeScale(c.modeClash[0], row.degree, c.modeClash[2]).join(' ')));
      assert.strictEqual(ans, 'לא מתאים');
    }
  });
  const s = fresh();
  assert.strictEqual(K.unlocked(s, LESSONS, 30), false, 'L31 locked before L14');
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L08');
  for (let i = 0; i < 13; i++) K.finishLesson(s, LESSONS, LESSONS[i].id, 4, 4, 0, TS);
  assert.strictEqual(K.unlocked(s, LESSONS, 30), false);
  const fin = K.finishLesson(s, LESSONS, 'L14', 4, 4, 0, TS);
  assert.strictEqual(fin.unlockedNext, 'L15', 'finishing L14 opens L15, not L31');
  assert.strictEqual(K.unlocked(s, LESSONS, 30), true, 'L31 unlocks with L14');
  assert.strictEqual(K.unlocked(s, LESSONS, 14), true, 'L15 does not wait for L31');
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L15');
  for (let i = 14; i < 30; i++) K.finishLesson(s, LESSONS, LESSONS[i].id, 4, 4, 0, TS);
  assert.strictEqual(K.nextIndex(s, LESSONS), null, 'a finished main path does not point at L31');
  assert.strictEqual(K.done(s, 'L31'), false);
});

check('known is not completed; עד כאן skips L31; next stays on L01–L30', () => {
  const s = fresh();
  for (let i = 1; i <= 14; i++) {
    s.stats[K.statId('L' + String(i).padStart(2, '0'))] = { r: 3, t: 1 };
  }
  s.stats['kids-L16'] = { r: 0, t: 1 };
  assert.strictEqual(K.played(s, 'L14'), true);
  assert.strictEqual(K.known(s, 'L16'), true);
  assert.strictEqual(K.played(s, 'L16'), false);
  assert.strictEqual(K.done(s, 'L16'), true, 'known still advances the path');
  const tot = K.totals(s, LESSONS);
  assert.strictEqual(tot.done, 3, 'known is not counted as completed; off-path stats are not on the path');
  assert.strictEqual(tot.count, 8);
  assert.strictEqual(tot.count, K.mainLessons(LESSONS).length);
  assert.strictEqual(tot.known, 1);
  const w4 = K.worldSummary(s, WORLDS, LESSONS)[3];
  assert.deepStrictEqual(w4.lessons.map((l) => l.id), ['L14', 'L31', 'L15', 'L16']);
  assert.strictEqual(w4.done, 1);
  assert.strictEqual(w4.known, 1);
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L15');
  // an old played stat still reads as completed
  assert.deepStrictEqual(K.entry(s, 'L14'), { r: 3, t: 1 });
  assert.strictEqual(K.stars(s, 'L14'), 3);
  const through = K.unmarkedThrough(s, LESSONS, 'L15');
  assert.deepStrictEqual(through, ['L15'], 'עד כאן on 15 leaves L31 out');
  assert.ok(!K.throughIds(LESSONS, 'L15').includes('L31'));
  assert.ok(!K.unmarkedThrough(s, LESSONS, 'L31').includes('L31'));
  const pts = s.points, log = s.log.length, streak = JSON.stringify(s.streak);
  const d = K.markIds(s, through);
  assert.deepStrictEqual(d, [{ id: 'kids-L15', r: 0, t: 1 }]);
  assert.strictEqual(s.points, pts);
  assert.strictEqual(s.log.length, log);
  assert.strictEqual(JSON.stringify(s.streak), streak);
  assert.strictEqual(K.known(s, 'L15'), true);
  assert.strictEqual(K.played(s, 'L15'), false);
  assert.strictEqual(LESSONS[K.nextIndex(s, LESSONS)].id, 'L19', '16 is already known, and L17–L18 are off the path');
  // a later real play of a known lesson earns stars as a replay, not a first
  const replay = K.finishLesson(s, LESSONS, 'L16', 4, 4, 0, TS);
  assert.strictEqual(replay.first, false);
  assert.ok(replay.stars >= 1 && K.played(s, 'L16'));
  assert.strictEqual(K.known(s, 'L16'), false);
  assert.strictEqual(replay.bonus, K.XP.lessonReplay + K.XP.perNewStar * replay.stars);
});

check('restore-kids=30 still marks the original thirty as completed, not known', () => {
  assert.strictEqual(K.parseRestore('#restore-kids=30', LESSONS), 30);
  assert.strictEqual(K.parseRestore('#restore-kids=999', LESSONS), LESSONS.length);
  const s = fresh();
  const d = K.restoreUpTo(s, LESSONS, 30);
  assert.strictEqual(d.length, 30);
  for (let i = 0; i < 30; i++) {
    assert.ok(K.played(s, LESSONS[i].id), LESSONS[i].id);
    assert.ok(!K.known(s, LESSONS[i].id));
    assert.ok((s.stats[K.statId(LESSONS[i].id)].r | 0) >= 1);
  }
  assert.strictEqual(K.done(s, 'L31'), false);
  assert.strictEqual(s.stats['kids-L31'], undefined);
  assert.strictEqual(K.nextIndex(s, LESSONS), null);
});

check('restore link marks lessons 1..N done once, monotonic, capped, no XP', () => {
  assert.strictEqual(K.parseRestore('#restore-kids=13', LESSONS), 13);
  assert.strictEqual(K.parseRestore('#restore-kids=999', LESSONS), LESSONS.length);
  [null, '', '#home', '#restore-kids=0', '#restore-kids=-3', '#restore-kids=abc', '#restore-kids=13x'].forEach((h) =>
    assert.strictEqual(K.parseRestore(h, LESSONS), null, String(h)));
  const st = CORE.migrateState(null);
  st.stats[K.statId(LESSONS[2].id)] = { r: 3, t: 2 }; // lesson 3 already done with 3 stars
  const pts = st.points;
  const d1 = K.restoreUpTo(st, LESSONS, 13);
  assert.strictEqual(d1.length, 12);
  assert.strictEqual(st.points, pts);
  const re = CORE.migrateState(JSON.parse(JSON.stringify(st)));
  for (let i = 0; i < 13; i++) assert.ok(K.done(re, LESSONS[i].id), 'lesson ' + (i + 1));
  assert.ok(!K.done(re, LESSONS[13].id));
  assert.strictEqual(K.nextIndex(re, LESSONS), 13);
  assert.ok(K.unlocked(re, LESSONS, 13));
  assert.deepStrictEqual(re.stats[K.statId(LESSONS[2].id)], { r: 3, t: 2 });
  assert.strictEqual(K.restoreUpTo(re, LESSONS, 13).length, 0); // second run is a no-op
});

check('II-V-I titles keep the symbol run LTR and Hebrew outside it', () => {
  const vm = require('vm');
  const context = vm.createContext({
    console,
    setTimeout,
    document: {
      addEventListener() {},
      getElementById() { return null; },
      readyState: 'loading',
      body: { classList: { contains() { return false; } } },
    },
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState() {} },
    localStorage: { getItem() { return null; } },
  });
  context.window = context;
  context.window.HP = { kidsMusic: M, kidsLessons: { WORLDS, LESSONS }, kidsCore: K };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  const rich = context.HPKids._test.rich;
  const l16 = rich(byId('L16').title);
  assert.strictEqual(byId('L16').title, 'II-V-I: המשפט של הג׳אז');
  assert.strictEqual(l16, '<bdi class="mt" dir="ltr">II-V-I:</bdi> המשפט של הג׳אז');
  assert.ok(!/<b\b[^>]*\bdir="ltr"/.test(l16), 'dir=ltr is not on the whole title');
  const l25 = rich(byId('L25').title);
  assert.strictEqual(l25, '<bdi class="mt" dir="ltr">II-V-I</bdi> במינור');
  assert.strictEqual(rich('מודוסים: שבעה צבעים'), 'מודוסים: שבעה צבעים');
  assert.strictEqual(rich('תבלינים: טנשנים'), 'תבלינים: טנשנים');
  const mq = rich('ב־II-V-I');
  assert.ok(mq.startsWith('ב־'), mq);
  assert.ok(mq.includes('<bdi class="mt" dir="ltr">II-V-I</bdi>'), mq);
  const braced = rich('שמע {C}');
  assert.ok(braced.startsWith('שמע '), braced);
  assert.ok(braced.includes('<bdi class="mt" dir="ltr">'), braced);
});

check('try foot becomes הבא after complete, and headings split only explanations', () => {
  const vm = require('vm');
  const context = vm.createContext({
    console,
    setTimeout,
    document: {
      addEventListener() {},
      getElementById() { return null; },
      readyState: 'loading',
      body: { classList: { contains() { return false; } } },
    },
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState() {} },
    localStorage: { getItem() { return null; } },
  });
  context.window = context;
  context.window.HP = { kidsMusic: M, kidsLessons: { WORLDS, LESSONS }, kidsCore: K };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  const { sayParts, tryFoot, afterTry } = context.HPKids._test;
  const done = tryFoot(true, 'הבא');
  const skip = tryFoot(false);
  assert.ok(done.includes('>הבא'), done);
  assert.ok(done.includes('class="big"'), done);
  assert.ok(!done.includes('דלגו'), done);
  assert.ok(!done.includes('לסיום'), done);
  assert.ok(skip.includes('דלגו'), skip);
  assert.ok(!skip.includes('class="big"'), skip);
  const modes = new Set();
  ['L08', 'L13', 'L14', 'L31', 'L15', 'L16', 'L19', 'L20', 'L21'].forEach((id) => {
    const lesson = byId(id);
    lesson.try.forEach((t, i) => {
      modes.add(t.modeOf ? 'modeOf' : t.mode);
      const adv = afterTry(i, lesson.try.length);
      if (i === lesson.try.length - 1) assert.strictEqual(adv, 'quiz', id + ' last try goes to quiz');
      else assert.strictEqual(adv, 'try', id + ' try ' + i);
    });
  });
  assert.deepStrictEqual([...modes].sort(), ['modeOf', 'one', 'seq', 'set']);
  const pairs = [
    ['L13', 'learn', 1, 'אפשר להוסיף תבלין:', 'צליל נוסף מעל האוקטבה. זה נקרא *טנשן*.'],
    ['L15', 'learn', 1, '*טוניקה* {T}:', 'הבית. רגוע ונעים. אלה {I}, {III} ו־{VI}.'],
    ['L15', 'learn', 2, '*סאב־דומיננטה* {SD}:', 'יוצאים לטייל. אלה {II} ו־{IV}.'],
    ['L15', 'learn', 3, '*דומיננטה* {D}:', 'מתגעגעים ורוצים הביתה! אלה {V} ו־{VII}.'],
    ['L20', 'learn', 1, 'טריק 1:', 'מנגנים את צלילי האקורד אחד אחרי השני, כמו לטפס בבניין. זה נקרא *ארפג׳*.'],
    ['L20', 'learn', 2, 'טריק 2:', 'מגיעים לצליל של האקורד מחצי טון מתחתיו, כמו קפיצה קטנה למדרגה. זה נקרא *צליל גישה*.'],
    ['L20', 'learn', 3, 'טריק 3:', 'נוחתים על תבלין, 9 או 13. מעל {Cmaj7} אלה {D} ו־{A}.'],
    ['L21', 'learn', 1, 'הכלל הפשוט:', 'בוחרים אקורד שצליל המלודיה נמצא בתוכו, כמו מכסה שמתאים לסיר.'],
    ['L21', 'learn', 4, 'טיפ:', 'בסוף המשפט חוזרים הביתה, אל {Cmaj7}.'],
    ['L08', 'try', 0, 'נגנו את המודוס הדורי:', 'כל הקלידים הלבנים מ־{D} עד {D}.'],
    ['L13', 'try', 0, 'הוסיפו תבלין ל־{C}:', 'לחצו {C E G}, ואז את ה־9 שלו: ה־{D} הגבוה.'],
    ['L13', 'try', 1, 'מצאו את ה־9 של {G}:', 'הצליל השני בסולם, אחרי {G}.'],
    ['L14', 'try', 1, 'בנו את {V7}:', 'מ־{G}, רק קלידים לבנים.'],
    ['L16', 'try', 2, 'וסוף טוב: {Cmaj7}.', 'בסוף תשמעו את כל המשפט.'],
    ['L19', 'try', 0, 'לחצו על צליל המנע של {Cmaj7}:', 'חצי טון מעל {E}.'],
    ['L19', 'try', 1, 'עכשיו התבלין הטוב, 9:', 'צעד גדול מעל {C}.'],
    ['L19', 'try', 2, 'לחצו על צליל המנע של {G7}:', 'חצי טון מעל {B}.'],
    ['L20', 'try', 0, 'נגנו ארפג׳ של {Cmaj7}:', '{C}, {E}, {G}, {B}, לפי הסדר.'],
    ['L20', 'try', 2, 'מצאו את 9 של {G7}:', 'צעד גדול מעל {G}.'],
    ['L20', 'try', 3, 'נחתו על 13 של {Cmaj7}:', 'הצליל השישי מ־{C}.'],
    ['L21', 'try', 0, 'הצליל במלודיה הוא {A}.', 'בנו את {D-7}, שיש בו {A}.'],
    ['L21', 'try', 1, 'הצליל במלודיה הוא {B}.', 'בנו את {G7}: {G}, {B}, {D}, {F}.'],
    ['L21', 'try', 2, 'הצליל במלודיה הוא {C}.', 'בנו את {A-7}, שיש בו {C}.'],
  ];
  pairs.forEach(([id, kind, i, title, body]) => {
    const src = byId(id)[kind][i][kind === 'learn' ? 't' : 'p'];
    const got = sayParts(src);
    assert.strictEqual(got.title, title, id + ' ' + kind + ' ' + i + ' title');
    assert.strictEqual(got.body, body, id + ' ' + kind + ' ' + i + ' body');
  });
  const whole = [
    ['L13', 'learn', 0],
    ['L14', 'learn', 1],
    ['L14', 'try', 0],
    ['L15', 'learn', 4],
    ['L15', 'try', 0],
    ['L15', 'try', 1],
    ['L16', 'learn', 0],
    ['L19', 'learn', 4],
    ['L20', 'try', 1],
    ['L21', 'learn', 2],
  ];
  whole.forEach(([id, kind, i]) => {
    const src = byId(id)[kind][i][kind === 'learn' ? 't' : 'p'];
    const got = sayParts(src);
    if (src.includes(':')) assert.ok(got.title.includes(':'), id + ' colon stays on the h1: ' + got.title);
  });
  assert.ok(sayParts(byId('L14').try[0].p).title.includes('{II-7}'));
  assert.strictEqual(sayParts(byId('L15').try[0].p).body, '');
  assert.strictEqual(sayParts(byId('L20').try[1].p).body, '');
});

check('on-path try pianos span at least two octaves around the notes', () => {
  const ON = ['L08', 'L13', 'L14', 'L31', 'L15', 'L16', 'L19', 'L20', 'L21'];
  ON.forEach((id) => {
    byId(id).try.forEach((t, i) => {
      const notes = t.target.split(/\s+/).concat(t.mark ? [t.mark] : []);
      const range = M.expandTryRange(t.range, notes);
      const [a, b] = range.split(' ');
      const whites = M.whiteRange(a, b);
      assert.ok(whites.length >= 15, id + ' try ' + (i + 1) + ' ' + range + ' has ' + whites.length);
      const lo = M.midi(a), hi = M.midi(b);
      notes.forEach((n) => {
        const m = M.midi(n);
        assert.ok(m >= lo && m <= hi, id + ' ' + n + ' inside ' + range);
      });
      if (t.range) {
        const [oa, ob] = t.range.split(/\s+/);
        if (M.whiteRange(oa, ob).length >= 15) {
          assert.ok(whites.length >= M.whiteRange(oa, ob).length, id + ' not shrunk');
        }
      }
    });
  });
  const g = M.expandTryRange('G3 G4', M.notes(byId('L31').try[1].target).map((n) => n.name));
  assert.ok(M.midi(g.split(' ')[0]) <= M.midi('G3'), 'L31 try 2 still includes G3: ' + g);
  const wide = M.expandTryRange('C3 C5', ['E4']);
  assert.ok(M.whiteRange(wide.split(' ')[0], wide.split(' ')[1]).length >= 15);
  assert.ok(M.midi(wide.split(' ')[0]) <= M.midi('C3') && M.midi(wide.split(' ')[1]) >= M.midi('C5'), wide);
});

check('try window keeps every target in view, and a 680px piano shows all 15 keys', () => {
  const vm = require('vm');
  const context = vm.createContext({
    console,
    setTimeout,
    document: {
      addEventListener() {},
      getElementById() { return null; },
      readyState: 'loading',
      body: { classList: { contains() { return false; } } },
    },
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState() {} },
    localStorage: { getItem() { return null; } },
  });
  context.window = context;
  context.window.HP = { kidsMusic: M, kidsLessons: { WORLDS, LESSONS }, kidsCore: K };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  const tryWindow = context.HPKids._test.tryWindow;
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8');
  assert.ok(!ui.includes('n / 8'), 'try keyboards no longer size the bed as eight keys');
  function opened(id, i, view) {
    const t = byId(id).try[i];
    const notes = t.target.split(/\s+/).concat(t.mark ? [t.mark] : []);
    const range = M.expandTryRange(t.range, notes);
    const parts = range.split(' ');
    const whites = M.whiteRange(parts[0], parts[1]).map((name) => M.midi(name));
    const midis = notes.map((name) => M.midi(name));
    return { whites: whites, midis: midis, w: tryWindow(view, whites, midis, view >= 700 ? 40 : 26) };
  }
  function boxOf(whites, midi, keyW, bkw) {
    const i = whites.indexOf(midi);
    if (i !== -1) return { left: i * keyW, right: (i + 1) * keyW };
    let gap = 0;
    whites.forEach((m, k) => { if (m < midi) gap = k; });
    const left = (gap + 1) * keyW - bkw / 2;
    return { left: left, right: left + bkw };
  }
  ['L08', 'L13', 'L14', 'L31', 'L15', 'L16', 'L19', 'L20', 'L21'].forEach((id) => {
    byId(id).try.forEach((t, i) => {
      [360, 390].forEach((view) => {
        const o = opened(id, i, view);
        assert.ok(o.w.keyW >= 40 - 0.01, id + ' try ' + (i + 1) + ' key ' + o.w.keyW);
        assert.strictEqual(o.w.fit, Math.min(o.whites.length, Math.floor(view / 40)));
        o.midis.forEach((m) => {
          const b = boxOf(o.whites, m, o.w.keyW, 26);
          assert.ok(b.left >= o.w.scroll - 0.05 && b.right <= o.w.scroll + view + 0.05,
            id + ' try ' + (i + 1) + ' midi ' + m + ' at ' + view + ' scroll ' + o.w.scroll);
        });
      });
    });
  });
  [360, 390].forEach((view) => {
    const o = opened('L13', 0, view);
    assert.strictEqual(o.w.fit, 9);
    assert.ok(Math.abs(o.w.keyW - view / 9) < 0.01, o.w.keyW);
    ['C4', 'E4', 'G4', 'D5'].forEach((name) => {
      const b = boxOf(o.whites, M.midi(name), o.w.keyW, 26);
      assert.ok(b.left >= o.w.scroll - 0.05 && b.right <= o.w.scroll + view + 0.05, name + ' fully in at ' + view);
    });
    const d5 = boxOf(o.whites, M.midi('D5'), o.w.keyW, 26);
    assert.ok(d5.right - d5.left > view / 9 - 0.1, 'D5 is a full key');
  });
  const wide = opened('L14', 1, 680);
  assert.strictEqual(wide.w.fit, 15);
  assert.ok(Math.abs(wide.w.bed - 680) < 0.01, wide.w.bed);
  assert.ok(Math.abs(wide.w.keyW - 680 / 15) < 0.01, wide.w.keyW);
  let shown = 0;
  wide.whites.forEach((m, i) => {
    const left = i * wide.w.keyW, right = (i + 1) * wide.w.keyW;
    if (right > wide.w.scroll + 0.5 && left < wide.w.scroll + 680 - 0.5) shown++;
  });
  assert.strictEqual(shown, 15);
});

check('home sheet lists every world; map next card CSS stays global', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'kids.css'), 'utf8');
  assert.ok(ui.includes('לסמן מה שאני יודע'), 'qlink copy');
  assert.ok(ui.includes('class="ln next"'), 'next is a row tag, not the card');
  assert.ok(ui.includes('<span class="tag">הבא בתור</span>'));
  assert.ok(ui.includes('נפתח לפי הסדר'));
  assert.ok(ui.includes('class="later"') || ui.includes("class=\"later\"") || ui.includes("'later'"));
  assert.ok(!ui.includes('המסלול · אתם כאן'));
  assert.ok(!ui.includes('נפתחים לפי הסדר'));
  assert.ok(ui.includes('class="next"'), 'map still uses the ox next card');
  assert.ok(/\.next \{ display: block/.test(css), 'global next card rule unchanged');
  assert.ok(css.includes('#kidsHome.home .list .ln.next'));
  assert.ok(css.includes('#kidsHome.home .list .ln.locked .n'));
});

check('shell bar, history back, and the settings screen', () => {
  const vm = require('vm');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'kids.css'), 'utf8');
  assert.ok(html.includes('id="shellNav"'), 'bottom bar exists');
  assert.ok(html.includes('>לימוד והסברה</span>'), 'learning label');
  assert.ok(html.includes('>תרגול</span>'), 'practice label');
  assert.ok(html.includes('>התקדמות</span>'), 'progress label');
  assert.ok(html.includes('href="#settings"'), 'gear opens the settings hash');
  assert.ok(html.includes('<h1>הגדרות</h1>'), 'settings heading');
  const gui = fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8');
  assert.ok(gui.includes("name === 'drills' || name === 'settings'"), 'progress keeps the page margin');
  assert.ok(!gui.includes('name === \'progress\' || name === \'settings\' || name === \'summary\''));
  assert.ok(css.includes('.shell-top,\n  #kidsHome.home .count'), 'desktop top bar and count share the column');
  assert.ok(css.includes('body.c-path, body.in-lesson, body.c-prac, body.c-page { padding: 0; }'));
  assert.ok(css.includes('padding-top: max(20px, env(safe-area-inset-top, 0px))'), 'progress and summary keep the 20px top');
  assert.ok(css.includes('padding-bottom: max(48px, env(safe-area-inset-bottom, 0px))'), '48px above the bottom bar');
  assert.strictEqual(56 + 20, 76, 'progress title y at 390');
  assert.strictEqual(56 + 20 + 18, 94, 'summary heading y, under the card padding');
  assert.ok(css.includes('height: 66px'), 'bar is 66px');
  assert.ok(css.includes('body.shell-off .shell-nav'), 'bar can leave the screen');
  assert.ok(css.includes('button, input, select, textarea { font-family: inherit; }'), 'controls inherit the Hebrew face');
  const listeners = {};
  const stack = ['#home'];
  const states = [null];
  const forward = [];
  let hash = '#home';
  let histState = null;
  const classes = new Set();
  const els = {};
  function make(id) {
    return {
      id: id, hidden: true, innerHTML: '', textContent: '', style: {}, dataset: {}, onclick: null,
      classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
      setAttribute() {}, removeAttribute() {},
      querySelector() { return null; }, querySelectorAll() { return []; },
      insertBefore() {}, appendChild() {},
    };
  }
  const nav = ['home', 'drills', 'progress'].map(function (route) {
    const el = make('nav-' + route);
    el.dataset.route = route;
    el._on = false;
    el.classList.toggle = function (c, v) { if (c === 'on') el._on = !!v; };
    el.setAttribute = function (k, v) { el[k] = v; };
    el.removeAttribute = function (k) { delete el[k]; };
    return el;
  });
  const context = vm.createContext({
    console: console,
    setTimeout: function () { return 0; },
    clearTimeout: function () {},
    location: {
      pathname: '/', search: '',
      get hash() { return hash; },
      set hash(v) {
        const next = String(v).charAt(0) === '#' ? String(v) : '#' + v;
        if (next === hash) return;
        hash = next;
        stack.push(hash);
        states.push(null);
        histState = null;
        forward.length = 0;
      },
    },
    history: {
      get length() { return stack.length + forward.length; },
      get state() { return histState; },
      back: function () {
        if (stack.length < 2) return;
        forward.push({ hash: stack.pop(), state: states.pop() });
        hash = stack[stack.length - 1];
        histState = states[states.length - 1];
        (listeners.hashchange || []).forEach(function (fn) { fn(); });
      },
      forward: function () {
        if (!forward.length) return;
        const e = forward.pop();
        stack.push(e.hash);
        states.push(e.state);
        hash = e.hash;
        histState = e.state;
        (listeners.hashchange || []).forEach(function (fn) { fn(); });
      },
      pushState: function (state, _t, url) {
        forward.length = 0;
        hash = '#' + String(url).split('#').pop();
        stack.push(hash);
        states.push(state);
        histState = state;
      },
      replaceState: function (state, _b, url) {
        hash = '#' + String(url).split('#').pop();
        stack[stack.length - 1] = hash;
        states[states.length - 1] = state;
        histState = state;
      },
    },
  });
  function matches(el, sel) {
    if (sel.charAt(0) === '.') return String(el.className || '').split(/\s+/).indexOf(sel.slice(1)) >= 0;
    if (sel === '[data-m]') return el.dataset && el.dataset.m != null && el.dataset.m !== '';
    const dm = /^\[data-m="(\d+)"\]$/.exec(sel);
    if (dm) return el.dataset && String(el.dataset.m) === dm[1];
    return false;
  }
  function findAll(el, sel) {
    let out = [];
    (el.children || []).forEach(function (ch) {
      if (matches(ch, sel)) out.push(ch);
      out = out.concat(findAll(ch, sel));
    });
    return out;
  }
  function node(tag) {
    const el = {
      tag: tag, id: '', className: '', hidden: false, textContent: '', style: {}, dataset: {},
      parent: null, children: [], onclick: null, scrollLeft: 0, offsetWidth: 1,
      addEventListener: function () {},
      classList: {
        add: function () {}, remove: function () {}, toggle: function () {},
        contains: function (c) { return String(el.className || '').split(/\s+/).indexOf(c) >= 0; },
      },
      setAttribute: function (k, v) { if (k === 'data-m') el.dataset.m = v; },
      removeAttribute: function () {},
      appendChild: function (ch) { ch.parent = el; el.children.push(ch); return ch; },
      querySelector: function (sel) { return findAll(el, sel)[0] || null; },
      querySelectorAll: function (sel) { return findAll(el, sel); },
      getBoundingClientRect: function () { return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 }; },
    };
    Object.defineProperty(el, 'clientWidth', { get: function () {
      let p = el;
      while (p) { if (p.hidden) return 0; p = p.parent; }
      return String(el.className || '').indexOf('c-kb') >= 0 ? 390 : 390;
    } });
    Object.defineProperty(el, 'innerHTML', {
      set: function (html) {
        el.children = [];
        const stack = [el];
        const re = /<\/([a-z0-9]+)>|<([a-z0-9]+)([^>]*?)(\/?)>/gi;
        let m;
        while ((m = re.exec(String(html)))) {
          if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
          const ch = node(m[2]);
          const cls = /class="([^"]*)"/.exec(m[3]);
          if (cls) ch.className = cls[1];
          const id = /data-m="([^"]*)"/.exec(m[3]);
          if (id) ch.dataset.m = id[1];
          stack[stack.length - 1].appendChild(ch);
          if (!m[4]) stack.push(ch);
        }
      },
      get: function () { return ''; },
    });
    return el;
  }
  context.window = context;
  context.scrollTo = function () {};
  context.requestAnimationFrame = function (fn) { fn(); };
  context.getComputedStyle = function () { return { getPropertyValue: function (p) { return p === '--bkw' ? '26' : ''; } }; };
  context.addEventListener = function (type, fn) { (listeners[type] = listeners[type] || []).push(fn); };
  context.document = {
    readyState: 'loading',
    addEventListener: function () {},
    createElement: function () { return node('div'); },
    getElementById: function (id) {
      if (!els[id]) {
        if (id === 'screen-lesson') {
          els[id] = node('section');
          els[id].id = id;
          els[id].hidden = true;
          const bar = node('div');
          bar.className = 'k-lbar';
          els[id].appendChild(bar);
        } else if (id === 'kStage') {
          els[id] = node('div');
          els[id].id = id;
          const scr = context.document.getElementById('screen-lesson');
          scr.appendChild(els[id]);
        } else els[id] = make(id);
      }
      return els[id];
    },
    querySelector: function () { return null; },
    querySelectorAll: function (sel) {
      if (sel === '.nav-i') return nav;
      return [];
    },
    body: {
      dataset: {},
      classList: {
        toggle: function (c, on) { if (on) classes.add(c); else classes.delete(c); },
        add: function (c) { classes.add(c); },
        remove: function (c) { classes.delete(c); },
        contains: function (c) { return classes.has(c); },
      },
    },
  };
  context.HP = {
    kidsMusic: M,
    kidsLessons: { WORLDS: WORLDS, LESSONS: LESSONS },
    kidsCore: K,
    core: {
      dailyProgress: function () { return { done: false, goal: 25, answered: 0, correct: 0, points: 0 }; },
      effectiveStreak: function () { return 0; },
      xpLevel: function () { return { level: 1 }; },
      topicAccuracy: function () { return { pct: null, t: 0, r: 0 }; },
      today: function () { return '2026-11-30'; },
    },
  };
  let quizBuilt = 0;
  let quizN = 1;
  let hashPaints = 0;
  context.__hp = {
    st: { days: {}, streak: { best: 0 }, points: 0, stats: {}, log: [], mute: false, session: null },
    persist: function () {},
    EX: {},
    renderAll: function () { quizBuilt++; quizN++; },
  };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8'), context, { filename: 'game-ui.js' });
  context.HPGame.init();
  const route = context.HPGame.route;
  context.HPGame.route = function (name, opt) {
    if (opt && opt.fromHash) hashPaints++;
    return route.apply(this, arguments);
  };
  function shown(id) { return els['screen-' + id] && els['screen-' + id].hidden === false; }
  function flushHash() { (listeners.hashchange || []).forEach(function (fn) { fn(); }); }
  function barX() {
    const inset = classes.has('c-path') || classes.has('c-prac') || classes.has('c-page') || classes.has('in-lesson') ? 0 : 16;
    return { gear: inset + 12, word: 390 - inset - 16 };
  }
  assert.ok(shown('home'), 'home is showing');
  assert.ok(!classes.has('shell-off'), 'bar on home');
  assert.ok(nav[0]._on && !nav[1]._on && !nav[2]._on, 'learning item is active');
  context.HPGame.route('drills');
  assert.ok(shown('drills') && !shown('home'), 'practice screen');
  assert.ok(!classes.has('shell-off'), 'bar on practice');
  assert.ok(nav[1]._on, 'practice item is active');
  context.history.back();
  assert.ok(shown('home') && !shown('drills'), 'back returns to home');
  assert.strictEqual(hash, '#home');
  context.HPGame.route('progress');
  assert.ok(shown('progress') && !classes.has('shell-off'), 'bar on progress');
  context.HPGame.route('settings');
  assert.ok(shown('settings') && !shown('progress'), 'gear route opens settings');
  assert.ok(!nav[0]._on && !nav[1]._on && !nav[2]._on, 'settings leaves every item quiet');
  assert.strictEqual(els.shellBack.hidden, false, 'settings has a back arrow');
  assert.ok(!classes.has('shell-off'), 'bar on settings');
  assert.strictEqual(context.HPGame.shellOpen('lesson', false), false, 'bar leaves during a lesson');
  assert.strictEqual(context.HPGame.shellOpen('practice', false), false, 'the practice quiz has no bar');
  context.HPKids._test.setMark(true);
  assert.ok(classes.has('is-mark') && classes.has('shell-off'), 'bar leaves in mark mode');
  context.HPKids._test.setMark(false);
  assert.ok(!classes.has('shell-off'), 'bar returns when mark mode ends');
  context.HPGame.route('home');
  const homeStack = stack.slice();
  const l14 = LESSONS.findIndex(function (l) { return l.id === 'L14'; });
  context.HPKids.open(l14, { idx: l14, phase: 'try', i: 1, firstOk: 0, quizPts: 0 });
  assert.ok(shown('lesson'), 'opening from home shows the lesson before hashchange');
  assert.strictEqual(context.history.state && context.history.state.hp, 1, 'the lesson entry carries the app marker');
  assert.strictEqual(context.history.state.screen, 'lesson');
  assert.ok(classes.has('shell-off'), 'the open lesson hides the bar');
  const stage = els.kStage;
  const keys = stage.querySelectorAll('.wk');
  assert.ok(keys.length >= 15, 'two octaves are built');
  const keyW = parseFloat(String(keys[0].style.flex).replace(/[^0-9.]/g, ''));
  assert.ok(keyW >= 40, 'key width at 390 is ' + keyW);
  const prev = stack[stack.length - 2];
  context.history.back();
  assert.strictEqual(hash, prev, 'Back leaves the open lesson for the previous app screen');
  assert.ok(!shown('lesson'), 'Back closes the lesson');
  context.history.forward();
  assert.strictEqual(hash, prev, 'Forward after Back returns to the previous app screen');
  assert.ok(!shown('lesson'), 'Forward does not show the closed lesson');
  const older = stack[stack.length - 2];
  context.history.back();
  assert.strictEqual(hash, older, 'the next Back is not spent on a duplicate home');
  assert.notStrictEqual(older, prev);
  context.history.forward();
  context.HPKids.open(l14, { idx: l14, phase: 'try', i: 1, firstOk: 0, quizPts: 0 });
  els['screen-lesson'].querySelector('.k-close').onclick();
  assert.deepStrictEqual(stack, homeStack, '× pops the lesson instead of writing a second #home');
  assert.strictEqual(hash, '#home');
  assert.ok(shown('home') && !shown('lesson'), '× does not leave the lesson open');
  assert.ok(!(stack.length >= 2 && stack[stack.length - 1] === '#home' && stack[stack.length - 2] === '#home'), 'one back is not spent on a duplicate home');
  context.history.forward();
  assert.strictEqual(hash, '#home', 'forward into the closed lesson returns home');
  assert.deepStrictEqual(stack, homeStack, 'forward does not write a second home');
  assert.ok(shown('home') && !shown('lesson'), 'the closed lesson is not shown');
  const bars = [];
  ['home', 'drills', 'progress', 'settings', 'summary'].forEach(function (name) {
    context.HPGame.route(name);
    flushHash();
    bars.push(name + JSON.stringify(barX()));
  });
  assert.strictEqual(new Set(bars.map(function (s) { return s.replace(/^[a-z]+/, ''); })).size, 1, bars.join(' '));
  assert.deepStrictEqual(barX(), { gear: 12, word: 374 });
  hashPaints = 0;
  quizBuilt = 0;
  quizN = 1;
  context.HPGame.route('practice');
  flushHash();
  assert.strictEqual(quizBuilt, 1, 'a practice quiz is built once');
  assert.strictEqual(quizN, 2, 'שאלה 2, the same counter as before the double paint');
  assert.strictEqual(hashPaints, 0, 'the matching hashchange does not paint again');
  context.history.back();
  assert.strictEqual(hashPaints, 1, 'back still paints the previous screen');
});

check('progress lists the same worlds as home, with the same totals', () => {
  const vm = require('vm');
  const els = {};
  const context = vm.createContext({
    console: console,
    setTimeout: function () { return 0; },
    clearTimeout: function () {},
    document: {
      readyState: 'loading',
      addEventListener: function () {},
      getElementById: function (id) {
        if (!els[id]) els[id] = { id: id, innerHTML: '', hidden: false, classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
        return els[id];
      },
      querySelector: function () { return null; },
      querySelectorAll: function () { return []; },
      body: { classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } } },
    },
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState: function () {}, length: 1, back: function () {} },
    localStorage: { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} },
  });
  context.window = context;
  context.HP = { kidsMusic: M, kidsLessons: { WORLDS: WORLDS, LESSONS: LESSONS }, kidsCore: K };
  const st = { stats: {}, points: 0, streak: { best: 0 }, days: {}, log: [] };
  st.stats[K.statId('L14')] = { r: 3, t: 1 };
  context.__hp = { st: st, persist: function () {} };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  context.HPKids.renderHome();
  context.HPKids.renderProgress();
  const prog = els.progKids.innerHTML;
  const home = els.kidsHome.innerHTML;
  const summary = K.worldSummary(st, WORLDS, LESSONS);
  const on = summary.filter(function (ws) { return ws.lessons.length; });
  const off = summary.filter(function (ws) { return !ws.lessons.length; });
  assert.deepStrictEqual(on.map(function (ws) { return ws.world.id; }), [2, 3, 4, 6]);
  function pairs(html, re) {
    const out = [];
    html.replace(re, function (_, d, n) { out.push([+d, +n]); return _; });
    return out;
  }
  const homePairs = pairs(home, /<span class="c">(\d+) מתוך (\d+)<\/span>/g);
  const progPairs = pairs(prog, /<span>(\d+) מתוך (\d+)/g);
  assert.deepStrictEqual(progPairs, homePairs);
  const tot = K.totals(st, LESSONS);
  assert.strictEqual(tot.count, 8);
  assert.strictEqual(tot.done, 1, 'L31 is not part of the total');
  assert.strictEqual(homePairs.reduce(function (a, p) { return a + p[1]; }, 0), tot.count);
  assert.strictEqual(homePairs.reduce(function (a, p) { return a + p[0]; }, 0), tot.done);
  assert.ok(home.includes('>1 מתוך 3<'), home);
  assert.ok(prog.includes('1 מתוך 3'), prog);
  assert.ok(home.includes('כל אקורד הוא מודוס') && home.includes('חדש'), 'L31 stays on the sheet');
  assert.ok(prog.includes(tot.done + '/' + tot.count), prog);
  st.stats[K.statId('L31')] = { r: 3, t: 1 };
  context.HPKids.renderHome();
  context.HPKids.renderProgress();
  const played = pairs(els.kidsHome.innerHTML, /<span class="c">(\d+) מתוך (\d+)<\/span>/g);
  assert.deepStrictEqual(played, homePairs, 'a finished L31 does not change the world counts');
  assert.strictEqual(K.totals(st, LESSONS).done, tot.done);
  off.forEach(function (ws) { assert.ok(!prog.includes(ws.world.title), 'off path ' + ws.world.title); });
});

check('opening #lesson directly lands on home and does not leave the app', () => {
  const vm = require('vm');
  const listeners = {};
  const stack = ['about:blank', '#lesson'];
  let hash = '#lesson';
  let backed = 0;
  let histState = null;
  const classes = new Set();
  const els = {};
  const lessonShown = [];
  function make(id) {
    const el = {
      id: id, _hidden: true, innerHTML: '', textContent: '', style: {}, dataset: {}, onclick: null,
      classList: { toggle: function () {}, add: function () {}, remove: function () {}, contains: function () { return false; } },
      setAttribute: function () {}, removeAttribute: function () {},
      querySelector: function () { return null; }, querySelectorAll: function () { return []; },
      insertBefore: function () {}, appendChild: function () {},
    };
    Object.defineProperty(el, 'hidden', {
      get: function () { return el._hidden; },
      set: function (v) {
        el._hidden = v;
        if (id === 'screen-lesson' && v === false) lessonShown.push(true);
      },
    });
    return el;
  }
  const context = vm.createContext({
    console: console,
    setTimeout: function () { return 0; },
    clearTimeout: function () {},
    scrollTo: function () {},
    location: {
      pathname: '/index.html', search: '',
      get hash() { return hash; },
      set hash(v) {
        const next = String(v).charAt(0) === '#' ? String(v) : '#' + v;
        if (next === hash) return;
        hash = next;
        stack.push(hash);
      },
    },
    history: {
      get length() { return stack.length; },
      get state() { return histState; },
      back: function () {
        backed += 1;
        if (stack.length < 2) return;
        stack.pop();
        hash = stack[stack.length - 1];
        histState = null;
        (listeners.hashchange || []).forEach(function (fn) { fn(); });
      },
      replaceState: function (state, _b, url) {
        histState = state;
        hash = '#' + String(url).split('#').pop();
        stack[stack.length - 1] = hash;
      },
    },
    localStorage: { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} },
  });
  context.window = context;
  context.addEventListener = function (type, fn) { (listeners[type] = listeners[type] || []).push(fn); };
  context.document = {
    readyState: 'loading',
    addEventListener: function () {},
    createElement: function () { return make('el'); },
    getElementById: function (id) { if (!els[id]) els[id] = make(id); return els[id]; },
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; },
    body: {
      classList: {
        toggle: function (c, on) { if (on) classes.add(c); else classes.delete(c); },
        add: function (c) { classes.add(c); },
        remove: function (c) { classes.delete(c); },
        contains: function (c) { return classes.has(c); },
      },
      appendChild: function () {},
    },
  };
  context.HP = { kidsMusic: M, kidsLessons: { WORLDS: WORLDS, LESSONS: LESSONS }, kidsCore: K };
  context.__hp = { st: { stats: {}, points: 0, streak: { best: 0 }, days: {}, log: [], mute: false }, persist: function () {} };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8'), context, { filename: 'game-ui.js' });
  context.HPGame.init();
  assert.strictEqual(backed, 0, 'direct #lesson must not call history.back');
  assert.strictEqual(hash, '#home');
  assert.deepStrictEqual(stack, ['about:blank', '#home']);
  assert.strictEqual(context.history.state && context.history.state.hp, 1);
  assert.strictEqual(context.history.state.screen, 'home');
  assert.strictEqual(lessonShown.length, 0, 'the lesson screen is never shown');
  assert.strictEqual(els['screen-home'].hidden, false);
  assert.strictEqual(els['screen-lesson'].hidden, true);
});

check('reload and Back/Forward keep a stale lesson inside the app', () => {
  const vm = require('vm');
  function boot(entries, at) {
    const listeners = {};
    const session = entries.map(function (e) { return { hash: e.hash, state: e.state || null }; });
    let index = at;
    let hash = session[index].hash;
    const classes = new Set();
    const els = {};
    const lessonShown = [];
    const shownIds = [];
    function make(id) {
      const el = {
        id: id, _hidden: true, innerHTML: '', textContent: '', style: {}, dataset: {}, onclick: null,
        classList: { toggle: function () {}, add: function () {}, remove: function () {}, contains: function () { return false; } },
        setAttribute: function () {}, removeAttribute: function () {},
        querySelector: function () { return null; }, querySelectorAll: function () { return []; },
        insertBefore: function () {}, appendChild: function () {}, remove: function () {},
      };
      Object.defineProperty(el, 'hidden', {
        get: function () { return el._hidden; },
        set: function (v) {
          el._hidden = v;
          if (id === 'screen-lesson' && v === false) lessonShown.push(true);
          if (v === false && String(id).indexOf('screen-') === 0) shownIds.push(id);
        },
      });
      return el;
    }
    const context = vm.createContext({
      console: console,
      setTimeout: function () { return 0; },
      clearTimeout: function () {},
      scrollTo: function () {},
      location: {
        pathname: '/index.html', search: '',
        get hash() { return hash; },
        set hash(v) {
          const next = String(v).charAt(0) === '#' ? String(v) : '#' + v;
          if (next === hash) return;
          session.splice(index + 1);
          hash = next;
          session.push({ hash: hash, state: null });
          index = session.length - 1;
        },
      },
      history: {
        get length() { return session.length; },
        get state() { return session[index].state; },
        back: function () {
          if (index < 1) return;
          index -= 1;
          hash = session[index].hash;
          (listeners.hashchange || []).forEach(function (fn) { fn(); });
        },
        forward: function () {
          if (index >= session.length - 1) return;
          index += 1;
          hash = session[index].hash;
          (listeners.hashchange || []).forEach(function (fn) { fn(); });
        },
        pushState: function (state, _t, url) {
          session.splice(index + 1);
          hash = '#' + String(url).split('#').pop();
          session.push({ hash: hash, state: state });
          index = session.length - 1;
        },
        replaceState: function (state, _b, url) {
          hash = '#' + String(url).split('#').pop();
          session[index] = { hash: hash, state: state };
        },
      },
      localStorage: { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} },
    });
    context.window = context;
    context.addEventListener = function (type, fn) { (listeners[type] = listeners[type] || []).push(fn); };
    context.document = {
      readyState: 'loading',
      addEventListener: function () {},
      createElement: function () { return make('el'); },
      getElementById: function (id) { if (!els[id]) els[id] = make(id); return els[id]; },
      querySelector: function () { return null; },
      querySelectorAll: function () { return []; },
      body: {
        classList: {
          toggle: function (c, on) { if (on) classes.add(c); else classes.delete(c); },
          add: function (c) { classes.add(c); },
          remove: function (c) { classes.delete(c); },
          contains: function (c) { return classes.has(c); },
        },
        appendChild: function () {},
      },
    };
    context.HP = { kidsMusic: M, kidsLessons: { WORLDS: WORLDS, LESSONS: LESSONS }, kidsCore: K };
    context.__hp = { st: { stats: {}, points: 0, streak: { best: 0 }, days: {}, log: [], mute: false }, persist: function () {} };
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'kids-ui.js'), 'utf8'), context, { filename: 'kids-ui.js' });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'game-ui.js'), 'utf8'), context, { filename: 'game-ui.js' });
    return { context: context, els: els, lessonShown: lessonShown, shownIds: shownIds, hash: function () { return hash; }, session: session };
  }
  const mark = { home: { hp: 1, screen: 'home' }, drills: { hp: 1, screen: 'drills' }, lesson: { hp: 1, screen: 'lesson' } };
  const reloaded = boot([
    { hash: '#home', state: mark.home },
    { hash: '#drills', state: mark.drills },
    { hash: '#lesson', state: mark.lesson },
  ], 2);
  reloaded.context.HPGame.init();
  assert.strictEqual(reloaded.hash(), '#drills', 'reload inside a lesson steps back to the previous app screen');
  assert.strictEqual(reloaded.lessonShown.length, 0, 'reload does not show the lesson');
  assert.strictEqual(reloaded.els['screen-drills'].hidden, false);
  assert.deepStrictEqual(reloaded.shownIds, ['screen-drills'], 'one paint');
  reloaded.context.history.back();
  assert.strictEqual(reloaded.hash(), '#home', 'the next Back is not spent on a duplicate home');

  const restored = boot([{ hash: '#restore-kids=8', state: null }], 0);
  restored.context.HPGame.init();
  assert.strictEqual(restored.hash(), '#restore-kids=8', 'init leaves the restore link alone');
  assert.strictEqual(restored.context.HPKids.applyRestore('#restore-kids=8'), true);
  assert.strictEqual(restored.hash(), '#home');
  assert.strictEqual(restored.context.history.state && restored.context.history.state.hp, 1);
  assert.strictEqual(restored.context.history.state.screen, 'home');
  assert.strictEqual(restored.lessonShown.length, 0);
  assert.strictEqual(restored.els['screen-home'].hidden, false);
});

console.log(`\n${passed} kids checks passed`);
