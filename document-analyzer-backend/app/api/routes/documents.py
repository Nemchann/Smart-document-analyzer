from fastapi import APIRouter, Depends, UploadFile, File, BackgroundTasks, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentUploadResponse, DocumentStatusEnum
from app.api.deps import get_current_user
from app.services.file_service import save_upload_file

router = APIRouter(prefix="/documents", tags=["documents"])


async def process_document_ocr(document_id: int, file_path: str):
    """
    Фоновая задача для OCR.
    Пока заглушка, но здесь будет вызов PaddleOCR.
    """
    print(f"[BACKGROUND] Начало обработки документа {document_id}: {file_path}")
    # TODO: Здесь будет код OCR
    # await update_document_status(db, document_id, "completed", extracted_data)
    print(f"[BACKGROUND] Документ {document_id} обработан")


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