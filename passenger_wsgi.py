"""
Passenger WSGI entry point for cPanel Python hosting.
This file is required to run FastAPI on shared hosting with cPanel.
"""
import sys
import os

# Add the application directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

# Set environment variables
os.environ.setdefault('VERCEL', '0')

# Import the FastAPI app
from app.main import app as fastapi_app

# Use a2wsgi to convert ASGI (FastAPI) to WSGI (Passenger)
from a2wsgi import ASGIMiddleware

# Wrap FastAPI (ASGI) app for WSGI compatibility
application = ASGIMiddleware(fastapi_app)
