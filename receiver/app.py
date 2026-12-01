"""Kaizen receiver. Listens on localhost only; Tailscale Serve is the only way in (see README.md)."""

import json
import os
import subprocess
import sys
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

import store

APP_ORIGIN = "https://jmysterio.github.io"
PORT = 8787
MAX_BYTES = 10_000_000


def tailscale_exe() -> str:
    installed = os.path.join(os.environ.get("ProgramFiles", ""), "Tailscale", "tailscale.exe")
    return installed if os.path.exists(installed) else "tailscale"


def read_identity(status: dict) -> tuple[str, str]:
    """(laptop address, owner login) from `tailscale status --json`, so neither is stored in this public repo."""
    me = status["Self"]
    host = me["DNSName"].rstrip(".").lower()
    login = (status["User"] or {}).get(str(me["UserID"]), {}).get("LoginName", "").lower()
    if not host or not login:
        raise ValueError("not signed in")
    return host, login


def create_app(host: str, owner: str, data: Path) -> FastAPI:
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

    def only_owner(request: Request) -> None:
        # Serve strips any identity header a client sends and adds its own, which is why localhost-only matters.
        login = request.headers.get("tailscale-user-login", "").lower()
        asked_host = request.headers.get("host", "").split(":")[0].lower()
        origin = request.headers.get("origin")
        if asked_host != host or login != owner or origin not in (None, APP_ORIGIN):
            raise HTTPException(403, "Not allowed")

    app.add_middleware(CORSMiddleware, allow_origins=[APP_ORIGIN], allow_methods=["GET", "POST"], allow_headers=["content-type"])

    @app.get("/hello", dependencies=[Depends(only_owner)])
    def hello() -> dict:
        return {"app": "kaizen-receiver"}

    @app.post("/sync/kaizen", dependencies=[Depends(only_owner)])
    async def sync(request: Request) -> dict:
        if "origin" not in request.headers:
            raise HTTPException(403, "Not allowed")
        body = b""
        async for chunk in request.stream():
            body += chunk
            if len(body) > MAX_BYTES:
                raise HTTPException(413, "Too large")
        try:
            # No await from here on, so two copies arriving together are saved one after the other.
            return store.save(data, body)
        except ValueError as e:
            raise HTTPException(422, str(e)) from e
        except OSError as e:
            print(f"Could not save a copy: {e}", file=sys.stderr)
            raise HTTPException(507, "Could not save") from e

    return app


def main() -> None:
    import uvicorn

    if sys.stdout is None:  # started by Task Scheduler with pythonw, which has no window to print to
        sys.stdout = sys.stderr = open(Path(__file__).with_name("receiver.log"), "w", buffering=1, encoding="utf-8")
    try:
        out = subprocess.run(
            [tailscale_exe(), "status", "--json"],
            capture_output=True, text=True, check=True, encoding="utf-8",
            stdin=subprocess.DEVNULL, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        host, owner = read_identity(json.loads(out.stdout))
    except (OSError, subprocess.CalledProcessError, ValueError, KeyError) as e:
        sys.exit(f"Could not read Tailscale. Is it installed, running and signed in? ({type(e).__name__})")
    print(f"Laptop address for Kaizen: https://{host}")
    print(f"Copies are saved in {store.DATA}")
    uvicorn.run(create_app(host, owner, store.DATA), host="127.0.0.1", port=PORT, log_level="warning")


if __name__ == "__main__":
    main()
