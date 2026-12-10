# Document Analyzer Backend

Бэкенд-сервис для распознавания и анализа автомобильных документов (ПТС/СТС).
Написан на FastAPI + SQLAlchemy + PostgreSQL.

## 🚀 Быстрый старт

### Предварительные требования
- Docker Desktop
- Python 3.11+ (только для локальной разработки IDE)

### Запуск через Docker (Рекомендуется)

1. Клонируйте репозиторий и перейдите в папку бэкенда:
```bash
  cd document-analyzer-backend
````  
2. Скопируйте пример конфигурации и заполните переменные:
```bash
    cp .env.example .env
   # Отредактируйте .env, указав SECRET_KEY и пароли
  ```
3. Соберите и запустите контейнеры:
```bash
  cd docker
  docker-compose up --build -d
```
4. Примените миграции базы данных:
```bash
   docker-compose exec api alembic -c /app/alembic/alembic.ini upgrade head
```
5. Проверьте работоспособность:
   - Swagger UI: http://localhost:8000/docs
   - Health check: http://localhost:8000/health

### Остановка и перезапуск
- Остановить (сохраняя данные): `docker-compose stop`
- Запустить снова: `docker-compose start`
- Полная пересборка: `docker-compose down && docker-compose up --build -d`

>  ⚠️ Важно: Не используйте флаг -v при остановке, иначе удалится том с данными БД!

## 🛠 Разработка
### Структура проекта
```text
backend/
├── app/
│   ├── api/routes/      # Эндпоинты API
│   ├── models/          # SQLAlchemy модели
│   ├── schemas/         # Pydantic схемы (DTO)
│   ├── services/        # Бизнес-логика
│   └── utils/           # Утилиты (JWT, файлы)
├── alembic/             # Миграции БД
├── docker/              # Dockerfile и compose
└── requirements.txt     # Зависимости
```

### Работа с миграциями Alembic
Все операции с БД выполняются внутри контейнера:
```bash
# Войти в контейнер
docker-compose exec api bash

# Создать новую миграцию
cd /app/alembic
alembic revision --autogenerate -m "Описание изменений"

# Применить миграции
alembic upgrade head

# Откатить последнюю миграцию
alembic downgrade -1
```
### Локальная разработка (IDE)
Для корректной подсветки кода в PyCharm/VS Code:
1. Создайте локальное venv: `python -m venv .venv`
2. Установите легкие зависимости: `pip install fastapi pydantic-settings sqlalchemy alembic passlib[bcrypt] python-jose[cryptography] email-validator`
3. Не устанавливайте paddlepaddle/torch локально — они нужны только в Docker.

## 🔗 Интеграция с Frontend
- Base URL: http://localhost:8000/api/v1
- CORS настроен для http://localhost:5173 (Vite dev server)
- Авторизация: JWT Bearer Token
- Загрузка файлов: multipart/form-data