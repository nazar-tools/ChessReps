# Lines

A chess opening trainer that runs as a website and installs as an app on phone or desktop: learn lines move by move, then keep them with spaced repetition and a daily run. Ships with a Vienna Gambit course (21 lines in 6 sections). Works offline once installed, no account; progress stays in the browser (Settings, Backup moves it between devices).

Live site: https://nazar-tools.github.io/ChessReps/

## Install as an app

- Android (Chrome): open the site, then the three-dot menu, Install app (or Add to Home screen).
- iPhone (Safari): Share, Add to Home Screen.
- Desktop (Chrome or Edge): the install icon at the right of the address bar.

## Modes

- Learn: play each new move on an arrow, with a note after every move, then play the line once from memory.
- Daily run: every line that is due, then up to N new lines (Settings). A line with mistakes gets a second try at the end of the run.
- Practice: due lines of one course, or a few random learned lines when nothing is due (extra practice does not move the schedule).
- Drill: random learned lines until the first mistake; the best streak is kept.
- Study: step through a line and its notes with Back and Forward.

Every mode plays the whole line from move 1. Moves that belong to another line of the same course (5.Qf3 in a 5.Nf3 line, say) are shown in amber and are not counted as mistakes. Above and below the board the trainer shows the captured pieces and your material balance (+3, -1), as chess.com does.

## Scheduling

Each line has a level 0 to 8 with review intervals of 0, 1, 3, 7, 14, 30, 60, 120 and 240 days. A clean run moves up one level, one mistake or hint moves down one (not below 1), two or more resets to 0 (due again today). Level 5 and up (30+ days) counts as mastered.

## Layout

Phones get a bottom tab bar and a full-width board. From 640px the pages widen; from 1000px there is a side bar, Today and Progress use two columns, the course page keeps the course panel beside the sections, and the trainer puts the board beside a move table (keys: arrows, H hint, F flip, Enter next, Esc close).

## Structure

```
index.html                   the page; loads the files below (no build step)
src/chess.js                 rules engine: legal moves, SAN in and out, FEN, check, mate, draws
src/courses/vienna-gambit.js course data: sections and lines as PGN with {comments}
src/app.js, src/app.css      views, trainer, board, storage
src/pieces/                  cburnett piece images (GPLv2+, see LICENSE.md there)
manifest.webmanifest, sw.js  install and offline support; icons at the root
build.py                     optional: one self-contained file, dist/lines.html
tests/                       perft, SAN cross-check, course legality, Stockfish check, play-through
```

## Run and test

```
python3 -m http.server 8080      # then open http://localhost:8080
node tests/perft.test.js         # 21 perft counts on 6 standard positions
node tests/course.test.js        # every course move legal and in canonical SAN
python3 tests/gen_random_games.py && node tests/san.test.js   # needs python-chess
python3 tests/all_lines.e2e.py full   # needs Playwright: plays all 21 lines (learn, recall, review), drill, alternatives
python3 tests/engine_check.py    # needs Node + the stockfish npm package: scores every White move
```

When you change a file that the app loads, change `CACHE` in sw.js so installed copies fetch the new version.

## Adding a course

Copy `src/courses/vienna-gambit.js`, change the id, title, side (`w` or `b`) and sections, and add a `<script>` line for it in index.html (and its path in sw.js). Each line is PGN movetext from move 1; `{text}` after a move is its note, and `!`/`?` glyphs are kept for display. Run `node tests/course.test.js` (pointed at the new file) to check every move.

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`.

## Credits

Pieces: cburnett by Colin M.L. Burnett (GPLv2+), the Lichess default set. Theory from standard sources (Wikipedia "Vienna Game", 365chess C29 names), every White move checked with Stockfish 16. Notes written for this app.
