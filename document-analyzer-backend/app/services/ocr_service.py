# ocr_service.py
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update
from app.models.document import Document
from app.database import get_db
from app.models.document_vector import DocumentVector
from app.services.embedding_service import generate_embedding
from app.services.ocr.paddle_ocr_adapter import recognize_document


async def process_document_ocr(document_id: int, file_path: str):
    async for db in get_db():
        try:
            print(f"[OCR START] Обработка документа {document_id}")

            # ✅ ЕДИНЫЙ ВЫЗОВ АДАПТЕРА
            mock_data = await recognize_document(file_path)

            # Используем ключи, которые ГАРАНТИРОВАННО есть в адаптере
            embedding = generate_embedding(mock_data["text_for_embedding"])

            extracted_payload = {
                "vin": mock_data["clean_data"]["vin"],
                "brand": mock_data["clean_data"]["brand"],
                "model": mock_data["clean_data"]["model"],
                "raw_ocr_text": mock_data["raw_text"]  # Кракозябры внутри JSON
            }

            await db.execute(
                update(Document)
                .where(Document.id == document_id)
                .values(
                    status="completed",
                    extracted_data=extracted_payload
                )
            )

            vector_entry = DocumentVector(
                document_id=document_id,
                embedding=embedding,
                text_chunk=mock_data["text_for_embedding"][:200]
            )
            db.add(vector_entry)
            await db.commit()
            print(f"[OCR DONE] Документ {document_id} обработан успешно")

        except Exception as e:
            print(f"[OCR ERROR] Документ {document_id}: {e}")
            try:
                await db.execute(
                    update(Document)
                    .where(Document.id == document_id)
                    .values(status="failed")
                )
                await db.commit()
            except Exception as commit_err:
                print(f"[OCR CRITICAL] Не удалось обновить статус: {commit_err}")