// The course and engine checks must fail on bad input: a line with an illegal move midway, and a
// line whose repertoire move hangs the queen. A listed exception must let the same line through.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lines-checks-'));
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' });
const fixture = (f) => path.join(__dirname, 'fixtures', f);

const course = run('node', [path.join(__dirname, 'course.test.js'), '--out', path.join(tmp, 'a.json'), fixture('broken.js')]);
assert.strictEqual(course.status, 1, course.stdout);
assert.match(course.stdout, /fixture-broken\/cut: illegal move 4\.Bxe7/);

const linesFile = path.join(tmp, 'blunder.json');
const ok = run('node', [path.join(__dirname, 'course.test.js'), '--out', linesFile, fixture('blunder.js')]);
assert.strictEqual(ok.status, 0, ok.stdout);
const lines = JSON.parse(fs.readFileSync(linesFile, 'utf8')).filter((l) => l.course === 'fixture-blunder');
fs.writeFileSync(linesFile, JSON.stringify(lines));

const engine = (extra) => run('python3', [path.join(__dirname, 'engine_check.py'), '--lines', linesFile, '--depth', '10'].concat(extra));
const none = path.join(tmp, 'none.json');
fs.writeFileSync(none, '[]');
const failed = engine(['--exceptions', none]);
assert.strictEqual(failed.status, 1, failed.stdout + failed.stderr);
assert.match(failed.stdout, /FAIL fixture-blunder\/hang: 3\.Qxe5\+ loses/);

const listed = path.join(tmp, 'listed.json');
const why = 'test';
fs.writeFileSync(listed, JSON.stringify([
  { line: 'fixture-blunder/hang', move: '2.Qh5', reason: why },
  { line: 'fixture-blunder/hang', move: '3.Qxe5+', reason: why },
  { line: 'fixture-blunder/hang', reason: why },
]));
const passed = engine(['--exceptions', listed]);
assert.strictEqual(passed.status, 0, passed.stdout + passed.stderr);

console.log('checks: course check fails on an illegal line, engine check fails on a hung queen unless listed');
