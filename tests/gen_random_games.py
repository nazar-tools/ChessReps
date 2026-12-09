import chess, json, os, random, tempfile
random.seed(7)
games = []
starts = [chess.STARTING_FEN,
          "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
          "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
          "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1",
          "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8",
          "4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1",
          "1n2k3/1P6/8/8/2N5/8/5N1N/4K3 w - - 0 1", "r3k3/1P6/8/3pP3/8/8/8/R3K1NR w KQq d6 0 1"]
for g in range(600):
    b = chess.Board(random.choice(starts))
    start = b.fen()
    plies = []
    for _ in range(random.randint(10, 160)):
        legal = list(b.legal_moves)
        if not legal: break
        # Prefer interesting moves sometimes
        special = [m for m in legal if b.is_capture(m) or m.promotion or b.is_castling(m) or b.is_en_passant(m)]
        m = random.choice(special) if special and random.random() < 0.35 else random.choice(legal)
        all_san = sorted(b.san(x) for x in legal)
        san = b.san(m)
        b.push(m)
        plies.append({"san": san, "fen": b.fen(), "legal": all_san,
                      "mate": b.is_checkmate(), "stale": b.is_stalemate(), "insuff": b.is_insufficient_material()})
    games.append({"start": start, "plies": plies})
json.dump(games, open(os.path.join(tempfile.gettempdir(), "random_games.json"), "w"))
print(len(games), sum(len(g["plies"]) for g in games))
