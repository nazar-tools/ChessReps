// Course loading: bad lines are dropped whole with a diagnostic, and line keys are per course.
const assert = require('assert');
const { buildCourse, buildCourses } = require('../src/course.js');
const white = require('./fixtures/white.js');
const black = require('./fixtures/black.js');
const broken = require('./fixtures/broken.js');

const load = (raws) => {
  const msgs = [];
  return { courses: buildCourses(raws, (m) => msgs.push(m)), msgs };
};
const course = (lines, extra) => Object.assign({ id: 'c', side: 'w', moves: '1.e4', sections: [{ id: 's', title: 'S', lines }] }, extra);

// An illegal move midway rejects the whole line; nothing of it is usable.
{
  const { courses, msgs } = load([broken]);
  const c = courses[0];
  assert.deepStrictEqual(c.lines.map((l) => l.id), ['ok']);
  assert.strictEqual(c.byId.cut, undefined);
  for (const bySan of c.altIndex.values()) for (const keys of bySan.values()) assert.ok(!keys.includes('fixture-broken/cut'));
  const cut = msgs.find((m) => m.startsWith('fixture-broken/cut:'));
  assert.ok(cut && cut.includes('illegal move 4.Bxe7'), cut);
  const numbering = msgs.find((m) => m.startsWith('fixture-broken/numbering:'));
  assert.ok(numbering && numbering.includes('move number 4.'), numbering);
  assert.strictEqual(c.lines[0].plies.length, 6);
}

// Ids and empty lines.
{
  const { courses, msgs } = load([course([
    { id: 'a', pgn: '1.e4 e5' },
    { id: 'a', pgn: '1.e4 c5' },
    { id: '', pgn: '1.e4 e6' },
    { id: 'has/slash', pgn: '1.e4 d5' },
    { id: 'empty', pgn: '{only a comment}' },
    { id: 'nopgn' },
    { id: 'black-first', pgn: '1...e5' },
  ])]);
  assert.deepStrictEqual(courses[0].lines.map((l) => l.id), ['a']);
  const why = (id) => msgs.find((m) => m.startsWith(`c/${id}:`));
  assert.ok(why('a').includes('duplicate line id'));
  assert.ok(why('(no id)').includes('invalid line id'));
  assert.ok(msgs.some((m) => m.includes('invalid line id "has/slash"')));
  assert.ok(why('empty').includes('no moves'));
  assert.ok(why('nopgn').includes('pgn is missing'));
  assert.ok(why('black-first').includes('move number 1...'));
}

// Problems with a whole course: it is left out and reported.
{
  const { courses, msgs } = load([
    course([{ id: 'a', pgn: '1.e4' }], { side: 'white' }),
    course([{ id: 'a', pgn: '1.e4' }], { id: 'two' }),
    course([{ id: 'a', pgn: '1.e4' }], { id: 'two' }),
    course([{ id: 'x', pgn: '1.e5' }], { id: 'allbad' }),
  ]);
  assert.deepStrictEqual(courses.map((c) => c.id), ['two']);
  assert.ok(msgs.some((m) => m.includes("side must be 'w' or 'b'")));
  assert.ok(msgs.includes('two: duplicate course id'));
  assert.ok(msgs.includes('allbad: no valid lines'));
  assert.throws(() => buildCourse(null));
}

// The same local line id in two courses gives two different keys.
{
  const { courses, msgs } = load([white, black]);
  assert.deepStrictEqual(msgs, []);
  const keys = courses.flatMap((c) => c.lines.map((l) => l.key));
  assert.ok(keys.includes('fixture-white/line-a') && keys.includes('fixture-black/line-a'));
  assert.strictEqual(new Set(keys).size, keys.length);
}

console.log('loader: bad lines rejected whole with diagnostics; keys are per course');
