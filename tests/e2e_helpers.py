"""Shared pieces for the browser tests: a local web server for the repo and board input."""
import functools
import http.server
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIXTURES = Path(__file__).resolve().parent / 'fixtures'
PHONE = {'width': 390, 'height': 844}
DESKTOP = {'width': 1366, 'height': 800}

TODAY_JS = "(() => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); })()"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    """Serves the repo on a free localhost port and returns its URL."""
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{httpd.server_address[1]}/'


def open_app(browser, url, viewport=PHONE, fixtures=(), errors=None, workers='block'):
    """A fresh browser profile with the app loaded; fixtures are course files from tests/fixtures."""
    ctx = browser.new_context(viewport=viewport, service_workers=workers)
    for f in fixtures:
        ctx.add_init_script(path=str(FIXTURES / f))
    page = ctx.new_page()
    if errors is not None:
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(url)
    page.wait_for_function('() => window.LinesApp')
    fast(page)
    return ctx, page


def fast(page):
    page.evaluate("() => { const s = window.LinesApp.state(); s.settings.speed = 'fast'; s.settings.sound = false; }")


def lines(page):
    return page.evaluate("""() => window.LinesApp.COURSES.flatMap(c => c.lines.map(l => ({
        key: l.key, id: l.id, course: c.id, side: c.side, title: l.title,
        plies: l.plies.map(p => ({ color: p.color, uci: p.from + p.to, san: p.san })) })))""")


def start(page, key, kind):
    page.evaluate("""([key, kind]) => { const A = window.LinesApp;
        const line = A.COURSES.flatMap(c => c.lines).find(l => l.key === key);
        A.startSession([{ line, kind }], 'Test'); }""", [key, kind])


def progress(page, key):
    return page.evaluate('(k) => window.LinesApp.state().progress[k] || null', key)


def make_due(page, key, level=None):
    page.evaluate(f"""([k, level]) => {{ const p = window.LinesApp.state().progress[k]; p.due = {TODAY_JS};
        if (level !== null) p.level = level; }}""", [key, level])


def square(page, sq):
    """Screen point of a square, whichever way the board is turned."""
    r = page.locator('#board').bounding_box()
    orient = page.evaluate('() => window.LinesApp.orientation()')
    f, rank = 'abcdefgh'.index(sq[0]), int(sq[1]) - 1
    x, y = (f, 7 - rank) if orient == 'w' else (7 - f, rank)
    s = r['width'] / 8
    return r['x'] + (x + .5) * s, r['y'] + (y + .5) * s


def make_move(page, uci, drag=False):
    a, b = square(page, uci[:2]), square(page, uci[2:4])
    if drag:
        page.mouse.move(*a)
        page.mouse.down()
        page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, steps=3)
        page.mouse.move(*b, steps=3)
        page.mouse.up()
    else:
        page.mouse.click(*a)
        page.mouse.click(*b)


def prompt(page):
    return page.evaluate("""() => ({ cls: document.getElementById('tPrompt').className,
        txt: document.getElementById('tMain').textContent, done: !!document.querySelector('#tBody .done'),
        shown: document.querySelectorAll('#tMoves button').length, title: document.getElementById('tTitle').textContent })""")


def body(page):
    return page.locator('#tBody').inner_text()


def first_turn(line):
    return next(i for i, p in enumerate(line['plies']) if p['color'] == line['side'])


def play(page, line, drag=False, max_s=40, accept_bad=False, stop_at=None, wrong=None):
    """Plays the repertoire moves until the line ends (or the prompt reaches ply stop_at).
    wrong maps a ply to a legal wrong move (UCI) to try once before the right one.
    Returns (ply of the first prompt, moves made)."""
    first, made, last_n, t0 = None, 0, -1, time.time()
    wrong = dict(wrong or {})
    accept_bad = accept_bad or bool(wrong)
    while time.time() - t0 < max_s:
        st = prompt(page)
        if st['done'] or st['txt'].startswith('Streak'):
            return first, made
        mine = ' you' in ' ' + st['cls'] or (accept_bad and ('bad' in st['cls'] or 'alt' in st['cls']))
        if mine and st['shown'] != last_n:
            n = st['shown']
            if n == stop_at:
                return first, made
            if first is None:
                first = n
            assert line['plies'][n]['color'] == line['side'], f"prompted on an opponent move, ply {n}"
            if n in wrong:
                make_move(page, wrong.pop(n))
                page.wait_for_timeout(900)
                continue
            make_move(page, line['plies'][n]['uci'], drag and made % 2 == 0)
            made += 1
            last_n = n
        page.wait_for_timeout(40)
    raise AssertionError(f'timeout; last prompt {prompt(page)}')


def close_trainer(page):
    page.click('#trainer [data-t=close]')
    page.wait_for_timeout(100)
