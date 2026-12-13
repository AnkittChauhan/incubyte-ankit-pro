from datetime import UTC, datetime

from app.models import UserRole
from scripts.seed_admin import seed_admin_user


def test_seed_admin_is_idempotent(db_session) -> None:
    first = seed_admin_user(
        db_session,
        name="Site Admin",
        email="Admin@Example.com",
        password="AdminPassword123!",
    )
    second = seed_admin_user(
        db_session,
        name="Site Admin",
        email="admin@example.com",
        password="AdminPassword123!",
    )

    assert first.id == second.id
    assert first.role == UserRole.ADMIN
    assert first.email == "admin@example.com"
    assert first.created_at <= datetime.now(UTC)
