@echo off
setlocal
set CTAS_WEB_PORT=3000

echo Stopping CTAS SMS Web server on port %CTAS_WEB_PORT%...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$listeners = Get-NetTCPConnection -LocalPort %CTAS_WEB_PORT% -State Listen -ErrorAction SilentlyContinue; if (-not $listeners) { Write-Host 'No CTAS SMS Web server is listening on port %CTAS_WEB_PORT%.'; exit 0 }; foreach ($listener in $listeners) { $proc = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue; if ($proc -and $proc.ProcessName -eq 'node') { Write-Host ('Stopping node.exe PID ' + $proc.Id + ' on port %CTAS_WEB_PORT%...'); Stop-Process -Id $proc.Id -Force; } elseif ($proc) { Write-Host ('Port %CTAS_WEB_PORT% is used by ' + $proc.ProcessName + ' PID ' + $proc.Id + '. Not stopping non-node process.'); } }; Start-Sleep -Milliseconds 500; $remaining = Get-NetTCPConnection -LocalPort %CTAS_WEB_PORT% -State Listen -ErrorAction SilentlyContinue; if ($remaining) { Write-Host 'Port %CTAS_WEB_PORT% is still in use.'; exit 1 } else { Write-Host 'CTAS SMS Web server stopped.' }"

pause
