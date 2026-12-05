"""Local static server + fixed HTTP reverse proxy to the backend.

The browser uses /api via fetch. This server forwards those HTTP messages to
the separate API process on port 8000, preserving session cookies.
"""
import http.client
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).parent.resolve()
MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
        '.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml',
        '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf'}


class FrontendServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self,address,backend_port=8000):
        self.backend_port = backend_port
        super().__init__(address,FrontendHandler)


class FrontendHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path.startswith('/api/'):
            return self.proxy()
        if path in ('/','/login','/register','/dashboard','/tim'):
            file = ROOT / 'index.html'
        else:
            file = (ROOT / unquote(path).lstrip('/')).resolve()
        if ROOT not in file.parents or not file.is_file() or file.suffix not in MIME:
            return self.send_error(404)
        content = file.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type',MIME[file.suffix])
        self.send_header('Content-Length',str(len(content)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','same-origin')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'")
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if urlsplit(self.path).path.startswith('/api/'):
            return self.proxy()
        self.send_error(405)

    def proxy(self):
        try:
            length = int(self.headers.get('Content-Length','0'))
            if not 0 <= length <= 16384:
                self.close_connection = True
                return self.send_error(413)
        except ValueError:
            return self.send_error(400)
        body = self.rfile.read(length) if length else None
        headers = {key:value for key,value in self.headers.items()
                   if key.lower() in ('cookie','content-type','x-transitin-client','origin')}
        connection = http.client.HTTPConnection('127.0.0.1',self.server.backend_port,timeout=10)
        try:
            connection.request(self.command,self.path,body=body,headers=headers)
            result = connection.getresponse()
            data = result.read()
            self.send_response(result.status)
            for key,value in result.getheaders():
                if key.lower() in ('content-type','set-cookie','cache-control','x-content-type-options'):
                    self.send_header(key,value)
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except (OSError,http.client.HTTPException):
            data = json.dumps({'error':'Backend tidak terhubung. Jalankan python run.py.'}).encode()
            self.send_response(502)
            self.send_header('Content-Type','application/json')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        finally:
            connection.close()
