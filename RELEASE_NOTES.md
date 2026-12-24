# Release notes

## 1.4.0 (2026-12-24): Vienna Game and Gambit

The Vienna course grows from 21 to 48 lines and now starts at 1.e4 e5 2.Nc3. It is renamed Vienna Game and Gambit; its id stays `vienna-gambit`, so saved progress carries over, and none of the 21 existing lines changed.

New sections:
- 2...Nc6 3.Bc4 (9 lines). After 3...Nf6 4.d3: 4...Na5 5.Bb3, 4...Bb4 5.Ne2, and 4...Bc5 5.f4 against 5...d6 6.Nf3 Bg4 (7.Na4), 6...a6 (7.f5) and 5...exf4. After 3...Bc5 the sharp 4.Qg4, against 4...g6, 4...Kf8, 4...Nd4 and 4...Qf6.
- 2...Bc5 3.Bc4 (3 lines): 3...Nf6 4.d3 c6, 4...d6 5.Na4, and 3...d6 4.Na4.
- Rare second moves (4 lines): 2...d6 3.Nf3 into the Philidor (4...Nbd7 and 4...exd4), 2...Bb4 3.Nf3, 2...c6 3.d4.

Added to the gambit sections: 5...g5 and 5...d5 in the Accepted lines; the Breyer replies 6...f5, 6...Ng5 and 7...O-O; 3...d6 4.Nf3 Nbd7; 3...Bb4. New traps: 4...Ng4? 5.Qxg4, 3...Bb4 4.fxe5 Nxe4? 5.Nxe4, 4.Qg4 Nf6? 5.Qxg7 Rg8?? 6.Qxf7#, and 4.Qg4 Qf6 5.Nd5 Qxf2+ 6.Kd1 Kf8 7.Nh3 d6?? 8.Nxf2.

How the moves were chosen: White's moves follow what masters play (Lichess masters database) where Stockfish agrees. Against 2...Nc6, masters choose 3.Bc4 most often (37%) and it scores better than 3.f4, which runs into 3...exf4 4.Nf3 g5. Against 2...d6, 3.Nf3 is used instead of 3.f4, which Stockfish rates lower. Every White move stays within 60 cp of Stockfish 16's best at depth 18 (`engine_check.py`, all 48 lines pass). A second pass at depth 22 agrees: apart from the documented 8.Nxc7+ in the trap-nd5 line, no White move loses more than 46 cp and no line ends below -26 cp. Claims in the notes, such as 7.h3? Bxf3 8.Qxf3 Nd4 in the 4...Bc5 line and the traps, were checked the same way.

Tests: the course page and the upgrade test now expect 48 Vienna lines. Offline cache is `chessreps-v7`.

## 1.3.1 (2026-12-23): result card on short screens

Reported on a phone: after a line with mistakes, the result card ran under the bottom bar and its Replay and Next line buttons could not be reached, because the panel under the board did not scroll. The panel now scrolls on every screen size, and when a line ends it scrolls so the card's buttons are in view; scrolling up shows the rest of the card. Test: `regressions.e2e.py result_buttons` taps the buttons by screen position (Playwright's own click scrolls hidden elements into view, which is why the earlier tests missed this) at 360x640, and at 390x844 and 412x700 with the panel text enlarged 1.35 times, for the Learned card and a three-mistake review. With the old styles the test fails ("Next line hidden" at 360x640). Offline cache is now `chessreps-v6` so installed apps pick up the change.

## 1.3.0 (2026-12-09): Revision 1 remediation

Fixes for the ChessReps Revision 1 Defect Remediation Report (static review of the public repository). The review named no commit; every finding was checked against the code on GitHub at 0f6af22 before it was fixed. No training modes, opening content or redesign were added.

### Issue dispositions

CR-01 (P0) Repeated grading after replay: fixed.
Confirmed in the browser: replaying a scheduled review of acc-main three times took it from level 2 to 3, 4 and 5, with the due date moving each time. Now each item in a session moves the schedule once. A replay, or a "review" of a line that is no longer due (graded in another session or tab), counts as practice and leaves level and due date alone. Restart before the end of a line keeps the mistakes and hints made so far, so a restart cannot turn a miss into a clean run. Intervals are unchanged. Test: `regressions.e2e.py replay_grading` covers first recall (level 1, due tomorrow), scheduled review (level 2, due in 3 days), three replays (no change), a review that is not due (no change), mistake then Restart (still one mistake, one level down, retry at the end, retry replay no change) and two mistakes (level 0, one lapse). With the fix removed the test fails ("Level 3 of 8" after a replay).

