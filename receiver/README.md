# Kaizen receiver (runs on the laptop)

Kaizen on the phone sends copies here over Tailscale, a private network between the owner's own devices. Each copy is
checked and saved as a new file in `Documents\Input Data\kaizen`, never overwriting another. File names are in UTC.
`_FEWER` in a name means that copy had fewer records than the last healthy one. Each file is a normal Kaizen backup:
restore it with Settings → Restore.

## Run it by itself
See [GUIDE.md](GUIDE.md): set-up, warnings, new phone, new laptop, portable drive.

## Run it by hand (PowerShell)
```powershell
uv run --project C:\Users\jorda\Documents\Repositories\kaizen\receiver python C:\Users\jorda\Documents\Repositories\kaizen\receiver\app.py
```
Not while the Kaizen receiver task is on. It prints the laptop address. In a second window, once:
```powershell
& "C:\Program Files\Tailscale\tailscale.exe" serve --bg 8787
```
Stop sharing: `& "C:\Program Files\Tailscale\tailscale.exe" serve reset`. **Never use `tailscale funnel`**: that puts it on the public internet.

## Why it's safe
- It listens on `127.0.0.1`, so only this laptop and Tailscale Serve can reach it.
- Serve replaces the identity headers, so only the owner's Tailscale login gets in. Host and origin are checked too,
  and a copy must come from the Kaizen site, be under 10 MB, and pass the same checks as a restore.
- The laptop address and login are read from Tailscale when it starts. They aren't in this repo.
- Journal text is never printed. File names come from the clock and the fingerprint, never from the request.

## Test
```powershell
uv run --project receiver pytest receiver
```
