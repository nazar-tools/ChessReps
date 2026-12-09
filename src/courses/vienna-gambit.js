/* Vienna Gambit course for Lines. Moves are standard theory (sources: Wikipedia "Vienna Game",
 * 365chess C29 names, Lichess/Chess.com analyses) and every line is checked with Stockfish 16.
 * Comments are written for this app. PGN movetext: {comments} attach to the move before them. */
(function (root) {
  const course = {
    id: 'vienna-gambit',
    title: 'Vienna Gambit',
    side: 'w',
    eco: 'C29',
    moves: '1.e4 e5 2.Nc3 Nf6 3.f4',
    tagline: 'Hit e5, open the f-file, and make Black prove they know the theory.',
    description:
      'Answer 1...e5 with 2.Nc3 and 3.f4. White attacks e5 at once and offers the f-pawn to open lines. ' +
      'Most club players either grab the pawn or drift into a passive position; the critical 3...d5 is covered in two systems (5.Nf3 and 5.Qf3).',
    sections: [
      {
        id: 'accepted',
        title: 'Gambit Accepted',
        moves: '3...exf4',
        summary: 'Black grabs the pawn. Kick the knight home with 4.e5, cover h4 with Nf3, then build the centre with d4 and win the pawn back on f4.',
        lines: [
          {
            id: 'acc-main',
            title: 'Main line: 7.Qe2 pin',
            pgn: `1.e4 e5 2.Nc3 {The Vienna. The knight guards e4 and, unlike 2.Nf3, leaves the f-pawn free to advance.}
              Nf6 3.f4 {The Vienna Gambit: White attacks e5 and offers the f-pawn to open lines.}
              exf4 {Accepting is the most common reply at club level, and it lets White gain time.}
              4.e5 {Kicks the knight. With no pawn on e5 any more, it has no good square.}
              Ng8 {Back home, the safest retreat. 4...Nh5?? loses the knight to Qxh5.}
              5.Nf3 {Develops and blocks ...Qh4+, the check to watch for in every Vienna Gambit line.}
              d6 {Black attacks e5 to free their game.}
              6.d4 {Claims the centre and opens the c1-bishop's path to f4.}
              dxe5 7.Qe2! {The key move. 7.dxe5? lets Black trade queens on d1. Now the e5-pawn is pinned to the king and cannot take on d4.}
              Be7 {Breaks the pin.}
              8.Qxe5 {Wins back one pawn and keeps queens on the board.}
              Nf6 9.Bxf4 {And now the other. Material is level, White leads in development and can castle on either side. Bd3 or Bc4 comes next.}`,
          },
          {
            id: 'acc-bb4',
            title: '7...Bb4: into a pleasant ending',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4 dxe5 7.Qe2
              Bb4 {Pins the c3-knight and hopes to keep the extra pawn.}
              8.Qxe5+ {Wins a pawn back with check.}
              Qe7 9.Bxf4 {Both pawns are back and every White piece points at the centre.}
              Nc6 {Hits the queen.}
              10.Qxe7+ Ncxe7 11.Bd3 {Queens are off, but White is better developed and the f4-bishop eyes c7. Next: castle and bring a rook to e1.}`,
          },
          {
            id: 'acc-nc6',
            title: '5...Nc6: Black skips ...d6',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3
              Nc6 {Develops, but does nothing about White's centre.}
              6.d4 {Same plan: centre first, then Bxf4.}
              d5 {Black's best: fixes the centre and frees the c8-bishop.}
              7.Bxf4 {Pawn back. The e5-pawn takes f6 away from Black's pieces and cramps the kingside.}
              Nge7 8.Qd2 {Guards the f4-bishop before ...Ng6 can hit it, and clears d1 so White can castle queenside. Bd3 comes next.}
              Be6 9.Bd3 {Simple development. White has more space and an easy plan: castle, then push on the kingside.}`,
          },
          {
            id: 'acc-qe7',
            title: '4...Qe7: pin against pin',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5
              Qe7 {Pins the e5-pawn to the king, hoping the knight can stay on f6.}
              5.Qe2 {Answers a pin with a pin: e5 is now defended and the knight still has to move.}
              Ng8 6.Nf3 {Develops and covers h4. Watch for 6...d6?, which loses to 7.Nd5! (see Traps).}
              Nc6 7.d4 {Centre first.}
              d5 8.Nxd5! {Takes the pawn and attacks the queen.}
              Qd8 9.Nxf4 {The gambit pawn is back too. White leads in development and Black's king is still in the centre.}`,
          },
        ],
      },
      {
        id: 'main',
        title: 'Main Line: 5.Nf3',
        moves: '3...d5 4.fxe5 Nxe4 5.Nf3',
        summary: "3...d5 is Black's best answer: strike back in the centre. After 4.fxe5 Nxe4 the classical 5.Nf3 develops, keeps out ...Qh4+ and prepares d4 or Qe2.",
        lines: [
          {
            id: 'main-breyer',
            title: 'Breyer Variation: 5...Be7',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 {Black's most principled reply: counter-attack in the centre instead of defending e5.}
              4.fxe5 {Take the pawn. The e5-pawn gains space and takes f6 from Black's pieces.}
              Nxe4 {The knight lands on a strong central square.}
              5.Nf3 {The classical move: develops and keeps ...Qh4+ out.}
              Be7 {The Breyer Variation, Black's most common choice here.}
              6.Qe2 {Puts pressure on the e4-knight.}
              Nxc3 7.dxc3 {Recapture toward the centre: the d-file opens and the c1-bishop is free.}
              c5 8.Bf4 {Develops and guards e5.}
              Nc6 9.O-O-O {Castling long puts a rook on the half-open d-file at once, aiming at d5.}
              Be6 10.h4 {A typical plan: gain kingside space and prepare a pawn storm. Roughly level, with chances for both sides.}`,
          },
          {
            id: 'main-kaufmann',
            title: 'Kaufmann: 5...Bg4 6.Qe2 Nxc3',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
              Bg4 {Pins the f3-knight to the queen.}
              6.Qe2 {The Kaufmann Variation: unpins and hits the e4-knight at once.}
              Nxc3 7.dxc3 {Opens the d-file and the c1-bishop.}
              c6 {Shores up d5.}
              8.Be3 {Develop, keeping long castling in mind.}
              Qa5 9.h3 {Ask the bishop to decide.}
              Bh5 10.Qf2 {Steps out of the pin on the f3-knight. Roughly level, with the e5-pawn giving White extra space.}`,
          },
          {
            id: 'main-kaufmann-nc5',
            title: 'Kaufmann: 6...Nc5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Bg4 6.Qe2
              Nc5 {Keeps the knight, but it blocks the c-pawn.}
              7.d4 {Gains time on the knight and builds a big centre.}
              Ne6 8.Be3 {Protects d4 solidly.}
              Nc6 9.Qf2 {Steps out of the pin on the f3-knight.}
              Be7 10.h4 {Takes g5 away from Black's pieces and grabs kingside space. Balanced, but easier for White to play.}`,
          },
          {
            id: 'main-bc5',
            title: '5...Bc5: block the diagonal',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
              Bc5 {Aims at f2: ...Bf2+ is a real threat.}
              6.d4 {Blocks the diagonal and gains time.}
              Bb4 {Pins the c3-knight instead.}
              7.Bd2 {Unpins, so the c3-knight attacks e4 again.}
              c5 8.Bd3 {Hits the knight a second time. Level, with sharp play ahead.}`,
          },
          {
            id: 'main-nc6',
            title: '5...Nc6: 6.Bb5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
              Nc6 {Develops and eyes e5 and d4.}
              6.Bb5 {Pins the knight, so it cannot take on e5 or jump to d4.}
              Bc5 7.d4 {Blocks the bishop with tempo.}
              Bb6 8.O-O {Castles; the rook now stands on the half-open f-file.}
              O-O 9.a4 {Threatens a5, trapping the bishop on b6.}
              a5 10.Be3 {Develops and protects d4. Level, with a comfortable position for White.}`,
          },
        ],
      },
      {
        id: 'paulsen',
        title: 'Paulsen Attack: 5.Qf3',
        moves: '3...d5 4.fxe5 Nxe4 5.Qf3',
        summary: "A sharper fifth move: the queen hits the e4-knight at once and eyes f7 and d5. Learn this as an alternative to 5.Nf3, and know Black's ...Nc6 resource.",
        lines: [
          {
            id: 'paulsen-nc6',
            title: '5...Nc6: the main line',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4
              5.Qf3 {The Paulsen Attack: hits the e4-knight right away.}
              Nc6 {The best reply, a counter-attack. Don't grab the knight: 6.Nxe4? Nd4! attacks the queen and c2.}
              6.Bb5 {Pins the c6-knight, so ...Nd4 is off.}
              Nxc3 7.dxc3 {Recapture toward the centre; the c1-bishop is free.}
              Qh4+ 8.g3 Qe4+ 9.Qxe4 dxe4 10.Be3 {A level endgame. Plan: Ne2, castle long, and pressure on the e4-pawn.}`,
          },
          {
            id: 'paulsen-bardeleben',
            title: 'Bardeleben: 5...f5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Qf3
              f5 {The Bardeleben Variation: props up the knight with a pawn.}
              6.d3 {Challenges the knight at once.}
              Nxc3 7.bxc3 d4 {Thematic: fixes the c3-pawn and gains space.}
              8.Qf4 {Hits d4 and keeps an eye on f5.}
              Nc6 9.Nf3 Bc5 10.Bb2 {Develops; if ...dxc3, the bishop recaptures. Roughly level.}`,
          },
          {
            id: 'paulsen-nxc3',
            title: '5...Nxc3: 6.bxc3',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Qf3
              Nxc3 {Trades off the attacked knight.}
              6.bxc3 {Recapture toward the centre: the b-file opens and c3 will support d4.}
              c5 7.Bb5+ {Develops with check.}
              Nc6 8.Ne2 {The knight heads for f4 or g3, and castling comes next.}
              Be7 9.O-O {Both sides are nearly developed. White's plan: d4 and pressure down the f-file.}`,
          },
        ],
      },
      {
        id: 'declined',
        title: 'Declined: 3...d6',
        moves: '3...d6',
        summary: 'Solid but passive. Black keeps e5 protected, and the game resembles a King\'s Gambit Declined. Develop with Nf3 and Bb5 and keep the tension.',
        lines: [
          {
            id: 'd6-bd7',
            title: '4...Nc6 5.Bb5 Bd7',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d6 {Solid: keeps e5 protected, but hands White the initiative.}
              4.Nf3 {Develops and adds pressure on e5.}
              Nc6 5.Bb5 {Pins the knight that defends e5.}
              Bd7 6.d3 {Quiet but strong: now Bxc6 followed by fxe5 wins a pawn.}
              exf4 {Black releases the tension.}
              7.Bxf4 {Easy development and the half-open f-file for White.}
              Be7 8.d4 {The d-pawn takes the next step. White has a broad centre and a pleasant game.}`,
          },
          {
            id: 'd6-bg4',
            title: '4...Nc6 5.Bb5 Bg4',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d6 4.Nf3 Nc6 5.Bb5
              Bg4 {Pins the f3-knight in return.}
              6.h3 {Ask the question.}
              Bxf3 7.Qxf3 {The queen recaptures and now eyes the f-file and f7.}
              Be7 8.fxe5 dxe5 9.Bxc6+ {Damages Black's pawns: the c-pawns are doubled and the a-pawn is isolated.}
              bxc6 10.d3 {Simple. White's plan: castle, Qg3 or Qf2, and target the weak black pawns.}`,
          },
          {
            id: 'd6-exf4',
            title: '4...exf4 5.d4',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d6 4.Nf3
              exf4 {Grabs the pawn after all.}
              5.d4 {Builds the centre; the f4-pawn is not going anywhere.}
              d5 6.exd5 {Opens the e-file toward Black's king.}
              Bb4 7.Qe2+ {Check on the open file.}
              Qe7 8.Bxf4 {Pawn back.}
              Nxd5 9.Qxe7+ Nxe7 10.O-O-O {Castles out of the pin and threatens Bxc7. White is better.}`,
          },
        ],
      },
      {
        id: 'offbeat',
        title: 'Offbeat 3rd moves',
        moves: '3...Nc6 · 3...Bc5',
        summary: 'Moves that ignore the threat to e5. Take on e5 and chase Black\'s pieces with tempo.',
        lines: [
          {
            id: 'nc6-nc6',
            title: '3...Nc6: knights chased home',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4
              Nc6 {Natural, but it ignores the threat to e5.}
              4.fxe5 {Win the pawn.}
              Nxe5 {Pawn back, but the knight is now a target.}
              5.d4 {Kicks the knight with tempo and takes the centre.}
              Nc6 6.e5 {Kicks the other knight too.}
              Ng8 7.Nf3 {White has a big lead in space and development for free.}
              d6 8.Bb5 {Pins the c6-knight so it can't join the attack on e5. White is clearly better.}`,
          },
          {
            id: 'nc6-ng6',
            title: '3...Nc6: 5...Ng6',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 Nc6 4.fxe5 Nxe5 5.d4
              Ng6 6.e5 {Same idea: chase the f6-knight away.}
              Ng8 7.Nf3 d5 8.Bd3 {Aims at the g6-knight and prepares castling. White is clearly better.}`,
          },
          {
            id: 'bc5',
            title: '3...Bc5?: 4.fxe5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4
              Bc5 {Develops, but leaves e5 to its fate.}
              4.fxe5 {Take it.}
              Nxe4 {A counter-trick.}
              5.Nxe4 {Take the knight; the check on h4 is coming.}
              Qh4+ 6.Ng3 Bxg1 7.Rxg1 {White is a piece up.}
              Nc6 8.Qh5 {Offers a queen trade: when you are a piece up, trades help.}
              Qxh5 9.Nxh5 {A clean extra piece.}`,
          },
        ],
      },
      {
        id: 'traps',
        title: 'Traps',
        moves: 'Short wins',
        summary: "Short lines where Black's natural move loses material. Know them cold; they win games at blitz speed.",
        lines: [
          {
            id: 'trap-nh5',
            title: '4...Nh5??: the open diagonal',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5
              Nh5?? {Looks safe on the edge, but the d1-h5 diagonal is wide open.}
              5.Qxh5 {A free knight. If 5...Qh4+, 6.Qxh4 takes the queen too.}`,
          },
          {
            id: 'trap-nd5',
            title: '6...d6?: 7.Nd5!',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Qe7 5.Qe2 Ng8 6.Nf3
              d6? {Natural, but it walks into a double attack.}
              7.Nd5! {Hits the queen and threatens Nxc7+.}
              Qd7 8.Nxc7+ {Forks king and rook. (8.exd6+ is even stronger, but the fork is easiest to remember: after 8...Kd8, 9.Nxa8 wins the rook.)}
              Qxc7 9.exd6+ {Discovered check from the queen on e2, and the pawn now attacks the queen on c7.}
              Be7 10.dxc7 {White wins the queen.}`,
          },
          {
            id: 'trap-nxe4',
            title: '3...Nc6 4.fxe5 Nxe4?',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 Nc6 4.fxe5
              Nxe4? {Looks like it wins the pawn back, but the knight is simply loose.}
              5.Nxe4 {White is a piece up.}
              Qe7 {Attacks e5 and lines up on the e-file.}
              6.Nf3 {Defends e5 and develops.}
              Nxe5 7.Nxe5 Qxe5 {Now the e4-knight is pinned to the king.}
              8.Qe2 {Protects the pinned knight. White keeps an extra piece for a pawn.}`,
          },
        ],
      },
    ],
  };

  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
