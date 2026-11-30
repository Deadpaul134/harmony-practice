/* Harmona kids UI, direction C. Path, world map, mark-as-known, and the lesson player.
   Uses HP.kidsMusic / kidsLessons / kidsCore, HP.audio, and window.__hp for storage + sync. */
(function () {
  'use strict';
  const HP = window.HP || {};
  const M = HP.kidsMusic, D = HP.kidsLessons, K = HP.kidsCore;
  if (!M || !D || !K) return;
  const KU = (window.HPKids = {});
  const LESSONS = D.LESSONS, WORLDS = D.WORLDS;

  const hp = () => window.__hp;
  const st = () => hp().st;
  const audio = () => HP.audio;
  const $ = (id) => document.getElementById(id);
  function save() {
    hp().persist();
    if (hp().sync && hp().sync.onSave) hp().sync.onSave();
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function prettyTok(s) {
    if (s === 'b') return '♭';
    if (s === '#') return '♯';
    return M.pretty(s).replace(/(\S)-|^-/g, (m, a) => (a ? a + '−' : '−'));
  }
  const tok = (s) => `<bdi class="mt" dir="ltr">${esc(prettyTok(s))}</bdi>`;
  const rawLTR = (s) => `<span dir="ltr">${esc(s)}</span>`;
  function rich(s) {
    return String(s).split(/(\{[^}]*\}|\*[^*]+\*)/).map((part) => {
      if (/^\{[^}]*\}$/.test(part)) return tok(part.slice(1, -1));
      if (/^\*[^*]+\*$/.test(part)) return `<b class="term">${esc(part.slice(1, -1))}</b>`;
      /* Hyphenated symbols such as II-V-I, plus an ASCII colon that belongs to
         them. A Hebrew colon and a maqaf stay outside the span. */
      return esc(part).replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+:?/g, (m) => `<bdi class="mt" dir="ltr">${m}</bdi>`);
    }).join('');
  }
  const plain = (s) => String(s).replace(/[{}*]/g, '');

  const SVG = {
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z"/><path d="m19.5 13.2.1-2.4-2.1-.6a6.8 6.8 0 0 0-.5-1.2l1.2-1.9-1.7-1.7-1.9 1.2a6.8 6.8 0 0 0-1.2-.5l-.6-2.1h-2.4l-.6 2.1a6.8 6.8 0 0 0-1.2.5L6.7 3.8 5 5.5l1.2 1.9a6.8 6.8 0 0 0-.5 1.2l-2.1.6v2.4l2.1.6c.1.4.3.8.5 1.2L5 16.3l1.7 1.7 1.9-1.2c.4.2.8.4 1.2.5l.6 2.1h2.4l.6-2.1c.4-.1.8-.3 1.2-.5l1.9 1.2 1.7-1.7-1.2-1.9c.2-.4.4-.8.5-1.2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowL: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M19 11H3M9 5l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    arrowR: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 11h16M13 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  };
  const STEP_NAMES = ['מבינים', 'שומעים', 'מנסים', 'חידון'];
  const PHASES = ['learn', 'hear', 'try', 'quiz'];
  const worldOf = (l) => WORLDS.find((w) => w.id === l.world);
  const idxOf = (id) => LESSONS.findIndex((l) => l.id === id);
  const byId = (id) => LESSONS.find((l) => l.id === id);

  let toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'saved';
      toastEl.setAttribute('role', 'status');
      toastEl.style.cssText = 'position:fixed;inset-inline:16px;bottom:24px;z-index:40;margin:0';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(() => { if (toastEl) toastEl.remove(); toastEl = null; }, 2400);
  }

  /* ---------- keyboard ---------- */
  /* Try keys are at least 40px. Show as many as fit; the rest scroll.
     Figures stay squeezed into the piano. */
  const TRY_KEY_MIN = 40;
  function tryWindow(view, whites, midis, bkw) {
    const n = whites.length;
    const fit = Math.min(n, Math.max(1, Math.floor(view / TRY_KEY_MIN)));
    const keyW = view / fit;
    const bed = n * keyW;
    const bw = bkw == null ? 26 : bkw;
    function box(m) {
      const i = whites.indexOf(m);
      if (i !== -1) return { left: i * keyW, right: (i + 1) * keyW };
      let gap = -1;
      for (let k = 0; k < n - 1; k++) {
        if (whites[k] < m && whites[k + 1] > m) gap = k;
      }
      if (gap < 0) {
        const near = m < whites[0] ? 0 : n - 1;
        return { left: near * keyW, right: (near + 1) * keyW };
      }
      const left = (gap + 1) * keyW - bw / 2;
      return { left: left, right: left + bw };
    }
    const maxScroll = Math.max(0, bed - view);
    const boxes = (midis || []).filter((m) => m != null).map(box);
    if (!boxes.length) return { fit: fit, keyW: keyW, bed: bed, scroll: 0 };
    const needL = Math.min.apply(null, boxes.map((b) => b.left));
    const needR = Math.max.apply(null, boxes.map((b) => b.right));
    let minS = Math.max(0, needR - view);
    let maxS = Math.min(maxScroll, needL);
    if (minS > maxS + 0.01) {
      return { fit: fit, keyW: keyW, bed: bed, scroll: Math.max(0, Math.min(needL, maxScroll)) };
    }
    const span = needR - needL;
    let left = needL - (view - span) / 2;
    if (left < minS) left = minS;
    if (left > maxS) left = maxS;
    const slice = Math.min(16, keyW / 3);
    const onEdge = (x) => Math.abs(x / keyW - Math.round(x / keyW)) * keyW < 0.5;
    const cut = (x) => {
      const hideL = x > 0.5, hideR = x + view < bed - 0.5;
      return (!hideL || !onEdge(x)) && (!hideR || !onEdge(x + view));
    };
    if (!cut(left)) {
      const opts = [];
      if (left + view < bed - 0.5) opts.push(left + slice);
      if (left > 0.5) opts.push(left - slice);
      for (let i = 0; i < opts.length; i++) {
        const c = opts[i];
        if (c < minS - 0.01 || c > maxS + 0.01) continue;
        if (cut(c)) { left = Math.max(minS, Math.min(maxS, c)); break; }
      }
    }
    return { fit: fit, keyW: keyW, bed: bed, scroll: left };
  }
  function keyboard(opts) {
    const r = (opts.range || 'C4 C5').split(/\s+/);
    const whites = M.whiteRange(r[0], r[1]).map(M.midi);
    const n = whites.length;
    const el = document.createElement('div');
    el.className = 'c-kb' + (opts.fig ? ' is-fig' : '');
    el.setAttribute('dir', 'ltr');
    el.setAttribute('role', opts.fig ? 'img' : 'group');
    el.setAttribute('aria-label', opts.aria || 'מקלדת');
    const hl = opts.hl || {};
    const tag = opts.fig ? 'span' : 'button';
    let html = '<div class="kb-bed">';
    html += '<div class="whites">';
    whites.forEach((m) => {
      const k = M.keyName(m);
      const type = opts.fig ? '' : ' type="button"';
      html += `<${tag} class="wk ${hl[m] || ''}" data-m="${m}"${type} aria-label="${esc(k.letter)}"><i></i><b>${esc(k.letter)}</b></${tag}>`;
    });
    html += '</div>';
    whites.forEach((m, i) => {
      if (i < n - 1 && whites[i + 1] - m === 2) {
        const bm = m + 1;
        const bk = M.keyName(bm);
        const name = bk.names.map(prettyTok).join(' / ');
        const type = opts.fig ? '' : ' type="button"';
        html += `<${tag} class="bk" data-m="${bm}"${type} style="left:calc(${i + 1} * 100% / ${n} - var(--bkw) / 2)" aria-label="${esc(name)}"></${tag}>`;
      }
    });
    html += '</div>';
    el.innerHTML = html;
    if (!opts.fig) {
      el.querySelectorAll('[data-m]').forEach((b) => {
        b.addEventListener('click', () => opts.onTap && opts.onTap(+b.dataset.m, b));
      });
    }
    el.key = (m) => el.querySelector(`[data-m="${m}"]`);
    el.flash = (m, cls) => {
      const b = el.key(m); if (!b) return;
      b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls);
      setTimeout(() => b.classList.remove(cls), 650);
    };
    /* Fit as many keys as 40px allows, then scroll the targets fully into view.
       scrollLeft snaps to a device pixel, so a full window of targets is nudged back inside. */
    el.place = (midis) => {
      if (opts.fig) return;
      const view = el.clientWidth;
      if (!view) {
        if (!el._wait && typeof requestAnimationFrame === 'function') {
          el._wait = true;
          requestAnimationFrame(() => { el._wait = false; el.place(midis); });
        }
        return;
      }
      const bed = el.querySelector('.kb-bed');
      const keys = bed.querySelectorAll('.wk');
      const bkw = parseFloat(getComputedStyle(el).getPropertyValue('--bkw')) || 26;
      const show = midis || [];
      const lay = tryWindow(view, whites, show, bkw);
      const paint = (keyPx, scroll) => {
        bed.style.width = (n * keyPx) + 'px';
        keys.forEach((k) => { k.style.flex = '0 0 ' + keyPx + 'px'; });
        bed.style.transform = '';
        void bed.offsetWidth;
        el.scrollLeft = scroll;
        const fix = el.scrollLeft - scroll;
        if (Math.abs(fix) > 0.01) bed.style.transform = 'translateX(' + fix + 'px)';
      };
      let keyPx = lay.keyW;
      let scroll = lay.scroll;
      const edges = () => {
        const box = el.getBoundingClientRect();
        let minL = box.right, maxR = box.left, any = false;
        show.forEach((m) => {
          const node = el.querySelector('[data-m="' + m + '"]');
          if (!node) return;
          any = true;
          const r = node.getBoundingClientRect();
          if (r.left < minL) minL = r.left;
          if (r.right > maxR) maxR = r.right;
        });
        return { box: box, minL: minL, maxR: maxR, any: any };
      };
      paint(keyPx, scroll);
      let edge = edges();
      if (edge.any && edge.maxR - edge.minL > edge.box.width + 0.01 && lay.fit < n) {
        keyPx -= (edge.maxR - edge.minL - edge.box.width + 0.1) / lay.fit;
        scroll *= keyPx / lay.keyW;
        paint(keyPx, scroll);
        edge = edges();
      }
      if (edge.any) {
        const overL = edge.box.left - edge.minL;
        const overR = edge.maxR - edge.box.right;
        if (overL > 0.01 || overR > 0.01) {
          const cur = bed.style.transform ? parseFloat(bed.style.transform.replace(/[^-0-9.]/g, '')) : 0;
          const dx = overL > 0.01 ? overL + 0.02 : -(overR + 0.02);
          bed.style.transform = 'translateX(' + ((cur || 0) + dx) + 'px)';
        }
      }
    };
    return el;
  }

  function scaleLegend(rootLetter) {
    return `<div class="legend"><span><i class="l1"></i>השורש</span><span><i class="l2"></i>צלילי הסולם</span><span><i class="l3"></i>${rawLTR(rootLetter)} שוב, אוקטבה למעלה</span></div>`;
  }
  function tryLegend(letter) {
    return `<div class="legend"><span><i class="l1"></i>מתחילים ב־${rawLTR(letter)} הנמוך</span><span><i class="l3"></i>מסיימים ב־${rawLTR(letter)} הגבוה</span></div>`;
  }

  function figKeys(f) {
    const ns = M.notes(f.keys);
    let range = f.range;
    if (!range) {
      const lo = Math.min(...ns.map((x) => x.midi)), hi = Math.max(...ns.map((x) => x.midi));
      const o = Math.floor(lo / 12) - 1;
      const top = Math.max(12 * (o + 2), hi);
      const topWhite = M.NAT.includes(top % 12) ? top : top + 1;
      range = 'C' + o + ' ' + (M.LET[M.NAT.indexOf(topWhite % 12)] + (Math.floor(topWhite / 12) - 1));
    }
    const whites = M.whiteRange(range.split(/\s+/)[0], range.split(/\s+/)[1]).map(M.midi);
    const midis = ns.map((x) => x.midi);
    const loN = Math.min(...midis);
    const scaleLike = midis.length >= 5 && whites[0] === loN;
    const hl = {};
    whites.forEach((m, i) => {
      const hit = midis.includes(m);
      const letter = M.keyName(m).letter;
      const octave = i === whites.length - 1 && letter === M.keyName(loN).letter && m !== loN;
      if (scaleLike && octave) hl[m] = 'end';
      else if (scaleLike && hit && m === loN) hl[m] = 'start';
      else if (hit) hl[m] = 'sc';
    });
    const kb = keyboard({ fig: true, range, hl, aria: 'מקלדת: ' + ns.map((x) => M.pretty(M.bare(x.name))).join(' ') });
    const legend = scaleLike ? scaleLegend(M.keyName(loN).letter) : '';
    return kb.outerHTML + legend;
  }
  function figTower(sym) {
    const notes = M.chordNotes(sym, 4);
    const q = M.QUALITIES[M.parseChord(sym).q];
    const floors = notes.map((n, i) => ({ n: M.bare(n), deg: q[i][0] })).reverse();
    return `<div class="c-tower" role="img" aria-label="${esc('האקורד ' + sym)}"><div class="roof">${rawLTR(sym)}</div>${floors.map((f) => `<div class="c-floor"><span>${f.deg}</span><span>${rawLTR(f.n)}</span></div>`).join('')}</div>`;
  }
  function figStairs(rootName) {
    const sc = M.majorScale(rootName);
    return `<div class="c-stairs" dir="ltr">${sc.map((n) => `<span class="c-stair">${rawLTR(M.bare(n))}</span>`).join('')}</div>`;
  }
  function figChips(f) {
    return `<div class="c-chips" dir="ltr">${f.chips.map((c, i) => {
      const sub = f.subs ? f.subs[i] : '';
      return `<span class="c-chip">${rawLTR(c)}${sub ? `<small>${rawLTR(sub)}</small>` : ''}</span>`;
    }).join('')}</div>`;
  }
  function figRoles(which) {
    const rows = [
      ['T', 'בית', 'טוניקה'],
      ['SD', 'טיול', 'סאב־דומיננטה'],
      ['D', 'דרך הביתה', 'דומיננטה'],
    ];
    return `<div class="c-roles">${rows.map(([id, short, he]) => {
      const on = which === true || which === id;
      return `<div class="c-role ${on ? 'on' : 'dim'}"><b>${short}</b><span>${he}</span></div>`;
    }).join('')}</div>`;
  }
  function figBlues(key) {
    const bars = M.blues(key);
    return `<div class="c-blues" dir="ltr" role="img" aria-label="12 תיבות של בלוז">${bars.map((c, i) =>
      `<span class="k-bar" data-bar="${i}"><small>${i + 1}</small>${rawLTR(c)}</span>`).join('')}</div>`;
  }
  function figModes(key) {
    const rows = M.modeRows(key);
    return `<div role="table" aria-label="דרגות, אקורדים ומודוסים"><div class="thd" role="row"><span>דרגה</span><span>אקורד</span><span>מודוס</span></div><div class="tbl">${rows.map((row) =>
      `<div class="tr" role="row"><span class="dg">${rawLTR(row.roman)}</span><span class="cd">${rawLTR(row.sym)}</span><span class="md">${esc(row.he)}</span></div>`).join('')}</div></div>`;
  }
  function figure(f) {
    if (!f) return '';
    let inner = '';
    if (f.keys) inner = figKeys(f);
    else if (f.tower) inner = figTower(f.tower);
    else if (f.stairs) inner = figStairs(f.stairs);
    else if (f.chips) inner = figChips(f);
    else if (f.roles) inner = figRoles(f.roles);
    else if (f.blues) inner = figBlues(f.blues);
    else if (f.modeKey) inner = figModes(f.modeKey);
    return inner ? `<div class="c-fig">${inner}</div>` : '';
  }

  let playingBtn = null;
  function stopSound() {
    if (audio() && audio().stop) audio().stop();
    if (playingBtn) { playingBtn.classList.remove('on', 'is-playing'); playingBtn.setAttribute('aria-pressed', 'false'); }
    playingBtn = null;
    document.querySelectorAll('.k-bar.now').forEach((b) => b.classList.remove('now'));
  }
  function playSpec(spec, btn, onEvent) {
    const A = audio(); if (!A || !A.playEvents) return;
    if (btn && btn === playingBtn) { stopSound(); return; }
    stopSound();
    if (btn) { btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); playingBtn = btn; }
    A.playEvents(M.events(spec), onEvent, () => {
      if (btn && playingBtn === btn) {
        btn.classList.remove('on');
        if (btn.classList.contains('hr') && btn.querySelector('.heard')) btn.classList.add('on');
        else btn.setAttribute('aria-pressed', 'false');
        playingBtn = null;
      }
      document.querySelectorAll('.k-bar.now').forEach((b) => b.classList.remove('now'));
    });
  }

  /* ---------- path + map ---------- */
  let view = { name: 'path', world: null, mark: false, pick: null, confirm: null, saved: '' };

  function queue(deltas) {
    const sync = hp().sync;
    deltas.forEach((d) => { if (sync && sync.onAdd) sync.onAdd(d.id, d.r, d.t); });
    save();
  }
  function shortTitle(l) {
    const i = l.title.indexOf(':');
    return (i >= 0 ? l.title.slice(i + 1) : l.title).trim();
  }
  function nextLesson() {
    const i = K.nextIndex(st(), LESSONS);
    return i == null ? null : LESSONS[i];
  }
  function openSide() {
    const s = st();
    return LESSONS.find((l) => l.side && K.unlocked(s, LESSONS, idxOf(l.id)) && !K.done(s, l.id)) || null;
  }
  function segHTML(lessons) {
    const s = st();
    return lessons.filter((l) => !l.side).map((l) => {
      const k = K.played(s, l.id) ? 'on' : K.known(s, l.id) ? 'kn' : '';
      return `<i class="${k}"></i>`;
    }).join('');
  }
  function doneLine(l) {
    const stars = K.stars(st(), l.id);
    if (stars >= K.MAX_STARS && l.quiz) return `הושלם · חידון ${l.quiz.length} מתוך ${l.quiz.length}`;
    return 'הושלם';
  }

  function numHTML(l) {
    const n = K.lessonDisplayNumber(LESSONS, l);
    if (n == null) return '<span class="n"></span>';
    return `<span class="n">${n}</span>`;
  }
  function rowHTML(l, opts) {
    const s = st();
    const idx = idxOf(l.id);
    const open = K.unlocked(s, LESSONS, idx);
    const played = K.played(s, l.id);
    const known = K.known(s, l.id);
    const num = numHTML(l);
    const title = `<b>${rich(l.title)}</b>`;
    if (known) {
      if (opts.mark) return `<div class="ln known">${num}<span class="tx">${title}<span class="st">יודע</span></span></div>`;
      return `<button type="button" class="ln known" data-open="${idx}">${num}<span class="tx">${title}<span class="st">יודע</span></span></button>`;
    }
    if (played) {
      const stt = opts.mark ? 'הושלם' : doneLine(l);
      if (opts.mark) return `<div class="ln">${num}<span class="tx">${title}<span class="st">${stt}</span></span></div>`;
      return `<button type="button" class="ln done" data-open="${idx}">${num}<span class="tx">${title}<span class="st">${stt}</span></span></button>`;
    }
    if (opts.mark) {
      const sub = l.side ? 'חדש · שיעור תוספת' : (open ? 'עוד לא הושלם' : 'נפתח לפי הסדר');
      return `<button type="button" class="ln" data-pick="${l.id}">${num}<span class="tx">${title}<span class="st">${sub}</span></span></button>`;
    }
    if (l.side && open) {
      return `<button type="button" class="ln" data-open="${idx}">${num}<span class="tx">${title}<span class="tag">חדש</span></span></button>`;
    }
    if (open && !l.side) {
      return `<button type="button" class="ln" data-open="${idx}">${num}<span class="tx">${title}</span></button>`;
    }
    return `<button type="button" class="ln" data-open="${idx}" aria-disabled="true">${num}<span class="tx">${title}</span></button>`;
  }
  function nextBlock(l) {
    return `<button type="button" class="next" data-open="${idxOf(l.id)}"><div class="row1"><span class="lbl">הבא בתור</span><span class="lbl">${K.lessonDisplayLabel(LESSONS, l)}</span></div><h2>${rich(l.title)}</h2><div class="go"><span>להתחיל</span>${SVG.arrowL}</div></button>`;
  }
  function pickBlock(l) {
    const order = K.displayOrder(LESSONS);
    const i = order.findIndex((x) => x.id === l.id);
    const sideIn = order.slice(0, i + 1).some((x) => x.side);
    const note = '«עד כאן» מסמן גם כל שיעור לפניו שעוד לא הושלם.' + (sideIn ? ' שיעור הצד לא נכלל.' : '');
    const canRange = K.unmarkedThrough(st(), LESSONS, l.id).length > 0;
    return `<div class="pick" aria-label="${K.lessonDisplayLabel(LESSONS, l)} נבחר"><div class="head">${numHTML(l)}<b>${rich(l.title)}</b></div>
      <div class="acts"><button type="button" class="big" data-know="one">יודע</button><button type="button" class="ghost" data-know="through"${canRange ? '' : ' disabled'}>עד כאן</button></div>
      <p class="note">${note}</p></div>`;
  }

  /* Home sheet row. Not the map card: «הבא בתור» is a .tag, and a locked row stays a .ln. */
  function homeRow(l, next) {
    const idx = idxOf(l.id);
    const open = K.unlocked(st(), LESSONS, idx);
    const num = numHTML(l);
    const title = `<b>${rich(l.title)}</b>`;
    if (K.known(st(), l.id)) {
      return `<button type="button" class="ln known" data-open="${idx}">${num}<span class="tx">${title}<span class="st">יודע</span></span></button>`;
    }
    if (K.played(st(), l.id)) {
      return `<button type="button" class="ln done" data-open="${idx}">${num}<span class="tx">${title}<span class="st">${doneLine(l)}</span></span></button>`;
    }
    if (next && l.id === next.id) {
      const resume = KU.resumable();
      const rs = resume && resume.idx === idx ? ' data-resume="1"' : '';
      return `<button type="button" class="ln next" data-open="${idx}"${rs}>${num}<span class="tx">${title}<span class="tag">הבא בתור</span></span></button>`;
    }
    if (l.side && open) {
      return `<button type="button" class="ln" data-open="${idx}">${num}<span class="tx">${title}<span class="tag">חדש</span></span></button>`;
    }
    if (l.side) {
      return `<button type="button" class="ln locked" data-open="${idx}" aria-disabled="true">${num}<span class="tx">${title}<span class="tag">חדש</span><span class="st">נפתח לפי הסדר</span></span></button>`;
    }
    if (open) {
      return `<button type="button" class="ln" data-open="${idx}">${num}<span class="tx">${title}</span></button>`;
    }
    return `<button type="button" class="ln locked" data-open="${idx}" aria-disabled="true">${num}<span class="tx">${title}<span class="st">נפתח לפי הסדר</span></span></button>`;
  }
  function pathWorlds() {
    return K.pathWorlds(WORLDS, LESSONS, st());
  }
  /* Side lessons stay on the sheet, but a world count is the main path only, so the
     worlds add up to K.totals(). */
  function worldCount(ws) {
    const main = ws.lessons.filter((l) => !l.side);
    return { done: main.filter((l) => K.played(st(), l.id)).length, count: main.length };
  }
  function homeSections(next, mark) {
    const reach = next ? next.world : 0;
    return pathWorlds().map((ws) => {
      const later = next && ws.world.id > reach;
      const wc = worldCount(ws);
      const rows = ws.lessons.map((l) => {
        if (mark && view.pick === l.id && !K.done(st(), l.id)) return pickBlock(l);
        return mark ? rowHTML(l, { mark: true }) : homeRow(l, next);
      }).join('');
      const wn = K.worldDisplayNumber(WORLDS, LESSONS, ws.world.id);
      return `<section${later ? ' class="later"' : ''}><div class="wh"><span class="n">${wn}</span><span class="tx">${esc(ws.world.title)}</span><span class="c">${wc.done} מתוך ${wc.count}</span></div><div class="list${mark ? ' mm' : ''}">${rows}</div></section>`;
    }).join('');
  }

  function renderPath() {
    const tot = K.totals(st(), LESSONS);
    const next = nextLesson();
    const side = openSide();
    const knownBit = tot.known ? ` · עוד ${tot.known} מסומן כידוע` : '';
    if (view.mark) {
      return `<header class="top"><p class="k" style="font-size:var(--t3)">סימון שיעורים</p><button type="button" class="chip" data-mark-end>סיום</button></header>
        <section class="hd"><p style="font-size:var(--t3);font-weight:700;line-height:1.3">הקישו על שיעור שאתם כבר יודעים.</p><p class="lbl" style="margin-top:var(--s2);font-size:var(--t2)">שיעור שסומן לא נחשב כהושלם, והסימון סופי.</p></section>
        <div class="sheet">${homeSections(next, true)}</div>${confirmHTML()}`;
    }
    const finished = next || side ? '' : '<p class="lbl donepath" style="font-size:var(--t2)">סיימתם את המסלול.</p>';
    const saved = view.saved ? `<p class="saved" role="status">${esc(view.saved)}</p>` : '';
    return `<p class="lbl count">${tot.done} מתוך ${tot.count} שיעורים הושלמו${knownBit}</p>
      ${finished}
      ${saved}
      <div class="sheet">
        <div class="sheet-in">
          <div class="qlrow"><button type="button" class="qlink" data-mark>לסמן מה שאני יודע</button></div>
          ${homeSections(next, false)}
        </div>
      </div>`;
  }

  function renderMap(worldId) {
    const ws = K.worldSummary(st(), WORLDS, LESSONS).find((w) => w.world.id === worldId);
    if (!ws) { view.name = 'path'; return renderPath(); }
    const w = ws.world;
    const next = nextLesson();
    const knownBit = ws.known ? `<span class="lbl" style="font-size:var(--t2)">· ${ws.known} ידוע</span>` : '';
    let list = '';
    if (view.mark) {
      list = `<div class="list mm">${ws.lessons.map((l) => {
        if (view.pick === l.id && !K.done(st(), l.id)) return pickBlock(l);
        return rowHTML(l, { mark: true });
      }).join('')}</div>`;
    } else {
      list = `<div class="list">${ws.lessons.map((l) => {
        if (next && l.id === next.id) return nextBlock(l);
        return rowHTML(l, {});
      }).join('')}</div>`;
    }
    const wc = worldCount(ws);
    const wn = K.worldDisplayNumber(WORLDS, LESSONS, w.id);
    const path = pathWorlds();
    let place = -1;
    for (let i = 0; i < path.length; i++) if (path[i].world.id === w.id) place = i;
    const nxtSum = place >= 0 ? path[place + 1] : null;
    const nxtN = nxtSum ? K.worldDisplayNumber(WORLDS, LESSONS, nxtSum.world.id) : null;
    const after = nxtSum ? `<p class="after">אחרי עולם ${wn}: <b>עולם ${nxtN} · ${esc(nxtSum.world.title)}</b> · ${worldCount(nxtSum).count} שיעורים</p>` : '';
    const head = view.mark
      ? `<header class="top"><p class="k" style="font-size:var(--t3)">סימון שיעורים</p><button type="button" class="chip" data-mark-end>סיום</button></header>
         <section class="hd"><p style="font-size:var(--t3);font-weight:700;line-height:1.3">הקישו על שיעור שאתם כבר יודעים.</p><p class="lbl" style="margin-top:var(--s2);font-size:var(--t2)">שיעור שסומן לא נחשב כהושלם, והסימון סופי.</p></section>`
      : `<header class="top"><button type="button" class="ib" data-back aria-label="חזרה למסלול">${SVG.back}</button><button type="button" class="qlink" data-mark>לסמן מה שאני יודע</button></header>
         <section class="hd"><p class="lbl" style="font-weight:700">עולם ${wn}</p><h1 class="k">${esc(w.title)}</h1><p class="sub">${esc(w.sub)}</p>
         <div class="prog"><div class="seg" aria-hidden="true">${segHTML(ws.lessons)}</div><b>${wc.done} מתוך ${wc.count} הושלמו</b>${knownBit}</div>
         ${view.saved ? `<p class="saved" role="status">${esc(view.saved)}</p>` : ''}</section>`;
    return `<div class="col1">${head}</div><main class="sheet">${list}${view.mark ? '' : after}</main>${confirmHTML()}`;
  }

  function confirmHTML() {
    const c = view.confirm;
    if (!c) return '';
    const ids = c.ids;
    const anchor = byId(c.anchor);
    const n = ids.length;
    const title = n === 1 ? 'לסמן שיעור אחד כידוע?' : `לסמן ${n} שיעורים כידוע?`;
    const order = K.displayOrder(LESSONS);
    const ai = order.findIndex((l) => l.id === c.anchor);
    const excluded = c.kind === 'through' && order.slice(0, ai + 1).some((l) => l.side);
    let detail;
    const shown = K.lessonDisplayLabel(LESSONS, anchor);
    if (c.kind === 'through') {
      detail = n === 1
        ? `עד ${shown} נשאר רק שיעור אחד שלא הושלם.`
        : `עד ${shown} יש ${n} שיעורים שלא הושלמו.`;
      if (excluded) detail += ' שיעור הצד הוא תוספת ולא נכלל.';
    } else detail = 'השיעור יסומן כידוע, והוא לא נחשב כהושלם.';
    const extra = {};
    ids.forEach((id) => { extra[id] = true; });
    const ni = K.nextIndexSkipping(st(), LESSONS, extra);
    const nxt = ni == null ? null : LESSONS[ni];
    const cur = nextLesson();
    let after;
    const nxtLabel = nxt ? K.lessonDisplayLabel(LESSONS, nxt) : '';
    if (!nxt) after = 'אחרי הסימון אין שיעור הבא בתור.';
    else if (cur && cur.id === nxt.id) after = `אחרי הסימון, הבא בתור נשאר ${nxtLabel}.`;
    else after = `אחרי הסימון, הבא בתור יהיה ${nxtLabel}.`;
    const rows = ids.map((id) => {
      const l = byId(id);
      return `<div class="ln">${numHTML(l)}<span class="tx"><b>${rich(l.title)}</b><span class="st">יסומן כידוע</span></span></div>`;
    }).join('');
    const label = c.kind === 'through' ? 'עד כאן' : 'יודע';
    return `<div class="scrim" data-cancel></div><section class="cs" role="dialog" aria-modal="true"><p class="lbl" style="font-weight:700">${label}</p><h2>${title}</h2><p>${detail}</p>${rows}<p>בלי כוכבים ובלי נקודות. ${after}</p><p class="final">אי אפשר לבטל.</p><p class="lbl" style="margin-top:2px">הסימון נשמר בכל המכשירים שלכם.</p><div class="btns"><button type="button" class="big" data-confirm>כן, סמן</button><button type="button" class="ghost" data-cancel>ביטול</button></div></section>`;
  }

  function savedSentence(ids) {
    const extra = {};
    ids.forEach((id) => { extra[id] = true; });
    const ni = K.nextIndexSkipping(st(), LESSONS, extra);
    const nxt = ni == null ? null : LESSONS[ni];
    const cur = nextLesson();
    const who = ids.length === 1 ? `«${shortTitle(byId(ids[0]))}» מסומן כידוע` : `${ids.length} שיעורים סומנו כידוע`;
    const nxtLabel = nxt ? K.lessonDisplayLabel(LESSONS, nxt) : '';
    const tail = !nxt ? 'אין שיעור הבא בתור.' : (cur && cur.id === nxt.id ? `הבא בתור נשאר ${nxtLabel}.` : `הבא בתור יהיה ${nxtLabel}.`);
    return `נשמר. ${who}. ${tail}`;
  }

  KU.renderHome = function () {
    const host = $('kidsHome'); if (!host) return;
    document.body.classList.add('c-path');
    document.body.classList.toggle('c-map', view.name === 'map');
    host.className = view.name === 'map' ? 'map' : 'home';
    host.innerHTML = view.name === 'map' ? renderMap(view.world) : renderPath();
    document.body.classList.toggle('is-mark', !!view.mark);
    if (window.HPGame && HPGame.syncShell) HPGame.syncShell();
    bindHome(host);
  };
  function bindHome(host) {
    const back = host.querySelector('[data-back]');
    if (back) back.onclick = () => { view = { name: 'path', world: null, mark: false, pick: null, confirm: null, saved: '' }; KU.renderHome(); };
    host.querySelectorAll('[data-world]').forEach((b) => {
      b.onclick = () => { view = { name: 'map', world: +b.dataset.world, mark: false, pick: null, confirm: null, saved: '' }; KU.renderHome(); };
    });
    const mark = host.querySelector('[data-mark]');
    if (mark) mark.onclick = () => { view.mark = true; view.pick = null; view.saved = ''; KU.renderHome(); };
    const end = host.querySelector('[data-mark-end]');
    if (end) end.onclick = () => { view.mark = false; view.pick = null; view.confirm = null; KU.renderHome(); };
    host.querySelectorAll('[data-pick]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.pick;
        if (K.done(st(), id)) return;
        view.pick = id;
        KU.renderHome();
      };
    });
    host.querySelectorAll('[data-know]').forEach((b) => {
      b.onclick = () => {
        const id = view.pick;
        if (!id) return;
        const kind = b.dataset.know;
        const ids = kind === 'through' ? K.unmarkedThrough(st(), LESSONS, id) : [id];
        if (!ids.length) return;
        view.confirm = { kind, anchor: id, ids };
        KU.renderHome();
      };
    });
    host.querySelectorAll('[data-cancel]').forEach((b) => { b.onclick = () => { view.confirm = null; KU.renderHome(); }; });
    const ok = host.querySelector('[data-confirm]');
    if (ok) ok.onclick = () => {
      const ids = view.confirm.ids.slice();
      const sentence = savedSentence(ids);
      const deltas = K.markIds(st(), ids);
      queue(deltas);
      view.confirm = null;
      view.mark = false;
      view.pick = null;
      view.saved = sentence;
      KU.renderHome();
    };
    host.querySelectorAll('[data-open]').forEach((b) => {
      b.onclick = () => {
        const idx = +b.dataset.open;
        if (!K.unlocked(st(), LESSONS, idx)) { toast('השיעור ייפתח אחרי שתסיימו את השיעור הקודם'); return; }
        if (audio()) audio().unlock();
        const from = b.dataset.resume ? KU.resumable() : null;
        const resume = KU.resumable();
        const use = from && from.idx === idx ? from : (resume && resume.idx === idx ? resume : null);
        KU.open(idx, use);
      };
    });
  }

  KU.refresh = function () {
    const shown = (id) => { const el = $(id); return el && !el.hidden; };
    if (shown('screen-home')) KU.renderHome();
    if (shown('screen-progress')) KU.renderProgress();
  };
  KU.renderProgress = function () {
    const host = $('progKids'); if (!host) return;
    const s = st();
    const tot = K.totals(s, LESSONS);
    const rows = pathWorlds().map((ws) => {
      const wc = worldCount(ws);
      const wn = K.worldDisplayNumber(WORLDS, LESSONS, ws.world.id);
      return `<div class="k-prow"><b><bdi dir="ltr">${wn}</bdi> ${esc(ws.world.title)}</b><span>${wc.done} מתוך ${wc.count}${ws.known ? ' · ' + ws.known + ' ידוע' : ''}</span></div>`;
    }).join('');
    host.innerHTML = `<div class="k-psum"><div><b>${tot.done}/${tot.count}</b><span>הושלמו</span></div><div><b>${tot.known}</b><span>ידוע</span></div></div>${rows}`;
  };

  /* ---------- lesson ---------- */
  let L = null;
  function loadResume() {
    try { return JSON.parse(localStorage.getItem(K.RESUME_KEY)); } catch (e) { return null; }
  }
  function saveResume() {
    if (!L || !L.track || L.saved || L.phase === 'done') return;
    const e = K.resumeEntry(L);
    try { if (e) localStorage.setItem(K.RESUME_KEY, JSON.stringify(e)); } catch (err) {}
  }
  function clearResume() { try { localStorage.removeItem(K.RESUME_KEY); } catch (e) {} }
  KU.resumable = () => K.resumeState(st(), LESSONS, loadResume());
  KU.lessonLive = function () { return !!L; };

  KU.open = function (idx, from) {
    const lesson = LESSONS[idx];
    L = { idx, lesson, phase: 'learn', i: 0, q: null, result: null, quizPts: 0, firstOk: 0, saved: false,
      heard: {}, track: !K.done(st(), lesson.id) };
    if (from && from.idx === idx) {
      Object.assign(L, { phase: from.phase, i: from.i, firstOk: from.firstOk, quizPts: from.quizPts });
      if (from.phase === 'quiz' && from.tries) {
        const q = lesson.quiz[from.i];
        L.q = { i: from.i, order: K.shuffleOrder(q.opts.length, Math.random), tries: 1, done: false, wrong: [] };
      }
    }
    if (window.HPGame && HPGame.route) HPGame.route('lesson'); else showLessonScreen();
    renderLesson();
  };
  function showLessonScreen() {
    ['home', 'drills', 'practice', 'progress', 'summary', 'lesson', 'settings'].forEach((id) => { const el = $('screen-' + id); if (el) el.hidden = id !== 'lesson'; });
  }
  KU.onRoute = function (name) {
    if (name !== 'home') document.body.classList.remove('c-map');
    if (name !== 'lesson') {
      stopSound();
      L = null;
      if (name === 'home') KU.renderHome();
    }
    if (name === 'settings') syncMute();
    if (name === 'lesson' && !L) { setTimeout(() => HPGame.route('home', { replace: true }), 0); }
  };
  function exitLesson() {
    stopSound();
    const world = L && L.lesson.world;
    L = null;
    view.name = 'map';
    view.world = world;
    view.mark = false;
    view.pick = null;
    view.confirm = null;
    if (window.HPGame && HPGame.exitLessonHome) HPGame.exitLessonHome();
    else if (window.HPGame) HPGame.route('home', { replace: true });
  }

  function stepsBar() {
    const p = PHASES.indexOf(L.phase);
    const len = L.phase === 'learn' ? L.lesson.learn.length : L.phase === 'try' ? L.lesson.try.length : L.phase === 'quiz' ? L.lesson.quiz.length : 1;
    return STEP_NAMES.map((n, i) => {
      let fill = 0, cls = '';
      if (L.phase === 'done' || i < p) { fill = 100; cls = 'd'; }
      else if (i === p) {
        fill = L.phase === 'hear' ? 30 : Math.round(100 * ((L.i || 0) + 1) / len);
        cls = fill >= 100 ? 'd' : 'c';
      }
      const u = cls === 'c' ? `<u style="width:${fill}%"></u>` : '';
      return `<div class="${cls}"><i>${u}</i><span>${n}</span></div>`;
    }).join('');
  }
  function splitSay(s) {
    const parts = String(s).split(/(?<=[.!?])\s+/).filter(Boolean);
    if (parts.length < 2) return { title: s, body: '' };
    let title = parts[0], body = parts.slice(1).join(' ');
    if (plain(title).length > 32) {
      const cut = title.split(/ הם /);
      if (cut.length === 2 && plain(cut[0]).length >= 12 && plain(cut[0]).length <= 36) {
        title = cut[0];
        body = 'הם ' + cut[1] + (body ? ' ' + body : '');
      }
    }
    return { title, body };
  }
  /* A colon that introduces a Hebrew explanation moves that explanation into
     the body. A colon that only names notes, a chord, or a joiner (ו־ ו ואז עד)
     stays in the title. */
  function explainsAfter(after) {
    let t = String(after).replace(/\{[^}]*\}/g, ' ');
    t = t.replace(/\*([^*]+)\*/g, '$1');
    t = t.replace(/ואז/g, ' ').replace(/ו־/g, ' ').replace(/עד/g, ' ');
    t = t.replace(/(^|[\s,.;])ו(?=$|[\s,.;])/g, ' ');
    return /[א-ת]/.test(t);
  }
  function sayParts(s) {
    const sp = splitSay(s);
    const idx = sp.title.indexOf(':');
    if (idx < 0 || !explainsAfter(sp.title.slice(idx + 1))) return sp;
    const title = sp.title.slice(0, idx + 1);
    const moved = sp.title.slice(idx + 1).replace(/^\s+/, '');
    const body = sp.body ? moved + ' ' + sp.body : moved;
    return { title: title, body: body };
  }
  function afterTry(i, n) { return i < n - 1 ? 'try' : 'quiz'; }

  function kickHTML(lesson) {
    const title = esc(lesson.title);
    if (lesson.side) return `שיעור צד · ${title}`;
    const n = K.lessonDisplayNumber(LESSONS, lesson);
    return `שיעור <span dir="ltr">${n}</span> · ${title}`;
  }
  function renderLesson() {
    const scr = $('screen-lesson'); if (!scr || !L) return;
    scr.className = 'screen k-lesson';
    const bar = scr.querySelector('.k-lbar');
    bar.className = 'k-lbar lt';
    bar.innerHTML = `<button type="button" class="ib k-close" aria-label="יציאה מהשיעור">${SVG.close}</button>
      <div class="steps"><div class="sbar" role="progressbar" aria-label="שלב בשיעור">${stepsBar()}</div>
      <p class="kick">${kickHTML(L.lesson)}</p></div>`;
    bar.querySelector('.k-close').onclick = exitLesson;
    const stage = $('kStage');
    stage.className = 'k-stage lb';
    stopSound();
    if (L.phase === 'learn') stage.innerHTML = learnHTML();
    if (L.phase === 'hear') stage.innerHTML = hearHTML();
    if (L.phase === 'try') stage.innerHTML = tryHTML();
    if (L.phase === 'quiz') stage.innerHTML = quizHTML();
    if (L.phase === 'done') stage.innerHTML = doneHTML();
    bindStage(stage);
    saveResume();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const h = stage.querySelector('[data-focus]');
    if (h) h.focus({ preventScroll: true });
  }
  function go(phase, i) { L.phase = phase; L.i = i || 0; L.q = null; renderLesson(); }
  function nextStep() {
    const ls = L.lesson;
    if (L.phase === 'learn') { if (L.i < ls.learn.length - 1) go('learn', L.i + 1); else go('hear'); }
    else if (L.phase === 'hear') go('try');
    else if (L.phase === 'try') { const nxt = afterTry(L.i, ls.try.length); go(nxt, nxt === 'try' ? L.i + 1 : 0); }
    else if (L.phase === 'quiz') { if (L.i < ls.quiz.length - 1) go('quiz', L.i + 1); else finish(); }
  }
  function prevStep() {
    if (L.phase === 'learn' && L.i > 0) go('learn', L.i - 1);
    else if (L.phase === 'hear') go('learn', L.lesson.learn.length - 1);
    else if (L.phase === 'try') { if (L.i > 0) go('try', L.i - 1); else go('hear'); }
  }
  const footNext = (label) => tryFoot(true, label);
  function tryFoot(done, label) {
    const back = L && canBack() ? `<button type="button" class="ghost" data-act="back">${SVG.arrowR}הקודם</button>` : '';
    if (!done) return `<div class="foot">${back}<button type="button" class="quiet" data-act="next">דלגו</button></div>`;
    return `<div class="foot">${back}<button type="button" class="big" data-act="next">${label || 'הבא'}${SVG.arrowL}</button></div>`;
  }
  function canBack() {
    if (!L) return false;
    if (L.phase === 'learn') return L.i > 0;
    if (L.phase === 'hear' || L.phase === 'try') return true;
    return false;
  }

  function learnHTML() {
    const scr = L.lesson.learn[L.i];
    const parts = sayParts(scr.t);
    return `<div class="task"><p class="step">מבינים · ${L.i + 1} מתוך ${L.lesson.learn.length}</p>
      <h1 tabindex="-1" data-focus>${rich(parts.title)}</h1>
      ${parts.body ? `<p class="body">${rich(parts.body)}</p>` : ''}
      ${figure(scr.fig)}</div>${footNext('הבא')}`;
  }
  function hearHTML() {
    const items = L.lesson.hear;
    const rows = items.map((h, i) => {
      const on = L.heard[i] ? ' on' : '';
      const heard = L.heard[i] ? '<span class="heard">שמעתם</span>' : '';
      return `<button type="button" class="hr${on}" data-snd="${i}" aria-pressed="${L.heard[i] ? 'true' : 'false'}"><span class="pl">${SVG.play}</span><span class="tx">${rich(h.label)}</span>${heard}</button>`;
    }).join('');
    const grid = items.find((h) => h.grid);
    return `<div class="task"><p class="step">שומעים · ${items.length} דוגמאות</p><h1 tabindex="-1" data-focus>לחצו ותקשיבו.</h1>
      <div class="hl">${rows}</div>${grid ? figBlues(grid.grid) : ''}</div>${footNext('הבא')}`;
  }
  function tryTask() { return L.lesson.try[L.i]; }
  function tryHTML() {
    const t = tryTask();
    const notes = M.notes(t.target);
    let head;
    if (t.modeOf) {
      const he = M.MODE_HE[t.modeOf[1] - 1];
      const at = t.p.indexOf(he);
      const lead = at < 0 ? t.p : t.p.slice(0, at);
      let rest = at < 0 ? '' : t.p.slice(at + he.length).replace(/^[:\s]+/, '').trim();
      if (rest === '.') rest = '';
      head = `<p class="lead">${rich(lead)}</p><h1 style="font-size:var(--t5);line-height:1;margin-top:var(--s1)" tabindex="-1" data-focus>${esc(he)}</h1>${rest ? `<p class="body" style="margin-top:var(--s1)">${rich(rest)}</p>` : ''}`;
    } else {
      const parts = sayParts(t.p);
      head = `<h1 tabindex="-1" data-focus>${rich(parts.title)}</h1>${parts.body ? `<p class="body">${rich(parts.body)}</p>` : ''}`;
    }
    const dots = t.mode === 'one' ? '' : `<div class="dots" role="progressbar" aria-label="צלילים שנוגנו" aria-valuenow="0" aria-valuemax="${notes.length}">${notes.map(() => '<i></i>').join('')}</div><p class="dotsl">0 מתוך ${notes.length} צלילים</p>`;
    return `<div class="task"><p class="step">מנסים · ${L.i + 1} מתוך ${L.lesson.try.length}</p>${head}${dots}<div class="k-kb-host"></div><p class="k-fb" role="status" aria-live="polite"></p></div>
      ${tryFoot(false)}`;
  }
  function mountTry(stage) {
    const t = tryTask();
    const targets = M.notes(t.target);
    const byMidi = t.match === 'midi';
    const keyOf = (m) => byMidi ? m : ((m % 12) + 12) % 12;
    const want = targets.map((x) => (byMidi ? x.midi : x.pc));
    const found = new Set();
    let pos = 0, finished = false;
    const fb = stage.querySelector('.k-fb');
    const dots = stage.querySelectorAll('.dots i');
    const count = stage.querySelector('.dotsl');
    const hl = {};
    if (t.mode === 'seq' && targets.length) {
      const a = targets[0].midi, b = targets[targets.length - 1].midi;
      if (M.keyName(a).white) hl[a] = 'start';
      if (M.keyName(b).white && b !== a) hl[b] = 'end';
    }
    const span = targets.map((x) => x.name);
    if (t.mark) span.push(t.mark);
    const kb = keyboard({
      range: M.expandTryRange(t.range, span), hl,
      onTap(m, el) {
        if (audio()) audio().note(m);
        if (finished) return;
        const k = keyOf(m);
        const nameOf = (mm) => { const kn = M.keyName(mm); return kn.white ? kn.letter : kn.names.join(' / '); };
        const spelled = () => {
          const hit = targets.find((x) => (byMidi ? x.midi : x.pc) === k);
          return hit ? M.bare(hit.name) : nameOf(m);
        };
        const mark = (got) => {
          if (count) count.textContent = `${got} מתוך ${targets.length} צלילים`;
        };
        if (t.mode === 'seq') {
          if (k === want[pos]) {
            if (!el.classList.contains('start') && !el.classList.contains('end')) el.classList.add('ok');
            if (dots[pos]) dots[pos].classList.add('on');
            pos++;
            mark(pos);
            fb.className = 'k-fb good'; fb.innerHTML = rich(`{${spelled()}}`);
            if (pos === want.length) complete();
          } else {
            kb.flash(m, 'oops');
            fb.className = 'k-fb oops'; fb.textContent = 'כמעט! זה לא הצליל הבא. נסו קליד אחר.';
          }
          return;
        }
        if (want.includes(k)) {
          if (!found.has(k)) {
            found.add(k);
            kb.querySelectorAll('[data-m]').forEach((b) => { if (keyOf(+b.dataset.m) === k) b.classList.add('ok'); });
            if (dots[found.size - 1]) dots[found.size - 1].classList.add('on');
            mark(found.size);
          }
          fb.className = 'k-fb good';
          fb.innerHTML = rich(`יופי! זה {${spelled()}}.`) + (found.size < want.length ? ` עוד ${want.length - found.size}.` : '');
          if (found.size === want.length) complete();
        } else {
          kb.flash(m, 'oops');
          fb.className = 'k-fb oops';
          fb.innerHTML = rich(`כמעט! זה {${nameOf(m)}}. נסו קליד אחר.`);
        }
      },
    });
    function complete() {
      finished = true;
      const end = () => {
        if (t.end === 'prog' && t.prog) playSpec({ prog: t.prog });
        else if (t.end === 'together') playSpec({ n: targets.map((x) => x.name).join(' '), how: 'together' });
      };
      setTimeout(end, 380);
      const praise = t.chord ? `מעולה! בניתם {${t.chord}}.` : t.mode === 'seq' ? 'מעולה! ניגנתם את כל הצלילים.' : 'מעולה!';
      fb.className = 'k-fb good';
      fb.innerHTML = rich(praise);
      const foot = stage.querySelector('.foot');
      if (foot) {
        foot.outerHTML = tryFoot(true, 'הבא');
        const neu = stage.querySelector('.foot');
        neu.querySelectorAll('[data-act="next"]').forEach((b) => { b.onclick = nextStep; });
        neu.querySelectorAll('[data-act="back"]').forEach((b) => { b.onclick = prevStep; });
      }
    }
    const host = stage.querySelector('.k-kb-host');
    host.appendChild(kb);
    const show = targets.map((x) => x.midi);
    if (t.mark) show.push(M.midi(t.mark));
    kb.place(show);
    requestAnimationFrame(() => kb.place(show));
    if (t.mode === 'seq' && targets.length) {
      const letter = M.keyName(targets[0].midi).letter;
      host.insertAdjacentHTML('afterend', tryLegend(letter));
    }
  }

  function quizState() {
    if (L.q && L.q.i === L.i) return L.q;
    const q = L.lesson.quiz[L.i];
    const order = K.shuffleOrder(q.opts.length, Math.random);
    L.q = { i: L.i, order, tries: 0, done: false, wrong: [] };
    return L.q;
  }
  function quizHTML() {
    const q = L.lesson.quiz[L.i];
    const qs = quizState();
    return `<div class="task"><p class="step">חידון · ${L.i + 1} מתוך ${L.lesson.quiz.length}</p>
      <h1 tabindex="-1" data-focus>${rich(q.q)}</h1>
      ${q.play ? `<button type="button" class="replay" data-act="replay" aria-pressed="false">${SVG.play}<span>שמעו שוב</span></button>` : ''}
      <div class="ql" role="group" aria-label="תשובות">${qs.order.map((oi) =>
        `<button type="button" class="qa" data-o="${oi}">${rich(q.opts[oi])}</button>`).join('')}</div>
      <div class="k-qfb" role="status" aria-live="polite"></div></div>
      <div class="foot" hidden><button type="button" class="big" data-act="next">${L.i === L.lesson.quiz.length - 1 ? 'לסיום' : 'הבא'}${SVG.arrowL}</button></div>`;
  }
  function bindQuiz(stage) {
    const q = L.lesson.quiz[L.i];
    const qs = quizState();
    const fb = stage.querySelector('.k-qfb');
    const foot = stage.querySelector('.foot');
    const nb = stage.querySelector('[data-act="next"]');
    const rp = stage.querySelector('[data-act="replay"]');
    if (rp) {
      rp.onclick = () => playSpec(q.play, rp);
      setTimeout(() => { if (L && L.phase === 'quiz' && L.q === qs && !qs.done) playSpec(q.play, rp); }, 350);
    }
    stage.querySelectorAll('.qa').forEach((b) => {
      b.onclick = () => {
        if (qs.done) return;
        const oi = +b.dataset.o;
        const ok = oi === q.a;
        const A = audio();
        if (A) { A.setMute(!!st().mute); A.unlock(); }
        const r = K.answerQuiz(st(), qs.tries, ok);
        qs.tries = r.tries; qs.done = r.done;
        L.firstOk += r.firstOk; L.quizPts += r.pts;
        if (r.done) resolved();
        else saveResume();
        if (r.recorded) save();
        if (ok) {
          b.classList.add('ok');
          if (A) A.ding();
          fb.className = 'k-qfb'; fb.textContent = r.firstOk ? 'נכון!' : 'נכון! כל הכבוד שניסיתם שוב.';
          lockOpts();
        } else {
          qs.wrong.push(oi);
          b.classList.add('bad'); b.disabled = true;
          if (A) A.wrong();
          if (!r.done) {
            fb.textContent = q.play ? 'כמעט! תקשיבו שוב ונסו עוד פעם.' : 'כמעט! נסו עוד פעם.';
            return;
          }
          const right = stage.querySelector(`.qa[data-o="${q.a}"]`);
          if (right) right.classList.add('ok');
          fb.innerHTML = 'לא נורא! התשובה היא: ' + rich(q.opts[q.a]) + (q.why ? '. ' + rich(q.why) : '.');
          lockOpts();
        }
      };
    });
    function lockOpts() {
      stage.querySelectorAll('.qa').forEach((x) => { x.disabled = true; });
      if (foot) foot.hidden = false;
      if (nb) nb.focus({ preventScroll: true });
    }
    function resolved() {
      if (L.i === L.lesson.quiz.length - 1) commit();
      else saveResume();
    }
  }

  function commit() {
    const res = K.commitLesson(st(), LESSONS, L);
    if (!res) return;
    const sync = hp().sync;
    if (sync && sync.onAdd) sync.onAdd(res.delta.id, res.delta.r, res.delta.t);
    save();
    clearResume();
  }
  function finish() {
    commit();
    L.phase = 'done'; L.i = 0;
    renderLesson();
    const A = audio();
    if (A) { A.setMute(!!st().mute); A.levelUp(); }
  }
  function followingLesson() {
    const s = st();
    const i = K.nextIndex(s, LESSONS);
    if (i != null) return LESSONS[i];
    return openSide();
  }
  function doneHTML() {
    const r = L.result || { stars: 1, bonus: 0, unlockedNext: null };
    const titles = { 3: 'מושלם!', 2: 'כל הכבוד!', 1: 'סיימתם את השיעור!' };
    const sub = { 3: 'עניתם נכון על הכול כבר בפעם הראשונה.', 2: 'עוד קצת תרגול, והתשובות יתיישבו.', 1: 'כל פעם שמתרגלים, האוזן מתחזקת.' };
    const next = followingLesson();
    const side = next && next.side;
    const label = !next ? 'למסלול' : side ? 'לשיעור החדש' : 'לשיעור הבא';
    const act = next ? 'nextlesson' : 'home';
    return `<div class="task"><h1 tabindex="-1" data-focus>${titles[r.stars] || titles[1]}</h1><p class="body">${esc(sub[r.stars] || sub[1])}</p>
      <p class="body">${L.firstOk} מתוך ${L.lesson.quiz.length} נכונות בפעם הראשונה.</p></div>
      <div class="foot"><button type="button" class="big" data-act="${act}">${label}${SVG.arrowL}</button><button type="button" class="quiet" data-act="again">עוד פעם</button></div>`;
  }

  function bindStage(stage) {
    stage.querySelectorAll('[data-act="next"]').forEach((b) => { b.onclick = nextStep; });
    stage.querySelectorAll('[data-act="back"]').forEach((b) => { b.onclick = prevStep; });
    if (L.phase === 'hear') {
      stage.querySelectorAll('[data-snd]').forEach((b) => {
        b.onclick = () => {
          const i = +b.dataset.snd;
          const h = L.lesson.hear[i];
          L.heard[i] = true;
          b.classList.add('on');
          if (!b.querySelector('.heard')) b.insertAdjacentHTML('beforeend', '<span class="heard">שמעתם</span>');
          const bars = stage.querySelectorAll('.k-bar');
          playSpec(h.play, b, h.grid ? (ev) => { bars.forEach((x) => x.classList.toggle('now', +x.dataset.bar === ev)); } : null);
        };
      });
    }
    if (L.phase === 'try') mountTry(stage);
    if (L.phase === 'quiz') bindQuiz(stage);
    if (L.phase === 'done') {
      const nl = stage.querySelector('[data-act="nextlesson"]');
      if (nl) nl.onclick = () => { const n = followingLesson(); if (n) KU.open(idxOf(n.id)); };
      const home = stage.querySelector('[data-act="home"]');
      if (home) home.onclick = exitLesson;
      const again = stage.querySelector('[data-act="again"]');
      if (again) again.onclick = () => KU.open(L.idx);
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && L && document.body.classList.contains('in-lesson')) exitLesson();
  });

  KU.openSettings = function () {
    if (window.HPGame && HPGame.route) HPGame.route('settings');
    else syncMute();
  };
  function syncMute() {
    const b = $('setMute');
    if (!b || !hp()) return;
    const mute = !!st().mute;
    b.textContent = mute ? 'הצלילים כבויים' : 'הצלילים דולקים';
    b.setAttribute('aria-pressed', mute ? 'true' : 'false');
  }
  const setMute = $('setMute');
  if (setMute) setMute.onclick = () => {
    st().mute = !st().mute;
    if (audio()) audio().setMute(st().mute);
    save();
    syncMute();
  };
  const openProg = $('openProgress');
  if (openProg) openProg.onclick = () => { if (window.HPGame) HPGame.route('progress'); };

  /* The restore link still marks the first N book lessons. The toast names the
     last of those that sits on the path, in path order. */
  function restoredPathEnd(n) {
    let end = 0;
    const count = Math.min(n, LESSONS.length);
    for (let i = 0; i < count; i++) {
      const shown = K.lessonDisplayNumber(LESSONS, LESSONS[i]);
      if (shown != null && shown > end) end = shown;
    }
    return end;
  }
  const restoreHash = location.hash;
  KU.applyRestore = function (hash) {
    const n = K.parseRestore(hash, LESSONS);
    if (n == null) return false;
    const deltas = K.restoreUpTo(st(), LESSONS, n);
    queue(deltas);
    try { const r = JSON.parse(localStorage.getItem(K.RESUME_KEY)); if (r && LESSONS.findIndex((l) => l.id === r.id) < n) localStorage.removeItem(K.RESUME_KEY); } catch (e) {}
    try { history.replaceState({ hp: 1, screen: 'home' }, '', location.pathname + location.search + '#home'); } catch (e) { location.hash = '#home'; }
    if (window.HPGame && HPGame.route) HPGame.route('home'); else KU.renderHome();
    KU.refresh();
    toast('ההתקדמות שוחזרה: שיעורים 1 עד ' + restoredPathEnd(n) + ' מסומנים כגמורים');
    return true;
  };
  if (K.RESTORE_RE.test(restoreHash)) {
    const run = () => setTimeout(() => KU.applyRestore(restoreHash), 0);
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
  }

  KU._test = {
    rich, prettyTok, sayParts, tryFoot, afterTry, tryWindow,
    setMark(on) {
      view.mark = !!on;
      document.body.classList.toggle('is-mark', view.mark);
      if (window.HPGame && HPGame.syncShell) HPGame.syncShell();
    },
  };
})();
