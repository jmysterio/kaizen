"""Kaizen receiver. Listens on localhost only; Tailscale Serve is the only way in (see README.md)."""

import json
import os
import subprocess
import sys

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

APP_ORIGIN = "https://jmysterio.github.io"
PORT = 8787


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


def create_app(host: str, owner: str) -> FastAPI:
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

    def only_owner(request: Request) -> None:
        # Serve strips any identity header a client sends and adds its own, which is why localhost-only matters.
        login = request.headers.get("tailscale-user-login", "").lower()
        asked_host = request.headers.get("host", "").split(":")[0].lower()
        origin = request.headers.get("origin")
        if asked_host != host or login != owner or origin not in (None, APP_ORIGIN):
            raise HTTPException(403, "Not allowed")

    app.add_middleware(CORSMiddleware, allow_origins=[APP_ORIGIN], allow_methods=["GET"])

    @app.get("/hello", dependencies=[Depends(only_owner)])
    def hello() -> dict:
        return {"app": "kaizen-receiver"}

    return app


def main() -> None:
    import uvicorn

    try:
        out = subprocess.run([tailscale_exe(), "status", "--json"], capture_output=True, text=True, check=True, encoding="utf-8")
        host, owner = read_identity(json.loads(out.stdout))
    except (OSError, subprocess.CalledProcessError, ValueError, KeyError) as e:
        sys.exit(f"Could not read Tailscale. Is it installed, running and signed in? ({type(e).__name__})")
    print(f"Laptop address for Kaizen: https://{host}")
    uvicorn.run(create_app(host, owner), host="127.0.0.1", port=PORT, log_level="warning")


if __name__ == "__main__":
    main()
