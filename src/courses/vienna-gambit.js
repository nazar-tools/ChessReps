/* Vienna Game and Gambit course for Lines. Moves are standard theory (sources: the Lichess masters
 * database for move choices, Wikipedia "Vienna Game", 365chess C25-C29 names) and every line is checked
 * with Stockfish 16. Comments are written for this app. PGN movetext: {comments} attach to the move before them. */
(function (root) {
  const course = {
    id: 'vienna-gambit',
    title: 'Vienna Game and Gambit',
    side: 'w',
    eco: 'C25-C29',
    moves: '1.e4 e5 2.Nc3',
    tagline: 'Hit e5 with f4, aim at f7 with Bc4, and make Black prove they know the theory.',
    description:
      'Answer 1...e5 with 2.Nc3. Against 2...Nf6, the Vienna Gambit 3.f4 attacks e5 at once and offers the f-pawn to open lines; ' +
      'the critical 3...d5 is covered in two systems (5.Nf3 and 5.Qf3). Against 2...Nc6 and 2...Bc5, 3.Bc4 aims at f7 and keeps f4 for later. ' +
      'Rarer second moves get simple, sound answers.',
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
          {
            id: 'acc-g5',
            title: '5...g5: Black keeps the pawn',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3
              g5 {Black tries to hold on to the f4-pawn, King's Gambit style.}
              6.d4 {Centre first. The c1-bishop now eyes f4 and g5.}
              d5 7.exd6 {Takes en passant and opens the e-file toward Black's king.}
              Bxd6 8.Qe2+ {Check on the open file.}
              Kf8 {The engine's choice, though it costs Black the right to castle.}
              9.h4 {Strikes at the g5-pawn that holds f4 together.}
              Bf5 10.hxg5 {Opens the h-file for the h1-rook.}
              Nc6 11.Bd2 {Develops and prepares to castle long. White is better: Black's king can't castle and the f4-pawn is a target.}`,
          },
          {
            id: 'acc-d5',
            title: '5...d5: 6.d4 and Bxf4',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3
              d5 {Frees the c8-bishop and fixes the centre.}
              6.d4 {Centre first, as always in this line.}
              Ne7 {Heading for g6 or f5 to protect the f4-pawn.}
              7.Bxf4 {Wins the pawn back before Black can defend it.}
              Nbc6 8.Qd2 {Protects the f4-bishop and clears d1 for a rook. (5...Nc6 6.d4 d5 leads to a similar position.)}
              Bf5 9.O-O-O {Castles long; Bd3 and a kingside pawn push come next. White has more space and is slightly better.}`,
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
          {
            id: 'main-breyer-f5',
            title: 'Breyer: 6...f5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.Qe2
              f5 {Props up the e4-knight with a pawn, as in the Bardeleben (5.Qf3 f5).}
              7.d3 {Challenge the knight at once.}
              Nxc3 8.bxc3 {Recapture toward the centre; the b-file opens for a rook.}
              O-O 9.g3 {Prepares Bg2 to press on d5.}
              c5 10.Bg2 Nc6 11.O-O {Level. White's plans: Rb1 against the b7-pawn, and more pressure on d5.}`,
          },
          {
            id: 'main-breyer-ng5',
            title: 'Breyer: 6...Ng5',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.Qe2
              Ng5 {Offers to trade the knight for White's f3-knight.}
              7.d4 {Builds the centre.}
              Nxf3+ 8.Qxf3 {Now the queen eyes d5 and f7.}
              Nc6 9.Be3 Be6 10.O-O-O {Castling long puts a rook behind the d-pawn. Level, with chances for both sides.}`,
          },
          {
            id: 'main-breyer-oo',
            title: 'Breyer: 7...O-O',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.Qe2 Nxc3 7.dxc3
              O-O {Castles first and keeps ...c5 for later.}
              8.Bf4 {The same set-up as against 7...c5: guard e5, then castle long.}
              c5 9.O-O-O {The rook lands on the d-file at once, opposite d5.}
              Qa5 10.a3 {Blocks the queen's path to a2. Level and sharp: White pushes the h-pawn, Black attacks on the queenside.}`,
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
          {
            id: 'd6-nbd7',
            title: '4...Nbd7: Philidor set-up',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 d6 4.Nf3
              Nbd7 {The Philidor set-up: the knight backs up the e5-pawn.}
              5.Bc4 {Points at f7, the weak spot while Black's king is in the centre.}
              Be7 6.O-O O-O 7.d3 {Calm: White keeps the tension and lets Black decide about e5.}
              c6 8.a4 {Stops ...b5, which would hit the c4-bishop. Level. If Black takes on f4, Bxf4 gives White easy development and the half-open f-file.}`,
          },
        ],
      },
      {
        id: 'offbeat',
        title: 'Offbeat 3rd moves',
        moves: '3...Nc6 · 3...Bc5 · 3...Bb4',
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
          {
            id: 'bb4',
            title: '3...Bb4: 4.fxe5 and 6.Qg4',
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4
              Bb4 {Pins the c3-knight and eyes e4.}
              4.fxe5 {Take the pawn. 4...Nxe4? now drops a piece to 5.Nxe4 (see Traps).}
              Bxc3 5.dxc3 {Recapture toward the centre; the c1-bishop's diagonal opens.}
              Nxe4 6.Qg4! {Hits the e4-knight and the g7-pawn at once.}
              d5 7.Qxg7 Rf8 8.Bh6 {Piles up on the f8-rook.}
              Ke7 9.Qxf8+ Qxf8 10.Bxf8+ Kxf8 {White is up the exchange and a pawn.}`,
          },
        ],
      },
      {
        id: 'game-nc6',
        title: 'Vienna Game: 2...Nc6',
        moves: '2...Nc6 3.Bc4',
        summary: 'Against 2...Nc6, 3.Bc4 aims at f7 and leaves the f-pawn free. After 3...Nf6, 4.d3 guards e4 and f4 often follows; after 3...Bc5, the sharp 4.Qg4 hits g7 at once.',
        lines: [
          {
            id: 'nc6-na5',
            title: '4...Na5: 5.Bb3',
            pgn: `1.e4 e5 2.Nc3 Nc6 {The second most common reply: Black develops and keeps ...Nf6 for later.}
              3.Bc4 {Aims at f7 and leaves the f-pawn free to advance.}
              Nf6 4.d3 {Supports e4 and keeps f4 in reserve.}
              Na5 {The most popular reply: Black goes after the bishop.}
              5.Bb3 {Keep the bishop. If Black takes, the a-pawn recaptures and the a-file opens for the rook.}
              Nxb3 6.axb3 d5 {Black uses the time to strike in the centre.}
              7.exd5 Nxd5 8.Nf3 {Develops and attacks e5.}
              Nxc3 9.bxc3 Bd6 10.O-O O-O 11.Re1 {Level. White has a solid centre and the half-open a-file; Black has the bishop pair.}`,
          },
          {
            id: 'nc6-bb4',
            title: '4...Bb4: 5.Ne2',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3
              Bb4 {Pins the c3-knight and threatens ...Bxc3+ to double White's pawns.}
              5.Ne2 {Supports c3, so ...Bxc3+ can be met by Nxc3 with no damage.}
              d5 {Black strikes in the centre while White's king is still in the middle.}
              6.exd5 Nxd5 7.O-O {Castle first: the e2-knight already covers c3.}
              Be6 8.Nxd5 Bxd5 9.a3 {Asks the b4-bishop where it is going.}
              Be7 10.Nc3 {The knight comes back to c3 and attacks the d5-bishop. Level.}`,
          },
          {
            id: 'nc6-bg4',
            title: '4...Bc5 5.f4 d6 6.Nf3 Bg4',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3
              Bc5 {Both bishops now aim at the other side's f-pawn.}
              5.f4 {The point of 4.d3: White plays the gambit idea with the bishop already on c4.}
              d6 {Black keeps e5 protected, the most common answer.}
              6.Nf3 Bg4 {Pins the f3-knight to the queen.}
              7.Na4! {Goes after the c5-bishop, Black's best piece. Careful: 7.h3? Bxf3 8.Qxf3 Nd4 hits the queen and c2.}
              Bb6 8.Nxb6 axb6 9.c3 {Takes d4 away from Black's knight.}
              O-O 10.O-O {Level. White has the bishop pair and can open the f-file with fxe5 at the right moment.}`,
          },
          {
            id: 'nc6-a6',
            title: '4...Bc5 5.f4 d6 6.Nf3 a6',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.f4 d6 6.Nf3
              a6 {Makes room for the bishop on a7, out of reach of Na4.}
              7.f5 {Gains space on the kingside and shuts in the c8-bishop.}
              Na5 8.Bb3 {Keeps the bishop on the a2-g8 diagonal.}
              Nxb3 9.axb3 b5 10.Qe2 {Level. The f5-pawn cramps Black's kingside; Bg5 comes next to pin the f6-knight.}`,
          },
          {
            id: 'nc6-exf4',
            title: '4...Bc5 5.f4 exf4',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.f4
              exf4 {Grabs the pawn, as in the gambit.}
              6.Bxf4 {Takes straight back. The bishop is active and the f-file is half-open.}
              O-O 7.Qd2 {Protects the bishop and prepares to castle long.}
              d6 8.Nf3 Na5 {Goes after the c4-bishop.}
              9.O-O-O {Castles long; if ...Nxc4, dxc4 half-opens the d-file for the rook. Level, with opposite-side castling.}`,
          },
          {
            id: 'qg4-g6',
            title: '3...Bc5 4.Qg4 g6',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4
              Bc5 {Mirrors White's bishop, but now g7 is loose.}
              4.Qg4 {Hits g7. Every natural defence has a drawback.}
              g6 {The most common reply: it blocks the queen but weakens the dark squares around the king.}
              5.Qf3 {Now the queen and the c4-bishop both aim at f7: Qxf7 mate is threatened.}
              Nf6 6.Nge2 {Develops and gets ready to castle.}
              d6 7.d3 Bg4 8.Qg3 {Steps out of the attack and keeps the queen active.}
              Bxe2 9.Nxe2 Na5 10.Bb3 {Keeps the bishop. White has the bishop pair and a pleasant game.}`,
          },
          {
            id: 'qg4-kf8',
            title: '3...Bc5 4.Qg4 Kf8',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
              Kf8 {Covers g7 and keeps the pawns intact, but Black can no longer castle. (4...Bf8 is met the same way, with 5.Qg3.)}
              5.Qg3 {Steps back before ...Nf6 or ...d5 can gain time on it. The queen still eyes e5 and g7.}
              Nd4 6.Bb3 {Keeps the bishop and covers c2, which the d4-knight was eyeing.}
              d6 7.Nge2 {Challenges the d4-knight.}
              Nf6 8.d3 Nh5 {Hits the queen.}
              9.Qg5 Qxg5 10.Bxg5 {Queens are off. Level: Black's king can't castle, but with queens gone that matters less.}`,
          },
          {
            id: 'qg4-nd4',
            title: '3...Bc5 4.Qg4 Nd4',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
              Nd4 {The engine's choice: Black gives up the g7-pawn for quick development.}
              5.Qxg7 Qf6 {Attacks the queen and offers a trade.}
              6.Qxf6 Nxf6 7.Bd3 {Covers c2, which the d4-knight was eyeing.}
              Rg8 8.g3 {Guards g2. White is a pawn up; Black has active pieces in return. Level.}`,
          },
          {
            id: 'qg4-qf6',
            title: '3...Bc5 4.Qg4 Qf6',
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
              Qf6 {Defends g7 and threatens ...Qxf2+.}
              5.Nd5! {Counter-attacks: the f6-queen and the c7-pawn are both hit.}
              Qxf2+ {Black takes up the challenge. Retreating loses material, for example 5...Qg6? 6.Qxg6 hxg6 7.Nxc7+.}
              6.Kd1 {The king is safe enough in the centre, and Black's queen is now short of squares.}
              Kf8 {Guards g7.}
              7.Nh3 {Hits the queen. 7...d6?? loses it to 8.Nxf2 (see Traps).}
              h5 {Counter-attacks White's queen first.}
              8.Qg5 {Keeps the queen on the kingside, where it presses on g7 and e7.}
              Qd4 9.d3 {Opens the c1-bishop.}
              Be7 10.Qg3 {White is a pawn down but better: Black's king is stuck on f8 and the h8-rook is out of play.}`,
          },
        ],
      },
      {
        id: 'game-bc5',
        title: 'Vienna Game: 2...Bc5',
        moves: '2...Bc5 3.Bc4',
        summary: "Against 2...Bc5, 3.Bc4 mirrors Black's bishop. After 3...Nf6 4.d3 the game is calmer: keep the bishop safe, castle, and trade off the c5-bishop with Na4 when it helps. 4...Nc6 5.f4 leads to the 2...Nc6 lines.",
        lines: [
          {
            id: 'bc5-c6',
            title: '3...Nf6 4.d3 c6',
            pgn: `1.e4 e5 2.Nc3 Bc5 {Develops the bishop toward f2 before the knights.}
              3.Bc4 {The mirror move. 3...Nc6 leads to the 2...Nc6 section.}
              Nf6 4.d3 {Supports e4 and keeps f4 in reserve.}
              c6 {The most common move: Black prepares ...d5 to blunt the c4-bishop. (4...Nc6 5.f4 leads to the 2...Nc6 lines.)}
              5.Nf3 d6 6.O-O O-O 7.a3 {Makes a2 available, so the bishop can step back when ...b5 or ...d5 hits it.}
              b5 8.Ba2 {The bishop is safe on a2 and still aims at f7. Level, with a quiet game ahead.}`,
          },
          {
            id: 'bc5-d6',
            title: '3...Nf6 4.d3 d6: 5.Na4',
            pgn: `1.e4 e5 2.Nc3 Bc5 3.Bc4 Nf6 4.d3
              d6 {Solid: Black supports e5 and opens the c8-bishop.}
              5.Na4 {Goes after the c5-bishop, Black's best piece.}
              Bb6 6.Nxb6 axb6 7.Nf3 O-O 8.O-O {Level. White has the bishop pair; Black has the half-open a-file.}`,
          },
          {
            id: 'bc5-d6-early',
            title: '3...d6: 4.Na4',
            pgn: `1.e4 e5 2.Nc3 Bc5 3.Bc4
              d6 {Supports e5 before developing the king's knight.}
              4.Na4 {The same idea: trade off the c5-bishop before it settles.}
              Bb6 5.Nxb6 axb6 6.d3 Nf6 7.Nf3 O-O 8.O-O {Level. The bishop pair gives White long-term chances.}`,
          },
        ],
      },
      {
        id: 'game-rare',
        title: 'Vienna Game: rare 2nd moves',
        moves: '2...d6 · 2...Bb4 · 2...c6',
        summary: "Moves that don't challenge White right away. Take the centre with d4 or win the e5-pawn, and develop.",
        lines: [
          {
            id: 'rare-d6',
            title: '2...d6: Philidor, 4...Nbd7',
            pgn: `1.e4 e5 2.Nc3 d6 {Philidor-style: solid, but passive.}
              3.Nf3 {Develops and attacks e5. 3...Nf6 4.d4 reaches the Philidor Defence.}
              Nf6 4.d4 {Takes the centre.}
              Nbd7 {Holds e5: the Hanham set-up.}
              5.Bc4 {Aims at f7, the weak spot while Black's king is in the centre.}
              Be7 6.O-O O-O 7.a4 {Takes space on the queenside and stops ...b5. White has more space and a comfortable game.}`,
          },
          {
            id: 'rare-d6-exd4',
            title: '2...d6: Philidor, 4...exd4',
            pgn: `1.e4 e5 2.Nc3 d6 3.Nf3 Nf6 4.d4
              exd4 {Gives up the centre to free Black's pieces.}
              5.Nxd4 {White has a big centre and free development.}
              Be7 6.Bc4 O-O 7.O-O {White is slightly better: more space and the easier development.}`,
          },
          {
            id: 'rare-bb4',
            title: '2...Bb4: 3.Nf3',
            pgn: `1.e4 e5 2.Nc3 Bb4 {Pins the knight early, but leaves e5 without support.}
              3.Nf3 {Develops and attacks e5.}
              Nf6 4.Nxe5 {Take the pawn.}
              O-O 5.Be2 {Blocks the e-file in front of the king, since ...Re8 is coming.}
              Re8 6.Nd3 {Retreats the knight and attacks the b4-bishop.}
              Bxc3 7.dxc3 Nxe4 8.O-O {Black has won the pawn back, but White has the bishop pair and the half-open d-file. Slightly better for White.}`,
          },
          {
            id: 'rare-c6',
            title: '2...c6: 3.d4',
            pgn: `1.e4 e5 2.Nc3 c6 {Prepares ...d5, but it is slow.}
              3.d4 {Opens the centre before Black is ready.}
              d6 4.dxe5 dxe5 5.Qxd8+ Kxd8 {Black's king has lost the right to castle.}
              6.Be3 Nd7 7.Bc4 f6 8.O-O-O {Castles long and pins the d7-knight to the king. White is slightly better: Black's king is stuck in the centre.}`,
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
          {
            id: 'trap-ng4',
            title: '4...Ng4?: the loose knight',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5
              Ng4? {Looks active, but nothing defends the knight: the d7-pawn blocks the c8-bishop.}
              5.Qxg4 {A free piece.}
              d6 6.Qxf4 {And the gambit pawn too.}
              dxe5 7.Qxe5+ {White is a piece up.}`,
          },
          {
            id: 'trap-bb4',
            title: '3...Bb4 4.fxe5 Nxe4?',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nf6 3.f4 Bb4 4.fxe5
              Nxe4? {Black thinks the c3-knight is pinned. It isn't: the d2-pawn stands between the bishop and White's king.}
              5.Nxe4 {White is a piece up.}
              O-O 6.c3 {Hits the bishop; d4 comes next.}`,
          },
          {
            id: 'trap-qg4-mate',
            title: '4.Qg4 Nf6? 5.Qxg7 Rg8??',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
              Nf6? {Develops with a gain of time on the queen, but leaves g7 loose.}
              5.Qxg7 {Takes the pawn and hits the h8-rook.}
              Rg8?? {Natural, but it loses at once. 5...Rf8 was forced; after 6.Nf3 White is simply a pawn up.}
              6.Qxf7# {Mate: the c4-bishop supports the queen on f7.}`,
          },
          {
            id: 'trap-qg4-d6',
            title: '4.Qg4 Qf6: 7...d6??',
            trap: true,
            pgn: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4 Qf6 5.Nd5 Qxf2+ 6.Kd1 Kf8 7.Nh3
              d6?? {Opens the c8-bishop's line to White's queen, but forgets that Black's own queen is attacked.}
              8.Nxf2 {Takes the queen first.}
              Bxg4+ 9.Nxg4 {The queens are gone, and White is a piece up for a pawn.}`,
          },
        ],
      },
    ],
  };

  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
