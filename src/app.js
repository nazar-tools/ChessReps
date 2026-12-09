/* Lines: opening trainer. Views, spaced repetition, board and trainer. */
{
  'use strict';
  const Chess = window.Chess;
  const app = document.getElementById('app');
  const tabs = document.getElementById('tabs');
  const trainerEl = document.getElementById('trainer');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
  const fenKey = (f) => f.split(' ').slice(0, 4).join(' ');
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const sideName = (c) => (c === 'w' ? 'White' : 'Black');
  const moveLabel = (p) => (p.color === 'w' ? `${p.num}.` : `${p.num}...`) + p.san + (p.glyph || '');

  const ICON = {
    close: 'M6 6l12 12M18 6L6 18',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
    flip: 'M7 20V4M7 4L4 7M7 4l3 3M17 4v16m0 0l-3-3m3 3l3-3',
    restart: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4',
    left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    book: 'M4 19V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14',
    chart: 'M4 21V11M10 21V4M16 21v-7M2 21h20',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 13.5l1.8 1.4-2 3.4-2.1-.8a7 7 0 0 1-1.9 1.1L14.5 21h-4l-.4-2.4a7 7 0 0 1-1.9-1.1l-2.1.8-2-3.4L5 13.5a7 7 0 0 1 0-3L3.2 9.1l2-3.4 2.1.8a7 7 0 0 1 1.9-1.1L10.5 3h4l.4 2.4a7 7 0 0 1 1.9 1.1l2.1-.8 2 3.4L19 10.5a7 7 0 0 1 0 3z',
    flame: 'M12 22c4 0 7-2.7 7-6.8 0-3.6-2.4-5.6-4-8.2-.5 2-1.5 3-2.6 3.4C12.8 7 11.6 4.2 9 2c.3 3.6-1.6 5.6-3 7.4C4.9 10.9 5 12.4 5 15.2 5 19.3 8 22 12 22z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.2 9 2.2 12 0v-5',
    repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    play: 'M7 4l13 8-13 8z',
  };
  const icon = (n, size) => `<svg class="i" viewBox="0 0 24 24"${size ? ` style="width:${size}px;height:${size}px"` : ''} aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  function buildCourse(raw) {
    const course = Object.assign({}, raw, { sections: [], lines: [], byId: {}, altIndex: new Map() });
    course.startSans = Chess.parsePgn(raw.moves || '').moves.map((m) => Chess.normalizeSan(m.san));
    course.startPlies = course.startSans.length;
    raw.sections.forEach((s) => {
      const sec = Object.assign({}, s, { lines: [], course });
      s.lines.forEach((l) => {
        const { intro, moves } = Chess.parsePgn(l.pgn);
        const c = new Chess();
        const plies = [];
        for (const mv of moves) {
          const fenBefore = c.fen();
          const m = c.move(mv.san);
          if (!m) { console.error('Illegal move in line', l.id, mv.san); break; }
          plies.push({
            san: m.san, glyph: (mv.san.match(/[!?]+$/) || [''])[0], comment: mv.comment || '',
            color: m.color, from: m.fromSq, to: m.toSq, fenBefore, fenAfter: c.fen(),
            num: parseInt(fenBefore.split(' ')[5], 10), capture: m.san.includes('x'),
          });
        }
        const line = Object.assign({}, l, { intro, plies, section: sec, course });
        sec.lines.push(line);
        course.lines.push(line);
        course.byId[l.id] = line;
        plies.forEach((p) => {
          if (p.color !== course.side) return;
          const key = fenKey(p.fenBefore);
          if (!course.altIndex.has(key)) course.altIndex.set(key, new Map());
          const bySan = course.altIndex.get(key);
          if (!bySan.has(p.san)) bySan.set(p.san, []);
          bySan.get(p.san).push(line.id);
        });
      });
      course.sections.push(sec);
    });
    course.lines.forEach((line) => {
      let best = 0;
      course.lines.forEach((o) => {
        if (o === line) return;
        let k = 0;
        while (k < line.plies.length && k < o.plies.length && line.plies[k].san === o.plies[k].san) k++;
        best = Math.max(best, k);
      });
      line.branch = best;
    });
    return course;
  }
  const COURSES = (window.LINES_COURSES || []).map(buildCourse);
  const COURSE = Object.fromEntries(COURSES.map((c) => [c.id, c]));
  const ALL = COURSES.flatMap((c) => c.lines);
  const LINE = Object.fromEntries(ALL.map((l) => [l.id, l]));

  const KEY = 'lines.v1';
  const DEFAULTS = { board: 'brown', coords: true, sound: true, haptics: true, speed: 'normal', newPerDay: 2, goal: 10, notes: true };
  function normalize(s) {
    s = s && typeof s === 'object' ? s : {};
    return {
      v: 1,
      progress: s.progress && typeof s.progress === 'object' ? s.progress : {},
      activity: s.activity && typeof s.activity === 'object' ? s.activity : {},
      // skipStart was dropped in v1.1; undefined keeps it out of the saved JSON.
      settings: Object.assign({}, DEFAULTS, s.settings || {}, { skipStart: undefined }),
      drill: Object.assign({ best: 0 }, s.drill || {}),
    };
  }
  function load() {
    try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return normalize({}); }
  }
  let state = load();
  let storageOk = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; } catch (e) { storageOk = false; }
  }
  const S = () => state.settings;

  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120, 240];
  const MAX_LV = INTERVALS.length - 1;
  const MASTER_LV = 5; // a 30-day interval or longer
  const prog = (id) => state.progress[id];
  function status(line) {
    const p = prog(line.id);
    const t = today();
    if (!p) return { key: 'new', text: 'New' };
    if (p.due <= t) return { key: 'due', text: 'Due' };
    const d = diffDays(t, p.due);
    return { key: p.level >= MASTER_LV ? 'mastered' : 'scheduled', text: d === 1 ? 'Tomorrow' : `In ${d} days` };
  }
  function logActivity(add) {
    const t = today();
    const a = state.activity[t] || (state.activity[t] = { reps: 0, clean: 0, learned: 0, mistakes: 0, sec: 0 });
    for (const k in add) a[k] = (a[k] || 0) + add[k];
  }
  // kind: recall (first run after learning), review (scheduled), retry (second go in a session), extra (not due)
  function grade(line, kind, mistakes, hints, sec) {
    const t = today();
    const clean = mistakes === 0 && hints === 0;
    logActivity({ reps: 1, clean: clean ? 1 : 0, mistakes, sec: Math.min(sec, 900), learned: kind === 'recall' ? 1 : 0 });
    let p = prog(line.id);
    if (kind === 'extra' && p) { save(); return p; }
    if (!p) p = state.progress[line.id] = { level: 0, due: t, reps: 0, lapses: 0, clean: 0, learned: t, last: t };
    if (kind === 'recall') p.level = clean ? 1 : 0;
    else if (kind === 'retry') { if (clean) p.level = Math.max(p.level, 1); }
    else if (clean) p.level = Math.min(MAX_LV, p.level + 1);
    else if (mistakes + hints <= 1) p.level = Math.max(1, p.level - 1);
    else { p.level = 0; p.lapses++; }
    p.due = addDays(t, INTERVALS[p.level]);
    p.reps++; p.last = t; if (clean) p.clean++;
    save();
    return p;
  }
  function dueLines(course) {
    const t = today();
    return (course ? course.lines : ALL).filter((l) => prog(l.id) && prog(l.id).due <= t)
      .sort((a, b) => prog(a.id).due.localeCompare(prog(b.id).due) || prog(a.id).level - prog(b.id).level);
  }
  const newLines = (course) => (course ? course.lines : ALL).filter((l) => !prog(l.id));
  function dailyQueue() {
    const learnedToday = (state.activity[today()] || {}).learned || 0;
    const nNew = Math.max(0, S().newPerDay - learnedToday);
    return dueLines().map((line) => ({ line, kind: 'review' }))
      .concat(newLines().slice(0, nNew).map((line) => ({ line, kind: 'learn' })));
  }
  function streakDays() {
    let d = today();
    if (!(state.activity[d] && state.activity[d].reps)) d = addDays(d, -1);
    let n = 0;
    while (state.activity[d] && state.activity[d].reps) { n++; d = addDays(d, -1); }
    return n;
  }
  function forecast(days) {
    const t = today();
    const out = [];
    for (let i = 0; i < days; i++) out.push({ day: addDays(t, i), n: 0 });
    Object.values(state.progress).forEach((p) => {
      const i = Math.max(0, diffDays(t, p.due));
      if (i < days) out[i].n++;
    });
    return out;
  }

  let actx = null, noiseBuf = null;
  function audio() {
    if (!S().sound) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.2, actx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * 0.012));
      }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function knock(freq, vol, when) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (when || 0);
    const src = a.createBufferSource(); src.buffer = noiseBuf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2.5;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
  }
  function tone(freq, dur, vol, when, type) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (when || 0);
    const o = a.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    move: () => knock(1500, 1.2),
    capture: () => { knock(900, 1.4); knock(1300, 0.8, 0.05); },
    bad: () => { tone(196, 0.22, 0.12, 0, 'triangle'); tone(147, 0.3, 0.1, 0.09, 'triangle'); },
    done: () => { tone(659, 0.18, 0.08); tone(880, 0.22, 0.08, 0.1); tone(1319, 0.3, 0.06, 0.2); },
  };
  const buzz = () => { if (S().haptics && navigator.vibrate) navigator.vibrate([25, 40, 25]); };

  function miniBoard(fen, orient, last) {
    const c = new Chess(fen);
    const lastSq = last ? [last.from, last.to] : [];
    let html = '';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const f = orient === 'b' ? 7 - col : col;
        const r = orient === 'b' ? row : 7 - row;
        const s = r * 8 + f;
        const p = c.board[s];
        const nm = Chess.squareName(s);
        html += `<span class="${(f + r) % 2 === 0 ? 'd' : ''}${lastSq.includes(nm) ? ' lm' : ''}">${p ? `<i class="p-${p.c}${p.t}"></i>` : ''}</span>`;
      }
    }
    return `<div class="mb" aria-hidden="true">${html}</div>`;
  }
  // The position where a line parts from its closest sibling, for previews.
  function previewOf(line) {
    if (line.branch <= 0) return { fen: Chess.START_FEN };
    const p = line.plies[line.branch - 1];
    return { fen: p.fenAfter, last: p };
  }

  class Board {
    constructor(el, onMove, onChange) {
      this.el = el;
      this.onMove = onMove;
      this.onChange = onChange;
      el.className = 'board';
      el.innerHTML = '<div class="coords"></div><svg class="arrows" viewBox="0 0 800 800"><defs></defs><g></g></svg>';
      this.svg = el.querySelector('svg');
      this.coordsEl = el.firstChild;
      this.pieces = new Map();
      this.orientation = 'w';
      this.movable = null;
      this.sel = -1; this.dests = []; this.hint = -1; this.arrows = [];
      this.chess = new Chess();
      this.last = null;
      this.drag = null;
      el.addEventListener('pointerdown', (e) => this.down(e));
      el.addEventListener('pointermove', (e) => this.moveEvt(e));
      el.addEventListener('pointerup', (e) => this.up(e));
      el.addEventListener('pointercancel', () => this.cancelDrag());
      el.addEventListener('contextmenu', (e) => e.preventDefault());
      this.renderCoords();
    }
    xy(s) {
      const f = Chess.fileOf(s), r = Chess.rankOf(s);
      return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r];
    }
    place(elm, s, instant) {
      const [x, y] = this.xy(s);
      if (instant) elm.classList.add('anim-off');
      elm.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
      if (instant) requestAnimationFrame(() => requestAnimationFrame(() => elm.classList.remove('anim-off')));
    }
    setOrientation(o) {
      if (o === this.orientation) return;
      this.orientation = o;
      this.pieces.forEach((elm, s) => this.place(elm, s, true));
      this.renderCoords();
      this.draw();
      this.onChange();
    }
    flip() { this.setOrientation(this.orientation === 'w' ? 'b' : 'w'); }
    renderCoords() {
      if (!S().coords) { this.coordsEl.innerHTML = ''; return; }
      let h = '';
      for (let i = 0; i < 8; i++) {
        const rank = this.orientation === 'w' ? 7 - i : i;
        const fileSq = this.orientation === 'w' ? 0 : 7;
        const dark = (fileSq + rank) % 2 === 0;
        h += `<span class="co ${dark ? 'l' : 'd'}" style="left:1.2%;top:${i * 12.5 + 0.8}%">${rank + 1}</span>`;
        const file = this.orientation === 'w' ? i : 7 - i;
        const rankSq = this.orientation === 'w' ? 0 : 7;
        const dk = (file + rankSq) % 2 === 0;
        h += `<span class="co ${dk ? 'l' : 'd'}" style="left:${i * 12.5 + 10}%;top:${100 - 3.6}%">${'abcdefgh'[file]}</span>`;
      }
      this.coordsEl.innerHTML = h;
    }
    // fen: position to show. anim: {from,to} to slide. last: {from,to} to highlight.
    set(fen, opts) {
      opts = opts || {};
      this.chess = new Chess(fen);
      this.last = opts.last === undefined ? (opts.anim || null) : opts.last;
      this.sel = -1; this.dests = []; this.hint = -1;
      const a = opts.anim;
      if (a) {
        const from = Chess.parseSquare(a.from), to = Chess.parseSquare(a.to);
        const elm = this.pieces.get(from);
        if (elm) {
          const victim = this.pieces.get(to);
          if (victim) victim.remove();
          this.pieces.delete(from);
          this.pieces.set(to, elm);
          this.place(elm, to, opts.instant);
          const pc = this.chess.board[to];
          // Castling: slide the rook too.
          if (pc && pc.t === 'k' && Math.abs(Chess.fileOf(to) - Chess.fileOf(from)) === 2) {
            const r = Chess.rankOf(to) * 8;
            const [rf, rt] = Chess.fileOf(to) === 6 ? [r + 7, r + 5] : [r, r + 3];
            const rook = this.pieces.get(rf);
            if (rook) { this.pieces.delete(rf); this.pieces.set(rt, rook); this.place(rook, rt); }
          }
        }
      }
      // Reconcile with the position (captures, en passant, promotion, undo).
      for (let s = 0; s < 64; s++) {
        const p = this.chess.board[s];
        const want = p ? p.c + p.t : null;
        const have = this.pieces.get(s);
        if (!want && have) { have.remove(); this.pieces.delete(s); }
        else if (want && !have) {
          const elm = document.createElement('div');
          elm.className = `pc p-${want}`; elm.dataset.p = want;
          this.el.appendChild(elm);
          this.pieces.set(s, elm);
          this.place(elm, s, true);
        } else if (want && have && have.dataset.p !== want) {
          have.className = `pc p-${want}`; have.dataset.p = want;
        }
      }
      this.draw();
      this.onChange();
    }
    setMovable(color) { this.movable = color; if (!color) { this.sel = -1; this.dests = []; this.draw(); } }
    setArrows(list) { this.arrows = list || []; this.drawArrows(); }
    setHint(sq) { this.hint = sq ? Chess.parseSquare(sq) : -1; this.draw(); }
    flash(sq, cls) {
      const d = document.createElement('div');
      d.className = 'hl ' + cls;
      const [x, y] = this.xy(Chess.parseSquare(sq));
      d.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
      this.el.appendChild(d);
      setTimeout(() => d.remove(), 900);
    }
    draw() {
      this.el.querySelectorAll('.hl.st').forEach((n) => n.remove());
      const add = (s, cls) => {
        const d = document.createElement('div');
        d.className = 'hl st ' + cls;
        const [x, y] = this.xy(s);
        d.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
        this.el.insertBefore(d, this.svg);
      };
      if (this.last) { add(Chess.parseSquare(this.last.from), 'last'); add(Chess.parseSquare(this.last.to), 'last'); }
      if (this.chess.inCheck()) add(this.chess.kingSquare(this.chess.turn), 'check');
      if (this.sel >= 0) add(this.sel, 'sel');
      this.dests.forEach((s) => add(s, 'dest' + (this.chess.board[s] ? ' occ' : '')));
      if (this.hint >= 0) add(this.hint, 'hint');
      this.drawArrows();
    }
    drawArrows() {
      const colors = { green: '#15781b', amber: '#e68f00', red: '#b72d2d', blue: '#2a6fd6' };
      const defs = Object.entries(colors).map(([k, c]) => `<marker id="ah-${k}" orient="auto" markerWidth="4" markerHeight="8" refX="2.05" refY="2.01"><path d="M0,0 V4 L3,2 Z" fill="${c}"/></marker>`).join('');
      const g = this.arrows.map((a) => {
        const [x1, y1] = this.xy(Chess.parseSquare(a.from)).map((v) => v * 100 + 50);
        const [x2, y2] = this.xy(Chess.parseSquare(a.to)).map((v) => v * 100 + 50);
        const len = Math.hypot(x2 - x1, y2 - y1);
        const k = (len - 30) / len;
        const c = a.color || 'green';
        return `<line x1="${x1}" y1="${y1}" x2="${x1 + (x2 - x1) * k}" y2="${y1 + (y2 - y1) * k}" stroke="${colors[c]}" stroke-width="15.6" stroke-linecap="round" opacity=".85" marker-end="url(#ah-${c})"/>`;
      }).join('');
      this.svg.innerHTML = `<defs>${defs}</defs><g>${g}</g>`;
    }
    sqAt(e) {
      const r = this.el.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * 8);
      const y = Math.floor(((e.clientY - r.top) / r.height) * 8);
      if (x < 0 || x > 7 || y < 0 || y > 7) return -1;
      return this.orientation === 'w' ? (7 - y) * 8 + x : y * 8 + (7 - x);
    }
    select(s) {
      this.sel = s;
      this.dests = s >= 0 ? this.chess.moves({ square: s }).map((m) => m.to) : [];
      this.draw();
    }
    down(e) {
      if (!this.movable || this.promoting) return;
      if (e.button !== undefined && e.button !== 0) return;
      const s = this.sqAt(e);
      if (s < 0) return;
      const p = this.chess.board[s];
      const own = p && p.c === this.movable && p.c === this.chess.turn;
      if (this.sel >= 0 && this.dests.includes(s) && !own) { e.preventDefault(); this.attempt(this.sel, s, false); return; }
      if (own) {
        e.preventDefault();
        const again = this.sel === s;
        this.select(s);
        this.drag = { s, elm: this.pieces.get(s), x0: e.clientX, y0: e.clientY, moved: false, again };
        this.el.setPointerCapture(e.pointerId);
      } else this.select(-1);
    }
    moveEvt(e) {
      const d = this.drag;
      if (!d || !d.elm) return;
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 5) return;
      d.moved = true;
      const r = this.el.getBoundingClientRect();
      const sz = r.width / 8;
      d.elm.classList.add('drag');
      d.elm.style.transform = `translate(${e.clientX - r.left - sz / 2}px, ${e.clientY - r.top - sz / 2}px)`;
    }
    up(e) {
      const d = this.drag;
      if (!d) return;
      this.drag = null;
      if (!d.moved) { if (d.again) this.select(-1); return; }
      d.elm.classList.remove('drag');
      const t = this.sqAt(e);
      if (t >= 0 && t !== d.s && this.dests.includes(t)) this.attempt(d.s, t, true);
      else this.place(d.elm, d.s, true);
    }
    cancelDrag() {
      if (this.drag && this.drag.elm) { this.drag.elm.classList.remove('drag'); this.place(this.drag.elm, this.drag.s, true); }
      this.drag = null;
    }
    attempt(from, to, dragged) {
      const p = this.chess.board[from];
      const promo = p.t === 'p' && (Chess.rankOf(to) === 7 || Chess.rankOf(to) === 0);
      const go = (promotion) => {
        this.select(-1);
        const ok = this.onMove({ from: Chess.squareName(from), to: Chess.squareName(to), promotion, dragged });
        if (!ok) { const elm = this.pieces.get(from); if (elm) this.place(elm, from, true); }
      };
      if (!promo) return go();
      this.promoting = true;
      const box = document.createElement('div');
      box.className = 'promo';
      box.innerHTML = `<div>${'qrbn'.split('').map((t) => `<button aria-label="${{ q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }[t]}" class="p-${p.c}${t}" data-t="${t}"></button>`).join('')}</div>`;
      box.addEventListener('click', (ev) => {
        const b = ev.target.closest('button');
        box.remove(); this.promoting = false;
        if (b) go(b.dataset.t); else { const elm = this.pieces.get(from); if (elm) this.place(elm, from, true); this.select(-1); }
      });
      this.el.appendChild(box);
    }
  }

  // Trainer state. token is bumped whenever a line starts or the trainer closes, so pending timeouts can tell they are stale.
  const T = { session: null, item: null, line: null, ply: 0, mistakes: 0, hints: 0, plyFails: 0, hintStage: 0, view: null, done: false, busy: false, token: 0, lineStart: 0, msg: null, result: null };
  const speedMs = () => ({ fast: 250, normal: 550, slow: 1000 }[S().speed] || 550);

  trainerEl.innerHTML = `
    <div class="t-bar">
      <button class="ib" data-t="close" aria-label="Close trainer">${icon('close')}</button>
      <div class="t-title"><b id="tTitle"></b><span id="tSub"></span></div>
      <div class="t-count num" id="tCount"></div>
    </div>
    <div class="t-prog"><i id="tProg" style="width:0"></i></div>
    <div class="t-main">
      <div class="t-board"><div class="mat" id="matTop" role="img"></div><div id="board"></div><div class="mat" id="matBot" role="img"></div></div>
      <div class="t-panel">
        <div class="prompt" id="tPrompt" aria-live="polite"><span class="dot"></span><div><div id="tMain"></div><div class="sub" id="tSubP"></div></div></div>
        <div id="tBody"></div>
        <div class="moves" id="tMoves"></div>
        <div class="keys"><kbd>←</kbd> <kbd>→</kbd> step through a finished line · <kbd>H</kbd> hint · <kbd>F</kbd> flip · <kbd>Enter</kbd> next · <kbd>Esc</kbd> close</div>
      </div>
    </div>
    <div class="t-acts">
      <button class="ib" data-t="hint" id="bHint">${icon('bulb')}<span>Hint</span></button>
      <button class="ib" data-t="back" id="bBack">${icon('left')}<span>Back</span></button>
      <button class="ib" data-t="fwd" id="bFwd">${icon('right')}<span>Forward</span></button>
      <button class="ib" data-t="flip">${icon('flip')}<span>Flip</span></button>
      <button class="ib" data-t="restart">${icon('restart')}<span>Restart</span></button>
    </div>`;
  const $t = (id) => document.getElementById(id);
  const board = new Board($t('board'), (mv) => onUserMove(mv), () => renderMaterial());

  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const START_COUNT = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const PIECE_NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };

  // Captured pieces beside each side, as chess.com shows them. The balance is counted from what is
  // on the board, so a promotion counts too; only the trainee's row gets the +N / -N.
  function renderMaterial() {
    const count = { w: {}, b: {} };
    let balance = 0;
    for (const p of board.chess.board) {
      if (!p || p.t === 'k') continue;
      count[p.c][p.t] = (count[p.c][p.t] || 0) + 1;
      balance += (p.c === 'w' ? 1 : -1) * VALUE[p.t];
    }
    const me = T.line.course.side;
    const row = (el, color) => {
      const them = color === 'w' ? 'b' : 'w';
      const taken = 'pnbrq'.split('').map((t) => [t, Math.max(0, START_COUNT[t] - (count[them][t] || 0))]).filter(([, n]) => n);
      const diff = color === 'w' ? balance : -balance;
      const score = color === me && diff ? `<b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${diff}</b>` : '';
      el.innerHTML = taken.map(([t, n]) => `<span class="grp">${`<i class="p-${them}${t}"></i>`.repeat(n)}</span>`).join('') + score;
      el.setAttribute('aria-label', `${sideName(color)} has taken ${taken.length ? taken.map(([t, n]) => plural(n, PIECE_NAME[t])).join(', ') : 'nothing'}` +
        (score ? `, ${diff > 0 ? 'up' : 'down'} ${Math.abs(diff)}` : ''));
    };
    row($t('matBot'), board.orientation);
    row($t('matTop'), board.orientation === 'w' ? 'b' : 'w');
  }

  function openTrainer() {
    trainerEl.hidden = false;
    document.body.style.overflow = 'hidden';
    board.renderCoords();
  }
  function closeTrainer() {
    T.token++;
    T.session = null;
    trainerEl.hidden = true;
    document.body.style.overflow = '';
    route();
  }

  function startSession(items, title) {
    if (!items.length) { toast('Nothing to train here yet.'); return; }
    T.session = { items: items.slice(), idx: 0, title, results: [], started: Date.now(), retried: new Set(), streak: 0 };
    openTrainer();
    startItem();
  }
  function drillItem(course, exclude) {
    const pool = course.lines.filter((l) => prog(l.id) && l.id !== exclude);
    const all = pool.length ? pool : course.lines.filter((l) => prog(l.id));
    return { line: all[Math.floor(Math.random() * all.length)], kind: 'drill' };
  }
  function startItem() {
    const s = T.session;
    const item = s.items[s.idx];
    T.token++;
    Object.assign(T, { item, line: item.line, ply: 0, mistakes: 0, hints: 0, plyFails: 0, hintStage: 0, view: null, done: false, busy: false, lineStart: Date.now(), msg: null, result: null });
    const L = item.line;
    board.setOrientation(L.course.side);
    board.setArrows([]);
    board.set(Chess.START_FEN, { last: null });
    if (item.kind === 'study') { T.view = 0; T.done = true; board.setMovable(null); render(); showView(); return; }
    render();
    step();
  }
  function isUserPly(p) { return p.color === T.line.course.side; }
  function knownElsewhere(p) {
    const ids = T.line.course.altIndex.get(fenKey(p.fenBefore));
    const list = ids && ids.get(p.san);
    return !!(list && list.some((id) => id !== T.line.id && prog(id)));
  }
  function step() {
    const L = T.line;
    if (T.ply >= L.plies.length) return complete();
    const p = L.plies[T.ply];
    if (!isUserPly(p)) {
      T.busy = true;
      board.setMovable(null);
      setPrompt('', `${sideName(p.color)} to move`, '');
      const tok = T.token;
      setTimeout(() => {
        if (tok !== T.token) return;
        playPly(p, true);
        T.ply++;
        T.busy = false;
        render();
        step();
      }, T.ply === 0 ? 350 : speedMs());
      return;
    }
    T.busy = false; T.plyFails = 0; T.hintStage = 0;
    board.setMovable(L.course.side);
    const who = `Find ${sideName(p.color)}'s ${ordinal(p.num)} move`;
    if (T.item.kind === 'learn' && !knownElsewhere(p)) {
      setPrompt('you', `Play ${moveLabel(p)}`, 'New move: follow the arrow');
      board.setArrows([{ from: p.from, to: p.to, color: 'green' }]);
    } else if (T.item.kind === 'learn') {
      setPrompt('you', 'Your move', 'You know this one from another line');
    } else {
      setPrompt('you', 'Your move', who);
    }
    renderActs();
  }
  function playPly(p, animate) {
    board.set(p.fenAfter, { anim: { from: p.from, to: p.to }, instant: !animate });
    (p.capture ? sfx.capture : sfx.move)();
    T.msg = p.comment && (T.item.kind === 'learn' || S().notes || T.item.kind === 'study') ? p : T.msg;
  }
  function onUserMove(mv) {
    if (!T.session || T.busy || T.done || T.view !== null) return false;
    const L = T.line;
    const p = L.plies[T.ply];
    if (!p || !isUserPly(p)) return false;
    const c = new Chess(p.fenBefore);
    const m = c.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
    if (!m) return false;
    if (m.san === p.san) {
      board.setArrows([]);
      playPly(p, !mv.dragged);
      board.flash(p.to, 'good');
      T.ply++;
      T.busy = true;
      setPrompt('good', `${moveLabel(p)} is right`, '');
      render();
      const tok = T.token;
      setTimeout(() => { if (tok === T.token) step(); }, 120);
      return true;
    }
    // Wrong or alternative: show it briefly, then take it back.
    T.busy = true;
    board.set(c.fen(), { anim: { from: m.fromSq, to: m.toSq }, instant: mv.dragged });
    (m.san.includes('x') ? sfx.capture : sfx.move)();
    const tok = T.token;
    const prevLast = T.ply > 0 ? L.plies[T.ply - 1] : null;
    const revert = (after) => setTimeout(() => {
      if (tok !== T.token) return;
      board.set(p.fenBefore, { anim: { from: m.toSq, to: m.fromSq }, last: prevLast });
      T.busy = false;
      board.setMovable(L.course.side);
      if (after) after();
    }, 650);
    const alt = L.course.altIndex.get(fenKey(p.fenBefore));
    const altIds = alt && alt.get(m.san);
    if (altIds && !altIds.includes(L.id)) {
      const other = LINE[altIds[0]];
      setPrompt('alt', `${m.san} is in your course, not this line`, `It's your ${other.section.title} move. This line goes another way.`);
      board.flash(m.toSq, 'hint');
      revert();
      return true;
    }
    board.flash(m.toSq, 'bad');
    sfx.bad(); buzz();
    T.plyFails++;
    const graded = !['learn', 'study'].includes(T.item.kind);
    if (graded && T.plyFails === 1) T.mistakes++;
    if (T.item.kind === 'drill') {
      revert(() => { board.setArrows([{ from: p.from, to: p.to, color: 'green' }]); endDrill(); });
      setPrompt('bad', `${m.san} ends the streak`, `The line plays ${moveLabel(p)}`);
      return true;
    }
    if (T.plyFails >= 2 || T.item.kind === 'learn') {
      setPrompt('bad', `Not ${m.san}. Play ${moveLabel(p)}`, 'Follow the arrow');
      revert(() => board.setArrows([{ from: p.from, to: p.to, color: 'green' }]));
    } else {
      setPrompt('bad', `${m.san} is not the move here`, 'Try again');
      revert();
    }
    renderActs();
    return true;
  }
  function useHint() {
    if (!T.session || T.done || T.busy) return;
    const p = T.line.plies[T.ply];
    if (!p || !isUserPly(p) || T.item.kind === 'drill') return;
    if (T.hintStage === 0) {
      board.setHint(p.from);
      setPrompt('alt', 'Hint: move this piece', 'Tap Hint again to see the move');
      if (!['learn', 'study'].includes(T.item.kind)) T.hints++;
    } else {
      board.setArrows([{ from: p.from, to: p.to, color: 'amber' }]);
      setPrompt('alt', `Play ${moveLabel(p)}`, '');
    }
    T.hintStage++;
  }
  function complete() {
    T.done = true;
    T.busy = false;
    board.setMovable(null);
    board.setArrows([]);
    const s = T.session, item = T.item, L = T.line;
    const sec = (Date.now() - T.lineStart) / 1000;
    if (item.kind === 'learn') {
      setPrompt('good', 'Line learned', 'Now play it once from memory');
      T.result = { learn: true };
      s.items.splice(s.idx + 1, 0, { line: L, kind: 'recall' });
      sfx.done();
      render();
      return;
    }
    if (item.kind === 'drill') {
      s.streak++;
      state.drill.best = Math.max(state.drill.best || 0, s.streak);
      logActivity({ reps: 1, clean: 1, sec: Math.min(sec, 900) });
      save();
      setPrompt('good', `Streak ${s.streak}`, 'Next line coming');
      sfx.done();
      render();
      const tok = T.token;
      setTimeout(() => { if (tok !== T.token) return; s.items.push(drillItem(L.course, L.id)); s.idx++; startItem(); }, 900);
      return;
    }
    const p = grade(L, item.kind, T.mistakes, T.hints, sec);
    const clean = T.mistakes === 0 && T.hints === 0;
    s.results.push({ id: L.id, kind: item.kind, clean, mistakes: T.mistakes, hints: T.hints });
    if (!clean && ['review', 'recall'].includes(item.kind) && !s.retried.has(L.id)) {
      s.retried.add(L.id);
      s.items.push({ line: L, kind: 'retry' });
    }
    T.result = { clean, p };
    if (clean) sfx.done();
    setPrompt(clean ? 'good' : 'bad', clean ? 'Perfect line' : `${plural(T.mistakes, 'mistake')}${T.hints ? `, ${plural(T.hints, 'hint')}` : ''}`, '');
    render();
  }
  function endDrill() {
    const s = T.session;
    T.done = true;
    T.result = { drillEnd: true, streak: s.streak, best: state.drill.best || 0 };
    logActivity({ reps: 1, mistakes: 1 });
    save();
    render();
  }
  function next() {
    const s = T.session;
    if (!s) return;
    if (T.result && T.result.drillEnd) { closeTrainer(); return; }
    s.idx++;
    if (s.idx >= s.items.length) return finishSession();
    startItem();
  }
  function finishSession() {
    const s = T.session;
    const res = s.results;
    if (!res.length) { closeTrainer(); return; }
    const first = res.filter((r) => r.kind !== 'retry');
    const clean = first.filter((r) => r.clean).length;
    const learned = first.filter((r) => r.kind === 'recall').length;
    const mins = Math.max(1, Math.round((Date.now() - s.started) / 60000));
    closeTrainer();
    sheet(`<h2>${esc(s.title)} done</h2>
      <p class="muted">${plural(first.length, 'line')} trained in about ${plural(mins, 'minute')}${res.length > first.length ? `, plus ${plural(res.length - first.length, 'second try')}` : ''}.</p>
      <div class="kpis" style="margin-top:12px">
        <div><b class="num">${clean}/${first.length}</b><span>Perfect on first try</span></div>
        <div><b class="num">${learned}</b><span>New lines learned</span></div>
        <div><b class="num">${streakDays()}</b><span>Day streak</span></div>
        <div><b class="num">${dueLines().length}</b><span>Still due today</span></div>
      </div>
      <button class="btn primary wide" style="margin-top:16px" data-a="close-sheet">Done</button>`);
  }
  function restartLine() {
    if (!T.session) return;
    const s = T.session;
    if (T.result && T.result.drillEnd) { s.streak = 0; s.items = [drillItem(T.line.course)]; s.idx = 0; startItem(); return; }
    startItem();
  }
  function showView() {
    const L = T.line;
    const k = T.view;
    if (k === 0) board.set(Chess.START_FEN, { last: null });
    else { const p = L.plies[k - 1]; board.set(p.fenAfter, { last: p }); }
    const nextP = L.plies[k];
    board.setArrows(nextP && T.item.kind === 'study' ? [{ from: nextP.from, to: nextP.to, color: nextP.color === L.course.side ? 'green' : 'blue' }] : []);
    T.msg = k > 0 ? L.plies[k - 1] : null;
    if (T.item.kind === 'study') setPrompt(nextP ? (nextP.color === L.course.side ? 'you' : '') : 'good', nextP ? `Next: ${moveLabel(nextP)}` : 'End of line', nextP ? '' : 'Use Back to step through again');
    render();
  }
  function browse(d) {
    if (!T.session || !T.done) return;
    const L = T.line;
    const cur = T.view === null ? T.ply : T.view;
    T.view = Math.max(0, Math.min(L.plies.length, cur + d));
    showView();
  }

  function setPrompt(kind, main, sub) {
    const el = $t('tPrompt');
    el.className = 'prompt ' + kind + (T.line && T.line.course.side === 'b' ? ' b' : '');
    $t('tMain').textContent = main;
    $t('tSubP').textContent = sub || '';
  }
  function renderActs() {
    $t('bHint').disabled = T.done || ['drill', 'study'].includes(T.item.kind);
    $t('bBack').disabled = !T.done;
    $t('bFwd').disabled = !T.done;
  }
  function render() {
    const s = T.session, L = T.line, item = T.item;
    const modeName = { learn: 'Learn', recall: 'From memory', review: 'Review', retry: 'Second try', extra: 'Practice', drill: 'Drill', study: 'Study' }[item.kind];
    $t('tTitle').textContent = L.title;
    document.title = `${L.title} · Lines`;
    $t('tSub').textContent = `${modeName} · ${L.section.title}`;
    $t('tCount').textContent = item.kind === 'drill' ? `Streak ${s.streak}` : s.items.length > 1 ? `${s.idx + 1}/${s.items.length}` : '';
    const shown = T.view === null ? T.ply : T.view;
    $t('tProg').style.width = `${(shown / L.plies.length) * 100}%`;
    const cur = shown - 1;
    $t('tMoves').innerHTML = L.plies.map((p, i) => {
      const hidden = !T.done && i >= T.ply;
      if (hidden) return '';
      const n = p.color === 'w' ? `<span class="mn">${p.num}.</span>` : i === 0 ? `<span class="mn">${p.num}...</span><span></span>` : '';
      return `${n}<button data-t="go" data-i="${i + 1}" class="${i === cur ? 'cur' : ''}">${esc(p.san + (T.done ? p.glyph : ''))}</button>`;
    }).join('');
    const curBtn = $t('tMoves').querySelector('.cur');
    if (curBtn) curBtn.scrollIntoView({ block: 'nearest', inline: 'center' });
    let body = '';
    if (T.done && T.result && item.kind !== 'study' && T.view === null) body = resultCard();
    else if (T.msg && T.msg.comment) body = `<div class="comment"><span class="mv">${esc(moveLabel(T.msg))}</span>${esc(T.msg.comment)}</div>`;
    else if (item.kind === 'learn') body = `<div class="comment"><span class="mv">${esc(L.section.title)}</span>${esc(L.intro || L.section.summary)}</div>`;
    $t('tBody').innerHTML = body;
    renderActs();
  }
  function resultCard() {
    const r = T.result, s = T.session;
    const last = s.idx >= s.items.length - 1;
    if (r.learn) {
      return `<div class="done"><div class="res"><span class="badge" style="background:var(--green)">${icon('cap')}</span><div><b>Learned</b><div class="muted">Next: play it from memory, no arrows.</div></div></div>
        <button class="btn primary wide" data-t="next">${icon('play', 18)} Play from memory</button></div>`;
    }
    if (r.drillEnd) {
      return `<div class="done"><div class="res"><span class="badge" style="background:var(--red)">${icon('bolt')}</span><div><b>Streak ${r.streak}</b><div class="muted">Best ${r.best}</div></div></div>
        <div class="row2"><button class="btn" data-t="close">Close</button><button class="btn primary" data-t="restart">Go again</button></div></div>`;
    }
    const p = r.p;
    const when = p ? (p.due === today() ? 'again today' : diffDays(today(), p.due) === 1 ? 'tomorrow' : `in ${diffDays(today(), p.due)} days`) : '';
    const what = T.item.kind === 'extra' ? 'Extra practice: the schedule is unchanged.' : `Level ${p.level} of ${MAX_LV} · next review ${when}${T.item.kind !== 'retry' && !r.clean && s.retried.has(T.line.id) ? '. One more try at the end of this run.' : '.'}`;
    return `<div class="done"><div class="res"><span class="badge" style="background:${r.clean ? 'var(--green)' : 'var(--red)'}">${icon(r.clean ? 'check' : 'repeat')}</span><div><b>${r.clean ? 'Perfect' : 'Keep at it'}</b><div class="muted">${esc(what)}</div></div></div>
      <div class="row2"><button class="btn" data-t="restart">Replay</button><button class="btn primary" data-t="next">${last ? 'Finish' : 'Next line'}</button></div>
      <div class="note">Use Back and Forward to step through the line with its notes.</div></div>`;
  }

  trainerEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    const a = b.dataset.t;
    if (a === 'close') closeTrainer();
    else if (a === 'hint') useHint();
    else if (a === 'flip') board.flip();
    else if (a === 'restart') restartLine();
    else if (a === 'next') next();
    else if (a === 'back') browse(-1);
    else if (a === 'fwd') browse(1);
    else if (a === 'go' && T.done) { T.view = +b.dataset.i; showView(); }
  });
  document.addEventListener('keydown', (e) => {
    if (trainerEl.hidden) { if (e.key === 'Escape') closeSheet(); return; }
    if (e.key === 'Escape') closeTrainer();
    else if (e.key === 'ArrowLeft') browse(-1);
    else if (e.key === 'ArrowRight') browse(1);
    else if (e.key === 'h') useHint();
    else if (e.key === 'f') board.flip();
    else if (e.key === 'Enter' && T.done) next();
  });

  function sheet(html) {
    closeSheet();
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
    document.body.appendChild(bg);
    return bg;
  }
  function closeSheet() { document.querySelectorAll('.sheet-bg').forEach((n) => n.remove()); }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach((n) => n.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function levelBars(level) {
    let h = '<span class="lv" aria-label="Level ' + Math.max(0, level) + '">';
    for (let i = 1; i <= MAX_LV; i++) h += `<i class="${i <= level ? 'on' : ''}"></i>`;
    return h + '</span>';
  }
  function chipFor(line) {
    const st = status(line);
    if (st.key === 'new') return `<span class="chip new">New</span>`;
    if (st.key === 'due') return `<span class="chip due">Due</span>`;
    return `<span class="chip ${st.key === 'mastered' ? 'ok' : ''}">${esc(st.text)}</span>`;
  }
  function courseStats(c) {
    const learned = c.lines.filter((l) => prog(l.id)).length;
    const mastered = c.lines.filter((l) => prog(l.id) && prog(l.id).level >= MASTER_LV).length;
    return { total: c.lines.length, learned, mastered, due: dueLines(c).length, fresh: c.lines.length - learned };
  }
  function progressBar(st) {
    const m = (st.mastered / st.total) * 100, l = ((st.learned - st.mastered) / st.total) * 100;
    return `<div class="bar" role="img" aria-label="${st.learned} of ${st.total} learned"><i class="m" style="width:${m}%"></i><i class="l" style="width:${l}%"></i></div>`;
  }

  function renderToday() {
    const q = dailyQueue();
    const nDue = q.filter((i) => i.kind === 'review').length;
    const nNew = q.length - nDue;
    const act = state.activity[today()] || { reps: 0 };
    const goal = S().goal;
    const streak = streakDays();
    const nextLine = q[0] && q[0].line;
    const d = new Date();
    const dateStr = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    let hero;
    if (q.length) {
      const pv = previewOf(nextLine);
      const mins = Math.max(1, Math.round(nDue * 0.75 + nNew * 2.5));
      hero = `<div class="card hero">
        <div>
          <div class="big num">${q.length}</div>
          <div class="what">${q.length === 1 ? 'line' : 'lines'} in today's run · about ${mins} min</div>
          <div class="split"><span><b class="num">${nDue}</b> to review</span><span><b class="num">${nNew}</b> new</span></div>
          <div class="note">First up: ${esc(nextLine.title)}</div>
        </div>
        <div>${miniBoard(pv.fen, nextLine.course.side, pv.last)}</div>
        <button class="btn primary wide go" data-a="daily">${icon('play', 18)} Start daily run</button>
      </div>`;
    } else {
      const f = forecast(8).slice(1).find((x) => x.n);
      hero = `<div class="card hero" style="grid-template-columns:1fr">
        <div><div class="big" style="font-size:34px">All done for today</div>
        <div class="what">${f ? `Next reviews ${diffDays(today(), f.day) === 1 ? 'tomorrow' : 'on ' + parseYmd(f.day).toLocaleDateString(undefined, { weekday: 'long' })}: ${plural(f.n, 'line')}.` : 'Learn a line to start your schedule.'}</div>
        <div class="row2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn" data-a="drill" data-c="${COURSES[0].id}" ${courseStats(COURSES[0]).learned ? '' : 'disabled'}>${icon('bolt', 18)} Drill</button>
          <button class="btn primary" data-a="learn" data-n="1" data-c="${COURSES[0].id}" ${newLines().length ? '' : 'disabled'}>${icon('cap', 18)} Learn 1 more</button>
        </div></div></div>`;
    }
    const fc = forecast(7);
    const maxF = Math.max(1, ...fc.map((x) => x.n));
    app.innerHTML = `
      <header class="top"><div><h1>Today</h1><div class="sub">${esc(dateStr)}</div></div>
        <span class="streak" title="Days in a row with training">${icon('flame', 18)}<span class="num">${streak}</span> day${streak === 1 ? '' : 's'}</span></header>
      <div class="today-grid">
        <div class="g-hero">${hero}</div>
        <div class="g-goal card goal"><div style="flex:none;font-weight:650">Daily goal</div>
          <div class="bar"><i class="m" style="width:${Math.min(100, (act.reps / goal) * 100)}%"></i></div>
          <div class="num muted" style="flex:none">${act.reps}/${goal}</div></div>
        <section class="g-courses"><div class="sec-h"><h2>Courses</h2><a href="#courses">All</a></div>
          <div class="cgrid">${COURSES.map(courseCard).join('')}</div></section>
        <section class="g-coming"><div class="sec-h"><h2>Coming up</h2><span class="muted" style="font-size:13px">Reviews per day</span></div>
          <div class="card"><div class="fc">${fc.map((x, i) => `<div class="${i === 0 ? 'today' : ''}"><b class="num">${x.n || ''}</b><i style="height:${(x.n / maxF) * 62}px"></i><span>${i === 0 ? 'Today' : parseYmd(x.day).toLocaleDateString(undefined, { weekday: 'short' })}</span></div>`).join('')}</div></div></section>
      </div>
      ${storageOk ? '' : '<p class="note">Progress cannot be saved in this browser view. It lasts until you close the page.</p>'}`;
  }
  function courseCard(c) {
    const st = courseStats(c);
    const pv = new Chess();
    Chess.parsePgn(c.moves).moves.forEach((m) => pv.move(m.san));
    const lastPly = c.lines[0].plies[c.startPlies - 1];
    return `<a class="card course-card" href="#course-${esc(c.id)}">
      ${miniBoard(pv.fen(), c.side, lastPly)}
      <div><h3>${esc(c.title)}</h3><div class="meta">${esc(c.moves)} · ${sideName(c.side)}</div>
        ${progressBar(st)}
        <div class="note" style="margin-top:6px">${st.learned}/${st.total} learned · ${st.mastered} mastered${st.due ? ` · <span style="color:#f2c46b">${st.due} due</span>` : ''}</div></div></a>`;
  }
  function renderCourses() {
    app.innerHTML = `<header class="top"><div><h1>Courses</h1><div class="sub">Opening repertoires, split into sections and lines</div></div></header>
      <div class="cgrid">${COURSES.map(courseCard).join('')}</div>
      <p class="note" style="margin-top:18px">More courses are added as files in the repository (src/courses). Each line is written in PGN and checked for legal moves when the app loads.</p>`;
  }
  function renderCourse(id) {
    const c = COURSE[id];
    if (!c) { location.hash = 'courses'; return; }
    const st = courseStats(c);
    const pv = new Chess();
    Chess.parsePgn(c.moves).moves.forEach((m) => pv.move(m.san));
    app.innerHTML = `<div class="course"><aside class="c-side"><a class="back" href="#courses">${icon('left', 18)} Courses</a>
      <div class="c-head"><div><h1>${esc(c.title)}</h1><div class="tag">${esc(c.tagline)}</div></div>${miniBoard(pv.fen(), c.side, c.lines[0].plies[c.startPlies - 1])}</div>
      <p class="muted" style="margin:0;font-size:14px">${esc(c.description)}</p>
      <div class="stats">
        <div><b class="num">${st.total}</b><span>Lines</span></div>
        <div><b class="num">${st.learned}</b><span>Learned</span></div>
        <div><b class="num">${st.mastered}</b><span>Mastered</span></div>
        <div><b class="num" style="${st.due ? 'color:#f2c46b' : ''}">${st.due}</b><span>Due</span></div>
      </div>
      <div class="modes">
        <button class="btn primary" data-a="learn" data-c="${esc(c.id)}" ${st.fresh ? '' : 'disabled'}>${icon('cap')} Learn<small>${st.fresh} new</small></button>
        <button class="btn" data-a="practice" data-c="${esc(c.id)}" ${st.learned ? '' : 'disabled'}>${icon('repeat')} Practice<small>${st.due ? st.due + ' due' : 'all learned'}</small></button>
        <button class="btn" data-a="drill" data-c="${esc(c.id)}" ${st.learned ? '' : 'disabled'}>${icon('bolt')} Drill<small>best ${state.drill.best || 0}</small></button>
      </div></aside>
      <div class="c-main">${c.sections.map((s) => {
        const ss = { total: s.lines.length, learned: s.lines.filter((l) => prog(l.id)).length, mastered: s.lines.filter((l) => prog(l.id) && prog(l.id).level >= MASTER_LV).length };
        return `<div class="sec-h"><h2>${esc(s.title)}</h2><span class="muted num" style="font-size:13px">${ss.learned}/${ss.total}</span></div>
        <div class="card section"><header><h3><small>${esc(s.moves)}</small></h3><p>${esc(s.summary)}</p>${progressBar(ss)}</header>
          <ul class="lines">${s.lines.map((l) => { const lv = prog(l.id) ? prog(l.id).level : 0; return `<li><button data-a="line" data-l="${esc(l.id)}">
            <span class="t">${esc(l.title)}<small>${l.trap ? 'Trap · ' : ''}${plural(l.plies.filter((p) => p.color === c.side).length, 'move')} to know</small></span>
            ${prog(l.id) ? levelBars(lv) : ''}${chipFor(l)}</button></li>`; }).join('')}</ul></div>`;
      }).join('')}</div></div>`;
  }
  function openLine(id) {
    const L = LINE[id];
    const p = prog(id);
    const st = status(L);
    const pv = previewOf(L);
    const book = L.plies.map((x) => `${x.color === 'w' ? `<b class="num">${x.num}.</b>` : ''}<b class="${x.color === L.course.side ? 'bm' : ''}">${esc(x.san + x.glyph)}</b>${x.comment ? ` <span class="c">${esc(x.comment)}</span>` : ''}`).join(' ');
    const info = p ? `Level ${p.level} of ${MAX_LV} · ${st.key === 'due' ? 'due now' : 'next review ' + st.text.toLowerCase()} · ${plural(p.reps, 'rep')}` : 'Not learned yet';
    const bg = sheet(`<div class="ls-head">
        <div><div class="note">${esc(L.section.title)}${L.trap ? ' · Trap' : ''}</div><h2 style="margin-top:4px">${esc(L.title)}</h2><div class="muted" style="font-size:13.5px;margin-top:6px">${esc(info)}</div></div>
        ${miniBoard(pv.fen, L.course.side, pv.last)}</div>
      <div class="acts">
        <button class="btn" data-a="study" data-l="${esc(id)}">${icon('eye', 18)} Study</button>
        ${p ? `<button class="btn primary" data-a="one" data-l="${esc(id)}">${icon('repeat', 18)} Practice</button>` : `<button class="btn primary" data-a="learn-one" data-l="${esc(id)}">${icon('cap', 18)} Learn</button>`}
        <button class="btn" data-a="reset-line" data-l="${esc(id)}" ${p ? '' : 'disabled'}>Reset</button>
      </div>
      <div class="book">${book}</div>`);
    bg.addEventListener('click', onAction);
  }
  function renderProgress() {
    const t = today();
    const learned = ALL.filter((l) => prog(l.id)).length;
    const mastered = ALL.filter((l) => prog(l.id) && prog(l.id).level >= MASTER_LV).length;
    const acts = Object.values(state.activity);
    const reps = acts.reduce((a, x) => a + (x.reps || 0), 0);
    const clean = acts.reduce((a, x) => a + (x.clean || 0), 0);
    const weeks = 16;
    const end = parseYmd(t);
    const startD = new Date(end); startD.setDate(end.getDate() - ((end.getDay() + 6) % 7) - (weeks - 1) * 7);
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(startD); d.setDate(startD.getDate() + i);
      const k = ymd(d);
      const n = (state.activity[k] || {}).reps || 0;
      const lv = k > t ? 'fut' : n === 0 ? '' : n < 4 ? 'l1' : n < 8 ? 'l2' : n < 15 ? 'l3' : 'l4';
      cells += `<i class="${lv}" title="${k}: ${n} lines"></i>`;
    }
    const groups = [
      ['New', ALL.filter((l) => !prog(l.id)).length, 'var(--blue)'],
      ['Learning', ALL.filter((l) => prog(l.id) && prog(l.id).level <= 1).length, 'var(--amber)'],
      ['Growing', ALL.filter((l) => prog(l.id) && prog(l.id).level >= 2 && prog(l.id).level < MASTER_LV).length, '#6c9c33'],
      ['Mastered', mastered, 'var(--green)'],
    ];
    const fc = forecast(14);
    const maxF = Math.max(1, ...fc.map((x) => x.n));
    app.innerHTML = `<header class="top"><div><h1>Progress</h1><div class="sub">${streakDays()}-day streak · best drill streak ${state.drill.best || 0}</div></div></header>
      <div class="pgrid"><div class="kpis">
        <div><b class="num">${learned}/${ALL.length}</b><span>Lines learned</span></div>
        <div><b class="num">${mastered}</b><span>Mastered (30+ day interval)</span></div>
        <div><b class="num">${reps}</b><span>Lines trained</span></div>
        <div><b class="num">${reps ? Math.round((clean / reps) * 100) + '%' : '-'}</b><span>Perfect runs</span></div>
      </div>
      <section class="p-heat"><div class="sec-h"><h2>Last ${weeks} weeks</h2><span class="muted" style="font-size:13px">Lines per day</span></div>
      <div class="card"><div class="heat">${cells}</div></div></section>
      <section class="p-lv"><div class="sec-h"><h2>Where your lines stand</h2></div>
      <div class="card lvrows">${groups.map(([n, v, col]) => `<div><span>${n}</span><div class="bar"><i style="width:${(v / ALL.length) * 100}%;background:${col}"></i></div><em class="num">${v}</em></div>`).join('')}</div></section>
      <section class="p-fc"><div class="sec-h"><h2>Next 14 days</h2><span class="muted" style="font-size:13px">Reviews due</span></div>
      <div class="card"><div class="fc" style="grid-template-columns:repeat(14,minmax(0,1fr));gap:3px">${fc.map((x, i) => `<div class="${i === 0 ? 'today' : ''}"><b class="num">${x.n || ''}</b><i style="height:${(x.n / maxF) * 62}px"></i><span>${parseYmd(x.day).getDate()}</span></div>`).join('')}</div></div></section></div>`;
  }
  function seg(key, opts) {
    return `<div class="seg" role="group">${opts.map(([v, label]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S()[key]) === String(v)}">${label}</button>`).join('')}</div>`;
  }
  function sw(key) { return `<input type="checkbox" class="sw" id="set-${key}" data-a="toggle" data-k="${key}" ${S()[key] ? 'checked' : ''}>`; }
  function renderSettings() {
    app.innerHTML = `<header class="top"><div><h1>Settings</h1></div></header>
      <div class="sgrid"><section><div class="sec-h"><h2>Board and sound</h2></div>
      <div class="card set">
        <div class="row"><span class="lbl">Board</span>${seg('board', [['brown', 'Brown'], ['blue', 'Blue'], ['green', 'Green']])}</div>
        <div class="row"><label for="set-coords">Coordinates</label>${sw('coords')}</div>
        <div class="row"><label for="set-sound">Move sounds</label>${sw('sound')}</div>
        <div class="row"><label for="set-haptics">Vibrate on mistakes<small>Android phones</small></label>${sw('haptics')}</div>
        <div class="row"><span class="lbl">Opponent speed</span>${seg('speed', [['fast', 'Fast'], ['normal', 'Normal'], ['slow', 'Slow']])}</div>
      </div></section>
      <section><div class="sec-h"><h2>Training</h2></div>
      <div class="card set">
        <div class="row"><span class="lbl">New lines per day</span>${seg('newPerDay', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [5, '5']])}</div>
        <div class="row"><span class="lbl">Daily goal<small>Lines trained</small></span>${seg('goal', [[5, '5'], [10, '10'], [20, '20']])}</div>
        <div class="row"><label for="set-notes">Show notes in practice</label>${sw('notes')}</div>
      </div></section>
      <section><div class="sec-h"><h2>Your data</h2></div>
      <div class="card set">
        <div class="row"><span class="lbl">Backup<small>Progress, history and settings as JSON</small></span><button class="btn small" data-a="export">Export</button></div>
        <div class="row"><span class="lbl">Restore</span><button class="btn small" data-a="import">Import</button></div>
        <div class="row"><span class="lbl">Reset all progress</span><button class="btn small" data-a="reset-all" style="color:var(--red-ink)">Reset</button></div>
      </div></section></div>
      <p class="note" style="margin-top:18px">Lines v1.2 · Progress is saved in this browser on this device; use Backup to move it.
        Keyboard in the trainer: arrows step through a finished line, H hint, F flip, Enter next, Esc close. Pieces: cburnett (GPLv2+), the Lichess default set. Theory checked with Stockfish 16; notes written for this app.</p>`;
  }

  function onAction(e) {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    const c = b.dataset.c && COURSE[b.dataset.c];
    const L = b.dataset.l && LINE[b.dataset.l];
    if (a === 'daily') startSession(dailyQueue(), 'Daily run');
    else if (a === 'learn') startSession(newLines(c).slice(0, +b.dataset.n || 3).map((line) => ({ line, kind: 'learn' })), `Learn · ${c.title}`);
    else if (a === 'practice') {
      const due = dueLines(c);
      const items = due.length ? due.map((line) => ({ line, kind: 'review' })) : c.lines.filter((l) => prog(l.id)).sort(() => Math.random() - 0.5).slice(0, 5).map((line) => ({ line, kind: 'extra' }));
      startSession(items, due.length ? `Review · ${c.title}` : `Extra practice · ${c.title}`);
    } else if (a === 'drill') startSession([drillItem(c)], `Drill · ${c.title}`);
    else if (a === 'line') openLine(L.id);
    else if (a === 'study') { closeSheet(); startSession([{ line: L, kind: 'study' }], 'Study'); }
    else if (a === 'learn-one') { closeSheet(); startSession([{ line: L, kind: 'learn' }], 'Learn'); }
    else if (a === 'one') { closeSheet(); startSession([{ line: L, kind: status(L).key === 'due' ? 'review' : 'extra' }], 'Practice'); }
    else if (a === 'reset-line') {
      if (b.dataset.armed) { delete state.progress[L.id]; save(); closeSheet(); route(); toast('Line reset to new.'); }
      else { b.dataset.armed = '1'; b.textContent = 'Tap to confirm'; }
    } else if (a === 'set') {
      const k = b.dataset.k;
      const v = typeof DEFAULTS[k] === 'number' ? Number(b.dataset.v) : b.dataset.v;
      state.settings[k] = v; save(); applySettings(); renderSettings();
    } else if (a === 'toggle') {
      state.settings[b.dataset.k] = b.checked; save(); applySettings();
    } else if (a === 'export') {
      const json = JSON.stringify(state, null, 1);
      const bg = sheet(`<h2>Backup</h2><p class="muted">Copy this text somewhere safe, or download it as a file.</p><textarea id="bk" readonly>${esc(json)}</textarea>
        <div class="row2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="btn" data-a="dl">Download</button><button class="btn primary" data-a="copy">Copy</button></div>`);
      bg.addEventListener('click', onAction);
    } else if (a === 'copy') {
      const tx = document.getElementById('bk');
      (navigator.clipboard ? navigator.clipboard.writeText(tx.value) : Promise.reject()).then(() => toast('Backup copied.'), () => { tx.select(); toast('Select all and copy.'); });
    } else if (a === 'dl') {
      const url = URL.createObjectURL(new Blob([document.getElementById('bk').value], { type: 'application/json' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: `lines-backup-${today()}.json` });
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (a === 'import') {
      const bg = sheet(`<h2>Restore a backup</h2><p class="muted">Paste a backup, or choose the file. This replaces the progress on this device.</p>
        <textarea id="im" placeholder="Paste backup JSON"></textarea><input type="file" id="imf" accept="application/json,.json" style="margin-top:10px">
        <button class="btn primary wide" style="margin-top:12px" data-a="do-import">Restore</button>`);
      bg.addEventListener('click', onAction);
      bg.querySelector('#imf').addEventListener('change', (ev) => { const f = ev.target.files[0]; if (f) f.text().then((tx) => { bg.querySelector('#im').value = tx; }); });
    } else if (a === 'do-import') {
      let data = null;
      try { data = JSON.parse(document.getElementById('im').value); } catch (err) { /* handled below */ }
      if (!data || data.v !== 1 || typeof data.progress !== 'object') { toast('That is not a Lines backup.'); return; }
      state = normalize(data); save(); applySettings(); closeSheet(); route(); toast('Backup restored.');
    } else if (a === 'reset-all') {
      if (b.dataset.armed) { state = normalize({ settings: state.settings }); save(); route(); toast('All progress reset.'); }
      else { b.dataset.armed = '1'; b.textContent = 'Tap to confirm'; }
    } else if (a === 'close-sheet') closeSheet();
  }
  app.addEventListener('click', onAction);
  document.addEventListener('click', (e) => { if (e.target.closest('.sheet [data-a="close-sheet"]')) closeSheet(); });

  function applySettings() {
    document.documentElement.dataset.board = S().board;
    board.renderCoords();
  }

  const VIEWS = { today: renderToday, courses: renderCourses, progress: renderProgress, options: renderSettings };
  function route() {
    const h = location.hash.slice(1) || 'today';
    const course = h.startsWith('course-') && COURSE[h.slice(7)];
    const tab = h.startsWith('course-') ? 'courses' : h;
    if (h.startsWith('course-')) renderCourse(h.slice(7));
    else (VIEWS[h] || renderToday)();
    const names = { today: 'Today', courses: 'Courses', progress: 'Progress', options: 'Settings' };
    document.title = `${course ? course.title : names[h] || 'Today'} · Lines`;
    tabs.querySelectorAll('a').forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + tab ? 'page' : 'false'));
  }
  tabs.innerHTML = `<div class="in">
    <div class="brand"><span class="logo"><i class="p-wn"></i></span>Lines</div>
    <a href="#today">${icon('home')}Today</a><a href="#courses">${icon('book')}Courses</a>
    <a href="#progress">${icon('chart')}Progress</a><a href="#options">${icon('gear')}Settings</a>
    <div class="side-note">Your progress stays in this browser. Use Settings, Backup to move it to another device.</div></div>`;
  window.addEventListener('hashchange', () => { closeSheet(); route(); window.scrollTo(0, 0); });
  applySettings();
  route();

  // Only the hosted site has sw.js; the one-file build has no manifest and file:// cannot register workers.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && document.querySelector('link[rel="manifest"]')) {
    navigator.serviceWorker.register('sw.js');
  }

  // For tests/all_lines.e2e.py.
  window.LinesApp = { state: () => state, COURSES, startSession };
}
