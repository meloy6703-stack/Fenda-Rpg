"""Servidor local do FENDA e fonte de navegador para OBS."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import json
import re
import secrets
import threading
from urllib.parse import urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent
ASSETS = {"index.html", "portrait.html"}
ASSET_DIRS = {"css", "js", "portrait-skins"}
SOURCES = {}
LOCK = threading.Lock()
SECRET = re.compile(r"[a-f0-9]{64}\Z")


class FendaServer(SimpleHTTPRequestHandler):
    def static_asset(self):
        path = urlsplit(self.path).path
        parts = path.strip("/").split("/")
        return (path == "/" or path.lstrip("/") in ASSETS
                or (len(parts) == 2 and parts[0] in ASSET_DIRS
                    and re.fullmatch(r"[a-zA-Z0-9_.-]+\.(?:css|js|webp|png|ttf)", parts[1])))

    def do_GET(self):
        if self.static_asset():
            if urlsplit(self.path).path == "/":
                self.path = "/index.html"
            return super().do_GET()
        self.send_error(404)

    def do_HEAD(self):
        if self.static_asset() and urlsplit(self.path).path != "/":
            return super().do_HEAD()
        self.send_error(404)

    def write_json(self, value, code=200):
        body = json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        host = self.headers.get("Host", "")
        if host not in self.server.allowed_hosts or self.path != "/__fenda_portrait":
            return self.write_json(None, 404)
        origin = self.headers.get("Origin")
        if (origin and origin != "http://" + host) or self.headers.get("Sec-Fetch-Site") == "cross-site":
            return self.write_json(None, 403)
        if self.headers.get_content_type() != "application/json":
            return self.write_json(None, 415)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 18_000_000:
                return self.write_json(None, 413)
            request = json.loads(self.rfile.read(size))
            token = request["token"]
            if not isinstance(token, str) or not SECRET.fullmatch(token):
                return self.write_json(None, 400)
            key = hashlib.sha256(token.encode("ascii")).hexdigest()
            with LOCK:
                answer = self.portrait_action(key, request)
            return self.write_json(answer)
        except (ValueError, KeyError, TypeError, OverflowError):
            return self.write_json(None, 400)

    def portrait_action(self, key, request):
        action = request["action"]
        if action == "read":
            row = SOURCES.get(key)
            if row and row["revision"] == request.get("revision"):
                return {"revision": row["revision"], "content": None}
            return row
        if action == "revoke":
            SOURCES.pop(key, None)
            return {"ok": True}
        if action != "publish":
            raise ValueError("operação desconhecida")
        content = request["content"]
        if (not isinstance(content, dict) or set(content) - {"layout", "characters"}
                or not isinstance(content.get("characters"), list) or len(content["characters"]) > 10):
            raise ValueError("conteúdo inválido")
        if key not in SOURCES and len(SOURCES) >= 24:
            raise ValueError("revogue links antigos antes de criar novos")
        if SOURCES.get(key, {}).get("content") != content:
            SOURCES[key] = {"revision": secrets.token_hex(12), "content": content}
        return {"ok": True}

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 3000), partial(FendaServer, directory=ROOT))
    server.allowed_hosts = {"127.0.0.1:3000", "localhost:3000"}
    url = "http://localhost:3000/?obs=local"
    print(f"FENDA RPG: {url}\nDeixe esta janela aberta durante a sessão. Ctrl+C encerra o servidor.")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
