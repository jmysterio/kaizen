# Kaizen receiver (runs on the laptop)

Kaizen on the phone talks to this over Tailscale, a private network between the owner's own devices. Step 1 only
answers "hello" to prove the connection. It stores nothing.

## Run it (PowerShell)
```powershell
uv run --project C:\Users\jorda\Documents\Repositories\kaizen\receiver python C:\Users\jorda\Documents\Repositories\kaizen\receiver\app.py
```
It prints the laptop address. In a second window, once:
```powershell
& "C:\Program Files\Tailscale\tailscale.exe" serve --bg 8787
```
Stop sharing: `& "C:\Program Files\Tailscale\tailscale.exe" serve reset`. **Never use `tailscale funnel`**: that puts it on the public internet.

## Why it's safe
- It listens on `127.0.0.1`, so only this laptop and Tailscale Serve can reach it.
- Serve replaces the identity headers, so only the owner's Tailscale login gets in. Host and origin are checked too.
- The laptop address and login are read from Tailscale when it starts. They aren't in this repo.

## Test
```powershell
uv run --project receiver pytest receiver
```
