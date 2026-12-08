# tools/setup.ps1 - configura esta maquina para o repo.
# Rodar uma vez apos o clone:
#   powershell -ExecutionPolicy Bypass -File tools\setup.ps1

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

git config core.hooksPath tools/hooks
Write-Host "core.hooksPath = $(git config --get core.hooksPath)"

$hook = Join-Path $PSScriptRoot 'hooks\pre-commit'
if (Test-Path $hook) {
    $c = [IO.File]::ReadAllText($hook) -replace "`r`n", "`n"
    [IO.File]::WriteAllText($hook, $c)
    Write-Host "pre-commit normalizado em LF"
} else {
    Write-Host "AVISO: tools\hooks\pre-commit nao encontrado"
}

Write-Host ""
foreach ($f in 'tokens.css','base.css','app.css','fila.js') {
    $l = Select-String -Path $f -Pattern '--build-tokens-css|--build-base-css|--build-app-css|versao:' | Select-Object -First 1
    Write-Host "$f -> $($l.Line.Trim())"
}
Write-Host ""
git status