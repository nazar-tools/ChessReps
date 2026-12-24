"""Browser regression tests for the Revision 1 review: replay grading (CR-01), per-course progress
and the version 1 upgrade (CR-02, CR-05), backup import (CR-06), the offline cache (CR-04), and the
result card buttons on short phone screens.
Usage: python3 tests/regressions.e2e.py [test name ...]"""
import json
import re
import sys
from datetime import date, timedelta

from playwright.sync_api import sync_playwright

from e2e_helpers import PHONE, ROOT, body, close_trainer, fast, first_turn, lines, make_due, open_app, play, progress, prompt, serve, start

url = serve()
errors = []
today = date.today()
day = lambda n: (today + timedelta(days=n)).isoformat()

V1 = {
    'v': 1,
    'progress': {
        'acc-main': {'level': 4, 'due': '2026-12-20', 'reps': 5, 'lapses': 1, 'clean': 3, 'learned': '2026-11-01', 'last': '2026-12-06'},
        'trap-nd5': {'level': 8, 'due': '2027-06-01', 'reps': 12, 'lapses': 0, 'clean': 12, 'learned': '2026-10-01', 'last': '2026-10-04'},
    },
    'activity': {'2026-12-06': {'reps': 3, 'clean': 2, 'learned': 0, 'mistakes': 1, 'sec': 95.4}},
    'settings': {'board': 'blue', 'coords': True, 'sound': False, 'haptics': True, 'speed': 'fast', 'newPerDay': 2, 'goal': 10, 'notes': True, 'skipStart': True},
    'drill': {'best': 9},
}


def check(cond, *what):
    if not cond:
        raise AssertionError(what)


def stored(page, key='lines.v1'):
    return page.evaluate('(k) => localStorage.getItem(k)', key)


def seed(browser, raw):
    """A browser profile whose saved progress is raw (a string), before the app first loads."""
    ctx = browser.new_context(viewport=PHONE, service_workers='block')
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url + 'README.md')
    page.evaluate("(raw) => localStorage.setItem('lines.v1', raw)", raw)
    page.goto(url)
    page.wait_for_function('() => window.LinesApp')
    return ctx, page


def learn(page, L):
    start(page, L['key'], 'learn')
    play(page, L)
    page.click('#tBody [data-t=next]')
    page.wait_for_timeout(150)
    play(page, L)
    check('Perfect' in body(page), L['key'], body(page))
    close_trainer(page)


def replay_grading(browser):
    ctx, page = open_app(browser, url, errors=errors)
    L = next(x for x in lines(page) if x['key'] == 'vienna-gambit/acc-main')
    learn(page, L)
    p = progress(page, L['key'])
    check(p['level'] == 1 and p['due'] == day(1), 'first recall', p)

    make_due(page, L['key'])
    start(page, L['key'], 'review')
    play(page, L)
    graded = progress(page, L['key'])
    check(graded['level'] == 2 and graded['due'] == day(3) and graded['reps'] == 2, 'scheduled review', graded)
    for _ in range(3):
        page.click('#tBody [data-t=restart]')
        page.wait_for_timeout(150)
        play(page, L)
        check('Practice only' in body(page), 'replay result', body(page))
        check(progress(page, L['key']) == graded, 'replay changed the schedule', progress(page, L['key']))
    close_trainer(page)

    start(page, L['key'], 'review')
    play(page, L)
    check(progress(page, L['key']) == graded, 'a review of a line that is not due changed the schedule')
    close_trainer(page)

    # A mistake, then Restart before the end: the mistake still counts.
    make_due(page, L['key'], level=3)
    start(page, L['key'], 'review')
    play(page, L, wrong={0: 'a2a3'}, stop_at=4)
    page.click('#trainer .t-acts [data-t=restart]')
    page.wait_for_timeout(150)
    play(page, L)
    check('1 mistake' in prompt(page)['txt'], 'restart cleared the mistake', prompt(page))
    p = progress(page, L['key'])
    check(p['level'] == 2 and p['due'] == day(3), 'one mistake drops one level', p)
    check(page.locator('#tCount').inner_text() == '1/2', 'failed review not queued for a retry')
    page.click('#tBody [data-t=next]')
    page.wait_for_timeout(150)
    play(page, L)
    p = progress(page, L['key'])
    check(p['level'] == 2 and p['due'] == day(3), 'clean retry', p)
    page.click('#tBody [data-t=restart]')
    page.wait_for_timeout(150)
    play(page, L)
    check(progress(page, L['key']) == p, 'retry replay changed the schedule')
    close_trainer(page)

    # Two mistakes: back to level 0, one lapse, retried at the end.
    make_due(page, L['key'], level=4)
    lapses = progress(page, L['key'])['lapses']
    start(page, L['key'], 'review')
    play(page, L, wrong={0: 'a2a3', 2: 'a2a3'})
    p = progress(page, L['key'])
    check(p['level'] == 0 and p['due'] == day(0) and p['lapses'] == lapses + 1, 'two mistakes', p)
    close_trainer(page)
    ctx.close()
    print('CR-01 replay and restart do not regrade; recall, review and failed review behave as before')