CR-02 (P0) Unscoped line ids: fixed.
Confirmed in the code: progress, line lookup, the alternative-move index and the session retry list all used the bare line id. Progress is now saved under `courseId/lineId` (stored format version 2, same storage key). Version 1 progress is moved under `vienna-gambit`, the only course version 1 had, with every field kept; the untouched version 1 data is copied to `lines.v1.before-v2` first, and data that cannot be parsed is kept under `lines.v1.unreadable` instead of being overwritten. Line and course ids are limited to letters, digits and hyphens, and duplicates within a course are rejected. Backups of both versions restore. Tests: `progress.test.js`, `loader.test.js`, `regressions.e2e.py courses_apart` and `upgrade_from_v1` (two courses with the same local ids keep separate progress through restarts; a saved version 1 dataset keeps its levels, due dates, activity, settings and drill best after upgrade and after a reload).

CR-03 (P0) Invalid moves truncate lines: fixed.
Confirmed in the browser: a line with an illegal 4.Bxe7 loaded with its first 6 moves. Course loading moved to `src/course.js`, which checks a line from first move to last before registering it. A line with an illegal move, a move number that does not match the position, no moves, no pgn, or a missing, invalid or duplicate id is left out whole and reported as `courseId/lineId: reason`, for example `fixture-broken/cut: illegal move 4.Bxe7 in <FEN>`. A course with a bad id or side, a duplicate course id or no valid lines is left out and reported. Tests: `loader.test.js`, `checks_fail.test.js`.

CR-04 (P0) Service worker deletes other caches: fixed.
Confirmed in the code: activation deleted every cache on the origin except its own, and lookups searched every cache on the origin. Caches are now named `chessreps-<version>` (now `chessreps-v5`). Activation deletes only older `chessreps-` caches and the earlier `lines-vN` names; lookups and writes use the app's own cache, and writes are limited to the worker's folder. Test: `regressions.e2e.py offline_cache` seeds another app's cache, two old ChessReps caches and the current one, then checks that only the old ChessReps caches are gone, the other app's entries are intact, a request is not answered from the other app's cache, and the app and a course page load offline. With the old cleanup the test fails (the other app's cache is deleted).

CR-05 (P1) Single-course assumptions: fixed.
Call sites found: the Today page's Drill and "Learn 1 more" buttons always used the first course ("Learn 1 more" started an empty session when that course had nothing new); the drill best streak was one number shared by all courses; line lookups (CR-02). The Today buttons now pick a course that has lines for them, the best streak is kept per course, and lookups use the line key. Test courses for White and Black are in `tests/fixtures` (not production openings). Test: `regressions.e2e.py courses_apart`, including two app restarts and a check that the Vienna course is unchanged.

CR-06 (P1) Backup validation: fixed.
Confirmed in the code: import accepted any object with `v: 1` and `typeof progress === 'object'`, so `{"v": 1, "progress": null}` replaced all progress with nothing, and wrong types or levels out of range were accepted. `src/progress.js` now checks the version, every key, levels (whole numbers 0 to 8), dates (real calendar dates), counts, activity, settings and drill before anything is written. A refused backup leaves both the saved and the in-use progress untouched and the message says why. Tests: `progress.test.js` (23 malformed backups refused, version 1 upgrade, exact round trip), `regressions.e2e.py backup_import` (6 malformed imports through the Settings page, export then re-import unchanged, version 1 backup restores).

CR-07 (P1) Course and engine checks: fixed.
`course.test.js` now finds every course script in index.html, fails if a file in `src/courses` is not loaded or is missing from the sw.js offline list, and accepts extra course files. Each line must load, use canonical SAN, start with the course's moves and have moves for the repertoire side. `engine_check.py` judges the repertoire side of each course, White or Black, and fails when a move loses more than 60 cp against Stockfish's best at depth 18 or a line ends below -100 cp for that side. Exceptions need a reason in `tests/engine_exceptions.json`; there is one, 8.Nxc7+ in the trap line 6...d6? 7.Nd5! (taught on purpose, its note names the stronger 8.exd6+, White still ends near +7). `checks_fail.test.js` shows both checks fail on bad input: an illegal line, and a fixture move that hangs the queen.

