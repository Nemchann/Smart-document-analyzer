# alembic/env.py
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
import sys
from pathlib import Path

# Добавляем корень проекта в путь, чтобы импортировать app
sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.models.base import Base
from app.config import settings  # Импортируем наши настройки

# Это объект, который будет использовать Alembic
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = settings.DATABASE_URL
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_name="postgresql",
    )
    with context.begin_transaction():
        context.run_migrations()


import os
from sqlalchemy import engine_from_config, pool
from alembic import context


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""

    # Получаем URL из настроек
    url = settings.SYNC_DATABASE_URL

    # ВАЖНО: Для локальной генерации заменяем docker-host 'db' на localhost
    # и явно указываем драйвер psycopg2
    if os.environ.get("ALEMBIC_LOCAL"):
        url = url.replace("@db:", "@localhost:")
        if not url.startswith("postgresql+psycopg2://"):
            url = url.replace("postgresql://", "postgresql+psycopg2://", 1)

    configuration = {
        "sqlalchemy.url": url
    }

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata
        )
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()