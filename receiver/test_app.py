import hashlib
import json

import pytest
from fastapi.testclient import TestClient

from app import APP_ORIGIN, MAX_BYTES, create_app, read_identity

HOST = "laptop.example.ts.net"
OWNER = "owner@example.com"
GOOD = {"host": HOST, "origin": APP_ORIGIN, "tailscale-user-login": OWNER}



@pytest.fixture
def folder(tmp_path):
    return tmp_path / "kaizen"


@pytest.fixture
def client(folder):
    return TestClient(create_app(HOST, OWNER, folder))


def export(*ids, **extra):
    rows = [{"id": i, "text": f"entry {i}"} for i in ids]
    return json.dumps({"app": "kaizen", "schemaVersion": 1, "exportedAt": 1, "tables": {"journal": rows, **extra}}).encode()


def post(client, body, **headers):
    return client.post("/sync/kaizen", content=body, headers={**GOOD, "content-type": "application/json", **headers})



def test_owner_from_kaizen_is_let_in_and_may_read_the_answer(client):
    r = client.get("/hello", headers=GOOD)
    assert r.status_code == 200
    assert r.json() == {"app": "kaizen-receiver"}
    assert r.headers["access-control-allow-origin"] == APP_ORIGIN


def test_opening_the_address_directly_works(client):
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
def test_anyone_else_is_refused(client, folder, bad):
    assert client.get("/hello", headers={**GOOD, **bad}).status_code == 403
    assert post(client, export("a"), **bad).status_code == 403
    assert not folder.exists()


def test_a_copy_must_come_from_kaizen(client, folder):
    headers = {k: v for k, v in GOOD.items() if k != "origin"}
    assert client.post("/sync/kaizen", content=export("a"), headers=headers).status_code == 403
    assert not folder.exists()


def test_browser_preflight_allows_only_kaizen(client):
    ask = {"access-control-request-method": "POST", "access-control-request-headers": "content-type"}
    assert client.options("/sync/kaizen", headers={**GOOD, **ask}).status_code == 200
    bad = client.options("/sync/kaizen", headers={**GOOD, **ask, "origin": "https://evil.example"})
    assert "access-control-allow-origin" not in bad.headers


def test_saves_the_exact_copy_and_answers_with_its_fingerprint(client, folder):
    body = export("a", "b")
    r = post(client, body)
    assert r.status_code == 200
    assert r.json() == {"sha256": hashlib.sha256(body).hexdigest(), "records": 2, "fewer": False, "laptopRecords": 0}
    [saved] = folder.iterdir()
    assert saved.read_bytes() == body


def test_same_copy_twice_is_kept_once_but_going_back_is_kept(client, folder):
    for body in (export("a"), export("a"), export("a", "b"), export("a", "b")):
        assert post(client, body).status_code == 200
    assert len(list(folder.iterdir())) == 2
    changed = export("a", "b").replace(b"entry b", b"edited")
    post(client, changed)
    post(client, export("a", "b"))
    assert len(list(folder.iterdir())) == 4


def test_a_wiped_phone_is_kept_apart_and_flagged_until_restored(client, folder):
    post(client, export("a", "b", "c"))
    before = {f.name: f.read_bytes() for f in folder.iterdir()}
    assert post(client, export("x")).json()["fewer"] is True
    again = post(client, export("x", "y")).json()
    assert (again["fewer"], again["laptopRecords"]) == (True, 3)
    for name, content in before.items():
        assert (folder / name).read_bytes() == content
    assert all("_FEWER" in f.name for f in folder.iterdir() if f.name not in before)
    assert post(client, export("a", "b", "c", "x")).json()["fewer"] is False


@pytest.mark.parametrize(
    "body",
    [
        b"",
        b"not json",
        bytes([0xFF, 0xFE]),
        b"[" * 100_000,
        b"[]",
        b'{"app":"other","schemaVersion":1,"tables":{"journal":[]}}',
        b'{"app":"kaizen","schemaVersion":true,"tables":{"journal":[]}}',
        b'{"app":"kaizen","schemaVersion":0,"tables":{"journal":[]}}',
        b'{"app":"kaizen","schemaVersion":1,"tables":{}}',
        export("a", habits="nope"),
        export("a", habits=[{"name": "no id"}]),
        export("a", settings=[{"id": "settings use key"}]),
    ],
)
def test_broken_files_are_refused_and_not_saved(client, folder, body):
    assert post(client, body).status_code == 422
    assert not folder.exists()


def test_too_large_is_refused(client, folder):
    assert post(client, b" " * (MAX_BYTES + 1)).status_code == 413
    assert not folder.exists()


def test_file_names_never_come_from_the_request(client, folder):
    assert post(client, export("../../evil", "C:/evil")).status_code == 200
    assert [f.parent for f in folder.iterdir()] == [folder]
    assert client.post("/sync/..%2Fevil", content=export("a"), headers=GOOD).status_code == 404


def test_a_damaged_old_file_does_not_block_new_copies(client, folder):
    post(client, export("a", "b"))
    (folder / "9999-damaged.json").write_bytes(b"{")
    assert post(client, export("a")).json()["fewer"] is True


def test_a_failed_save_is_never_reported_as_saved(client, monkeypatch):
    def full(*_):
        raise OSError("disk full")

    monkeypatch.setattr("store.os.fsync", full)
    assert post(client, export("a")).status_code == 507


def test_other_sites_may_not_read_the_answer(client):
    r = client.get("/hello", headers={**GOOD, "origin": "https://evil.example"})
    assert "access-control-allow-origin" not in r.headers


def test_no_api_docs_are_served(client):
    assert client.get("/docs", headers=GOOD).status_code == 404
    assert client.get("/openapi.json", headers=GOOD).status_code == 404


def test_read_identity():
    status = {"Self": {"DNSName": "Laptop.Example.ts.net.", "UserID": 7}, "User": {"7": {"LoginName": "Owner@Example.com"}}}
    assert read_identity(status) == (HOST, OWNER)


@pytest.mark.parametrize("user", [None, {}])  # Tailscale sends null when signed out
def test_read_identity_when_signed_out(user):
    with pytest.raises(ValueError):
        read_identity({"Self": {"DNSName": "", "UserID": 0}, "User": user})
