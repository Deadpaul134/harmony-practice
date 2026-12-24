/* Harmona: II-V pairs and chains toward a target chord.
   Pure logic, no DOM. Chord spelling comes from js/kids-music.js.
   The rule, for a target X (worked backwards from the target):
     V  = dominant 7 a perfect fifth above X
     II = a whole step above X; -7 when X is major or a 7 chord, -7b5 when X is minor
   In a chain the V of the near pair is the next target, so the far pair is always -7 then 7. */
(function (root) {
  'use strict';
  const HP = root.HP = root.HP || {};
  const T = HP.twoFive = {};
  const M = function () { return HP.kidsMusic; };

  T.TYPES = ['maj7', '-7', '7', '-7b5'];
  T.isMinor = function (sym) { return /^-/.test(M().parseChord(sym).q); };
  T.rootOf = function (sym) { return M().parseChord(sym).root; };

  /* [II, V] that lead to the target */
  T.pair = function (target) {
    const v = M().secondaryDominant(target);
    return [M().relatedII(v, target), v];
  };
  /* [far II, far V, near II, near V] in playing order */
  T.chain = function (target) {
    const near = T.pair(target);
    return T.pair(near[1]).concat(near);
  };

  /* Targets per level, by drill. Level 1 pairs and chains use only natural roots.
     At every level the answers stay on ordinary names (no E#, Cb or double accidentals). */
  T.PAIR_TARGETS = {
    1: 'Cmaj7 Fmaj7 Gmaj7 Bbmaj7 D-7 G-7 A-7 G7 C7 D7'.split(' '),
    2: 'Dmaj7 Amaj7 Ebmaj7 Abmaj7 Fmaj7 Bbmaj7 E-7 C-7 F-7 B-7 A-7 E7 A7 F7 Bb7'.split(' '),
    3: 'Emaj7 Bmaj7 Dbmaj7 Gbmaj7 Amaj7 Abmaj7 E-7 B-7 Bb-7 Eb-7 F#-7 C#-7 B7 Eb7 Ab7 F#7'.split(' '),
  };
  T.CHAIN_TARGETS = {
    1: 'Cmaj7 Fmaj7 Gmaj7 Dmaj7 Bbmaj7 G-7 D-7 C-7'.split(' '),
    2: 'Dmaj7 Amaj7 Ebmaj7 Abmaj7 Fmaj7 E-7 A-7 F-7 C-7 G-7 G7 D7'.split(' '),
    3: 'Emaj7 Bmaj7 Dbmaj7 Gbmaj7 Amaj7 B-7 Bb-7 Eb-7 F#-7 C#-7'.split(' '),
  };
  /* Keys for "two pairs to the II, then home" */
  T.HOME_KEYS = 'C F Bb Eb Ab Db G D A E'.split(' ');

  /* A cell is one chord of the progression, in playing order:
     { sym, role: 'II'|'V'|'I', target, given?, bar } */
  T.pairCells = function (target) {
    const p = T.pair(target);
    return [
      { sym: p[0], role: 'II', target: target, bar: 0 },
      { sym: p[1], role: 'V', target: target, bar: 0 },
      { sym: target, role: 'X', target: target, bar: 1, given: true },
    ];
  };
  T.chainCells = function (target) {
    const c = T.chain(target);
    return [
      { sym: c[0], role: 'II', target: c[3], bar: 0 },
      { sym: c[1], role: 'V', target: c[3], bar: 0 },
      { sym: c[2], role: 'II', target: target, bar: 1 },
      { sym: c[3], role: 'V', target: target, bar: 1 },
      { sym: target, role: 'X', target: target, bar: 2, given: true },
    ];
  };
  /* two pairs to the II of the key, then V and I of the key (seven chords) */
  T.homeCells = function (key) {
    const p = M().iiVI(key);
    return T.chainCells(p[0]).concat([
      { sym: p[1], role: 'V', target: p[2], bar: 2 },
      { sym: p[2], role: 'I', target: p[2], bar: 3 },
    ]);
  };

  /* Any root name that sounds the same is accepted; the chord type must match. */
  T.same = function (a, b) {
    if (!a || !b) return false;
    const x = M().parseChord(a), y = M().parseChord(b);
    return M().pcOf(x.root) === M().pcOf(y.root) && x.q === y.q;
  };

  /* What went wrong in one cell. '' when it is right. */
  T.slip = function (cell, got) {
    if (T.same(got, cell.sym)) return '';
    const g = M().parseChord(got), w = M().parseChord(cell.sym);
    const gp = M().pcOf(g.root), wp = M().pcOf(w.root);
    if (gp !== wp) {
      if (cell.role === 'II') {
        const up = (gp - M().pcOf(T.rootOf(cell.target)) + 12) % 12;
        if (up === 1) return 'two-half';
        if (up === 10) return 'two-below';
        return 'two-root';
      }
      return cell.role === 'V' ? 'five-root' : 'home';
    }
    if (cell.role === 'II') {
      if (w.q === '-7b5') return 'two-minor-target';
      return g.q === '-7b5' ? 'two-not-minor' : 'two-type';
    }
    if (cell.role === 'V') return g.q === '-7b5' ? 'five-b5' : 'five-type';
    return 'home';
  };

  /* Right chords in the wrong places: 'pairs' = the near pair was written first,
     'order' = V before II in every pair. '' otherwise. Only II and V cells are looked at. */
  T.misplaced = function (cells, got) {
    const at = [];
    cells.forEach(function (c, i) { if (!c.given && (c.role === 'II' || c.role === 'V')) at.push(i); });
    const want = at.map(function (i) { return cells[i].sym; });
    const have = at.map(function (i) { return got[i]; });
    const eq = function (list) { return list.every(function (s, k) { return T.same(have[k], s); }); };
    if (eq(want)) return '';
    if (want.length === 4 && eq([want[2], want[3], want[0], want[1]])) return 'pairs';
    if (want.length % 2 === 0) {
      const flip = want.map(function (_, k) { return want[k % 2 ? k - 1 : k + 1]; });
      if (eq(flip)) return 'order';
    }
    return '';
  };

  /* Secondary dominants with the usual wrong label: the dominant's own degree
     instead of the degree it resolves to (F7 in Ab is V7/II, not V7/VI). */
  T.labels = function (key) {
    const dia = M().diatonicSevenths(key);
    return M().secondaryDominants(key).map(function (d) {
      const own = dia.find(function (x) { return M().pcOf(M().bare(x.tones[0])) === M().pcOf(T.rootOf(d.dom)); });
      return { of: d.of, target: d.target, dom: d.dom, label: d.label, trap: 'V7/' + M().ROMAN[own.degree - 1] };
    });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
