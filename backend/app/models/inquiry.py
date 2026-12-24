from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain import STATUSES, InquiryStatus
from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.notification import Notification
    from app.models.user import User


class Inquiry(Base, TimestampMixin):
    __tablename__ = "inquiries"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    student_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    subject: Mapped[str] = mapped_column(String(160), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    # Teacher reply. NULL until the teacher answers.
    response: Mapped[str | None] = mapped_column(Text, default=None)
    responded_at: Mapped[datetime | None] = mapped_column(DateTime, default=None)
    # Stored as a plain string; the allowed values live in app/domain.py and in
    # the ENUM of database/schema.sql.
    status: Mapped[str] = mapped_column(
        Enum(*STATUSES, native_enum=False, length=32, validate_strings=True),
        default=InquiryStatus.PENDING,
        nullable=False,
        index=True,
    )

    student: Mapped[User] = relationship(back_populates="inquiries", lazy="selectin")
    notifications: Mapped[list[Notification]] = relationship(
        back_populates="inquiry", passive_deletes=True
    )
