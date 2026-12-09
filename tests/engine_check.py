# For every White move in every course line: eval before (best) vs eval after the course move.
import json, os, subprocess, chess
lines = json.load(open('/tmp/course_lines.json'))
fens = []
for l in lines:
    for p in l['seq']: fens.append(p['fen'])
    fens.append(l['final'])
uniq = list(dict.fromkeys(fens))
jobs = "\n".join(f"{f}|18|1" for f in uniq)
out = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "sf.js")], input=jobs, capture_output=True, text=True, timeout=3000).stdout
ev = {}
for line in out.strip().splitlines():
    r = json.loads(line)
    b = chess.Board(r['fen'])
    if not r['lines']:
        ev[r['fen']] = (0, None); continue
    pv = r['lines'][0]
    if pv['type'] == 'mate':
        s = 10000 if pv['score'] > 0 else -10000
    else:
        s = pv['score']
    if b.turn == chess.BLACK: s = -s
    if b.is_checkmate(): s = -10000 if b.turn == chess.WHITE else 10000
    ev[r['fen']] = (s, pv['pv'][0] if pv['pv'] else None)
worst = []
for l in lines:
    seq = l['seq']
    after = [p['fen'] for p in seq[1:]] + [l['final']]
    losses = []
    for p, a in zip(seq, after):
        if p['color'] != 'w': continue
        before, best = ev[p['fen']]
        got = ev[a][0]
        loss = before - got
        b = chess.Board(p['fen'])
        best_san = b.san(chess.Move.from_uci(best)) if best else '-'
        losses.append((loss, p['san'], best_san, before, got))
        if loss >= 60: worst.append((l['id'], p['san'], best_san, before, got))
    fin = ev[l['final']][0]
    mx = max(losses)[0] if losses else 0
    print(f"{l['id']:<20} final {fin:+6d}   worst White move loss {mx:4d}cp")
print("\nWhite moves losing >= 60cp vs engine best:")
for w in worst: print("  ", w)
