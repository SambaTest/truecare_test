"""
Passenger WSGI entry point for cPanel Python hosting.
Uses a per-request asyncio event loop (no threads) to bridge ASGI->WSGI.
"""
import asyncio
import sys
import os
from http import HTTPStatus
from contextlib import asynccontextmanager

# --- Path Setup ---
app_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(app_dir)
if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)

# --- Register the package so relative imports inside main.py work ---
import types
pkg = types.ModuleType('truecare')
pkg.__path__ = [app_dir]
pkg.__package__ = 'truecare'
pkg.__name__ = 'truecare'
sys.modules['truecare'] = pkg
sys.modules['app'] = pkg  # alias for compatibility

# --- Load FastAPI app ---
from truecare.main import app as asgi_app

# --- Patch lifespan to be a no-op (prevents startup hang) ---
@asynccontextmanager
async def noop_lifespan(app):
    yield

asgi_app.router.lifespan_context = noop_lifespan


def application(environ, start_response):
    """
    WSGI application function.
    Bridges each sync WSGI request to the async ASGI FastAPI app
    using a fresh asyncio event loop per request (no daemon threads).
    """
    # Build ASGI HTTP scope from WSGI environ
    headers = []
    for key, value in environ.items():
        if key.startswith('HTTP_'):
            name = key[5:].lower().replace('_', '-').encode('latin-1')
            headers.append((name, value.encode('latin-1')))

    content_type = environ.get('CONTENT_TYPE', '')
    if content_type:
        headers.append((b'content-type', content_type.encode('latin-1')))

    content_length = environ.get('CONTENT_LENGTH', '')
    if content_length:
        headers.append((b'content-length', content_length.encode('latin-1')))

    scope = {
        'type': 'http',
        'asgi': {'version': '3.0', 'spec_version': '2.3'},
        'http_version': environ.get('SERVER_PROTOCOL', 'HTTP/1.1').replace('HTTP/', ''),
        'method': environ['REQUEST_METHOD'],
        'path': environ.get('PATH_INFO', '/'),
        'query_string': environ.get('QUERY_STRING', '').encode('latin-1'),
        'root_path': environ.get('SCRIPT_NAME', ''),
        'scheme': 'https' if environ.get('HTTPS') else 'http',
        'server': (environ.get('SERVER_NAME', 'localhost'), int(environ.get('SERVER_PORT', 80))),
        'client': (environ.get('REMOTE_ADDR', '127.0.0.1'), 0),
        'headers': headers,
    }

    # Read request body
    try:
        body_length = int(environ.get('CONTENT_LENGTH') or 0)
        body = environ['wsgi.input'].read(body_length)
    except (ValueError, IOError):
        body = b''

    response = {'status': None, 'headers': [], 'body': []}

    async def receive():
        return {'type': 'http.request', 'body': body, 'more_body': False}

    async def send(message):
        if message['type'] == 'http.response.start':
            response['status'] = message['status']
            response['headers'] = list(message.get('headers', []))
        elif message['type'] == 'http.response.body':
            response['body'].append(message.get('body', b''))

    async def handle():
        await asgi_app(scope, receive, send)

    # Run the entire request in a fresh, synchronous event loop (no threads)
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        loop.run_until_complete(handle())
    except Exception as e:
        start_response('500 Internal Server Error', [('Content-Type', 'text/plain')])
        return [f'Application error: {str(e)}'.encode()]
    finally:
        try:
            loop.close()
        except Exception:
            pass
        asyncio.set_event_loop(None)

    # Send response
    if response['status'] is not None:
        status_code = response['status']
        try:
            phrase = HTTPStatus(status_code).phrase
        except ValueError:
            phrase = 'Unknown'
        wsgi_headers = [
            (k.decode('latin-1'), v.decode('latin-1'))
            for k, v in response['headers']
        ]
        start_response(f'{status_code} {phrase}', wsgi_headers)
        return response['body']

    start_response('500 Internal Server Error', [('Content-Type', 'text/plain')])
    return [b'No response generated']
