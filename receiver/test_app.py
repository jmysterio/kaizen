import pytest
from fastapi.testclient import TestClient

from app import APP_ORIGIN, create_app, read_identity

HOST = "laptop.example.ts.net"
OWNER = "owner@example.com"
GOOD = {"host": HOST, "origin": APP_ORIGIN, "tailscale-user-login": OWNER}

client = TestClient(create_app(HOST, OWNER))


def test_owner_from_kaizen_is_let_in_and_may_read_the_answer():
    r = client.get("/hello", headers=GOOD)
    assert r.status_code == 200
    assert r.json() == {"app": "kaizen-receiver"}
    assert r.headers["access-control-allow-origin"] == APP_ORIGIN


def test_opening_the_address_directly_works():
    assert client.get("/hello", headers={k: v for k, v in GOOD.items() if k != "origin"}).status_code == 200


@pytest.mark.parametrize(
    "bad",
    [
        {"tailscale-user-login": "stranger@example.com"},
        {"tailscale-user-login": ""},
        {"origin": "https://evil.example"},
        {"origin": "null"},
        {"host": "localhost:8787"},
        {"host": "evil.example"},
    ],
)
def test_anyone_else_is_refused(bad):
    assert client.get("/hello", headers={**GOOD, **bad}).status_code == 403


def test_other_sites_may_not_read_the_answer():
    r = client.get("/hello", headers={**GOOD, "origin": "https://evil.example"})
    assert "access-control-allow-origin" not in r.headers


def test_no_api_docs_are_served():
    assert client.get("/docs", headers=GOOD).status_code == 404
    assert client.get("/openapi.json", headers=GOOD).status_code == 404


def test_read_identity():
    status = {"Self": {"DNSName": "Laptop.Example.ts.net.", "UserID": 7}, "User": {"7": {"LoginName": "Owner@Example.com"}}}
    assert read_identity(status) == (HOST, OWNER)


@pytest.mark.parametrize("user", [None, {}])  # Tailscale sends null when signed out
def test_read_identity_when_signed_out(user):
    with pytest.raises(ValueError):
        read_identity({"Self": {"DNSName": "", "UserID": 0}, "User": user})
