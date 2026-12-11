from fastapi import APIRouter, Query, Depends
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.api.deps import get_current_user
from app.database import get_db
from app.models import User, Document
from app.models.document_vector import DocumentVector
from app.schemas.document import DocumentListItem
from app.services.embedding_service import generate_embedding

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/documents", response_model=list[DocumentListItem])
async def search_documents(
        query: str = Query(..., min_length=1, description="Текстовый поисковый запрос"),
        limit: int = Query(10, ge=1, le=50),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    # 1. Генерируем вектор для запроса пользователя
    query_embedding = generate_embedding(query)

    # 2. КОНВЕРТИРУЕМ В СТРОКУ для asyncpg
    # Формат должен быть '[val1,val2,...]' без пробелов после запятых
    embedding_str = str(query_embedding).replace(' ', '')

    # 3. Ищем похожие документы ТОЛЬКО текущего пользователя
    # Используем косинусное расстояние (чем меньше значение, тем ближе)
    results = await db.execute(
        select(Document)
        .join(DocumentVector, Document.id == DocumentVector.document_id)
        .where(Document.user_id == current_user.id)
        .order_by(text(f"document_vectors.embedding <-> '{embedding_str}'::vector"))
        .limit(limit)
    )

    documents = results.scalars().all()
    return documents