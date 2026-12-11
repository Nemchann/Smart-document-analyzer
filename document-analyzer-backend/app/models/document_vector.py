import uuid
from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from pgvector.sqlalchemy import Vector
from app.models.base import Base


class DocumentVector(Base):
    __tablename__ = "document_vectors"

    id = Column(Integer, primary_key=True, autoincrement=True)
    document_id = Column(PG_UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    embedding = Column(Vector(384), nullable=False)
    text_chunk = Column(Text, nullable=True)

    # Связь с документом (опционально, для удобства)
    # document = relationship("Document", back_populates="vectors")