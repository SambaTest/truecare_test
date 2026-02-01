"""
Database connection and session management
"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from .config import DATABASE_URL, DATABASE_ENABLED

# Base class for models (always needed for model definitions)
Base = declarative_base()

# Only create engine and session if database is enabled
if DATABASE_ENABLED and DATABASE_URL:
    # Create async engine
    engine = create_async_engine(DATABASE_URL, echo=False)
    
    # Session factory
    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
else:
    engine = None
    async_session = None


async def get_db():
    """Dependency to get database session"""
    if not DATABASE_ENABLED or async_session is None:
        yield None
        return
    
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """Initialize database tables"""
    if not DATABASE_ENABLED or engine is None:
        print("⚠️  Database disabled - running in stateless mode (Vercel/serverless)")
        return
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database initialized successfully")
