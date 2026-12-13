from datetime import timedelta

import pytest

from app.core.security import (
    InvalidTokenError,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hashing_and_verification() -> None:
    hashed = hash_password("StrongPass123!")

    assert hashed != "StrongPass123!"
    assert verify_password("StrongPass123!", hashed) is True
    assert verify_password("WrongPass123!", hashed) is False


def test_access_token_round_trip() -> None:
    token = create_access_token(subject="42", role="user")
    payload = decode_access_token(token)

    assert payload["sub"] == "42"
    assert payload["role"] == "user"


def test_decode_rejects_tampered_and_expired_tokens() -> None:
    expired = create_access_token(
        subject="1",
        role="user",
        expires_delta=timedelta(minutes=-5),
    )

    with pytest.raises(InvalidTokenError):
        decode_access_token(expired)

    with pytest.raises(InvalidTokenError):
        decode_access_token("not.a.valid.jwt")
