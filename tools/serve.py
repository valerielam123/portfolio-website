"""Local preview of the site: python3 tools/serve.py
Opens at http://127.0.0.1:8765/ and, like GitHub Pages, finds about.html
when the address is just /about."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        found = super().translate_path(path)
        if not os.path.exists(found) and os.path.isfile(found + ".html"):
            return found + ".html"
        return found


if __name__ == "__main__":
    print("Website running at http://127.0.0.1:8765/  (Ctrl-C to stop)")
    ThreadingHTTPServer(("127.0.0.1", 8765), partial(Handler, directory=ROOT)).serve_forever()
