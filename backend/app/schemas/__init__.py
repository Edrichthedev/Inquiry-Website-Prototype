"""Pydantic request/response models.

Validation bounds intentionally mirror the frontend prototype so the browser and
the API reject the same input.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.domain import Category, InquiryStatus


class StudentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    student_number: str | None = None


class InquiryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    category: str
    subject: str
    body: str
    status: str
    response: str | None = None
    responded_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    student: StudentSummary | None = None


class InquiryCreate(BaseModel):
    student_id: int = Field(gt=0)
    category: Category
    subject: str = Field(min_length=4, max_length=120)
    body: str = Field(min_length=10, max_length=2000)

    @field_validator("category", mode="before")
    @classmethod
    def normalize_category(cls, value: object) -> object:
        """Accept any casing of a known category and keep the canonical spelling."""
        if isinstance(value, Category):
            return value
        if isinstance(value, str):
            for category in Category:
                if category.value.casefold() == value.strip().casefold():
                    return category
        raise ValueError(f"Unknown category: {value!r}")


class InquiryStatusUpdate(BaseModel):
    status: InquiryStatus
