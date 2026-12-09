// Checks every course the app loads (the course scripts in index.html), plus any course files given
// as arguments: every line loads, every move is written in canonical SAN, every line starts with the
// course's moves and has moves for the repertoire side. Also checks that each file in src/courses is
// loaded by index.html and cached by sw.js.
// Usage: node tests/course.test.js [--out lines.json] [extra-course.js ...]
// The lines file (default: lines_course_lines.json in the temp folder) is the input for engine_check.py.
const fs = require('fs');
const os = require('os');
const path = require('path');
const Chess = require('../src/chess.js');
const { buildCourses } = require('../src/course.js');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const outFile = outAt >= 0 ? args.splice(outAt, 2)[1] : path.join(os.tmpdir(), 'lines_course_lines.json');

let fail = 0;
const problem = (msg) => { fail++; console.log(msg); };

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const registered = [...html.matchAll(/<script src="(src\/courses\/[^"]+)"><\/script>/g)].map((m) => m[1]);
for (const f of fs.readdirSync(path.join(root, 'src/courses'))) {
  if (!registered.includes(`src/courses/${f}`)) problem(`src/courses/${f} is not loaded by index.html`);
}
for (const f of registered) if (!sw.includes(`'./${f}'`)) problem(`${f} is missing from the sw.js offline files`);

const files = registered.map((f) => path.join(root, f)).concat(args.map((f) => path.resolve(f)));
const raws = files.map((f) => require(f));
const courses = buildCourses(raws, problem);
const written = raws.reduce((n, c) => n + c.sections.reduce((k, s) => k + s.lines.length, 0), 0);

const out = [];
let plies = 0;
for (const c of courses) {
  for (const line of c.lines) {
    const sans = Chess.parsePgn(line.pgn).moves.map((m) => m.san.replace(/[!?]+$/, ''));
    line.plies.forEach((p, i) => {
      plies++;
      if (sans[i] !== p.san) problem(`${line.key}: wrote ${sans[i]}, SAN is ${p.san}`);
    });
    if (c.startSans.some((san, i) => !line.plies[i] || Chess.normalizeSan(line.plies[i].san) !== san)) {
      problem(`${line.key}: does not start with the course moves ${c.moves}`);
    }
    if (!line.plies.some((p) => p.color === c.side)) problem(`${line.key}: no moves for the repertoire side`);
    out.push({
      course: c.id, side: c.side, line: line.key,
      plies: line.plies.map((p) => ({ num: p.num, color: p.color, san: p.san, before: p.fenBefore, after: p.fenAfter })),
    });
  }
  console.log(`${c.id} (${c.side === 'w' ? 'White' : 'Black'}): ${c.lines.length} lines`);
}
if (out.length !== written) problem(`${written - out.length} of ${written} written lines did not load`);

fs.writeFileSync(outFile, JSON.stringify(out));
console.log(fail ? `course: ${fail} problems` : `course: ${out.length} lines, ${plies} moves, all legal and in canonical SAN`);
process.exit(fail ? 1 : 0);
