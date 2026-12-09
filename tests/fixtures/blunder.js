/* Test course whose White move hangs the queen: the engine check must fail on it. */
(function (root) {
  const course = {
    id: 'fixture-blunder',
    title: 'Fixture Blunder',
    side: 'w',
    moves: '1.e4 e5',
    sections: [{
      id: 's',
      title: 'Blunder',
      lines: [{ id: 'hang', title: 'Queen hangs', pgn: '1.e4 e5 2.Qh5 Nc6 3.Qxe5+ Nxe5' }],
    }],
  };
  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
