"""Start both HTTP servers: python run.py [--open]. Ctrl+C to stop."""
import argparse
import logging
import threading
import time
import webbrowser
from backend.database import DEFAULT_DB
from backend.server import APIServer
from frontend.server import FrontendServer


def main():
    parser = argparse.ArgumentParser(description='TransitIn FE + BE, Tugas-11')
    parser.add_argument('--open',action='store_true',help='Open the browser')
    parser.add_argument('--frontend-port',type=int,default=5173)
    parser.add_argument('--backend-port',type=int,default=8000)
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO,format='%(asctime)s %(name)s %(message)s')
    servers = []
    try:
        origins = {f'http://{host}:{port}' for host in ('localhost','127.0.0.1')
                   for port in (args.frontend_port,args.backend_port)}
        backend = APIServer(('127.0.0.1',args.backend_port),DEFAULT_DB,origins)
        servers.append(backend)
        frontend = FrontendServer(('127.0.0.1',args.frontend_port),args.backend_port)
        servers.append(frontend)
    except OSError as error:
        for server in servers:
            server.server_close()
        print(f'Gagal memulai: {error}. Gunakan --frontend-port 5174 --backend-port 8001.')
        return 1
    for server in servers:
        threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{args.frontend_port}'
    print(f'\nFrontend: {url}\nBackend : http://127.0.0.1:{args.backend_port}/api/health')
    print('Demo    : admin@transitin.id / sandi123\nCtrl+C untuk berhenti.\n',flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        while True:
            time.sleep(0.5)
    except KeyboardInterrupt:
        print('\nMenghentikan server...')
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
