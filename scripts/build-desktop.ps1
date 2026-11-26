$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

function Invoke-Step($title, $folder, [scriptblock]$commands) {
    Write-Host ""
    Write-Host "== $title ==" -ForegroundColor Green
    Push-Location (Join-Path $root $folder)
    try {
        & $commands
        if ($LASTEXITCODE -ne 0) {
            throw "$title ist fehlgeschlagen (Exit-Code $LASTEXITCODE)."
        }
    }
    finally {
        Pop-Location
    }
}

Invoke-Step "Frontend bauen" "frontend" {
    npm ci
    if ($LASTEXITCODE -eq 0) { npm run build }
}

Invoke-Step "Backend als exe bauen" "backend" {
    & .\.venv\Scripts\python.exe -m PyInstaller --noconfirm --onedir `
        --name bewerbungs-manager-backend `
        --add-data "..\frontend\dist;frontend_dist" `
        --collect-submodules uvicorn `
        run.py
}

Invoke-Step "Desktop-Installer bauen" "desktop" {
    npm install
    if ($LASTEXITCODE -eq 0) { npm run dist }
}

Write-Host ""
Write-Host "Fertig. Der Installer liegt in $root\desktop\release" -ForegroundColor Green
