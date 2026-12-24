"""Build Lines into one self-contained HTML file: dist/lines.html.

The website itself needs no build: index.html loads the files in src/ directly
(that is what GitHub Pages serves). This one-file version inlines the styles,
scripts and piece images, for sharing the app as a single page.
"""
import base64
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
# Claude artifact pages want a short description of the page for search.
SEARCH = ('A chess opening trainer for the browser and phone. Learn opening lines move by move on a Lichess-style board, '
          'then keep them with spaced-repetition reviews, a daily run and a drill streak mode. Ships with a Vienna Game and Gambit '
          'course split into sections. Similar to Chessable, Chessreps or Lichess study practice.')


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()


def build():
    html = read('index.html')
    # Drop the install-only head lines: a single file has no manifest or service worker.
    html = re.sub(r'<!--PWA-->.*?<!--/PWA-->\n?', '', html, flags=re.S)
    html = html.replace('</title>', '</title>\n<meta name="claude:search" content="%s">' % SEARCH, 1)
    css = read('src/app.css')
    css = re.sub(r'url\("pieces/(\w+)\.svg"\)',
                 lambda m: 'url("data:image/svg+xml;base64,%s")' % base64.b64encode(read(f'src/pieces/{m.group(1)}.svg').encode()).decode(),
                 css)
    html = html.replace('<link rel="stylesheet" href="src/app.css">', '<style>\n' + css + '\n</style>')
    html = re.sub(r'<script src="(src/[^"]+)"></script>',
                  lambda m: '<script>\n' + read(m.group(1)).replace('</script', '<\\/script') + '\n</script>', html)
    return html


def main():
    os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
    out = os.path.join(ROOT, 'dist', 'lines.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(build())
    print('built', out, os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    main()
