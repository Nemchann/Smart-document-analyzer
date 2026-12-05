import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.document import Document
from app.database import get_db  # Импортируем factory для создания сессий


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

            # Тестовые данные распознавания
            mock_extracted_data = {
                "vin": "XTA210990Y2764851",
                "brand": "LADA",
                "model": "Vesta",
                "year": 2021,
                "engine_number": "111890012345"
            }

            # Обновляем статус и данные
            await db.execute(
                update(Document)
                .where(Document.id == document_id)
                .values(
                    status="completed",
                    extracted_data=mock_extracted_data,
                    quality_score=0.95
                )
            )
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