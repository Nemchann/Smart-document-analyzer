import uuid
from uuid import UUID

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any, List
from enum import Enum

class DocumentStatusEnum(str, Enum):
    processing = "processing"
    completed = "completed"
    failed = "failed"

class DocumentTypeEnum(str, Enum):
    PTS = "PTS"
    STS = "STS"
    OSAGO = "OSAGO"
    DIAGNOSTIC_CARD = "DIAGNOSTIC_CARD"

# --- Запросы ---

class DocumentUpload(BaseModel):
    document_type: Optional[DocumentTypeEnum] = None

class DocumentUploadResponse(BaseModel):
    id: UUID
    filename: str
    document_type: Optional[DocumentTypeEnum]
    status: DocumentStatusEnum
    created_at: datetime

    class Config:
        from_attributes = True


class SearchQuery(BaseModel):
    query: str = Field(..., min_length=3, description="Текстовый запрос для поиска")
    limit: int = Field(5, ge=1, le=50)

class ComparisonRequest(BaseModel):
    pts_document_id: int
    sts_document_id: int

# --- Ответы ---

class DocumentResponse(BaseModel):
    id: UUID
    filename: str
    document_type: Optional[DocumentTypeEnum]
    status: DocumentStatusEnum
    extracted_data: Optional[Dict[str, Any]] = None
    quality_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Схема для одного элемента в списке
class DocumentListItem(BaseModel):
    id: UUID
    filename: str
    document_type: Optional[DocumentTypeEnum]
    status: DocumentStatusEnum
    created_at: datetime
    quality_score: Optional[float] = None

    class Config:
        from_attributes = True

# Схема ответа со списком и мета-данными пагинации
class DocumentListResponse(BaseModel):
    items: List[DocumentListItem]
    total: int
    page: int
    limit: int
    pages: int

class SearchResult(BaseModel):
    document_id: UUID
    score: float
    snippet: Optional[str] = None

class FixResponse(BaseModel):
    field_name: str
    old_value: Optional[Any]
    new_value: Any
    is_corrected: bool = True
    updated_at: datetime

class DocumentDetailResponse(BaseModel):
    id: UUID
    filename: str
    file_path: str
    document_type: Optional[DocumentTypeEnum]
    status: DocumentStatusEnum
    extracted_data: Optional[Dict[str, Any]] = None
    quality_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class DocumentDeleteResponse(BaseModel):
    id: UUID
    deleted: bool = True
    message: str = "Документ успешно удалён"

class DocumentFixRequest(BaseModel):
    field_name: str = Field(..., description="Имя поля (например, 'vin', 'brand')")
    new_value: Any = Field(..., description="Корректное значение")
    reason: Optional[str] = Field(None, description="Причина исправления")

class DocumentFixResponse(BaseModel):
    document_id: UUID
    field_name: str
    old_value: Optional[Any]
    new_value: Any
    is_corrected: bool = True
    updated_at: datetime