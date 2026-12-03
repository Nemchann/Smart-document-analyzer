from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from passlib.context import CryptContext

from app.api.deps import get_current_user
from app.database import get_db
from app.schemas.user import UserRegister, UserResponse, TokenResponse, UserLogin
from app.models.user import User
from sqlalchemy import select

from app.utils.jwt import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db: AsyncSession = Depends(get_db)):
    # Проверяем уникальность email
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email уже зарегистрирован")

    # ВАЖНО: Обрезаем пароль до 72 байт перед хешированием
    # Это безопасно, так как bcrypt всё равно игнорирует символы после 72-го байта
    safe_password = user_data.password.encode('utf-8')[:72].decode('utf-8', 'ignore')
    hashed_password = pwd_context.hash(safe_password)

    new_user = User(email=user_data.email, hashed_password=hashed_password)
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return new_user


@router.post("/login", response_model=TokenResponse)
async def login(user_data: UserLogin, db: AsyncSession = Depends(get_db)):
    # 1. Ищем пользователя по email
    result = await db.execute(select(User).where(User.email == user_data.email))
    user = result.scalar_one_or_none()

    # 2. Проверяем существование и пароль
    if not user or not pwd_context.verify(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный email или пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 3. Генерируем токен с ID пользователя внутри
    access_token = create_access_token(data={"sub": str(user.id)})

    return {"access_token": access_token, "token_type": "Bearer"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user