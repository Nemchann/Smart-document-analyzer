import asyncio
import os

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.document import Document
from app.database import get_db  # Импортируем factory для создания сессий
from app.models.document_vector import DocumentVector
from app.services.embedding_service import generate_embedding
from app.services.ocr.paddle_ocr_adapter import recognize_document


async def process_document_ocr(document_id: int, file_path: str):
    """
    Заглушка OCR для MVP. 
    ВАЖНО: Создаем собственную сессию, так как задача выполняется вне основного запроса.
    """
    async for db in get_db():
        try:
            print(f"[OCR START] Обработка документа {document_id}")

            # Имитация работы модели (3 секунды)
            await asyncio.sleep(3)

            mock_data = {"vin": "XTA...", "brand": "LADA", "model": "Vesta"}

            # ✅ БЕЗОПАСНЫЙ ВЫЗОВ: используем адаптер вместо хардкода
            if os.getenv("USE_REAL_OCR", "false").lower() == "true":
                mock_data = await recognize_document(file_path)
            else:
                # Fallback на заглушку для надежности
                await asyncio.sleep(3)
                mock_data = {"vin": "XTA...", "brand": "LADA", "model": "Vesta"}


            text_for_embedding = " ".join(str(v) for v in mock_data.values())
            embedding = generate_embedding(text_for_embedding)

            # Обновляем статус документа
            await db.execute(
                update(Document)
                .where(Document.id == document_id)
                .values(status="completed", extracted_data=mock_data)
            )

            # Создаем вектор в отдельной таблице
            vector_entry = DocumentVector(
                document_id=document_id,
                embedding=embedding,
                text_chunk=text_for_embedding[:200]  # Обрезаем под лимит varchar(200)
            )
            db.add(vector_entry)

            await db.commit()
            print(f"[OCR DONE] Документ {document_id} обработан успешно")

        except Exception as e:
            print(f"[OCR ERROR] Документ {document_id}: {e}")
            # При ошибке помечаем как failed
            try:
                await db.execute(
                    update(Document)
                    .where(Document.id == document_id)
                    .values(status="failed")
                )
                await db.commit()
            except Exception as commit_err:
                print(f"[OCR CRITICAL] Не удалось обновить статус на failed: {commit_err}")
        finally:
            # Сессия автоматически закроется при выходе из async for
            pass