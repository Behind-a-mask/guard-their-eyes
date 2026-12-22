"""Serve the synthetic forum fixture and build files on loopback only."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent.parent
FILES = {
    "/src/chat-view.css": ("dist/chrome/chat-view.css", "text/css; charset=utf-8"),
    "/src/chat-view.js": ("dist/chrome/chat-view.js", "text/javascript; charset=utf-8"),
    "/tests/fixture.js": ("tests/fixture.js", "text/javascript; charset=utf-8"),
    "/tests/shadow-fixture.js": ("tests/shadow-fixture.js", "text/javascript; charset=utf-8"),
    "/forum-chat-view.user.js": ("forum-chat-view.user.js", "text/javascript; charset=utf-8"),
}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.serve_file(include_body=True)

    def do_HEAD(self):
        self.serve_file(include_body=False)

    def serve_file(self, include_body):
        url = urlsplit(self.path)
        route = url.path
        if route == "/forum/shadow-preview" or (
            route.startswith("/forum/") and parse_qs(url.query).get("preview") == ["shadow"]
        ):
            file, content_type = "tests/shadow-fixture.html", "text/html; charset=utf-8"
        elif route == "/forum" or route.startswith("/forum/"):
            file, content_type = "tests/fixture.html", "text/html; charset=utf-8"
        elif route in FILES:
            file, content_type = FILES[route]
        else:
            self.send_error(404)
            return
        data = (ROOT / file).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if include_body:
            self.wfile.write(data)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    port = parser.parse_args().port
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Userscript: http://127.0.0.1:{port}/forum-chat-view.user.js", flush=True)
    server.serve_forever()
