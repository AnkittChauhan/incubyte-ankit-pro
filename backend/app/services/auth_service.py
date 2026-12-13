from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository


class AuthService:
    """Business logic for user registration and authentication."""

    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    def register(self, *, name: str, email: str, password: str) -> User:
        normalized_email = email.strip().lower()
        if self.user_repo.get_by_email(normalized_email) is not None:
            raise ConflictError("An account with this email already exists.")

        return self.user_repo.create(
            name=name,
            email=normalized_email,
            hashed_password=hash_password(password),
            role=UserRole.USER,
        )

    def authenticate(self, *, email: str, password: str) -> tuple[str, User]:
        user = self.user_repo.get_by_email(email)
        if user is None or not verify_password(password, user.hashed_password):
            raise UnauthorizedError("Invalid email or password.")

        token = create_access_token(subject=str(user.id), role=user.role.value)
        return token, user
