/* Test course, White side. Shares line ids with black.js on purpose (per-course progress keys). */
(function (root) {
  const course = {
    id: 'fixture-white',
    title: 'Fixture White',
    side: 'w',
    moves: '1.d4 d5 2.c4',
    tagline: 'Test course for White.',
    description: 'Two Queen\'s Gambit lines used by the tests.',
    sections: [{
      id: 'qg',
      title: 'Queen\'s Gambit',
      moves: '2.c4',
      summary: 'Test section.',
      lines: [
        { id: 'line-a', title: 'Declined', pgn: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3' },
        { id: 'line-b', title: 'Accepted', pgn: '1.d4 d5 2.c4 dxc4 3.e4 e5 4.Nf3 exd4 5.Bxc4' },
      ],
    }],
  };
  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
