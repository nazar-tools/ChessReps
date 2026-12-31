"""Plays course lines through the real app on a phone and a desktop screen: learn, recall from
memory, scheduled review and drill, for the Vienna course and for White and Black test courses.
Checks that every run starts at move 1, every move is accepted with the board turned to the
course's side, and every line ends Perfect.
Usage: python3 tests/all_lines.e2e.py [full]   (full: every Vienna line on the phone, not every fifth)"""
import sys

from playwright.sync_api import sync_playwright

from e2e_helpers import DESKTOP, PHONE, body, close_trainer, first_turn, lines, make_due, make_move, open_app, play, progress, prompt, serve, start

full = sys.argv[1:] == ['full']
url = serve()
errors = []
played = {}


def orientation(page):
    return page.evaluate('() => window.LinesApp.orientation()')


with sync_playwright() as p:
    browser = p.chromium.launch()
    for label, viewport in (('phone', PHONE), ('desktop', DESKTOP)):
        ctx, page = open_app(browser, url, viewport, ('white.js', 'black.js'), errors)
        everything = lines(page)
        real = [l for l in everything if not l['course'].startswith('fixture-')]
        todo = (real if full and label == 'phone' else real[::5]) + [l for l in everything if l['course'].startswith('fixture-')]
        for i, L in enumerate(todo):
            want = sum(1 for x in L['plies'] if x['color'] == L['side'])
            start(page, L['key'], 'learn')
            assert orientation(page) == L['side'], (L['key'], 'board not turned to the course side')
            f1, m1 = play(page, L, drag=(i % 2 == 0))
            assert 'Learned' in body(page), (L['key'], 'learn did not finish')
            page.click('#tBody [data-t=next]')
            page.wait_for_timeout(150)
            f2, m2 = play(page, L, drag=(i % 2 == 1))
            assert 'Perfect' in body(page), (L['key'], 'recall not perfect', body(page))
            assert f2 == first_turn(L), (L['key'], 'recall did not start at move 1', f2)
            close_trainer(page)
            make_due(page, L['key'])
            start(page, L['key'], 'review')
            f3, m3 = play(page, L)
            assert 'Perfect' in body(page) and f3 == first_turn(L), (L['key'], 'review', f3, body(page))
            assert progress(page, L['key'])['level'] == 2, (L['key'], 'level after recall and review')
            close_trainer(page)
            assert m1 == m2 == m3 == want, (L['key'], m1, m2, m3, want)
            played[(label, L['key'])] = want

        # Drill: lines in a row, each from move 1, for a White and a Black course.
        for course, n in (('vienna-gambit', 6), ('caro-kann', 4), ('fixture-black', 4)):
            page.evaluate("""(c) => { const A = window.LinesApp; const course = A.COURSES.find(x => x.id === c);
                A.startSession([{ line: course.lines.find(l => A.state().progress[l.key]), kind: 'drill' }], 'Drill'); }""", course)
            for _ in range(n):
                page.wait_for_timeout(200)
                title = prompt(page)['title']
                L = next(x for x in everything if x['course'] == course and x['title'] == title)
                assert orientation(page) == L['side']
                f, m = play(page, L)
                assert f == first_turn(L), ('drill not from move 1', L['key'], f)
                page.wait_for_timeout(1100)
            streak = page.locator('#tCount').inner_text()
            assert streak.startswith(f'Streak {n}') or streak.startswith(f'Streak {n - 1}'), streak
            assert page.evaluate('(c) => window.LinesApp.state().drill.best[c]', course) >= n - 1
            print(label, course, 'drill', streak)
            close_trainer(page)

        # White: a move from another line of the course (amber, no penalty), then a real mistake.
        L = next(x for x in everything if x['key'] == 'vienna-gambit/main-breyer')
        start(page, L['key'], 'extra')
        play(page, L, stop_at=8)
        make_move(page, 'd1f3')
        page.wait_for_timeout(200)
        assert 'alt' in prompt(page)['cls'], prompt(page)
        page.wait_for_timeout(900)
        make_move(page, 'a2a3')
        page.wait_for_timeout(200)
        assert 'bad' in prompt(page)['cls'], prompt(page)
        page.wait_for_timeout(900)
        play(page, L, accept_bad=True)
        assert '1 mistake' in prompt(page)['txt'], prompt(page)
        close_trainer(page)

        # Black: a wrong move is caught with the board turned, and the line still completes.
        L = next(x for x in everything if x['key'] == 'fixture-black/line-a')
        start(page, L['key'], 'extra')
        assert orientation(page) == 'b'
        play(page, L, wrong={5: 'g8f6'})
        assert '1 mistake' in prompt(page)['txt'], prompt(page)
        print(label, 'alternative and mistakes ok')
        close_trainer(page)
        ctx.close()
    browser.close()

for label in ('phone', 'desktop'):
    keys = [k for (lb, k) in played if lb == label]
    print(f"{label}: {len(keys)} lines ({sum(1 for k in keys if k.startswith('fixture-black'))} as Black)")
print('ERRORS:', errors)
sys.exit(1 if errors else 0)
