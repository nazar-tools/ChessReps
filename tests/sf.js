// Usage: node sf.js < jobs.txt   (each line: FEN|depth|multipv)  -> JSON lines
const path = require('path');
const readline = require('readline');
const dir = path.dirname(require.resolve('stockfish/src/stockfish-nnue-16-single.js'));
const factory = require(path.join(dir, 'stockfish-nnue-16-single.js'))();
const jobs = [];
readline.createInterface({ input: process.stdin }).on('line', l => { if (l.trim()) jobs.push(l.trim()); }).on('close', run);
let sfp = factory({ locateFile: f => path.join(dir, f) });
async function run() {
  const sf = await sfp;
  let listener = null;
  sf.addMessageListener(l => listener && listener(l));
  const send = c => sf.onCustomMessage(c);
  send('uci'); send('setoption name Hash value 64');
  for (const job of jobs) {
    const [fen, depth, mpv] = job.split('|');
    const res = await new Promise(resolve => {
      const pvs = {};
      listener = l => {
        const m = l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/);
        if (m) pvs[m[2]] = { depth: +m[1], type: m[3], score: +m[4], pv: m[5].split(' ').slice(0, 8) };
        if (l.startsWith('bestmove')) resolve({ fen, lines: Object.values(pvs) });
      };
      send('setoption name MultiPV value ' + (mpv || 1));
      send('position fen ' + fen);
      send('go depth ' + (depth || 14));
    });
    process.stdout.write(JSON.stringify(res) + '\n');
  }
  process.exit(0);
}
