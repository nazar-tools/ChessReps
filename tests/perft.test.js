const Chess = require('../src/chess.js');
const cases = [
  ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238, 674624]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
  ['r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', [46, 2079, 89890]],
];
let fail = 0;
for (const [fen, counts] of cases) {
  const c = new Chess(fen);
  counts.forEach((n, i) => {
    const got = c.perft(i + 1);
    if (got !== n) { fail++; console.log('FAIL', fen, 'depth', i + 1, 'got', got, 'want', n); }
  });
  if (c.fen() !== fen) { fail++; console.log('FEN roundtrip changed', fen, c.fen()); }
}
console.log(fail ? `perft: ${fail} failures` : 'perft: all ' + cases.reduce((a, c) => a + c[1].length, 0) + ' counts match');
process.exit(fail ? 1 : 0);
