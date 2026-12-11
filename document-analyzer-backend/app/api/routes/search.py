from fastapi import APIRouter, Query, Depends
from pgvector.django import CosineDistance
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.api.deps import get_current_user
from app.database import get_db
from app.models import User, Document
from app.models.document_vector import DocumentVector
from app.schemas.document import DocumentListItem
from app.services.embedding_service import generate_embedding

router = APIRouter(prefix="/documents", tags=["documents"])

@router.get("/documents", response_model=list[DocumentListItem])
async def search_documents(
        query: str = Query(..., min_length=1),
        limit: int = Query(10, ge=1, le=50),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    query_embedding = generate_embedding(query)

    # Ищем в document_vectors, но возвращаем данные из documents
    results = await db.execute(
        select(Document)
        .join(DocumentVector, Document.id == DocumentVector.document_id)
        .where(Document.user_id == current_user.id)
        .order_by(CosineDistance(DocumentVector.embedding, query_embedding))
        .limit(limit)
    )

    return results.scalars().all()