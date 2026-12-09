/* Test course, Black side. Shares line ids with white.js on purpose (per-course progress keys). */
(function (root) {
  const course = {
    id: 'fixture-black',
    title: 'Fixture Black',
    side: 'b',
    moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5',
    tagline: 'Test course for Black.',
    description: 'Two Ruy Lopez lines used by the tests.',
    sections: [{
      id: 'ruy',
      title: 'Ruy Lopez',
      moves: '3...a6',
      summary: 'Test section.',
      lines: [
        { id: 'line-a', title: 'Closed', pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O' },
        { id: 'line-b', title: 'Exchange', pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.O-O f6' },
      ],
    }],
  };
  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
