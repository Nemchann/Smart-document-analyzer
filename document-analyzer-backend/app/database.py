from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.config import settings

# Создаем асинхронный движок
engine = create_async_engine(settings.DATABASE_URL, echo=settings.DEBUG)

# Фабрика сессий
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# Зависимость для получения сессии БД в эндпоинтах
async def get_db():
    async with async_session() as session:
        yield session