def courses_apart(browser):
    ctx, page = open_app(browser, url, fixtures=('white.js', 'black.js'), errors=errors)
    every = {x['key']: x for x in lines(page)}
    W, B = every['fixture-white/line-a'], every['fixture-black/line-a']
    vienna_titles = [x['title'] for x in every.values() if x['course'] == 'vienna-gambit']
    check(len(vienna_titles) == 48)

    learn(page, W)
    check(progress(page, W['key'])['level'] == 1 and progress(page, B['key']) is None, 'same local id shared progress')
    page.goto(url + '#course-fixture-black')
    check('New' in page.locator('[data-l="fixture-black/line-a"]').inner_text())
    page.goto(url + '#course-fixture-white')
    check('New' not in page.locator('[data-l="fixture-white/line-a"]').inner_text())

    page.reload()
    page.wait_for_function('() => window.LinesApp')
    fast(page)
    check(progress(page, W['key'])['level'] == 1 and progress(page, B['key']) is None, 'after restart')
    learn(page, B)
    b_before = progress(page, B['key'])
    make_due(page, W['key'])
    start(page, W['key'], 'review')
    play(page, W)
    close_trainer(page)
    check(progress(page, W['key'])['level'] == 2 and progress(page, B['key']) == b_before, 'grading one course touched the other')

    page.evaluate("""() => { const A = window.LinesApp; const c = A.COURSES.find(x => x.id === 'fixture-black');
        A.startSession([{ line: c.byId['line-a'], kind: 'drill' }], 'Drill'); }""")
    for _ in range(2):
        page.wait_for_timeout(200)
        play(page, B)
        page.wait_for_timeout(1100)
    close_trainer(page)
    best = page.evaluate('() => window.LinesApp.state().drill.best')
    check(best.get('fixture-black', 0) >= 2 and 'fixture-white' not in best, 'drill best is per course', best)
    page.goto(url + '#course-fixture-white')
    check('best 0' in page.locator('[data-a=drill]').inner_text())

    page.click('[data-a=practice][data-c=fixture-white]')
    page.wait_for_timeout(200)
    check(page.evaluate("() => document.getElementById('tTitle').textContent") == W['title'], 'practice left its course')
    close_trainer(page)

    # Nothing due and no new lines in the daily run: the Today buttons pick courses that have lines for them.
    page.evaluate("() => { window.LinesApp.state().settings.newPerDay = 0; }")
    page.goto(url + '#courses')
    page.goto(url + '#today')
    learn_c = page.get_attribute('[data-a=learn][data-n="1"]', 'data-c')
    drill_c = page.get_attribute('.hero [data-a=drill]', 'data-c')
    check(page.evaluate("(c) => window.LinesApp.COURSES.find(x => x.id === c).lines.some(l => !window.LinesApp.state().progress[l.key])", learn_c), 'Learn 1 more picked a course with nothing new', learn_c)
    check(page.evaluate("(c) => window.LinesApp.COURSES.find(x => x.id === c).lines.some(l => window.LinesApp.state().progress[l.key])", drill_c), 'Drill picked a course with nothing learned', drill_c)
    page.click('[data-a=learn][data-n="1"]')
    page.wait_for_timeout(200)
    title = page.locator('#tTitle').inner_text()
    check(title in [x['title'] for x in every.values() if x['course'] == learn_c], 'Learn 1 more opened another course', title)
    close_trainer(page)

    page.reload()
    page.wait_for_function('() => window.LinesApp')
    check(progress(page, W['key'])['level'] == 2 and progress(page, B['key']) == b_before, 'after second restart')
    check(not any(k.startswith('vienna-gambit/') for k in page.evaluate('() => Object.keys(window.LinesApp.state().progress)')), 'Vienna progress appeared')
    check([x['title'] for x in lines(page) if x['course'] == 'vienna-gambit'] == vienna_titles, 'Vienna course changed')
    ctx.close()
    print('CR-02/CR-05 same line ids in two courses stay apart through restarts; Vienna unchanged')


