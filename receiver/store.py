"""Checks a Kaizen export and keeps it as a new dated file. Files are never overwritten or deleted."""

import hashlib
import json
import os
from datetime import UTC, datetime
from pathlib import Path

DATA = Path.home() / "Documents" / "kaizen-backups"  # outside every repo and every folder shared with AI tools
KEY_TABLES = {"settings", "meta"}
FLAG = "_FEWER"


def validate(body: bytes) -> dict:
    """Same rules as validateBackup() in src/data/backup.ts. Raises ValueError."""
    try:
        data = json.loads(body)
    except (UnicodeDecodeError, json.JSONDecodeError, RecursionError) as e:
        raise ValueError("Not valid JSON.") from e
    if not isinstance(data, dict) or data.get("app") != "kaizen":
        raise ValueError("Not a Kaizen export.")
    version = data.get("schemaVersion")
    if type(version) is not int or version < 1:
        raise ValueError("No valid schema version.")
    tables = data.get("tables")
    if not isinstance(tables, dict) or not isinstance(tables.get("journal"), list):
        raise ValueError("No data.")
    for name, rows in tables.items():
        key = "key" if name in KEY_TABLES else "id"
        if not isinstance(rows, list) or any(not isinstance(r, dict) or not isinstance(r.get(key), str) for r in rows):
            raise ValueError("A table has a broken record.")
    return data


def count(data: dict) -> int:
    """User records. Kaizen only marks records deleted, so this never shrinks on a healthy phone."""
    return sum(len(rows) for name, rows in data["tables"].items() if name not in KEY_TABLES)


def newest_healthy_count(files: list[Path]) -> int:
    for f in reversed(files):
        if FLAG not in f.name:
            try:
                return count(validate(f.read_bytes()))
            except ValueError:
                continue  # a damaged old file must not block new copies
    return 0


def write_once(path: Path, body: bytes) -> None:
    """Writes and checks a side file first, so a half-written or wrong copy never has the final name."""
    part = path.with_suffix(".part")
    with open(part, "wb") as f:
        f.write(body)
        f.flush()
        os.fsync(f.fileno())
    if part.read_bytes() != body:
        raise OSError("The saved copy does not match.")
    os.rename(part, path)  # on Windows this refuses to replace an existing file


def save(folder: Path, body: bytes) -> dict:
    data = validate(body)
    sha = hashlib.sha256(body).hexdigest()
    folder.mkdir(parents=True, exist_ok=True)
    files = sorted(folder.glob("*.json"))
    records = count(data)

    best = newest_healthy_count(files)
    result = {"sha256": sha, "records": records, "fewer": records < best, "laptopRecords": best}

    if files and hashlib.sha256(files[-1].read_bytes()).hexdigest() == sha:
        os.utime(files[-1])  # same as the newest copy; check.py reads this time as "last heard from the phone"
        return result

    stamp = datetime.now(UTC).strftime("%Y-%m-%d_%H-%M-%S-%fZ")  # UTC, so names still sort when clocks change
    write_once(folder / f"{stamp}_{sha[:12]}{FLAG if result['fewer'] else ''}.json", body)
    return result
