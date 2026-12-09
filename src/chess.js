/*
 * Lines chess engine: board state, legal move generation and SAN.
 * Squares are 0..63 with a1 = 0, h1 = 7, a8 = 56, h8 = 63.
 * Notation follows the rules Lichess and Chess.com use:
 *   piece letter (none for pawns), file/rank disambiguation only when needed,
 *   "x" for captures, "=Q" for promotion, O-O / O-O-O, "+" check, "#" mate.
 */
(function (root) {
  'use strict';

  const FILES = 'abcdefgh';
  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const BISHOP_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const ROOK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // Squares whose rook or king moving away removes a castling right.
  const CASTLE_MASK = { 0: 'Q', 4: 'KQ', 7: 'K', 56: 'q', 60: 'kq', 63: 'k' };

  const fileOf = (s) => s & 7;
  const rankOf = (s) => s >> 3;
  const sq = (f, r) => (f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f);
  const name = (s) => FILES[fileOf(s)] + (rankOf(s) + 1);
  const parseSquare = (n) => {
    if (typeof n !== 'string' || n.length !== 2) return -1;
    const f = FILES.indexOf(n[0]);
    const r = n.charCodeAt(1) - 49;
    return sq(f, r);
  };
  const other = (c) => (c === 'w' ? 'b' : 'w');

  class Chess {
    constructor(fen) {
      this.load(fen || START_FEN);
    }

    load(fen) {
      const parts = String(fen).trim().split(/\s+/);
      if (parts.length < 4) throw new Error('Invalid FEN: ' + fen);
      const board = new Array(64).fill(null);
      const rows = parts[0].split('/');
      if (rows.length !== 8) throw new Error('Invalid FEN board: ' + fen);
      for (let i = 0; i < 8; i++) {
        const r = 7 - i;
        let f = 0;
        for (const ch of rows[i]) {
          if (/[1-8]/.test(ch)) { f += +ch; continue; }
          const lower = ch.toLowerCase();
          if (!'pnbrqk'.includes(lower) || f > 7) throw new Error('Invalid FEN piece: ' + fen);
          board[sq(f, r)] = { c: ch === lower ? 'b' : 'w', t: lower };
          f++;
        }
        if (f !== 8) throw new Error('Invalid FEN row: ' + fen);
      }
      if (parts[1] !== 'w' && parts[1] !== 'b') throw new Error('Invalid FEN turn: ' + fen);
      this.board = board;
      this.turn = parts[1];
      this.castling = parts[2] === '-' ? '' : parts[2];
      this.ep = parts[3] === '-' ? -1 : parseSquare(parts[3]);
      this.halfmove = parseInt(parts[4] || '0', 10);
      this.fullmove = parseInt(parts[5] || '1', 10);
      this._history = [];
      this._positions = [this._key()];
      return this;
    }

    clone() {
      const c = new Chess(this.fen());
      c._history = this._history.slice();
      c._positions = this._positions.slice();
      return c;
    }

    fen() {
      let out = '';
      for (let r = 7; r >= 0; r--) {
        let empty = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.board[sq(f, r)];
          if (!p) { empty++; continue; }
          if (empty) { out += empty; empty = 0; }
          out += p.c === 'w' ? p.t.toUpperCase() : p.t;
        }
        if (empty) out += empty;
        if (r) out += '/';
      }
      return [out, this.turn, this.castling || '-', this._epForFen(), this.halfmove, this.fullmove].join(' ');
    }

    // Only print the en passant square when a capture there is legal, as Lichess does.
    _epForFen() {
      if (this.ep < 0) return '-';
      return this._legal().some((m) => m.flags === 'e') ? name(this.ep) : '-';
    }

    _key() {
      return this.fen().split(' ').slice(0, 4).join(' ');
    }

    get(square) {
      const s = typeof square === 'string' ? parseSquare(square) : square;
      return s < 0 ? null : this.board[s];
    }

    kingSquare(color) {
      for (let s = 0; s < 64; s++) {
        const p = this.board[s];
        if (p && p.t === 'k' && p.c === color) return s;
      }
      return -1;
    }

    attacked(s, by) {
      const f = fileOf(s), r = rankOf(s), B = this.board;
      const dir = by === 'w' ? -1 : 1; // pawns of `by` sit one rank behind the target
      for (const df of [-1, 1]) {
        const t = sq(f + df, r + dir);
        if (t >= 0 && B[t] && B[t].c === by && B[t].t === 'p') return true;
      }
      for (const [df, dr] of KNIGHT) {
        const t = sq(f + df, r + dr);
        if (t >= 0 && B[t] && B[t].c === by && B[t].t === 'n') return true;
      }
      for (const [df, dr] of KING) {
        const t = sq(f + df, r + dr);
        if (t >= 0 && B[t] && B[t].c === by && B[t].t === 'k') return true;
      }
      for (const [dirs, kinds] of [[BISHOP_DIRS, 'bq'], [ROOK_DIRS, 'rq']]) {
        for (const [df, dr] of dirs) {
          let nf = f + df, nr = r + dr;
          while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
            const p = B[nr * 8 + nf];
            if (p) { if (p.c === by && kinds.includes(p.t)) return true; break; }
            nf += df; nr += dr;
          }
        }
      }
      return false;
    }

    inCheck(color) {
      const c = color || this.turn;
      return this.attacked(this.kingSquare(c), other(c));
    }

    _pseudo() {
      const moves = [];
      const us = this.turn, them = other(us), B = this.board;
      const add = (from, to, flags, promotion) => {
        const piece = B[from].t;
        const captured = flags === 'e' ? 'p' : B[to] ? B[to].t : undefined;
        const m = { color: us, from, to, piece, flags };
        if (captured) m.captured = captured;
        if (promotion) m.promotion = promotion;
        moves.push(m);
      };
      for (let s = 0; s < 64; s++) {
        const p = B[s];
        if (!p || p.c !== us) continue;
        const f = fileOf(s), r = rankOf(s);
        if (p.t === 'p') {
          const dir = us === 'w' ? 1 : -1;
          const startRank = us === 'w' ? 1 : 6;
          const lastRank = us === 'w' ? 7 : 0;
          const one = sq(f, r + dir);
          const pushOrPromote = (to, flags) => {
            if (rankOf(to) === lastRank) for (const pr of 'qrbn') add(s, to, flags === 'n' ? 'p' : 'cp', pr);
            else add(s, to, flags);
          };
          if (one >= 0 && !B[one]) {
            pushOrPromote(one, 'n');
            const two = sq(f, r + 2 * dir);
            if (r === startRank && !B[two]) add(s, two, 'b');
          }
          for (const df of [-1, 1]) {
            const t = sq(f + df, r + dir);
            if (t < 0) continue;
            if (B[t] && B[t].c === them) pushOrPromote(t, 'c');
            else if (t === this.ep && !B[t]) add(s, t, 'e');
          }
        } else if (p.t === 'n' || p.t === 'k') {
          for (const [df, dr] of p.t === 'n' ? KNIGHT : KING) {
            const t = sq(f + df, r + dr);
            if (t < 0) continue;
            if (!B[t]) add(s, t, 'n');
            else if (B[t].c === them) add(s, t, 'c');
          }
          if (p.t === 'k') this._castles(s, moves, add);
        } else {
          const dirs = p.t === 'b' ? BISHOP_DIRS : p.t === 'r' ? ROOK_DIRS : BISHOP_DIRS.concat(ROOK_DIRS);
          for (const [df, dr] of dirs) {
            let nf = f + df, nr = r + dr;
            while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
              const t = nr * 8 + nf;
              if (!B[t]) add(s, t, 'n');
              else { if (B[t].c === them) add(s, t, 'c'); break; }
              nf += df; nr += dr;
            }
          }
        }
      }
      return moves;
    }

    _castles(s, moves, add) {
      const us = this.turn, them = other(us), B = this.board;
      const home = us === 'w' ? 4 : 60;
      if (s !== home || this.attacked(home, them)) return;
      const rights = us === 'w' ? ['K', 'Q'] : ['k', 'q'];
      // King side: f and g empty, f and g not attacked, rook on h.
      if (this.castling.includes(rights[0])) {
        const rook = B[home + 3];
        if (rook && rook.t === 'r' && rook.c === us && !B[home + 1] && !B[home + 2] &&
            !this.attacked(home + 1, them) && !this.attacked(home + 2, them)) add(s, home + 2, 'k');
      }
      // Queen side: b, c, d empty; c and d not attacked; rook on a.
      if (this.castling.includes(rights[1])) {
        const rook = B[home - 4];
        if (rook && rook.t === 'r' && rook.c === us && !B[home - 1] && !B[home - 2] && !B[home - 3] &&
            !this.attacked(home - 1, them) && !this.attacked(home - 2, them)) add(s, home - 2, 'q');
      }
    }

    _make(m) {
      const B = this.board, us = this.turn;
      const undo = {
        move: m, castling: this.castling, ep: this.ep, halfmove: this.halfmove, fullmove: this.fullmove,
        capturedPiece: null, capturedSquare: -1,
      };
      if (m.flags === 'e') {
        const cs = m.to + (us === 'w' ? -8 : 8);
        undo.capturedPiece = B[cs]; undo.capturedSquare = cs; B[cs] = null;
      } else if (B[m.to]) {
        undo.capturedPiece = B[m.to]; undo.capturedSquare = m.to;
      }
      B[m.to] = m.promotion ? { c: us, t: m.promotion } : B[m.from];
      B[m.from] = null;
      if (m.flags === 'k') { B[m.to - 1] = B[m.to + 1]; B[m.to + 1] = null; }
      if (m.flags === 'q') { B[m.to + 1] = B[m.to - 2]; B[m.to - 2] = null; }
      let rights = this.castling;
      for (const s of [m.from, m.to]) {
        const lose = CASTLE_MASK[s];
        if (lose) for (const ch of lose) rights = rights.replace(ch, '');
      }
      this.castling = rights;
      this.ep = m.flags === 'b' ? (m.from + m.to) / 2 : -1;
      this.halfmove = m.piece === 'p' || undo.capturedPiece ? 0 : this.halfmove + 1;
      if (us === 'b') this.fullmove++;
      this.turn = other(us);
      return undo;
    }

    _unmake(u) {
      const B = this.board, m = u.move;
      this.turn = m.color;
      B[m.from] = m.promotion ? { c: m.color, t: 'p' } : B[m.to];
      B[m.to] = null;
      if (u.capturedPiece) B[u.capturedSquare] = u.capturedPiece;
      if (m.flags === 'k') { B[m.to + 1] = B[m.to - 1]; B[m.to - 1] = null; }
      if (m.flags === 'q') { B[m.to - 2] = B[m.to + 1]; B[m.to + 1] = null; }
      this.castling = u.castling; this.ep = u.ep; this.halfmove = u.halfmove; this.fullmove = u.fullmove;
    }

    _legal() {
      const us = this.turn;
      return this._pseudo().filter((m) => {
        const u = this._make(m);
        const ok = !this.attacked(this.kingSquare(us), other(us));
        this._unmake(u);
        return ok;
      });
    }

    _san(m, legal) {
      let san;
      if (m.flags === 'k') san = 'O-O';
      else if (m.flags === 'q') san = 'O-O-O';
      else {
        const capture = m.captured !== undefined;
        if (m.piece === 'p') {
          san = (capture ? FILES[fileOf(m.from)] + 'x' : '') + name(m.to);
          if (m.promotion) san += '=' + m.promotion.toUpperCase();
        } else {
          const rivals = legal.filter((o) => o.piece === m.piece && o.to === m.to && o.from !== m.from);
          let dis = '';
          if (rivals.length) {
            const sameFile = rivals.some((o) => fileOf(o.from) === fileOf(m.from));
            const sameRank = rivals.some((o) => rankOf(o.from) === rankOf(m.from));
            if (!sameFile) dis = FILES[fileOf(m.from)];
            else if (!sameRank) dis = String(rankOf(m.from) + 1);
            else dis = name(m.from);
          }
          san = m.piece.toUpperCase() + dis + (capture ? 'x' : '') + name(m.to);
        }
      }
      const u = this._make(m);
      if (this.inCheck()) san += this._legal().length ? '+' : '#';
      this._unmake(u);
      return san;
    }

    _decorate(m, legal) {
      return Object.assign({}, m, {
        san: this._san(m, legal),
        fromSq: name(m.from),
        toSq: name(m.to),
        uci: name(m.from) + name(m.to) + (m.promotion || ''),
      });
    }

    // All legal moves, each with SAN. Pass { square: 'e2' } to filter by origin.
    moves(opts) {
      const legal = this._legal();
      let list = legal;
      if (opts && opts.square !== undefined) {
        const s = typeof opts.square === 'string' ? parseSquare(opts.square) : opts.square;
        list = legal.filter((m) => m.from === s);
      }
      return list.map((m) => this._decorate(m, legal));
    }

    // Find a legal move from SAN ("Nf3", "exd6", "O-O", "e8=Q+") or {from, to, promotion}.
    findMove(input) {
      const legal = this.moves();
      if (input && typeof input === 'object') {
        const from = typeof input.from === 'string' ? parseSquare(input.from) : input.from;
        const to = typeof input.to === 'string' ? parseSquare(input.to) : input.to;
        const promo = input.promotion ? String(input.promotion).toLowerCase() : undefined;
        return legal.find((m) => m.from === from && m.to === to && (m.promotion || undefined) === (m.promotion ? promo || 'q' : undefined)) || null;
      }
      const clean = Chess.normalizeSan(input);
      if (!clean) return null;
      const exact = legal.find((m) => Chess.normalizeSan(m.san) === clean);
      if (exact) return exact;
      // Lenient: "e8Q" for "e8=Q", or long algebraic "e2e4" / "e7e8q".
      const uci = clean.toLowerCase();
      return legal.find((m) => m.uci === uci) ||
        legal.find((m) => Chess.normalizeSan(m.san).replace('=', '') === clean.replace('=', '')) || null;
    }

    move(input) {
      const m = this.findMove(input);
      if (!m) return null;
      const u = this._make(m);
      this._history.push(u);
      this._positions.push(this._key());
      return m;
    }

    undo() {
      const u = this._history.pop();
      if (!u) return null;
      this._positions.pop();
      this._unmake(u);
      return u.move;
    }

    history() {
      const moves = this._history.map((u) => u.move);
      const replay = new Chess(this._startFen());
      return moves.map((m) => replay.move({ from: m.from, to: m.to, promotion: m.promotion }));
    }

    _startFen() {
      const c = new Chess(this.fen());
      const h = this._history.slice();
      while (h.length) c._unmake(h.pop());
      return c.fen();
    }

    isCheckmate() { return this.inCheck() && this._legal().length === 0; }
    isStalemate() { return !this.inCheck() && this._legal().length === 0; }
    isInsufficientMaterial() {
      const pieces = [];
      this.board.forEach((p, s) => { if (p && p.t !== 'k') pieces.push({ p, s }); });
      if (!pieces.length) return true;
      if (pieces.length === 1 && 'nb'.includes(pieces[0].p.t)) return true;
      // Only bishops, all on the same square color.
      if (pieces.every((x) => x.p.t === 'b')) {
        const colors = new Set(pieces.map((x) => (fileOf(x.s) + rankOf(x.s)) % 2));
        return colors.size === 1;
      }
      return false;
    }
    isThreefold() {
      const key = this._positions[this._positions.length - 1];
      return this._positions.filter((k) => k === key).length >= 3;
    }
    isDraw() { return this.halfmove >= 100 || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefold(); }
    isGameOver() { return this.isCheckmate() || this.isDraw(); }

    perft(depth) {
      if (depth === 0) return 1;
      const legal = this._legal();
      if (depth === 1) return legal.length;
      let n = 0;
      for (const m of legal) {
        const u = this._make(m);
        n += this.perft(depth - 1);
        this._unmake(u);
      }
      return n;
    }

    static normalizeSan(s) {
      if (typeof s !== 'string') return '';
      return s.trim().replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O').replace(/[+#!?]+$/g, '').replace(/e\.p\.$/, '');
    }
  }

  // PGN movetext to { intro, moves: [{ san, comment, num, black }] }. A {comment} belongs to the move before it;
  // one before the first move becomes intro. num and black are set when a move number precedes the move.
  Chess.parsePgn = function (text) {
    const tokens = String(text).match(/\{[^}]*\}|\d+\.(\.\.)?|\S+/g) || [];
    const moves = [];
    let intro = '';
    let num = null;
    for (const tok of tokens) {
      if (tok[0] === '{') {
        const c = tok.slice(1, -1).trim();
        if (moves.length) moves[moves.length - 1].comment = (moves[moves.length - 1].comment ? moves[moves.length - 1].comment + ' ' : '') + c;
        else intro = c;
      } else if (/^\d+\.(\.\.)?$/.test(tok)) {
        num = tok;
      } else if (!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) {
        // A move number written before a move is kept so callers can check it.
        moves.push(num ? { san: tok, num: parseInt(num, 10), black: num.endsWith('...') } : { san: tok });
        num = null;
      }
    }
    return { intro, moves };
  };

  Chess.START_FEN = START_FEN;
  Chess.squareName = name;
  Chess.parseSquare = parseSquare;
  Chess.fileOf = fileOf;
  Chess.rankOf = rankOf;

  if (typeof module !== 'undefined' && module.exports) module.exports = Chess;
  else root.Chess = Chess;
})(typeof window !== 'undefined' ? window : globalThis);