def upgrade_from_v1(browser):
    raw = json.dumps(V1)
    ctx, page = seed(browser, raw)
    for _ in range(2):
        s = page.evaluate('() => window.LinesApp.state()')
        check(s['v'] == 2, s['v'])
        for k, entry in V1['progress'].items():
            check(s['progress'].get('vienna-gambit/' + k) == entry, 'entry lost in upgrade', k)
        check(s['drill']['best'] == {'vienna-gambit': 9} and s['activity'] == V1['activity'], 'drill or activity lost')
        check(s['settings']['board'] == 'blue' and 'skipStart' not in s['settings'], 'settings')
        check(page.evaluate('() => document.documentElement.dataset.board') == 'blue')
        check(json.loads(stored(page))['v'] == 2, 'upgrade not saved')
        check(stored(page, 'lines.v1.before-v2') == raw, 'pre-upgrade copy missing or changed')
        page.reload()
        page.wait_for_function('() => window.LinesApp')
    page.goto(url + '#course-vienna-gambit')
    check(page.locator('[data-l="vienna-gambit/acc-main"] .lv i.on').count() == 4, 'level bars after upgrade')
    ctx.close()

    ctx, page = seed(browser, '{"v": 1, "progress": {')
    check(stored(page, 'lines.v1.unreadable') == '{"v": 1, "progress": {', 'unreadable data not kept')
    check(page.evaluate('() => Object.keys(window.LinesApp.state().progress).length') == 0)
    ctx.close()
    print('CR-02 version 1 progress upgrades with levels and due dates intact; original kept')


def backup_import(browser):
    ctx, page = seed(browser, json.dumps(V1))

    def restore(text):
        page.goto(url + '#options')
        page.click('[data-a=import]')
        page.fill('#im', text)
        page.click('[data-a=do-import]')
        page.wait_for_timeout(100)
        return page.locator('.toast').inner_text()

    before = stored(page)
    state_before = page.evaluate('() => JSON.stringify(window.LinesApp.state())')
    bad = [
        'not json at all',
        json.dumps({'v': 1, 'progress': None}),
        json.dumps({'v': 2, 'progress': {'vienna-gambit/acc-main': {'level': '4', 'due': '2026-12-20'}}}),
        json.dumps({'v': 2, 'progress': {'vienna-gambit/acc-main': {'level': 12, 'due': '2026-12-20'}}}),
        json.dumps({'v': 2, 'progress': {'vienna-gambit/acc-main': {'level': 2, 'due': 'soon'}}}),
        json.dumps({'v': 2, 'progress': {}, 'settings': {'board': 7}}),
    ]
    for text in bad:
        msg = restore(text)
        check(msg.startswith('Not restored'), text, msg)
        check(stored(page) == before, 'stored progress changed by a refused import', text)
        check(page.evaluate('() => JSON.stringify(window.LinesApp.state())') == state_before, 'progress in use changed', text)
        page.evaluate("() => document.querySelectorAll('.sheet-bg').forEach(n => n.remove())")

    page.goto(url + '#options')
    page.click('[data-a=export]')
    exported = page.input_value('#bk')
    page.evaluate("() => document.querySelectorAll('.sheet-bg').forEach(n => n.remove())")
    check(restore(exported) == 'Backup restored.', 'round trip refused')
    check(json.loads(stored(page)) == json.loads(before), 'round trip changed the data')

    check(restore(json.dumps(V1)) == 'Backup restored.', 'version 1 backup refused')
    check(page.evaluate("() => window.LinesApp.state().progress['vienna-gambit/trap-nd5'].level") == 8)
    ctx.close()
    print(f'CR-06 {len(bad)} bad backups refused with progress unchanged; export and re-import is exact')


