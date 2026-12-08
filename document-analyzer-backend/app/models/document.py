from sqlalchemy import String, ForeignKey, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB
from app.models.base import Base
import uuid
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy import Column, String, DateTime, func



class Document(Base):
    __tablename__ = "documents"

    id = Column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(PG_UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    document_type: Mapped[str] = mapped_column(String(50), nullable=True)  # PTS, STS, OSAGO...
    status: Mapped[str] = mapped_column(String(20), default="processing")  # processing, completed, failed

    # Храним извлеченные данные как JSON
    extracted_data: Mapped[dict] = mapped_column(JSONB, nullable=True)

    # Поля для оценки качества (4-й критерий ТЗ)
    quality_score: Mapped[float] = mapped_column(Float, nullable=True)

    owner = relationship("User", back_populates="documents")
    # vectors = relationship("DocumentVector", back_populates="document", cascade="all, delete-orphan")