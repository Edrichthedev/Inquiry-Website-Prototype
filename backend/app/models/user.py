from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain import Role
from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.inquiry import Inquiry
    from app.models.notification import Notification


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    role: Mapped[str] = mapped_column(String(16), default=Role.STUDENT, nullable=False)
    student_number: Mapped[str | None] = mapped_column(String(32), unique=True, default=None)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    inquiries: Mapped[list[Inquiry]] = relationship(
        back_populates="student", cascade="all, delete-orphan"
    )
    notifications: Mapped[list[Notification]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
