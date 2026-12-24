from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_session
from app.domain import InquiryStatus
from app.models import Inquiry, User
from app.schemas import InquiryCreate, InquiryRead, InquiryStatusUpdate

router = APIRouter(prefix="/inquiries", tags=["inquiries"])


@router.get("", response_model=list[InquiryRead])
async def list_inquiries(
    status_filter: InquiryStatus | None = Query(None, alias="status"),
    student_id: int | None = Query(None, gt=0),
    limit: int = Query(50, ge=1, le=200),
    session: AsyncSession = Depends(get_session),
) -> list[Inquiry]:
    statement = select(Inquiry)
    if status_filter is not None:
        statement = statement.where(Inquiry.status == status_filter.value)
    if student_id is not None:
        statement = statement.where(Inquiry.student_id == student_id)
    statement = statement.order_by(Inquiry.created_at.desc()).limit(limit)

    result = await session.execute(statement)
    return list(result.scalars().all())


@router.get("/{inquiry_id}", response_model=InquiryRead)
async def get_inquiry(inquiry_id: int, session: AsyncSession = Depends(get_session)) -> Inquiry:
    inquiry = await session.get(Inquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found")
    return inquiry


@router.post("", response_model=InquiryRead, status_code=status.HTTP_201_CREATED)
async def create_inquiry(
    payload: InquiryCreate, session: AsyncSession = Depends(get_session)
) -> Inquiry:
    """Create an inquiry for a student.

    Authentication is not implemented yet, so the student is identified by the
    ``student_id`` in the request body. This must move to the session user once
    auth lands.
    """
    student = await session.get(User, payload.student_id)
    if student is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    inquiry = Inquiry(
        student_id=student.id,
        category=payload.category,
        subject=payload.subject.strip(),
        body=payload.body.strip(),
        status=InquiryStatus.PENDING,
    )
    session.add(inquiry)
    try:
        await session.commit()
    except SQLAlchemyError as exc:
        await session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save inquiry",
        ) from exc

    await session.refresh(inquiry)
    return inquiry


@router.patch("/{inquiry_id}/status", response_model=InquiryRead)
async def update_inquiry_status(
    inquiry_id: int,
    payload: InquiryStatusUpdate,
    session: AsyncSession = Depends(get_session),
) -> Inquiry:
    """Change an inquiry status (the teacher-side action in the prototype)."""
    inquiry = await session.get(Inquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found")

    inquiry.status = payload.status
    try:
        await session.commit()
    except SQLAlchemyError as exc:
        await session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not update inquiry",
        ) from exc

    await session.refresh(inquiry)
    return inquiry
