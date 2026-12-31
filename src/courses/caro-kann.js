/* Caro-Kann Defence course for Lines (Black). Main lines from standard theory; every Black move is checked
 * with Stockfish 16 (tests/engine_check.py). Comments are written for this app.
 * PGN movetext: {comments} attach to the move before them. */
(function (root) {
  const course = {
    id: 'caro-kann',
    title: 'Caro-Kann Defence',
    side: 'b',
    eco: 'B10-B19',
    moves: '1.e4 c6',
    tagline: 'A solid centre and clear plans: get the light-squared bishop out before ...e6.',
    description:
      'Answer 1.e4 with 1...c6 and 2...d5. Black builds a solid centre and develops the c8-bishop to f5 or g4 before ...e6, so it never gets shut in. ' +
      'This first version covers the main systems: the Advance, the Classical, the Exchange and Panov, the Two Knights, the Fantasy, and two sidelines.',
    sections: [
      {
        id: 'advance',
        title: 'Advance: 3.e5 Bf5',
        moves: '3.e5 Bf5',
        summary: "White grabs space with e5. Black puts the bishop on f5 first, then ...e6, and attacks the pawn chain with ...c5, or gains kingside space with ...h6 and ...g5.",
        lines: [
          {
            id: 'adv-short-c5',
            title: '4.Nf3 e6 5.Be2 c5',
            pgn: `1.e4 c6 {The Caro-Kann: Black prepares ...d5 and keeps the c8-bishop's diagonal open.}
              2.d4 d5 {Challenges e4 straight away.}
              3.e5 {The Advance: White grabs space and locks the centre.}
              Bf5 {The key idea of the Caro-Kann: the bishop gets out before ...e6 shuts it in.}
              4.Nf3 e6 5.Be2 {The Short system: quiet development, castling next.}
              c5 {Strikes at the base of White's pawn chain.}
              6.Be3 cxd4 7.Nxd4 Ne7 {Heading for c6 later.}
              8.O-O Nbc6 9.c3 Nxd4 10.Bxd4 Nc6 {Level. The knight hits the d4-bishop and the e5-pawn, which needs constant protection.}`,
          },
          {
            id: 'adv-short',
            title: '4.Nf3 e6 5.Be2 Nd7: ...h6 and ...g5',
            pgn: `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
              Nd7 {Flexible: the knight eyes e5 and supports ...c5 later.}
              6.O-O h6 {Gives the f5-bishop a retreat on h7 and prepares ...g5.}
              7.c3 Ne7 8.Nbd2 g5 {Takes the h4- and f4-squares away from White's knights.}
              9.Ne1 Bg7 {Level. The bishop presses on e5, and ...c5 comes next.}`,
          },
          {
            id: 'adv-c3',
            title: '4.c3: ...c5 against Nh4',
            pgn: `1.e4 c6 2.d4 d5 3.e5 Bf5
              4.c3 {Supports d4 and prepares Qb3 against b7, which the bishop left behind.}
              e6 5.Nf3 Nd7 6.Be2 Ne7 7.Nh4 {Goes after the f5-bishop.}
              c5 {Hits back in the centre instead of saving the bishop.}
              8.Nxf5 Nxf5 {Level. The knight on f5 eyes d4, and Black has already struck with ...c5.}`,
          },
          {
            id: 'adv-nc3',
            title: '4.Nc3 e6 5.g4',
            pgn: `1.e4 c6 2.d4 d5 3.e5 Bf5
              4.Nc3 e6 5.g4 {The sharpest try: chase the bishop with the pawns.}
              Bg6 6.Nge2 Ne7 {Supports the g6-bishop and gets ready for ...c5.}
              7.h4 h5 {Stops h4-h5, which would trap the bishop.}
              8.Nf4 hxg4 {Takes the pawn: the g4-pawn was holding White's kingside together.}
              9.Nxg6 Nxg6 10.h5 c5 {Counter-attacks the centre instead of moving the knight.}
              11.Bb5+ Nc6 {Black is slightly better: White's kingside is loose and the h-file is half-open for Black's rook.}`,
          },
          {
            id: 'adv-h4',
            title: '4.h4 h5',
            pgn: `1.e4 c6 2.d4 d5 3.e5 Bf5
              4.h4 {Threatens g4 and h5 to trap the bishop.}
              h5 {Stops the h-pawn for good, though the g5-square becomes a hole.}
              5.Bd3 Bxd3 6.Qxd3 e6 7.Nc3 Nd7 8.Nf3 Qb6 {Hits d4 and b2; ...c5 comes next. White has a little more space and is slightly better.}`,
          },
          {
            id: 'adv-bd3',
            title: '4.Bd3: ...Qb6 and ...Qa6',
            pgn: `1.e4 c6 2.d4 d5 3.e5 Bf5
              4.Bd3 {Offers the bishop trade straight away.}
              Bxd3 5.Qxd3 e6 6.Nf3 Qb6 {Targets d4 and b2.}
              7.O-O Qa6 {Offers a queen trade: in an endgame, White's extra space counts for less.}
              8.Qd1 c5 {White avoids the trade, so Black hits the centre. White is slightly better.}`,
          },
        ],
      },
      {
        id: 'classical',
        title: 'Classical: 4...Bf5',
        moves: '3.Nc3 dxe4 4.Nxe4 Bf5',
        summary: 'Black gives up the centre for free development. The f5-bishop gets chased to g6 or h7, so the plan is to trade it on d3, castle, and break with ...c5 later. 3.Nd2 dxe4 4.Nxe4 Bf5 leads to the same positions.',
        lines: [
          {
            id: 'cls-main',
            title: '5.Ng3 Bg6 6.h4 h6: main line',
            pgn: `1.e4 c6 2.d4 d5 3.Nc3 {Defends e4 with the knight. (3.Nd2 leads to the same lines.)}
              dxe4 4.Nxe4 Bf5 {Develops with a gain of time on the knight.}
              5.Ng3 Bg6 6.h4 {Threatens h5, which would trap the bishop.}
              h6 {Gives the bishop h7.}
              7.Nf3 Nd7 {Stops Ne5, which would hit the g6-bishop.}
              8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6 11.Bd2 Ngf6 12.O-O-O Be7 13.Kb1 O-O {Level. Black is solid; the usual plan is ...c5, often after ...Qc7.}`,
          },
          {
            id: 'cls-nf3',
            title: '5.Ng3 Bg6 6.Nf3',
            pgn: `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6
              6.Nf3 {Develops first, without the h-pawn push.}
              Nd7 {Covers e5 before White's knight can land there.}
              7.Bd3 e6 {If Bxg6, hxg6 opens the h-file for Black's rook.}
              8.O-O Ngf6 9.c4 Bxd3 10.Qxd3 Bd6 {Close to level. Black has finished developing and castles short next.}`,
          },
          {
            id: 'cls-bc4',
            title: '5.Ng3 Bg6 6.Bc4',
            pgn: `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6
              6.Bc4 {Aims at e6 and f7.}
              e6 {Blocks the bishop's diagonal.}
              7.N1e2 Nf6 8.O-O Bd6 9.Bf4 Qc7 {Backs up the d6-bishop.}
              10.Bxd6 Qxd6 {Level. Black is solid and castles next.}`,
          },
        ],
      },
      {
        id: 'exchange',
        title: 'Exchange and Panov: 3.exd5',
        moves: '3.exd5 cxd5',
        summary: 'After 3.exd5 cxd5 the centre is symmetrical. Against 4.Bd3, develop the c8-bishop to g4 before ...e6. Against the Panov (4.c4), White usually ends up with an isolated d-pawn: blockade it on d5 and trade pieces.',
        lines: [
          {
            id: 'exch-qb3',
            title: '4.Bd3: 7.Qb3 Qd7',
            pgn: `1.e4 c6 2.d4 d5 3.exd5 cxd5 {Recapture with the pawn: d5 is now solid.}
              4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 {The bishop comes out before ...e6, as always.}
              7.Qb3 {Hits b7, which the bishop left behind.}
              Qd7 {Protects b7. (7...Na5 is the other option.)}
              8.Nd2 e6 9.Ngf3 Bxf3 10.Nxf3 Bd6 {Offers to trade White's good bishop.}
              11.Bxd6 Qxd6 {Level. Black's plan is the minority attack: ...b5-b4 to weaken White's queenside pawns.}`,
          },
          {
            id: 'exch-na5',
            title: '4.Bd3: 7.Qb3 Na5',
            pgn: `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3
              Na5 {Chases the queen away from b7.}
              8.Qa4+ Bd7 9.Qc2 e6 {Black develops calmly; the a5-knight can return to c6. White is slightly better.}`,
          },
          {
            id: 'panov',
            title: 'Panov: 4.c4',
            pgn: `1.e4 c6 2.d4 d5 3.exd5 cxd5
              4.c4 {The Panov: White aims for an isolated d-pawn and quick piece play.}
              Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 {The knight sits on d5, in front of White's isolated d-pawn.}
              8.Bd3 Nc6 9.O-O O-O 10.Re1 Bf6 {Pressure on d4. Close to level: Black wants piece trades, which make the isolated pawn weaker.}`,
          },
        ],
      },
      {
        id: 'two-knights',
        title: 'Two Knights: 2.Nc3 d5 3.Nf3',
        moves: '2.Nc3 d5 3.Nf3 Bg4',
        summary: 'White delays d4. Pin the f3-knight, trade it off with ...Bxf3, and follow with ...e6 and ...Nf6 for a solid position.',
        lines: [
          {
            id: 'tk-d4',
            title: '6.d4 dxe4: take the pawn',
            pgn: `1.e4 c6 2.Nc3 d5 3.Nf3 {The Two Knights.}
              Bg4 {Pins the knight; the bishop gets out before ...e6.}
              4.h3 Bxf3 5.Qxf3 e6 {Black gives up the bishop pair for a sound structure and quick development.}
              6.d4 dxe4 7.Nxe4 Qxd4 {Takes the pawn White offered.}
              8.c3 Qd5 9.Be3 Nd7 {Level. Black is a pawn up; White has the bishop pair and faster development.}`,
          },
          {
            id: 'tk-d3',
            title: '6.d3 Nf6',
            pgn: `1.e4 c6 2.Nc3 d5 3.Nf3 Bg4 4.h3 Bxf3 5.Qxf3 e6
              6.d3 Nf6 {Develops. (6...d4, gaining space, is also good.)}
              7.Be2 Nbd7 8.O-O Bd6 {Level, with a solid position. Castling short is next.}`,
          },
        ],
      },
      {
        id: 'fantasy',
        title: 'Fantasy: 3.f3',
        moves: '3.f3 e6',
        summary: "3.f3 props up e4. Don't take on e4: 3...dxe4 4.fxe4 gives White a big centre and the half-open f-file. 3...e6 keeps the centre closed and leads to French-style positions where ...c5 hits d4.",
        lines: [
          {
            id: 'fan-nc3',
            title: '3...e6 4.Nc3',
            pgn: `1.e4 c6 2.d4 d5 3.f3 {The Fantasy: e4 is protected by a pawn.}
              e6 {Keeps the tension and prepares ...c5. 3...dxe4?! 4.fxe4 hands White a big centre and the f-file.}
              4.Nc3 Nf6 5.e5 Nfd7 6.f4 c5 {The French-style break against d4.}
              7.Nf3 Nc6 {Level. Black piles up on d4.}`,
          },
          {
            id: 'fan-be3',
            title: '3...e6 4.Be3',
            pgn: `1.e4 c6 2.d4 d5 3.f3 e6
              4.Be3 Nf6 5.Nd2 Qb6 {Hits b2, now that the bishop has left c1.}
              6.Bd3 c5 7.c3 Nc6 {Level: French-style pressure on d4.}`,
          },
        ],
      },
      {
        id: 'sidelines',
        title: 'Sidelines: 2.c4 and 2.d3',
        moves: '2.c4 · 2.d3',
        summary: "Against 2.c4, take on d5 and develop fast. Against 2.d3, a quiet set-up with g3 and Bg2, take the centre with ...e5.",
        lines: [
          {
            id: 'side-c4',
            title: '2.c4 d5',
            pgn: `1.e4 c6 2.c4 {The Accelerated Panov.}
              d5 3.exd5 cxd5 4.cxd5 Nf6 {Wins the pawn back with the knight.}
              5.Nc3 Nxd5 6.Nf3 Nc6 7.d4 Bg4 {Pins the f3-knight, which guards d4. Level.}`,
          },
          {
            id: 'side-d3',
            title: '2.d3 d5 3.Nd2 e5',
            pgn: `1.e4 c6 2.d3 {A quiet set-up, often with g3 and Bg2.}
              d5 3.Nd2 e5 {Takes the centre with two pawns.}
              4.Ngf3 Bd6 5.g3 Nf6 6.Bg2 O-O 7.O-O Re8 {Level, with a comfortable game for Black.}`,
          },
        ],
      },
    ],
  };
  root.LINES_COURSES = root.LINES_COURSES || [];
  root.LINES_COURSES.push(course);
  if (typeof module !== 'undefined' && module.exports) module.exports = course;
})(typeof window !== 'undefined' ? window : globalThis);
