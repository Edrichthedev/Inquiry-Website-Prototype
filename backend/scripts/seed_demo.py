"""Insert the demo users, inquiries and notifications from the prototype.

Usage (from the ``backend`` directory, with the virtualenv active):

    python scripts/seed_demo.py

The script is safe to re-run: users are matched by email and skipped when they
already exist.
"""

from __future__ import annotations

import asyncio
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Allow "python scripts/seed_demo.py" from the backend/ directory.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select

from app.db import SessionFactory, engine
from app.domain import Category, InquiryStatus, Role
from app.models import Inquiry, Notification, User
from app.security import hash_password

DEMO_PASSWORD = "demo123"

STUDENTS = [
    ("ava@classquery.demo", "Ava Martinez", "2024001"),
    ("noah@classquery.demo", "Noah Williams", "2024002"),
    ("mia@classquery.demo", "Mia Chen", "2024003"),
]

TEACHER = ("teacher@classquery.demo", "Ms. Jordan Lee")

INQUIRIES = [
    (
        "ava@classquery.demo",
        Category.ASSIGNMENTS,
        "Clarification on the history project sources",
        (
            "Hi Ms. Lee, for the history project, can we include online museum archives "
            "as primary sources? I found a collection that might fit but wanted to check "
            "before I start."
        ),
        InquiryStatus.ANSWERED,
        1,
        (
            "Absolutely, museum archives are a great primary source. Please include the "
            "archive name, collection title, and a working link in your bibliography."
        ),
    ),
    (
        "noah@classquery.demo",
        Category.GRADES,
        "Question about the last quiz score",
        (
            "I noticed my last quiz score is lower than I expected. Could I review which "
            "questions I missed after class this week?"
        ),
        InquiryStatus.IN_PROGRESS,
        2,
        None,
    ),
    (
        "mia@classquery.demo",
        Category.SCHEDULE,
        "Confirming Friday's review session",
        (
            "Will the review session this Friday take place in our usual classroom, or "
            "should we meet somewhere else?"
        ),
        InquiryStatus.PENDING,
        3,
        None,
    ),
    (
        "ava@classquery.demo",
        Category.ATTENDANCE,
        "Make-up work after Monday's absence",
        (
            "I was out sick on Monday and wanted to ask which notes or activities I "
            "should catch up on before our next lesson."
        ),
        InquiryStatus.ANSWERED,
        5,
        (
            "I hope you are feeling better! Please review pages 42-45 and complete the "
            "short reflection posted in the class folder."
        ),
    ),
    (
        "noah@classquery.demo",
        Category.REQUIREMENTS,
        "Where to submit the permission form",
        (
            "Should the signed field trip permission form be handed in during class or "
            "uploaded online?"
        ),
        InquiryStatus.CLOSED,
        8,
        "Please hand the signed form to me at the start of class. Thank you!",
    ),
    (
        "mia@classquery.demo",
        Category.ACADEMIC_CONCERNS,
        "Extra practice for fractions",
        (
            "I am still finding equivalent fractions a little tricky. Are there any extra "
            "problems I can work through before the test?"
        ),
        InquiryStatus.PENDING,
        9,
        None,
    ),
]


def days_ago(days: int, hour: int = 10) -> datetime:
    moment = datetime.now() - timedelta(days=days)
    return moment.replace(hour=hour, minute=15, second=0, microsecond=0)


async def seed() -> None:
    async with SessionFactory() as session:
        existing = set((await session.execute(select(User.email))).scalars().all())

        password_hash = hash_password(DEMO_PASSWORD)

        for email, full_name, student_number in STUDENTS:
            if email in existing:
                continue
            session.add(
                User(
                    email=email,
                    full_name=full_name,
                    role=Role.STUDENT,
                    student_number=student_number,
                    password_hash=password_hash,
                )
            )

        teacher_email, teacher_name = TEACHER
        if teacher_email not in existing:
            session.add(
                User(
                    email=teacher_email,
                    full_name=teacher_name,
                    role=Role.TEACHER,
                    student_number=None,
                    password_hash=password_hash,
                )
            )

        await session.flush()

        # Re-select users so IDs from previous runs are available too.
        rows = (await session.execute(select(User))).scalars().all()
        by_email = {row.email: row for row in rows}

        existing_subjects = set((await session.execute(select(Inquiry.subject))).scalars().all())

        created: dict[str, Inquiry] = {}
        for email, category, subject, body, status_value, age, response in INQUIRIES:
            student = by_email[email]
            if subject in existing_subjects:
                continue
            inquiry = Inquiry(
                student_id=student.id,
                category=category,
                subject=subject,
                body=body,
                status=status_value,
                response=response,
                responded_at=days_ago(age - 1, 9) if response else None,
                created_at=days_ago(age),
                updated_at=days_ago(age),
            )
            session.add(inquiry)
            created[subject] = inquiry

        await session.flush()

        notifications = [
            (
                "ava@classquery.demo",
                "Clarification on the history project sources",
                "Ms. Lee responded to your history project question.",
                False,
            ),
            (
                "noah@classquery.demo",
                "Question about the last quiz score",
                "Your inquiry is now In Progress.",
                False,
            ),
            (
                "mia@classquery.demo",
                "Confirming Friday's review session",
                "Your question about Friday's review session was submitted.",
                True,
            ),
        ]
        for email, subject, message, is_read in notifications:
            inquiry = created.get(subject)
            if inquiry is None:
                continue
            session.add(
                Notification(
                    user_id=by_email[email].id,
                    inquiry_id=inquiry.id,
                    message=message,
                    is_read=is_read,
                )
            )

        await session.commit()

    print("Demo data ready. Sign in with any demo email and password 'demo123'.")


async def main() -> None:
    try:
        await seed()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
