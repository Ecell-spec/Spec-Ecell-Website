"""Serve a local visual preview with live API requests blocked by CSP."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PreviewHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header(
            "Content-Security-Policy",
            "connect-src 'self' ws://127.0.0.1:*; form-action 'self'; worker-src 'none'; object-src 'none'",
        )
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, default=Path("site"))
    parser.add_argument("--port", type=int, default=8091)
    args = parser.parse_args()
    with ThreadingHTTPServer(
        ("127.0.0.1", args.port),
        partial(PreviewHandler, directory=str(args.directory.resolve(strict=True))),
    ) as server:
        print(f"Isolated visual preview: http://127.0.0.1:{args.port}/", flush=True)
        server.serve_forever()
