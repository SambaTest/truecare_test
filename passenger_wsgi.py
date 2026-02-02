"""
Passenger WSGI entry point for cPanel Python hosting.
Simplified version for better compatibility.
"""
import sys
import os

# Add the application directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

# Set environment variables
# Use absolute path for database and async driver for SQLAlchemy
basedir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(basedir, 'financial_advisory.db')
if os.name == 'nt':
    db_path = db_path.replace('\\', '/')
    
os.environ.setdefault('DATABASE_URL', f'sqlite+aiosqlite:///{db_path}')

def application(environ, start_response):
    """
    Simple WSGI wrapper for FastAPI.
    Uses wsgiref to run ASGI app in sync mode.
    """
    try:
        # Try to import and use a2wsgi if available (Preferred)
        from a2wsgi import ASGIMiddleware
        from app.main import app as fastapi_app
        wsgi_app = ASGIMiddleware(fastapi_app)
        return wsgi_app(environ, start_response)
    except ImportError:
        # Fallback: try using asgiref
        try:
            from asgiref.wsgi import WsgiToAsgi
            from app.main import app as fastapi_app
            wsgi_app = WsgiToAsgi(fastapi_app)
            return wsgi_app(environ, start_response)
        except ImportError:
            pass
        
        # If all else fails, return a helpful error page
        status = '503 Service Unavailable'
        output = b'''<!DOCTYPE html>
<html>
<head><title>Setup Required</title></head>
<body style="font-family: Arial; padding: 40px; text-align: center;">
    <h1>Application Setup Required</h1>
    <p>The Python dependencies need to be installed.</p>
    <p>Please run in cPanel Terminal:</p>
    <pre style="background: #f0f0f0; padding: 20px; display: inline-block;">
source ~/virtualenv/dev_app/3.11/bin/activate
cd ~/dev_app
pip install a2wsgi fastapi uvicorn jinja2 sqlalchemy aiosqlite python-multipart aiofiles
    </pre>
    <p>Then restart the Python application.</p>
</body>
</html>'''
        
        response_headers = [
            ('Content-Type', 'text/html'),
            ('Content-Length', str(len(output)))
        ]
        start_response(status, response_headers)
        return [output]
