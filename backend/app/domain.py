"""Domain vocabulary shared by the database, API and frontend.

Keep these values in sync with ``frontend/app.js`` (CATEGORIES / STATUSES) and
with the ENUM definitions in ``database/schema.sql``.
"""

from enum import StrEnum


class Role(StrEnum):
    STUDENT = "student"
    TEACHER = "teacher"


class InquiryStatus(StrEnum):
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    ANSWERED = "Answered"
    CLOSED = "Closed"


class Category(StrEnum):
    ACADEMIC_CONCERNS = "Academic Concerns"
    ASSIGNMENTS = "Assignments and Activities"
    GRADES = "Grades and Assessments"
    ATTENDANCE = "Attendance"
    SCHEDULE = "Class Schedule"
    REQUIREMENTS = "School Requirements"
    OTHER = "Other Concerns"


CATEGORIES: tuple[str, ...] = tuple(category.value for category in Category)
STATUSES: tuple[str, ...] = tuple(status.value for status in InquiryStatus)
