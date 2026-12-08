from uuid import UUID

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional

# --- Запросы (Request) ---

class UserRegister(BaseModel):
    email: EmailStr = Field(..., description="Email пользователя")
    password: str = Field(..., min_length=8, max_length=50, description="Пароль (мин. 8 символов)")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# --- Ответы (Response) ---

class UserResponse(BaseModel):
    id: UUID
    email: str
    created_at: datetime

    class Config:
        from_attributes = True  # Позволяет создавать схему из ORM-объекта SQLAlchemy

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "Bearer"