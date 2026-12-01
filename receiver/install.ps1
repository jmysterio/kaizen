# Makes the receiver and the check run by themselves for the signed-in Windows user. No admin needed.
# Run it again after a receiver change is merged: it runs from its own folder, so switching git branches can't break it.
$ErrorActionPreference = 'Stop'
$dest = Join-Path $env:LOCALAPPDATA 'KaizenReceiver'
$jobs = @(
    @{ Name = 'Kaizen receiver'; File = 'app.py'; Minutes = 5 },
    @{ Name = 'Kaizen check'; File = 'check.py'; Minutes = 30 }
)

function Test-Receiver { [bool](Get-NetTCPConnection -LocalPort 8787 -State Listen -ErrorAction SilentlyContinue) }

Get-Command uv | Out-Null  # fail before touching a working setup
foreach ($job in $jobs) {
    if (Get-ScheduledTask -TaskName $job.Name -ErrorAction SilentlyContinue) { Stop-ScheduledTask -TaskName $job.Name }
}
for ($i = 0; $i -lt 10 -and (Test-Receiver); $i++) { Start-Sleep 1 }
if (Test-Receiver) { throw 'A receiver is still running. Press Ctrl+C in its window, then run this again.' }

New-Item -ItemType Directory -Force $dest | Out-Null
foreach ($file in 'app.py', 'store.py', 'check.py', 'pyproject.toml', 'uv.lock') {
    Copy-Item (Join-Path $PSScriptRoot $file) $dest -Force
}
uv sync --project $dest --frozen --no-dev
if ($LASTEXITCODE -ne 0) { throw 'Could not install the Python packages.' }

$user = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive
# No time limit (the default stops a task after 3 days), and it keeps going on battery.
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero)
foreach ($job in $jobs) {
    $action = New-ScheduledTaskAction -Execute "$dest\.venv\Scripts\pythonw.exe" -Argument "`"$dest\$($job.File)`"" -WorkingDirectory $dest
    # Repeating is also the restart: a running receiver is left alone, a stopped one starts again.
    $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes $job.Minutes)
    Register-ScheduledTask -TaskName $job.Name -Action $action -Trigger $trigger -Principal $user -Settings $settings -Force | Out-Null
    Start-ScheduledTask -TaskName $job.Name
}

for ($i = 0; $i -lt 20 -and -not (Test-Receiver); $i++) { Start-Sleep 1 }
if (Test-Receiver) {
    Write-Host 'Running. After a restart it starts by itself within about 5 minutes of signing in.'
} else {
    Write-Warning "The receiver did not start. Read $dest\receiver.log"
}
