FROM python:3.11-slim

WORKDIR /app

# Копируем requirements.txt из родительской папки (так как context в docker-compose указан как ..)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Копируем ВСЕ файлы из родительской папки (корня проекта) в /app внутри контейнера
COPY . .

EXPOSE 8000

# Запускаем uvicorn, указывая путь к модулю app.main
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]