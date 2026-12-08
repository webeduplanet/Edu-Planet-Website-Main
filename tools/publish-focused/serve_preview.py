"""Serve the complete checkout locally, with asset checks and no browser caching."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import sys

sys.dont_write_bytecode = True
from check_site import check

ROOT = Path(__file__).resolve().parents[2]


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8001)
    args = parser.parse_args()
    preview = 'noindex, nofollow' in (ROOT / 'index.html').read_text()
    errors = check(preview=preview)
    if errors:
        raise SystemExit('Preview checks failed:\n' + '\n'.join(errors))
    with ThreadingHTTPServer(('127.0.0.1', args.port), PreviewHandler) as server:
        print(f'Local preview: http://127.0.0.1:{args.port}/', flush=True)
        print(f'Serving complete checkout: {ROOT}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
