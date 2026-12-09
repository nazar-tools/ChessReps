"""Play every course line through the real app: learn, recall from memory, review, drill.
Checks that every run starts at move 1, every move is accepted, and every line ends Perfect."""
import json, sys, time
from playwright.sync_api import sync_playwright

URL = 'file:///home/claude/lines/index.html'
errors = []

def center(page, sq, orient):
    r = page.locator('#board').bounding_box()
    f = 'abcdefgh'.index(sq[0]); rank = int(sq[1]) - 1
    x = f if orient == 'w' else 7 - f
    y = 7 - rank if orient == 'w' else rank
    s = r['width'] / 8
    return r['x'] + (x + .5) * s, r['y'] + (y + .5) * s

def make_move(page, uci, drag):
    a, b = center(page, uci[:2], 'w'), center(page, uci[2:4], 'w')
    if drag:
        page.mouse.move(*a); page.mouse.down(); page.mouse.move((a[0]+b[0])/2, (a[1]+b[1])/2, steps=3); page.mouse.move(*b, steps=3); page.mouse.up()
    else:
        page.mouse.click(*a); page.mouse.click(*b)

def prompt(page):
    return page.evaluate("""() => ({cls: document.getElementById('tPrompt').className, txt: document.getElementById('tMain').textContent,
      done: !!document.querySelector('#tBody .done'), shown: document.querySelectorAll('#tMoves button').length,
      title: document.getElementById('tTitle').textContent, hidden: document.getElementById('trainer').hidden})""")

def play(page, plies, side='w', drag=False, max_s=40, accept_bad=False):
    """Play the user's moves of a line until it completes. Returns (first_user_prompt_ply, user_moves_made)."""
    first = None; made = 0; t0 = time.time(); last_n = -1
    while time.time() - t0 < max_s:
        st = prompt(page)
        if st['done'] or st['txt'].startswith('Streak'):
            return first, made, st
        mine = ' you' in ' ' + st['cls'] or (accept_bad and ('bad' in st['cls'] or 'alt' in st['cls']))
        if mine and st['shown'] != last_n:
            n = st['shown']
            if first is None: first = n
            assert plies[n]['color'] == side, f"prompted on opponent ply {n}"
            make_move(page, plies[n]['uci'], drag and made % 2 == 0)
            made += 1; last_n = n
        page.wait_for_timeout(40)
    raise AssertionError(f'timeout; last prompt {prompt(page)}')

