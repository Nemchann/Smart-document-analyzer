from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from sqlalchemy import select


# Заглушка для получения текущего пользователя
# В будущем здесь будет decode_jwt + поиск по ID
async def get_current_user(
        db: AsyncSession = Depends(get_db),
        # token: str = Header(...) # Раскомментируем, когда добавим JWT
) -> User:
    """
    Получает текущего авторизованного пользователя.
    Пока возвращает заглушку или первого пользователя для тестов.
    """
    # TODO: Реальная проверка JWT-токена
    result = await db.execute(select(User).limit(1))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Пользователь не найден (заглушка)"
        )
    return user