def offline_cache(browser):
    sw = (ROOT / 'sw.js').read_text()
    prefix = re.search(r"const PREFIX = '([^']+)'", sw).group(1)
    current = prefix + re.search(r"const CACHE = PREFIX \+ '([^']+)'", sw).group(1)
    ctx = browser.new_context(viewport=PHONE)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url + 'README.md')
    page.evaluate("""async ([base, current, prefix]) => {
        const other = await caches.open('other-app-v1');
        await other.put(base + 'other/data.json', new Response('other app'));
        await other.put(base + 'README.md', new Response('from the other app'));
        for (const old of ['lines-v4', prefix + 'old']) await (await caches.open(old)).put(base + 'index.html', new Response('old'));
        await (await caches.open(current)).put(base + 'kept.txt', new Response('current'));
    }""", [url, current, prefix])
    page.goto(url)
    page.wait_for_function('() => navigator.serviceWorker.controller', timeout=20000)
    keys = sorted(page.evaluate('() => caches.keys()'))
    check(keys == sorted(['other-app-v1', current]), 'caches after activation', keys)
    check(page.evaluate("async (b) => (await (await caches.open('other-app-v1')).match(b + 'other/data.json')).text()", url) == 'other app', 'other app cache emptied')
    check(page.evaluate("async () => (await fetch('README.md')).text()").startswith('# '), 'worker answered from another app\'s cache')
    ctx.set_offline(True)
    page.reload()
    page.wait_for_function('() => window.LinesApp')
    check(page.locator('h1').inner_text() == 'Today', 'offline load')
    page.goto(url + '#course-vienna-gambit')
    check(page.locator('[data-a=line]').count() == 48, 'offline course page')
    check(sorted(page.evaluate('() => caches.keys()')) == sorted(['other-app-v1', current]), 'caches after offline use')
    ctx.close()
    print(f'CR-04 only old ChessReps caches removed ({current} kept, other-app-v1 untouched); works offline')


def reachable(page, sel):
    """True when a finger tap at the element's centre lands on it, with no scrolling by the test."""
    return page.evaluate("""(sel) => { const el = [...document.querySelectorAll(sel)].pop(); const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!hit && el.contains(hit); }""", sel)


def tap(page, sel):
    box = page.locator(sel).last.bounding_box()
    page.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    page.wait_for_timeout(150)


def result_buttons(browser):
    # Playwright's click scrolls hidden elements into view by itself, so these checks tap by position instead.
    big_text = '#trainer .t-panel { zoom: 1.35 }'
    for vp, style in (({'width': 360, 'height': 640}, None), (PHONE, big_text), ({'width': 412, 'height': 700}, big_text)):
        ctx, page = open_app(browser, url, viewport=vp, errors=errors)
        if style:
            page.add_style_tag(content=style)
        L = next(x for x in lines(page) if x['key'] == 'vienna-gambit/main-kaufmann')
        start(page, L['key'], 'learn')
        play(page, L)
        check(reachable(page, '#tBody [data-t=next]'), 'Play from memory hidden', vp, style)
        tap(page, '#tBody [data-t=next]')
        check('Learned' not in body(page), 'Play from memory did not start', vp)
        play(page, L)
        close_trainer(page)

        make_due(page, L['key'], level=3)
        start(page, L['key'], 'review')
        play(page, L, wrong={0: 'a2a3', 2: 'a2a3', 4: 'h2h3'})
        check('3 mistakes' in prompt(page)['txt'], 'expected three mistakes', prompt(page))
        check(reachable(page, '#tBody [data-t=next]'), 'Next line hidden', vp, style)
        check(reachable(page, '#tBody [data-t=restart]'), 'Replay hidden', vp, style)
        panel = page.locator('#trainer .t-panel')
        box = panel.bounding_box()
        page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        page.mouse.wheel(0, -2000)
        page.wait_for_timeout(200)
        check(reachable(page, '#tBody .done .res b'), 'result title out of reach after scrolling up', vp, style)
        page.mouse.wheel(0, 2000)
        page.wait_for_timeout(200)
        tap(page, '#tBody [data-t=next]')
        check(page.locator('#tCount').inner_text() == '2/2', 'Next line did not open the retry', vp)
        close_trainer(page)
        ctx.close()
    print('Result card buttons can be tapped on a 360x640 screen and with large text; the card scrolls')


TESTS = [replay_grading, courses_apart, upgrade_from_v1, backup_import, offline_cache, result_buttons]
chosen = [t for t in TESTS if not sys.argv[1:] or t.__name__ in sys.argv[1:]]
with sync_playwright() as p:
    browser = p.chromium.launch()
    for test in chosen:
        test(browser)
    browser.close()
print('ERRORS:', errors)
sys.exit(1 if errors else 0)
