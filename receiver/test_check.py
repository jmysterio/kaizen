import os
from datetime import datetime, timedelta

import pytest

import check
import store
from test_app import export

NOW = datetime(2030, 1, 10, 12, 0)


@pytest.fixture
def data(tmp_path):
    folder = tmp_path / "kaizen"
    folder.mkdir()
    return folder


@pytest.fixture
def warning(tmp_path):
    return tmp_path / "KAIZEN WARNING.txt"


@pytest.fixture
def drive(tmp_path):
    (tmp_path / "drive" / check.DRIVE_FOLDER).mkdir(parents=True)
    return tmp_path / "drive"


def arrived(data, name, ago):
    f = data / name
    f.write_bytes(export("a"))
    t = (NOW - ago).timestamp()
    os.utime(f, (t, t))
    return f


def test_warns_after_three_days_and_stops_when_a_copy_arrives(data, warning):
    arrived(data, "1.json", timedelta(days=2, hours=23))
    check.run(data, warning, [], NOW)
    assert not warning.exists()
    check.run(data, warning, [], NOW + timedelta(hours=2))
    assert "Nothing has arrived" in warning.read_text(encoding="utf-8")
    arrived(data, "2.json", timedelta(0))
    check.run(data, warning, [], NOW + timedelta(hours=2))
    assert not warning.exists()


@pytest.mark.parametrize("exists", [True, False])
def test_warns_when_there_are_no_copies_at_all(data, warning, exists):
    if not exists:
        data.rmdir()
    check.run(data, warning, [], NOW)
    assert "No copies" in warning.read_text(encoding="utf-8")


def test_sending_the_same_copy_again_counts_as_hearing_from_the_phone(data):
    store.save(data, export("a"))
    [f] = data.iterdir()
    before = f.read_bytes()
    os.utime(f, (0, 0))
    store.save(data, export("a"))
    assert f.stat().st_mtime > 0
    assert [p.read_bytes() for p in data.iterdir()] == [before]


def test_copies_only_to_a_drive_the_owner_chose(data, warning, drive, tmp_path):
    f = arrived(data, "1.json", timedelta(0))
    stranger = tmp_path / "stranger"
    stranger.mkdir()
    check.run(data, warning, [stranger, drive, tmp_path / "empty card reader"], NOW)
    assert (drive / check.DRIVE_FOLDER / "1.json").read_bytes() == f.read_bytes()
    assert list(stranger.iterdir()) == []
    assert not warning.exists()


def test_the_drive_copy_never_replaces_or_deletes(data, warning, drive):
    arrived(data, "1.json", timedelta(0))
    target = drive / check.DRIVE_FOLDER
    (target / "1.json").write_bytes(b"kept")
    (target / "old.json").write_bytes(b"gone from the laptop")
    check.run(data, warning, [drive], NOW)
    assert (target / "1.json").read_bytes() == b"kept"
    assert (target / "old.json").read_bytes() == b"gone from the laptop"


def test_a_drive_pulled_out_half_way_is_finished_next_time(data, warning, drive):
    f = arrived(data, "1.json", timedelta(0))
    target = drive / check.DRIVE_FOLDER
    (target / "1.part").write_bytes(b"half")
    check.run(data, warning, [drive], NOW)
    assert (target / "1.json").read_bytes() == f.read_bytes()
    assert not (target / "1.part").exists()


def test_a_failing_drive_is_reported_and_does_not_hide_the_silence(data, warning, drive, monkeypatch):
    arrived(data, "1.json", timedelta(days=4))

    def full(*_):
        raise OSError(28, "No space left on device")

    monkeypatch.setattr("store.os.fsync", full)
    check.run(data, warning, [drive], NOW)
    text = warning.read_text(encoding="utf-8")
    assert "Nothing has arrived" in text
    assert "No space left on device" in text


def test_a_drive_that_stores_it_wrong_is_reported_every_time(data, warning, drive, monkeypatch):
    f = arrived(data, "1.json", timedelta(0))
    body = f.read_bytes()
    real = type(f).read_bytes
    monkeypatch.setattr(type(f), "read_bytes", lambda p: real(p)[:-1] if drive in p.parents else real(p))
    for _ in range(2):
        check.run(data, warning, [drive], NOW)
        assert "does not match" in warning.read_text(encoding="utf-8")
        assert not (drive / check.DRIVE_FOLDER / "1.json").exists()
    monkeypatch.undo()
    check.run(data, warning, [drive], NOW)
    assert (drive / check.DRIVE_FOLDER / "1.json").read_bytes() == body
    assert not warning.exists()


def test_the_warning_holds_no_journal_text(data, warning, drive):
    arrived(data, "1.json", timedelta(days=4))
    check.run(data, warning, [drive], NOW)
    assert "entry a" not in warning.read_text(encoding="utf-8")
