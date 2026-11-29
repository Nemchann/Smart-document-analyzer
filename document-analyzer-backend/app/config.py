from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Читаем отдельные части из .env
    DB_USER: str
    DB_PASSWORD: str
    DB_NAME: str
    DB_HOST: str = "db"  # По умолчанию 'db', так как это имя сервиса в docker-compose
    DB_PORT: int = 5432

    SECRET_KEY: str
    DEBUG: bool = False

    @property
    def DATABASE_URL(self) -> str:
        # Собираем строку подключения динамически
        return f"postgresql+asyncpg://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    class Config:
        env_file = ".env"


settings = Settings()