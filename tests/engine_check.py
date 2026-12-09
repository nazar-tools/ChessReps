"""Engine check for course lines. Run tests/course.test.js first: it writes the lines file.

Each move of the repertoire side (the side the course trains) is compared with Stockfish 16's best
move at a fixed depth. Scores are centipawns from the repertoire side's point of view. A line fails when
  - one of its repertoire moves scores more than MAX_LOSS below the best move, or
  - it ends in a position scored below MIN_FINAL,
unless tests/engine_exceptions.json lists that move or line with a reason. Opponent moves are not
judged: courses show the replies people play, not only the best ones.

Usage: python3 tests/engine_check.py [--lines FILE] [--depth N]
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

import chess

MAX_LOSS = 60
MIN_FINAL = -100
MATE = 10000
HERE = os.path.dirname(os.path.abspath(__file__))


def evaluate(fens, depth):
    """White's-view score and best move (SAN) for each FEN."""
    jobs = "\n".join(f"{f}|{depth}|1" for f in fens)
    run = subprocess.run(["node", os.path.join(HERE, "sf.js")], input=jobs, capture_output=True, text=True, check=True)
    out = {}
    for line in run.stdout.splitlines():
        r = json.loads(line)
        board = chess.Board(r['fen'])
        best = None
        if board.is_checkmate():
            score = -MATE
        elif not r['lines']:
            score = 0
        else:
            pv = r['lines'][0]
            score = pv['score'] if pv['type'] == 'cp' else (MATE if pv['score'] > 0 else -MATE)
            if pv['pv']:
                best = board.san(chess.Move.from_uci(pv['pv'][0]))
        out[r['fen']] = (score if board.turn == chess.WHITE else -score, best)
    return out


def label(p):
    return f"{p['num']}{'.' if p['color'] == 'w' else '...'}{p['san']}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lines', default=os.path.join(tempfile.gettempdir(), 'lines_course_lines.json'))
    ap.add_argument('--depth', type=int, default=18)
    ap.add_argument('--exceptions', default=os.path.join(HERE, 'engine_exceptions.json'))
    args = ap.parse_args()

    lines = json.load(open(args.lines))
    exceptions = json.load(open(args.exceptions)) if os.path.exists(args.exceptions) else []
    allowed = {(e['line'], e.get('move', 'final')) for e in exceptions}
    used = set()

    fens = []
    for l in lines:
        for p in l['plies']:
            if p['color'] == l['side']:
                fens += [p['before'], p['after']]
        fens.append(l['plies'][-1]['after'])
    ev = evaluate(list(dict.fromkeys(fens)), args.depth)

    failures = []
    for l in lines:
        sign = 1 if l['side'] == 'w' else -1
        worst = 0
        for p in l['plies']:
            if p['color'] != l['side']:
                continue
            before, best = ev[p['before']]
            loss = sign * (before - ev[p['after']][0])
            worst = max(worst, loss)
            if loss > MAX_LOSS:
                key = (l['line'], label(p))
                if key in allowed:
                    used.add(key)
                else:
                    failures.append(f"{l['line']}: {label(p)} loses {loss} cp (engine prefers {best})")
        final = sign * ev[l['plies'][-1]['after']][0]
        if final < MIN_FINAL:
            if (l['line'], 'final') in allowed:
                used.add((l['line'], 'final'))
            else:
                failures.append(f"{l['line']}: ends at {final} cp for the repertoire side")
        print(f"{l['line']:<34} final {final:+6d}   worst repertoire move {worst:4d} cp")

    for e in exceptions:
        if (e['line'], e.get('move', 'final')) not in used:
            print(f"note: exception no longer needed: {e['line']} {e.get('move', 'final')}")
    print(f"\ndepth {args.depth}, fail above {MAX_LOSS} cp lost or below {MIN_FINAL} cp at the end")
    for f in failures:
        print('FAIL', f)
    print(f"engine: {len(failures)} failures in {len(lines)} lines" if failures else f"engine: {len(lines)} lines pass")
    sys.exit(1 if failures else 0)


if __name__ == '__main__':
    main()
