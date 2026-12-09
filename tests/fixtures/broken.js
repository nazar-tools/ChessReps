/* Test course with bad lines: the loader must drop them whole and say why. */
(function (root) {
  const course = {
    id: 'fixture-broken',
    title: 'Fixture Broken',
    side: 'w',
    moves: '1.e4 e5',
    sections: [{
      id: 's',
      title: 'Broken',
      lines: [
        { id: 'ok', title: 'Valid', pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6' },
        { id: 'cut', title: 'Illegal move midway', pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxe7 Nf6 5.O-O' },
        { id: 'numbering', title: 'Wrong move number', pgn: '1.e4 e5 2.Nf3 Nc6 4.Bb5 a6' },
      ],
    }],
  };
  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
