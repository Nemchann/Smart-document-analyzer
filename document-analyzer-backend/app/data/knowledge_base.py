
# Словарь: ключ = часть VIN или марка/модель из "кривого" OCR -> значение = чистые данные
KNOWLEDGE_BASE = [
    {
        "raw_vin": "XTA",          # То, что может выдать кривой OCR
        "clean_data": {
            "vin": "XTH31100011023624",
            "brand": "ГАЗ",
            "model": "3110",
            "type": "СЕДАН",
            "year": "2001"
        }
    },
    {
        "raw_vin": "LADA",         # Для второй заглушки
        "clean_data": {
            "vin": "XTA219010K5...",
            "brand": "LADA",
            "model": "Vesta",
            "type": "СЕДАН",
            "year": "2023"
        }
    }
]

def find_clean_data(raw_text: str) -> dict | None:
    """Ищет чистые данные по фрагменту распознанного текста."""
    raw_lower = raw_text.lower()
    for entry in KNOWLEDGE_BASE:
        if entry["raw_vin"].lower() in raw_lower:
            return entry["clean_data"]
    return None