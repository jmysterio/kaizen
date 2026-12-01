"""Task Scheduler runs this every 30 minutes, apart from the receiver, so it still warns when the receiver is dead.

It leaves a warning on the Desktop when nothing arrives for 3 days, and copies new files to a portable drive.
"""

import os
from datetime import datetime, timedelta
from pathlib import Path

import store

WARNING = Path.home() / "Desktop" / "KAIZEN WARNING.txt"
DRIVE_FOLDER = "Kaizen copies"  # the owner makes this folder on the drive to choose it; drive letters change
QUIET = timedelta(days=3)


def silence(data: Path, now: datetime) -> str | None:
    last = max((f.stat().st_mtime for f in data.glob("*.json")), default=None)
    if last is None:
        return "No copies from your phone are on this laptop."
    when = datetime.fromtimestamp(last)
    if now - when < QUIET:
        return None
    return (
        f"Nothing has arrived from your phone since {when:%B %d at %H:%M}.\n"
        "Open Kaizen on your phone, go to Settings, then Laptop, and tap Sync now.\n"
        "If it says Sent, this file disappears within 30 minutes. If not, see receiver/GUIDE.md in the kaizen repo."
    )


def copy_to_drive(data: Path, target: Path) -> None:
    """Adds files the drive lacks. Never replaces or deletes any."""
    for f in sorted(data.glob("*.json")):
        if not (target / f.name).exists():
            store.write_once(target / f.name, f.read_bytes())


def run(data: Path, warning: Path, drives: list[Path], now: datetime) -> None:
    problems = []
    try:
        if quiet := silence(data, now):
            problems.append(quiet)
    except OSError as e:
        problems.append(f"The copies could not be read: {e.strerror or e}")
    for target in (d / DRIVE_FOLDER for d in drives):
        try:
            if target.is_dir():
                copy_to_drive(data, target)
        except OSError as e:
            problems.append(f"Copying to {target} failed: {e.strerror or e}")
    if problems:
        warning.write_text("\n\n".join(problems) + "\n", encoding="utf-8")
    else:
        warning.unlink(missing_ok=True)


if __name__ == "__main__":
    home = Path.home().drive.upper()
    run(store.DATA, WARNING, [Path(d) for d in os.listdrives() if not d.upper().startswith(home)], datetime.now())
