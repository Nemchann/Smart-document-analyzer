import os
from uuid import UUID

from fastapi import APIRouter, Depends, UploadFile, File, BackgroundTasks, HTTPException, status, Query, \
    BackgroundTasks, Path, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.database import get_db
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentUploadResponse, DocumentStatusEnum, DocumentListResponse, \
    DocumentDetailResponse, DocumentDeleteResponse, DocumentFixRequest, DocumentFixResponse
from app.api.deps import get_current_user
from app.services.file_service import save_upload_file
from typing import Optional
from sqlalchemy import select, func
from math import ceil
from sqlalchemy import select, delete as sql_delete
from app.services.ocr_service import process_document_ocr

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/", response_model=DocumentUploadResponse, status_code=status.HTTP_202_ACCEPTED)
async def upload_document(
        background_tasks: BackgroundTasks,
        file: UploadFile = File(..., description="Файл документа (JPG, PNG, PDF до 10MB)"),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    # 1. Сохраняем файл
    try:
        file_path = save_upload_file(file)
    except HTTPException as e:
        raise e

    # 2. Создаем запись в БД
    new_doc = Document(
        user_id=current_user.id,
        filename=file.filename,
        file_path=file_path,
        document_type=None,  # Будет определено в OCR
        status=DocumentStatusEnum.processing
    )
    db.add(new_doc)
    await db.commit()
    await db.refresh(new_doc)

    # 3. Запускаем OCR в фоне
    background_tasks.add_task(process_document_ocr, new_doc.id, file_path)

    return new_doc


@router.get("/", response_model=DocumentListResponse)
async def get_documents(
        page: int = Query(1, ge=1),
        limit: int = Query(20, ge=1, le=100),
        status_filter: Optional[DocumentStatusEnum] = Query(None, alias="status"),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    """
    Получение списка документов текущего пользователя с пагинацией.
    """
    # Базовый запрос с фильтрацией по пользователю
    query = select(Document).where(Document.user_id == current_user.id)

    # Дополнительная фильтрация по статусу
    if status_filter:
        query = query.where(Document.status == status_filter.value)

    # Считаем общее количество записей для пагинации
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Применяем пагинацию
    offset = (page - 1) * limit
    paginated_query = query.offset(offset).limit(limit).order_by(Document.created_at.desc())

    result = await db.execute(paginated_query)
    documents = result.scalars().all()

    return DocumentListResponse(
        items=documents,
        total=total,
        page=page,
        limit=limit,
        pages=ceil(total / limit) if total > 0 else 0
    )


@router.get("/{document_id}", response_model=DocumentDetailResponse)
async def get_document_detail(
        document_id: UUID = Path(...),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    """
    Получение полной информации о документе.
    Проверяет принадлежность документа текущему пользователю.
    """
    # 1. Загружаем документ по ID
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    document = result.scalar_one_or_none()

    # 2. Если документа нет ИЛИ он принадлежит другому пользователю → 403
    # Это предотвращает enumeration-атаки (перебор ID чужих документов)
    if not document or document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Документ не найден или доступ запрещен"
        )

    return document


@router.delete("/{document_id}", response_model=DocumentDeleteResponse)
async def delete_document(
        document_id: UUID = Path(...),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    """
    Удаление документа и связанного с ним файла.
    Проверяет принадлежность перед удалением.
    """
    # 1. Загружаем документ для проверки прав и получения пути к файлу
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    document = result.scalar_one_or_none()

    # 2. Если нет или чужой → 403 (не 404!)
    if not document or document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Документ не найден или доступ запрещен"
        )

    # 3. Физическое удаление файла с диска
    try:
        if os.path.exists(document.file_path):
            os.remove(document.file_path)
    except OSError as e:
        # Логируем ошибку, но НЕ прерываем удаление записи в БД
        # В продакшене здесь должен быть logger.error(...)
        print(f"[WARNING] Не удалось удалить файл {document.file_path}: {e}")

    # 4. Удаление записи из БД
    await db.execute(
        sql_delete(Document).where(Document.id == document_id)
    )
    await db.commit()

    return {"id": document_id, "deleted": True}


@router.patch("/{document_id}/fix", response_model=DocumentFixResponse)
async def fix_document_field(
        document_id: UUID = Path(...),
        body: DocumentFixRequest = Body(...),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    """
    Ручное исправление поля распознавания.
    Обновляет конкретный ключ внутри extracted_data (JSONB).
    """
    # 1. Загружаем документ с проверкой прав
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    document = result.scalar_one_or_none()

    if not document or document.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Документ не найден или доступ запрещен")

    # 2. Проверяем, что документ уже обработан
    if document.status != "completed":
        raise HTTPException(
            status_code=409,
            detail=f"Невозможно исправить поле: статус '{document.status}'"
        )

    # 3. Получаем текущие данные и сохраняем старое значение
    extracted = document.extracted_data or {}
    old_value = extracted.get(body.field_name)

    # 4. Обновляем поле
    extracted[body.field_name] = body.new_value

    # 5. Сохраняем изменения в БД
    await db.execute(
        update(Document)
        .where(Document.id == document_id)
        .values(extracted_data=extracted)
    )
    await db.commit()

    return {
        "document_id": document_id,
        "field_name": body.field_name,
        "old_value": old_value,
        "new_value": body.new_value,
        "updated_at": document.updated_at  # Или datetime.utcnow()
    }