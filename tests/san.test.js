const Chess = require('../src/chess.js');
const games = require(require('path').join(require('os').tmpdir(), 'random_games.json'));
let fail = 0, plies = 0;
for (const g of games) {
  const c = new Chess(g.start);
  for (const p of g.plies) {
    const legal = c.moves().map((m) => m.san).sort();
    if (JSON.stringify(legal) !== JSON.stringify(p.legal.slice().sort())) {
      if (fail++ < 5) console.log('LEGAL MISMATCH at', c.fen(), '\n js', legal.join(' '), '\n py', p.legal.join(' '));
    }
    const m = c.move(p.san);
    if (!m) { if (fail++ < 5) console.log('could not play', p.san, 'in', c.fen()); break; }
    if (m.san !== p.san) { if (fail++ < 5) console.log('SAN', m.san, '!=', p.san); }
    if (c.fen() !== p.fen) { if (fail++ < 5) console.log('FEN', c.fen(), '!=', p.fen); }
    if (c.isCheckmate() !== p.mate || c.isStalemate() !== p.stale || c.isInsufficientMaterial() !== p.insuff) {
      if (fail++ < 5) console.log('STATE mismatch', c.fen(), c.isCheckmate(), p.mate, c.isStalemate(), p.stale, c.isInsufficientMaterial(), p.insuff);
    }
    plies++;
  }
  // undo all the way back must restore the start
  while (c.undo());
  if (c.fen() !== g.start) { if (fail++ < 5) console.log('UNDO did not restore', c.fen(), g.start); }
}
// Lenient input forms
const c = new Chess();
const ok = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', '0-0', 'Nf6'].every((s) => c.move(s));
const t = new Chess('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1');
const promo = t.move('b8Q') && t.fen().startsWith('1Q2k3');
const u = new Chess(); const uci = u.move('e2e4') && u.move({ from: 'e7', to: 'e5' });
if (!ok || !promo || !uci) { fail++; console.log('lenient input failed', ok, promo, uci); }
console.log(fail ? `san: ${fail} failures` : `san: ${plies} plies across ${games.length} games match python-chess (legal sets, SAN, FEN, mate/stalemate/insufficient)`);
process.exit(fail ? 1 : 0);
