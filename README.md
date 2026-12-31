# Lines

A chess opening trainer that runs as a website and installs as an app on phone or desktop: learn lines move by move, then keep them with spaced repetition and a daily run. Ships with a Vienna Game and Gambit course for White (48 lines in 9 sections) and a Caro-Kann Defence course for Black (18 lines in 6 sections). Works offline once installed, no account; progress stays in the browser (Settings, Backup moves it between devices).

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
src/course.js                course loading: checks each line whole, drops bad ones with a reason
src/progress.js              saved progress: format, upgrade from older versions, backup checks
src/courses/vienna-gambit.js course data: sections and lines as PGN with {comments}
src/app.js, src/app.css      views, trainer, board
src/pieces/                  cburnett piece images (GPLv2+, see LICENSE.md there)
manifest.webmanifest, sw.js  install and offline support; icons at the root
build.py                     optional: one self-contained file, dist/lines.html
tests/                       see Run and test; tests/fixtures has small White and Black test courses
```

## Run and test

```
python3 -m http.server 8080      # then open http://localhost:8080
npm ci && pip install chess playwright && python3 -m playwright install chromium
npm test                         # everything below, as CI runs it
```

- `npm run test:unit`: perft counts; course loading (bad lines dropped whole, per-course keys); saved progress (upgrade, backup checks); every registered course, plus the fixtures, legal, in canonical SAN and starting with the course moves.
- `npm run test:san`: 47,528 random plies cross-checked against python-chess.
- `npm run test:engine`: Stockfish 16 at depth 18 scores every move of the repertoire side. A move may lose at most 60 cp against the engine's best and a line may not end below -100 cp for that side; exceptions, each with a reason, are in `tests/engine_exceptions.json`. Also checks that the course and engine checks fail on bad input.
- `npm run test:e2e`: in a real browser against a local server, plays every line (learn, recall, review, drill) for White and Black courses on phone and desktop sizes, then the regression tests: replays do not regrade, courses keep separate progress, version 1 progress upgrades intact, bad backups are refused, and the offline cache leaves other apps' caches alone.

When you change a file that the app loads, bump the version in sw.js (`CACHE`) so installed copies fetch the new one.

## Adding a course

Copy `src/courses/vienna-gambit.js`, change the id, title, side (`w` or `b`) and sections, and add a `<script>` line for it in index.html (and its path in sw.js). Course and line ids use letters, digits and hyphens; progress is saved as `courseId/lineId`, so a line id only has to be unique within its course. Each line is PGN movetext from move 1; `{text}` after a move is its note, and `!`/`?` glyphs are kept for display. A line with an illegal move or a wrong move number is left out when the app loads, with the reason in the console. `npm run test:unit` and `npm run test:engine` check every registered course.

## Deploy

GitHub Actions (`.github/workflows/test-and-deploy.yml`) runs `npm test` on every push and publishes the site to GitHub Pages only when all tests pass (Settings, Pages, Source: GitHub Actions). Release notes: RELEASE_NOTES.md.

## Credits

Pieces: cburnett by Colin M.L. Burnett (GPLv2+), the Lichess default set. Theory from standard sources (the Lichess masters database, Wikipedia "Vienna Game", 365chess C25-C29 names), every repertoire move checked with Stockfish 16. Notes written for this app.
