import json
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATA_FILE = DATA_DIR / "bookings.json"


def ensure_data_file() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")


class BusBookingHandler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path in {"/api/bookings", "/api/bookings/"}:
            ensure_data_file()
            with DATA_FILE.open("r", encoding="utf-8") as handle:
                bookings = json.load(handle)
            self._send_json(HTTPStatus.OK, bookings)
            return

        if parsed.path in {"/", ""}:
            file_path = BASE_DIR / "index.html"
        else:
            file_path = BASE_DIR / parsed.path.lstrip("/")

        if file_path.exists() and file_path.is_file():
            content = file_path.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", self._content_type(file_path))
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return

        self.send_error(HTTPStatus.NOT_FOUND)

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path not in {"/api/bookings", "/api/bookings/"}:
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length).decode("utf-8") if length else "{}"
        payload = json.loads(body or "{}")

        ensure_data_file()
        with DATA_FILE.open("r", encoding="utf-8") as handle:
            bookings = json.load(handle)

        booking = {
            "id": str(len(bookings) + 1),
            **payload,
            "createdAt": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        }
        bookings.append(booking)
        with DATA_FILE.open("w", encoding="utf-8") as handle:
            json.dump(bookings, handle, indent=2)

        self._send_json(HTTPStatus.CREATED, booking)

    def log_message(self, format, *args) -> None:  # noqa: A003
        return

    def _send_json(self, status: HTTPStatus, payload) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    @staticmethod
    def _content_type(path: Path) -> str:
        suffix = path.suffix.lower()
        return {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".svg": "image/svg+xml",
        }.get(suffix, "application/octet-stream")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8000), BusBookingHandler)
    print("GoBus server running on http://localhost:8000")
    server.serve_forever()
