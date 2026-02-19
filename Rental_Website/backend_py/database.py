"""
==============================================================================
DATABASE.PY - Database Connection Layer
==============================================================================

PURPOSE:
    This module establishes the connection to the MySQL database using SQLModel
    (which is built on SQLAlchemy). It provides:
    1. The database connection URL
    2. The SQLAlchemy engine (connection pool)
    3. A session generator for dependency injection in FastAPI routes

KEY CONCEPTS:
    - Engine: Manages the connection pool to the database
    - Session: A single "conversation" with the database (used per request)
    - Dependency Injection: FastAPI routes use `Depends(get_session)` to get DB access

FLOW:
    1. Router function receives a request
    2. FastAPI injects a database session using `Depends(get_session)`
    3. Router uses session to query/update database
    4. Session is automatically closed after the request completes

DATABASE URL FORMAT:
    mysql+pymysql://username:password@host:port/database_name
    
    - mysql+pymysql: Use PyMySQL driver for MySQL connections
    - root: Username
    - Password: URL-encoded (@ character becomes %40)
    - localhost:3306: MySQL server location
    - hyd_house: Database name
==============================================================================
"""

from sqlmodel import SQLModel, create_engine, Session

# -----------------------------------------------------------------------------
# DATABASE CONNECTION URL
# -----------------------------------------------------------------------------
# Format: mysql+pymysql://user:password@host:port/database
# Note: Special characters in password must be URL-encoded (e.g., @ = %40)
DATABASE_URL = "mysql+pymysql://root:Sambasiv%401@localhost:3306/hyd_house"

# -----------------------------------------------------------------------------
# CREATE THE DATABASE ENGINE
# -----------------------------------------------------------------------------
# The engine is a connection pool that manages connections to the database
# echo=True: Logs all SQL queries to the console (useful for debugging)
engine = create_engine(DATABASE_URL, echo=True)

# -----------------------------------------------------------------------------
# SESSION GENERATOR (Dependency Injection)
# -----------------------------------------------------------------------------
def get_session():
    """
    Generator function that provides database sessions to FastAPI routes.
    
    Usage in a router:
        @router.get("/items")
        def get_items(session: Session = Depends(get_session)):
            return session.exec(select(Item)).all()
    
    The 'yield' statement allows the session to be automatically closed
    after the request completes, even if an error occurs.
    """
    with Session(engine) as session:
        yield session  # Provide session to the route, then close it after

# -----------------------------------------------------------------------------
# TABLE CREATION UTILITY
# -----------------------------------------------------------------------------
def create_db_and_tables():
    """
    Creates all tables defined in models.py if they don't exist.
    Called during application startup (optional).
    """
    SQLModel.metadata.create_all(engine)