CR-08 (P1) Nonportable, White-only browser tests: fixed.
The browser tests serve the repository from a local web server on a free port, so they run from any checkout path (checked by running them from another folder). Squares are found from the board's current orientation. White and Black test courses are covered for learn, recall, review, drill and mistakes, on phone and desktop sizes. Shared code is in `tests/e2e_helpers.py`.

CR-09 (P2) Vienna annotation: fixed.
After 8.Qd2 in acc-nc6 the king and the f1-bishop still stand between the rooks. Checked with python-chess: before 8.Qd2 the f4-bishop had no defender and ...Ng6 was legal; after 8...Be6 White can castle queenside. New note: "Guards the f4-bishop before ...Ng6 can hit it, and clears d1 so White can castle queenside. Bd3 comes next."

CR-10 (P2) Concentrated logic: addressed with two small extractions only.
`src/course.js` (course loading and validation) and `src/progress.js` (stored format, upgrade, backup checks) were split out of app.js so the fixes above can be tested in Node. `Chess.parsePgn` now keeps move numbers so wrong numbering is caught. The rest of app.js keeps its structure; the test hook gains `orientation()`.

### Release checklist

- [x] All four P0 issues confirmed against the current code, fixed and covered by regression tests.
- [x] Course validation, backup upgrade and White/Black fixture tests pass; malformed data is refused safely.
- [x] Perft, SAN cross-check and course tests pass; Learn, Daily run and Review, Practice, Drill and Study pass the browser tests.
- [x] Browser tests run from any checkout path; offline use and other apps' caches are tested.
- [x] `.github/workflows/test-and-deploy.yml` runs `npm test` on every push; Pages is published from that workflow only after the tests pass (first run below).
- [x] Existing progress is copied (`lines.v1.before-v2`) before the upgrade and checked after it by `upgrade_from_v1`. The browser pane used for release checks had no saved progress on the live site.
- [x] Annotation corrected; dispositions and test results recorded here.

### Test results

`npm test` on 2026-12-09 (Linux, Node 22, Python 3.13, Chromium from Playwright), 12 minutes, exit 0:

```
perft: all 21 counts match
loader: bad lines rejected whole with diagnostics; keys are per course
progress: version 1 upgrade keeps every field; 23 bad backups refused; round trip exact
course: 25 lines, 405 moves, all legal and in canonical SAN   (Vienna 21, fixture White 2, fixture Black 2)
san: 47528 plies across 600 games match python-chess
engine: 25 lines pass   (depth 18; one listed exception used: vienna-gambit/trap-nd5 8.Nxc7+)
checks: course check fails on an illegal line, engine check fails on a hung queen unless listed
browser, phone: 25 lines learned, recalled and reviewed Perfect from move 1 (2 as Black); drill 6 (Vienna) and 4 (Black)
browser, desktop: 9 lines, same checks; alternative move and mistakes for White and Black
CR-01 replay and restart do not regrade; recall, review and failed review behave as before
CR-02/CR-05 same line ids in two courses stay apart through restarts; Vienna unchanged
CR-02 version 1 progress upgrades with levels and due dates intact; original kept
CR-06 6 bad backups refused with progress unchanged; export and re-import is exact
CR-04 only old ChessReps caches removed (chessreps-v5 kept, other-app-v1 untouched); works offline
browser errors: none
```

Fixes undone one at a time make their tests fail: replay grading (CR-01), the old cache cleanup (CR-04) and the old import check (CR-06).

### Release verification (2026-12-15)

- GitHub Actions, Test and deploy run 1 on commit 1e5e7b8 (https://github.com/nazar-tools/ChessReps/actions/runs/48432025137): test job 12m 30s and deploy job 14s, both passed. The test log has the same results as the local run above, including `ERRORS: []` for both browser suites.
- The live site (https://nazar-tools.github.io/ChessReps/) serves 1.3: `src/course.js` and `src/progress.js` are there and the app reports Lines v1.3.
- In Chrome the service worker registered and controls the page, and `chessreps-v5` holds all 24 app files. The origin's other caches, including `fitlog-v82` from another app on nazar-tools.github.io, were left alone; before this release the worker would have deleted them.
- The browser pane in the Claude desktop app refuses to fetch the worker script ("an unknown error occurred"), although the file is served as `application/javascript` with status 200. Check offline behaviour in a normal browser, not there.
