// Plays every course line with the engine: each move must be legal and written in canonical SAN.
const Chess = require('../src/chess.js');
const course = require('../src/courses/vienna-gambit.js');
let fail = 0, lines = 0, plies = 0;
const out = [];
const ids = new Set();
for (const section of course.sections) {
  for (const line of section.lines) {
    lines++;
    if (ids.has(line.id)) { fail++; console.log('duplicate id', line.id); }
    ids.add(line.id);
    const { moves } = Chess.parsePgn(line.pgn);
    const c = new Chess();
    const seq = [];
    for (const [i, mv] of moves.entries()) {
      const fen = c.fen();
      const m = c.move(mv.san);
      if (!m) { fail++; console.log(`ILLEGAL ${line.id} ply ${i + 1}: ${mv.san} in ${fen}`); break; }
      const written = mv.san.replace(/[!?]+$/, '');
      if (written !== m.san) { fail++; console.log(`NOT CANONICAL ${line.id}: wrote ${written}, SAN is ${m.san}`); }
      seq.push({ fen, san: m.san, uci: m.uci, color: m.color });
      plies++;
    }
    // Course side must make the last move or the opponent may; first move must be White's
    if (moves.length && !seq.length) fail++;
    out.push({ id: line.id, section: section.id, final: c.fen(), seq });
  }
}
require('fs').writeFileSync('/tmp/course_lines.json', JSON.stringify(out));
console.log(fail ? `course: ${fail} problems` : `course: ${lines} lines, ${plies} moves, all legal and in canonical SAN`);
process.exit(fail ? 1 : 0);
