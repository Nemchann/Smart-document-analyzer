from fastapi import FastAPI, Depends
from sqlalchemy import text

from app.api.routes import auth, documents
from app.database import get_db

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Document AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Адрес dev-сервера Vite
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check(db=Depends(get_db)):
    """
    Проверка работоспособности API и подключения к БД
    """
    try:
        # Пробуем выполнить простой SQL-запрос
        result = await db.execute(text("SELECT 1"))
        return {"status": "ok", "db": "connected"}
    except Exception as e:
        return {"status": "error", "detail": str(e)}

@app.get("/")
async def root():
    return {"message": "Welcome to Document AI API. Go to /docs for documentation."}

# Подключаем роуты
app.include_router(auth.router, prefix="/api/v1")
app.include_router(documents.router, prefix="/api/v1")