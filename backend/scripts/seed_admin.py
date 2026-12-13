from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository


def seed_admin_user(
    db: Session,
    *,
    name: str,
    email: str,
    password: str,
) -> User:
    """Create the initial admin account if it does not already exist."""
    repo = UserRepository(db)
    existing = repo.get_by_email(email)
    if existing is not None:
        return existing

    return repo.create(
        name=name,
        email=email,
        hashed_password=hash_password(password),
        role=UserRole.ADMIN,
    )


def main() -> None:
    settings = get_settings()
    with SessionLocal() as db:
        admin = seed_admin_user(
            db,
            name=settings.admin_name,
            email=settings.admin_email,
            password=settings.admin_password,
        )
        print(f"Admin ready: {admin.email} (id={admin.id})")


if __name__ == "__main__":
    main()
