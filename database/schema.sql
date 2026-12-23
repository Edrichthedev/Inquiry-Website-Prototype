-- ClassQuery schema (MariaDB 10.6+).
--
-- Bootstrap order (see docs/setup-*.md):
--   1. create the database and the application user as an admin
--   2. mariadb -u classquery -p classquery < database/schema.sql
--   3. python scripts/seed_demo.py   (optional demo content)
--
-- This file is the source of truth for the schema. The SQLAlchemy models in
-- backend/app/models mirror it; they do not create tables.

CREATE TABLE IF NOT EXISTS users (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    email          VARCHAR(255) NOT NULL,
    full_name      VARCHAR(120) NOT NULL,
    role           ENUM('student', 'teacher') NOT NULL DEFAULT 'student',
    student_number VARCHAR(32)  NULL,
    password_hash  VARCHAR(255) NOT NULL,
    created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_student_number (student_number)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inquiries (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    student_id   BIGINT       NOT NULL,
    category     VARCHAR(64)  NOT NULL,
    subject      VARCHAR(160) NOT NULL,
    body         TEXT         NOT NULL,
    response     TEXT         NULL,
    responded_at DATETIME     NULL,
    status       ENUM('Pending', 'In Progress', 'Answered', 'Closed') NOT NULL DEFAULT 'Pending',
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_inquiries_student_id (student_id),
    KEY ix_inquiries_status (status),
    CONSTRAINT fk_inquiries_student_id FOREIGN KEY (student_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    user_id    BIGINT       NOT NULL,
    inquiry_id BIGINT       NULL,
    message    VARCHAR(500) NOT NULL,
    is_read    TINYINT(1)   NOT NULL DEFAULT 0,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_notifications_user_id (user_id),
    KEY ix_notifications_inquiry_id (inquiry_id),
    CONSTRAINT fk_notifications_user_id FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_inquiry_id FOREIGN KEY (inquiry_id)
        REFERENCES inquiries (id) ON DELETE SET NULL
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
