# Kaizen copies: the one-page guide

Your phone saves first, then sends a copy to the laptop. Copies are in `Documents\Input Data\kaizen`. Nothing there is
ever replaced or deleted. Two Windows tasks do the work: **Kaizen receiver** (starts within about 5 minutes of signing
in, and again if it stops) and **Kaizen check** (every 30 minutes).

## Set it up, or update it after a merge (PowerShell)
Close any receiver window with Ctrl+C first. Then, from the kaizen folder on an up-to-date `main`:
```powershell
powershell -ExecutionPolicy RemoteSigned -File receiver\install.ps1
```

## `KAIZEN WARNING.txt` is on the Desktop
It means nothing arrived for 3 days, or a drive copy failed. It deletes itself within 30 minutes of being fixed.
1. Phone: Kaizen → Settings → Laptop → **Sync now**. If it says **Sent**, you're done.
2. If not, follow the next section.
A quiet 3 days also triggers it. If you simply didn't write, Sync now clears it.

## Can't connect
1. **Phone:** open Tailscale. It must say Connected and be signed in. Another VPN turns it off.
2. **Laptop:** awake, signed in to Windows, Tailscale connected.
3. **Receiver:** Task Scheduler → Kaizen receiver → Run, wait a minute, try Sync now.
   If it still fails, read `%LOCALAPPDATA%\KaizenReceiver\receiver.log`.
4. **Sharing:** `& "C:\Program Files\Tailscale\tailscale.exe" serve status` must show port 8787 and "tailnet only".
   If it's empty: `& "C:\Program Files\Tailscale\tailscale.exe" serve --bg 8787`. **Never use funnel.**
5. **Address:** type the laptop's full Tailscale name again in Settings → Laptop.
Your entries stay on the phone meanwhile. **Don't delete the app or clear its data while anything is unsent.**

## New or wiped phone
1. Don't write anything yet. Install Kaizen on the Home Screen and open it once from its icon.
2. Laptop: pick the newest file **without `_FEWER` in its name** and send it to the phone (LocalSend).
3. Phone: Settings → Backup → **Restore…** → choose the file → **Merge** → check your entries.
4. Install Tailscale, sign in with the same account, then Settings → Laptop: type the address → **Sync now**.
Background photos come only from a manual backup file.

## New laptop
1. Install Tailscale (same account, turn off key expiry for this laptop), uv and Git. Set it not to sleep when plugged in.
2. Clone the kaizen repo. Copy the files from the portable drive to `Documents\Input Data\kaizen`.
3. Run the set-up command above, then `& "C:\Program Files\Tailscale\tailscale.exe" serve --bg 8787`.
4. Phone: type the new laptop's address in Settings → Laptop → **Sync now**.

## Portable drive
Make a folder named `Kaizen copies` at the top of the drive, once. Whenever that drive is plugged in for 30 minutes, new
files are added. Use Eject before pulling it out. The files are readable by anyone holding the drive, so keep it
somewhere safe, ideally away from home.

## Turn it off
```powershell
$k = Get-ScheduledTask 'Kaizen receiver', 'Kaizen check'; $k | Stop-ScheduledTask; $k | Unregister-ScheduledTask -Confirm:$false
```