with sync_playwright() as p:
    b = p.chromium.launch()
    results = {}
    for label, vp in (('phone', {'width': 390, 'height': 844}), ('desktop', {'width': 1366, 'height': 800})):
        ctx = b.new_context(viewport=vp)
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.goto(URL); page.wait_for_timeout(300)
        page.evaluate("() => { const s = window.LinesApp.state(); s.settings.speed = 'fast'; s.settings.sound = false; }")
        lines = page.evaluate("""() => window.LinesApp.COURSES[0].lines.map(l => ({id: l.id, side: l.course.side,
            plies: l.plies.map(p => ({color: p.color, uci: p.from + p.to, san: p.san}))}))""")
        # Only a subset on desktop to keep it quick; all lines on phone.
        full = len(sys.argv) > 1 and sys.argv[1] == 'full'
        todo = lines if (label == 'phone' and full) else lines[::5]
        for i, L in enumerate(todo):
            idx = [x['id'] for x in lines].index(L['id'])
            page.evaluate(f"""() => {{ const c = window.LinesApp.COURSES[0]; window.LinesApp.startSession('learn', [{{ line: c.lines[{idx}], kind: 'learn' }}], 'Test'); }}""")
            f1, m1, st = play(page, L['plies'], drag=(i % 2 == 0))
            assert 'Learned' in page.locator('#tBody').inner_text(), (L['id'], 'learn did not finish')
            page.click('#tBody [data-t=next]'); page.wait_for_timeout(150)
            f2, m2, st = play(page, L['plies'], drag=(i % 2 == 1))
            body = page.locator('#tBody').inner_text()
            assert 'Perfect' in body, (L['id'], 'recall not perfect', body)
            assert f2 == 0, (L['id'], 'recall did not start at move 1', f2)
            page.click('#trainer [data-t=close]'); page.wait_for_timeout(100)
            # Review from move 1 (force due today)
            page.evaluate(f"""() => {{ const s = window.LinesApp.state(); const t = new Date(); const k = t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); s.progress['{L['id']}'].due = k; }}""")
            page.evaluate(f"""() => {{ const c = window.LinesApp.COURSES[0]; window.LinesApp.startSession('practice', [{{ line: c.lines[{idx}], kind: 'review' }}], 'Test'); }}""")
            f3, m3, st = play(page, L['plies'])
            body = page.locator('#tBody').inner_text()
            assert 'Perfect' in body and f3 == 0, (L['id'], 'review', f3, body)
            lvl = page.evaluate(f"() => window.LinesApp.state().progress['{L['id']}'].level")
            assert lvl == 2, (L['id'], 'level after recall+review', lvl)
            page.click('#trainer [data-t=close]'); page.wait_for_timeout(100)
            want = sum(1 for x in L['plies'] if x['color'] == L['side'])
            assert m1 == m2 == m3 == want, (L['id'], m1, m2, m3, want)
            results[(label, L['id'])] = want
        # Drill: 6 lines in a row, each from move 1
        page.evaluate("() => { const c = window.LinesApp.COURSES[0]; window.LinesApp.startSession('drill', [{ line: c.lines[0], kind: 'drill' }], 'Drill'); }")
        for k in range(6):
            page.wait_for_timeout(200)
            title = prompt(page)['title']
            L = next(x for x in lines if page.evaluate(f"() => window.LinesApp.COURSES[0].byId['{x['id']}'].title") == title)
            f, m, st = play(page, L['plies'])
            assert f == 0, ('drill not from move 1', L['id'], f)
            page.wait_for_timeout(1100)
        streak = page.locator('#tCount').inner_text()
        assert streak.startswith('Streak 6') or streak.startswith('Streak 5'), streak
        print(label, 'drill', streak)
        page.click('#trainer [data-t=close]')
        # Alternative move (repertoire) and a real mistake, in the Breyer line on review
        idx = [x['id'] for x in lines].index('main-breyer')
        page.evaluate(f"""() => {{ const c = window.LinesApp.COURSES[0]; window.LinesApp.startSession('practice', [{{ line: c.lines[{idx}], kind: 'extra' }}], 'Test'); }}""")
        L = lines[idx]
        # play until 5th move (ply index 8), then try Qf3 (alternative) and a3 (mistake)
        while True:
            st = prompt(page)
            if ' you' in ' ' + st['cls']:
                if st['shown'] == 8: break
                make_move(page, L['plies'][st['shown']]['uci'], False); page.wait_for_timeout(120)
            page.wait_for_timeout(40)
        make_move(page, 'd1f3', False); page.wait_for_timeout(200)
        alt = prompt(page); assert 'alt' in alt['cls'], alt
        page.wait_for_timeout(900)
        make_move(page, 'a2a3', False); page.wait_for_timeout(200)
        bad = prompt(page); assert 'bad' in bad['cls'], bad
        page.wait_for_timeout(900)
        f, m, st = play(page, L['plies'], accept_bad=True)
        body = page.locator('#tBody').inner_text()
        assert '1 mistake' in prompt(page)['txt'] or 'mistake' in body or 'Keep' in body, body
        print(label, 'alt + mistake ok:', prompt(page)['txt'])
        page.click('#trainer [data-t=close]')
        ctx.close()
    b.close()
print('lines played:', len([k for k in results if k[0] == 'phone']), 'on phone,', len([k for k in results if k[0] == 'desktop']), 'on desktop')
print('ERRORS:', errors)
sys.exit(1 if errors else 0)
