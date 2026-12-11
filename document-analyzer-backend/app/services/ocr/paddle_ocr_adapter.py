# app/services/ocr/paddle_ocr_adapter.py

async def recognize_document(file_path: str) -> dict:
    """
    Распознает текст из файла и возвращает структурированные данные.
    Интерфейс должен совпадать с заглушкой для бесшовной замены.
    """
    # TODO: Здесь будет вызов PaddleOCR
    # Пока оставь заглушку внутри адаптера для тестирования архитектуры
    return {"vin": "XTA...", "brand": "LADA", "model": "Vesta"}