// Stored progress: upgrade from version 1, and backup checks.
const assert = require('assert');
const P = require('../src/progress.js');

const v1 = {
  v: 1,
  progress: {
    'acc-main': { level: 4, due: '2026-12-20', reps: 5, lapses: 1, clean: 3, learned: '2026-11-01', last: '2026-12-06' },
    'trap-nd5': { level: 8, due: '2027-06-01', reps: 12, lapses: 0, clean: 12, learned: '2026-10-01', last: '2026-10-04' },
  },
  activity: { '2026-12-06': { reps: 3, clean: 2, learned: 0, mistakes: 1, sec: 95.4 } },
  settings: { board: 'blue', coords: false, sound: true, haptics: true, speed: 'slow', newPerDay: 3, goal: 20, notes: true, skipStart: true },
  drill: { best: 9 },
};

// Version 1 keys move under the Vienna course with every field intact.
{
  const s = P.upgrade(JSON.parse(JSON.stringify(v1)));
  assert.strictEqual(s.v, 2);
  assert.deepStrictEqual(Object.keys(s.progress), ['vienna-gambit/acc-main', 'vienna-gambit/trap-nd5']);
  assert.deepStrictEqual(s.progress['vienna-gambit/acc-main'], v1.progress['acc-main']);
  assert.deepStrictEqual(s.progress['vienna-gambit/trap-nd5'], v1.progress['trap-nd5']);
  assert.deepStrictEqual(s.activity, v1.activity);
  assert.strictEqual(s.settings.board, 'blue');
  assert.strictEqual(s.settings.newPerDay, 3);
  assert.ok(!('skipStart' in s.settings));
  assert.deepStrictEqual(s.drill, { best: { 'vienna-gambit': 9 } });
  assert.deepStrictEqual(P.upgrade(JSON.parse(JSON.stringify(s))), s, 'upgrading twice changes nothing');
}

// Fresh start and junk.
assert.deepStrictEqual(P.upgrade(null).progress, {});
assert.deepStrictEqual(P.upgrade({ v: 2, settings: { board: 'purple', goal: '10' } }).settings, P.DEFAULTS);

// Backups that must be refused.
const bad = {
  'not JSON': '{"v": 1, "progress": {',
  'not an object': '[1, 2]',
  'unknown version': JSON.stringify({ v: 3, progress: {} }),
  'progress null': JSON.stringify({ v: 1, progress: null }),
  'progress missing': JSON.stringify({ v: 2 }),
  'level as text': JSON.stringify({ v: 1, progress: { a: { level: '3', due: '2026-12-01' } } }),
  'level too high': JSON.stringify({ v: 1, progress: { a: { level: 9, due: '2026-12-01' } } }),
  'level negative': JSON.stringify({ v: 1, progress: { a: { level: -1, due: '2026-12-01' } } }),
  'level fraction': JSON.stringify({ v: 1, progress: { a: { level: 2.5, due: '2026-12-01' } } }),
  'due as number': JSON.stringify({ v: 1, progress: { a: { level: 1, due: 20261201 } } }),
  'due impossible': JSON.stringify({ v: 1, progress: { a: { level: 1, due: '2026-02-30' } } }),
  'reps negative': JSON.stringify({ v: 1, progress: { a: { level: 1, due: '2026-12-01', reps: -1 } } }),
  'learned not a date': JSON.stringify({ v: 1, progress: { a: { level: 1, due: '2026-12-01', learned: 'yesterday' } } }),
  'v1 key with slash': JSON.stringify({ v: 1, progress: { 'x/a': { level: 1, due: '2026-12-01' } } }),
  'v2 key without course': JSON.stringify({ v: 2, progress: { a: { level: 1, due: '2026-12-01' } } }),
  'entry not an object': JSON.stringify({ v: 2, progress: { 'c/a': [1] } }),
  'activity bad day': JSON.stringify({ v: 2, progress: {}, activity: { today: { reps: 1 } } }),
  'activity bad number': JSON.stringify({ v: 2, progress: {}, activity: { '2026-12-01': { reps: -2 } } }),
  'setting bad choice': JSON.stringify({ v: 2, progress: {}, settings: { board: 'purple' } }),
  'setting bad type': JSON.stringify({ v: 2, progress: {}, settings: { sound: 'yes' } }),
  'setting out of range': JSON.stringify({ v: 2, progress: {}, settings: { goal: 0 } }),
  'v1 drill not a count': JSON.stringify({ v: 1, progress: {}, drill: { best: 'x' } }),
  'v2 drill not per course': JSON.stringify({ v: 2, progress: {}, drill: { best: 4 } }),
};
for (const [name, text] of Object.entries(bad)) {
  const r = P.readBackup(text);
  assert.ok(r.error && !r.state, `${name} should be refused`);
}

// Version 1 backups still restore, and a version 2 export comes back unchanged.
{
  const r = P.readBackup(JSON.stringify(v1));
  assert.ok(r.state, r.error);
  assert.strictEqual(r.state.progress['vienna-gambit/acc-main'].level, 4);
  const exported = JSON.stringify(r.state, null, 1);
  const back = P.readBackup(exported);
  assert.ok(back.state, back.error);
  assert.deepStrictEqual(back.state, r.state);
  assert.strictEqual(JSON.stringify(back.state, null, 1), exported);
}

console.log(`progress: version 1 upgrade keeps every field; ${Object.keys(bad).length} bad backups refused; round trip exact`);
