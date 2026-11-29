param(
    [switch]$Test
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$pgRoot = "$env:LOCALAPPDATA\PostgreSQL\CyberUF"
$pgData = "$pgRoot\data"
$pgLog = "$pgRoot\postgresql.log"

if (-not (Test-Path "$pgBin\pg_ctl.exe")) {
    throw "PostgreSQL 18 nao encontrado."
}

if (-not (Test-Path "$pgData\PG_VERSION")) {
    throw "Instancia PostgreSQL do CyberUF nao encontrada."
}

& "$pgBin\pg_ctl.exe" -D "$pgData" status

if ($LASTEXITCODE -eq 3) {
    Write-Host "Iniciando PostgreSQL..." -ForegroundColor Cyan

    & "$pgBin\pg_ctl.exe" `
        -D "$pgData" `
        -l "$pgLog" `
        -o "-p 5434 -h 127.0.0.1" `
        -w start

    if ($LASTEXITCODE -ne 0) {
        throw "Falha ao iniciar PostgreSQL. Consulte $pgLog"
    }
} elseif ($LASTEXITCODE -ne 0) {
    throw "Nao foi possivel verificar a instancia."
}

& "$pgBin\pg_isready.exe" `
    -h 127.0.0.1 `
    -p 5434

if ($LASTEXITCODE -ne 0) {
    throw "PostgreSQL indisponivel na porta 5434."
}

$env:DB_URL = "jdbc:postgresql://127.0.0.1:5434/cyberuf"
$env:DB_USERNAME = "cyberuf_app"

$senha = Read-Host "Senha do cyberuf_app" -AsSecureString

$env:DB_PASSWORD = [System.Net.NetworkCredential]::new(
    "",
    $senha
).Password

Remove-Variable senha

Push-Location (Join-Path $projectRoot "backend")

try {
    if ($Test) {
        Write-Host "Executando testes..." -ForegroundColor Cyan

        mvn clean test
    } else {
        Write-Host "Iniciando Spring Boot..." -ForegroundColor Cyan

        mvn spring-boot:run
    }

    if ($LASTEXITCODE -ne 0) {
        throw "A execucao do Maven falhou."
    }
} finally {
    Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
    Pop-Location
}