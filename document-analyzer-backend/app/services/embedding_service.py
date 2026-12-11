# app/services/embedding_service.py
from sentence_transformers import SentenceTransformer

# Загружаем модель ОДИН РАЗ при импорте модуля (глобальный кэш)
# all-MiniLM-L6-v2 — легкая модель (80MB), идеально для MVP и CPU
_model = SentenceTransformer('all-MiniLM-L6-v2')


def generate_embedding(text: str) -> list[float]:
    """
    Генерирует 768-мерный вектор для текстового запроса или чанка.

    Args:
        text: Текст для векторизации

    Returns:
        Список из 768 float значений
    """
    if not text or not text.strip():
        return [0.0] * 384

    # encode() возвращает numpy array, tolist() конвертирует в Python list
    embedding = _model.encode(text).tolist()
    return embedding