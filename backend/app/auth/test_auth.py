from app.conftest import OWNER_PASSWORD


def sign_in(client, password):
    return client.post("/auth/token", json={"email": "owner@example.com", "password": password})


def test_health_is_public(anonymous_client):
    response = anonymous_client.get("/health")
    assert response.json() == {"status": "ok"}


def test_token_identifies_the_user(anonymous_client, owner):
    response = sign_in(anonymous_client, OWNER_PASSWORD)
    assert response.status_code == 200

    token = response.json()["access_token"]
    profile = anonymous_client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
    assert profile.json()["email"] == "owner@example.com"


def test_wrong_password_is_rejected(anonymous_client, owner):
    response = sign_in(anonymous_client, "wrong")
    assert response.status_code == 401


def test_request_without_a_token_is_rejected(anonymous_client):
    response = anonymous_client.get("/users/me")
    assert response.status_code == 401


def test_invalid_token_is_rejected(anonymous_client):
    response = anonymous_client.get("/users/me", headers={"Authorization": "Bearer invalid"})
    assert response.status_code == 401
