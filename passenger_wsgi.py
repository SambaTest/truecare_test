"""
Passenger WSGI entry point for cPanel Python hosting.
Simplified version for better compatibility.
"""
import sys
import os

# Add the application directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

# Set environment variables
os.environ.setdefault('DATABASE_URL', 'sqlite:///./financial_advisory.db')

def application(environ, start_response):
    """
    Simple WSGI wrapper for FastAPI.
    Uses wsgiref to run ASGI app in sync mode.
    """
    try:
        # Try to import and use a2wsgi if available
        from a2wsgi import ASGIMiddleware
        from app.main import app as fastapi_app
        wsgi_app = ASGIMiddleware(fastapi_app)
        return wsgi_app(environ, start_response)
    except ImportError:
        # Fallback: try using asgiref
        try:
            from asgiref.wsgi import WsgiToAsgi
            from app.main import app as fastapi_app
            # This won't work directly, but provides error info
            pass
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
