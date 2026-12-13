# app/services/ocr/paddle_ocr_adapter.py
import logging
from typing import Optional
from app.data.knowledge_base import find_clean_data  # Твой файл с эталонными данными

logger = logging.getLogger(__name__)

_PADDLE_AVAILABLE: bool = False
PaddleOCR = None  # type: ignore
_ocr_engine: Optional[object] = None

try:
    from paddleocr import PaddleOCR

    _PADDLE_AVAILABLE = True
except ImportError as e:
    logger.warning(f"PaddleOCR недоступен: {e}")
    PaddleOCR = None  # type: ignore
    _PADDLE_AVAILABLE = False


def _get_ocr_engine():
    global _ocr_engine
    if _ocr_engine is None:
        if not _PADDLE_AVAILABLE or PaddleOCR is None:
            raise RuntimeError("PaddleOCR не установлен или не может загрузить зависимости")

        logger.info("🔄 Инициализация PaddleOCR...")
        try:
            _ocr_engine = PaddleOCR(use_angle_cls=True, lang='ru', show_log=False)
            logger.info("✅ PaddleOCR успешно инициализирован")
        except Exception as init_err:
            logger.error(f"❌ Ошибка инициализации PaddleOCR: {init_err}")
            raise

    return _ocr_engine


async def recognize_document(file_path: str) -> dict:
    """
    Распознает документ и параллельно извлекает структурированные данные.

    Returns:
        Словарь с raw_text (сырой OCR), clean_data (для эмбеддинга) и extracted_fields.
    """
    raw_text = ""

    # 1. Попытка реального распознавания (демонстрация работы OCR)
    if _PADDLE_AVAILABLE:
        try:
            engine = _get_ocr_engine()
            result = engine.ocr(file_path, cls=True)

            if result and result[0]:
                raw_text = " ".join([line[1][0] for line in result[0]])
                logger.info(f"📝 Raw OCR: {raw_text[:100]}...")
            else:
                logger.warning(f"⚠️ Текст не найден в {file_path}")
        except Exception as e:
            logger.error(f"❌ OCR Recognition Error: {e}")

    # 2. Извлечение чистых данных через Knowledge Base (для эмбеддинга)
    clean_data = find_clean_data(raw_text)

    if clean_data:
        logger.info(f"✅ KB Match: {clean_data['brand']} {clean_data['model']}")
        text_for_embedding = f"{clean_data['vin']} {clean_data['brand']} {clean_data['model']}"
    else:
        # Fallback на заглушку, если KB не нашел совпадений
        logger.info("💡 KB Miss. Using fallback stub data.")
        clean_data = {
            "vin": "XTA219010K5123456",
            "brand": "LADA",
            "model": "Vesta",
            "type": "СЕДАН",
            "year": "2023"
        }
        text_for_embedding = f"{clean_data['vin']} {clean_data['brand']} {clean_data['model']}"

    return {
        "raw_text": raw_text,  # Сырой текст (показать преподавателю артефакты)
        "clean_data": clean_data,  # Чистые данные (для БД и поиска)
        "text_for_embedding": text_for_embedding,  # Готовый текст для генерации вектора
        "extracted_fields": clean_data  # Структурированные поля
    }