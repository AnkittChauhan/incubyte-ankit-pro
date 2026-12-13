from datetime import timedelta

from app.core.security import create_access_token, hash_password
from app.models import User, UserRole


def test_register_creates_user_with_default_role_and_normalized_email(client, db_session) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice Smith",
            "email": "  Alice.Smith@Example.COM ",
            "password": "Password123!",
            "role": "admin",  # must not allow self-escalation
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Alice Smith"
    assert data["email"] == "alice.smith@example.com"
    assert data["role"] == "user"
    assert "password" not in data
    assert "hashed_password" not in data

    saved = db_session.query(User).filter(User.email == "alice.smith@example.com").one()
    assert saved.hashed_password != "Password123!"


def test_register_rejects_duplicate_email_case_insensitively(client) -> None:
    payload = {
        "name": "Bob",
        "email": "bob@example.com",
        "password": "Password123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post(
        "/api/auth/register",
        json={
            "name": "Bob Two",
            "email": "BOB@example.com",
            "password": "Password123!",
        },
    )
    assert second.status_code == 409
    assert "already" in second.json()["detail"].lower()


def test_register_rejects_invalid_inputs(client) -> None:
    bad_email = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "not-an-email", "password": "Password123!"},
    )
    assert bad_email.status_code == 422

    short_pw = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "123"},
    )
    assert short_pw.status_code == 422

    blank_name = client.post(
        "/api/auth/register",
        json={"name": "   ", "email": "alice@example.com", "password": "Password123!"},
    )
    assert blank_name.status_code == 422


def test_login_returns_jwt_for_valid_credentials(client) -> None:
    client.post(
        "/api/auth/register",
        json={"name": "Carol", "email": "carol@example.com", "password": "Password123!"},
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "CAROL@example.com", "password": "Password123!"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and len(body["access_token"]) > 20
    assert body["user"]["email"] == "carol@example.com"
    assert body["user"]["role"] == "user"


def test_login_rejects_wrong_password_or_unknown_email(client) -> None:
    client.post(
        "/api/auth/register",
        json={"name": "Dave", "email": "dave@example.com", "password": "Password123!"},
    )

    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "dave@example.com", "password": "WrongPassword!"},
    )
    assert wrong_pw.status_code == 401

    unknown = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "Password123!"},
    )
    assert unknown.status_code == 401


def test_auth_me_requires_valid_bearer_token(client, db_session) -> None:
    no_header = client.get("/api/auth/me")
    assert no_header.status_code == 401

    bad_token = client.get("/api/auth/me", headers={"Authorization": "Bearer invalid-token"})
    assert bad_token.status_code == 401

    user = User(
        name="Eve",
        email="eve@example.com",
        hashed_password=hash_password("Password123!"),
        role=UserRole.ADMIN,
    )
    db_session.add(user)
    db_session.commit()

    expired = create_access_token(
        subject=str(user.id),
        role=user.role.value,
        expires_delta=timedelta(minutes=-1),
    )
    expired_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert expired_res.status_code == 401

    valid = create_access_token(subject=str(user.id), role=user.role.value)
    ok_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {valid}"})
    assert ok_res.status_code == 200
    assert ok_res.json()["email"] == "eve@example.com"
    assert ok_res.json()["role"] == "admin"

    missing_user_token = create_access_token(subject="99999", role="user")
    missing_res = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {missing_user_token}"}
    )
    assert missing_res.status_code == 401
