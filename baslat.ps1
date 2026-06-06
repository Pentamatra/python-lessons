# PyEvren — Baslat
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$node = "c:\Users\i370t\AppData\Local\Programs\cursor\resources\app\resources\helpers\node.exe"

if (-not (Test-Path $node)) {
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if ($nodeCmd) { $node = $nodeCmd.Source }
    else {
        Write-Host ""
        Write-Host "  Hata: Node.js bulunamadi." -ForegroundColor Red
        exit 1
    }
}

if (-not (Test-Path (Join-Path $root "node_modules\three"))) {
    Write-Host ""
    Write-Host "  Kutuphaneler kuruluyor..." -ForegroundColor Yellow
    & $node scripts/kur.js
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

& $node scripts/serve.js
