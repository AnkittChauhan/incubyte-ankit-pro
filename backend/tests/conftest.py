from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401
from app.core.config import get_settings
from app.core.database import Base, get_db
from app.core.security import create_access_token, hash_password
from app.main import create_app
from app.models import User, UserRole

settings = get_settings()
test_engine = create_engine(settings.test_database_url, pool_pre_ping=True)
TestSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


@pytest.fixture(scope="session", autouse=True)
def setup_test_database() -> Generator[None, None, None]:
    """Create schema on the PostgreSQL test database once per test session."""
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(autouse=True)
def clean_tables() -> Generator[None, None, None]:
    """Reset all tables between tests while preserving real DB transaction behavior."""
    yield
    table_names = [table.name for table in reversed(Base.metadata.sorted_tables)]
    if table_names:
        with test_engine.begin() as conn:
            conn.execute(text(f"TRUNCATE TABLE {', '.join(table_names)} RESTART IDENTITY CASCADE"))


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    """Provide an isolated SQLAlchemy session backed by PostgreSQL test DB."""
    session = TestSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client() -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the PostgreSQL test DB."""
    app = create_app()

    def override_get_db() -> Generator[Session, None, None]:
        session = TestSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db_session: Session):
    """Factory fixture to create persisted users with optional role."""

    def _create_user(
        *,
        name: str = "Test User",
        email: str = "user@example.com",
        password: str = "Password123!",
        role: UserRole = UserRole.USER,
    ) -> User:
        user = User(
            name=name,
            email=email.strip().lower(),
            hashed_password=hash_password(password),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return _create_user


@pytest.fixture()
def user_headers(make_user) -> dict[str, str]:
    """Authorization headers for a standard authenticated user."""
    user = make_user(name="Regular User", email="regular@example.com", role=UserRole.USER)
    token = create_access_token(subject=str(user.id), role=user.role.value)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(make_user) -> dict[str, str]:
    """Authorization headers for an authenticated admin user."""
    admin = make_user(name="Admin User", email="admin@example.com", role=UserRole.ADMIN)
    token = create_access_token(subject=str(admin.id), role=admin.role.value)
    return {"Authorization": f"Bearer {token}"}
