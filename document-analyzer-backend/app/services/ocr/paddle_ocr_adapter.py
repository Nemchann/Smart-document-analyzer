# app/services/ocr/paddle_ocr_adapter.py
import logging
from typing import Optional

logger = logging.getLogger(__name__)

try:
    from paddleocr import PaddleOCR

    _PADDLE_AVAILABLE = True
except ImportError as e:
    logger.warning(f"PaddleOCR недоступен: {e}")
    PaddleOCR = None  # type: ignore
    _PADDLE_AVAILABLE = False

_ocr_engine: Optional[object] = None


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
    try:
        engine = _get_ocr_engine()
        result = engine.ocr(file_path, cls=True)

        if not result or not result[0]:
            logger.warning(f"⚠️ Текст не найден в {file_path}")
            return {"raw_text": "", "vin": "", "brand": "", "model": ""}

        raw_text = " ".join([line[1][0] for line in result[0]])
        logger.info(f"📝 Распознано {len(raw_text)} символов")

        return {
            "raw_text": raw_text,
            "vin": "",
            "brand": "",
            "model": ""
        }
    except RuntimeError as e:
        logger.error(f"OCR Engine Error: {e}")
        raise
    except Exception as e:
        logger.error(f"OCR Recognition Error: {e}")
        raise