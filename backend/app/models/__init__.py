"""SQLAlchemy models.

Import this package once (``from app import models``) before using the mappers
so every class is registered on the shared metadata.
"""

from app.models.base import Base, TimestampMixin
from app.models.inquiry import Inquiry
from app.models.notification import Notification
from app.models.user import User

__all__ = ["Base", "Inquiry", "Notification", "TimestampMixin", "User"]
