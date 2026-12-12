FROM python:3.11-slim

WORKDIR /app

# Копируем requirements.txt из родительской папки (так как context в docker-compose указан как ..)

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    libprotobuf-dev \
    protobuf-compiler \
    libgl1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Копируем ВСЕ файлы из родительской папки (корня проекта) в /app внутри контейнера
COPY . .

EXPOSE 8000

# Запускаем uvicorn, указывая путь к модулю app.main
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]