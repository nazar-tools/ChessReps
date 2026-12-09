/* Course loading for Lines. A line is checked from its first move to its last before it is
 * registered; one bad move rejects the whole line instead of leaving a shortened copy. */
(function (root) {
  const Chess = root.Chess || require('./chess.js');
  // Ids end up in progress keys as courseId/lineId, so no slashes or spaces.
  const ID = /^[a-z0-9][a-z0-9-]*$/i;
  const fenKey = (f) => f.split(' ').slice(0, 4).join(' ');
  const moveName = (num, color, san) => `${num}${color === 'w' ? '.' : '...'}${san}`;

  function compileLine(course, sec, l) {
    if (!l || typeof l !== 'object') throw new Error('line is not an object');
    if (typeof l.id !== 'string' || !ID.test(l.id)) throw new Error(`invalid line id ${JSON.stringify(l.id)}`);
    if (typeof l.pgn !== 'string') throw new Error('pgn is missing');
    const { intro, moves } = Chess.parsePgn(l.pgn);
    if (!moves.length) throw new Error('no moves');
    const c = new Chess();
    const plies = [];
    for (const mv of moves) {
      const fenBefore = c.fen();
      const num = parseInt(fenBefore.split(' ')[5], 10);
      const color = c.turn;
      if (mv.num !== undefined && (mv.num !== num || mv.black !== (color === 'b'))) {
        throw new Error(`move number ${mv.num}${mv.black ? '...' : '.'} does not match ${moveName(num, color, mv.san)}`);
      }
      const m = c.move(mv.san);
      if (!m) throw new Error(`illegal move ${moveName(num, color, mv.san)} in ${fenBefore}`);
      plies.push({
        san: m.san, glyph: (mv.san.match(/[!?]+$/) || [''])[0], comment: mv.comment || '',
        color: m.color, from: m.fromSq, to: m.toSq, fenBefore, fenAfter: c.fen(),
        num, capture: m.san.includes('x'),
      });
    }
    return Object.assign({}, l, { key: `${course.id}/${l.id}`, intro, plies, section: sec, course });
  }

  // Returns the course with only valid lines; course.rejected lists what was dropped and why.
  // Throws if the course itself is unusable.
  function buildCourse(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('course is not an object');
    if (typeof raw.id !== 'string' || !ID.test(raw.id)) throw new Error(`invalid course id ${JSON.stringify(raw.id)}`);
    if (raw.side !== 'w' && raw.side !== 'b') throw new Error(`${raw.id}: side must be 'w' or 'b'`);
    if (!Array.isArray(raw.sections) || !raw.sections.length) throw new Error(`${raw.id}: no sections`);
    const course = Object.assign({}, raw, { sections: [], lines: [], byId: {}, altIndex: new Map(), rejected: [] });
    course.startSans = Chess.parsePgn(raw.moves || '').moves.map((m) => Chess.normalizeSan(m.san));
    course.startPlies = course.startSans.length;
    const seen = new Set();
    raw.sections.forEach((s) => {
      const sec = Object.assign({}, s, { lines: [], course });
      (Array.isArray(s.lines) ? s.lines : []).forEach((l) => {
        let line;
        try {
          line = compileLine(course, sec, l);
          if (seen.has(l.id)) throw new Error('duplicate line id');
        } catch (err) {
          const id = l && typeof l.id === 'string' && l.id ? l.id : '(no id)';
          course.rejected.push({ line: id, error: err.message });
          return;
        } finally {
          if (l && l.id) seen.add(l.id);
        }
        sec.lines.push(line);
        course.lines.push(line);
        course.byId[line.id] = line;
        line.plies.forEach((p) => {
          if (p.color !== course.side) return;
          const key = fenKey(p.fenBefore);
          if (!course.altIndex.has(key)) course.altIndex.set(key, new Map());
          const bySan = course.altIndex.get(key);
          if (!bySan.has(p.san)) bySan.set(p.san, []);
          bySan.get(p.san).push(line.key);
        });
      });
      course.sections.push(sec);
    });
    if (!course.lines.length) throw new Error(`${raw.id}: no valid lines`);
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

  // Builds every course, reporting problems as "courseId/lineId: reason".
  function buildCourses(raws, report) {
    const out = [];
    const ids = new Set();
    for (const raw of raws) {
      try {
        if (raw && ids.has(raw.id)) throw new Error(`${raw.id}: duplicate course id`);
        const course = buildCourse(raw);
        ids.add(course.id);
        course.rejected.forEach((r) => report(`${course.id}/${r.line}: ${r.error}`));
        out.push(course);
      } catch (err) {
        report(err.message);
      }
    }
    return out;
  }

  const api = { buildCourse, buildCourses, fenKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LinesCourse = api;
})(typeof window !== 'undefined' ? window : globalThis);
