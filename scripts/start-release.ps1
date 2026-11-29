$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root "backend/target"

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$pgRoot = "$env:LOCALAPPDATA\PostgreSQL\CyberUF"
$pgData = "$pgRoot\data"

& "$pgBin\pg_ctl.exe" -D "$pgData" status

if ($LASTEXITCODE -ne 0) {

    & "$pgBin\pg_ctl.exe" -D "$pgData" -l "$pgRoot\postgresql.log" -w start

    if ($LASTEXITCODE -ne 0) {
        throw "Nao foi possivel iniciar o PostgreSQL."
    }
}

& "$pgBin\pg_isready.exe" -h 127.0.0.1 -p 5434

if ($LASTEXITCODE -ne 0) {
    throw "PostgreSQL indisponivel."
}

$arquivos = @(
    Get-ChildItem $target -Filter "*.jar" -File
)

if ($arquivos.Count -ne 1) {
    throw "Execute scripts/build-release.ps1 primeiro."
}

$ocupada = Get-NetTCPConnection `
    -LocalPort 8080 `
    -State Listen `
    -ErrorAction SilentlyContinue

if ($ocupada) {
    throw "A porta 8080 ja esta ocupada. Encerre o backend anterior."
}

$senha = Read-Host "Senha do usuario cyberuf_app" -AsSecureString
$ponteiro = [IntPtr]::Zero

try {

    $ponteiro = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($senha)

    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiro)
    $env:DB_USERNAME = "cyberuf_app"
    $env:DB_URL = "jdbc:postgresql://127.0.0.1:5434/cyberuf"

    Write-Host ""
    Write-Host "Iniciando CyberUF..." -ForegroundColor Green
    Write-Host "Acesse http://localhost:8080" -ForegroundColor Cyan

    java -jar $arquivos[0].FullName `
        --server.address=127.0.0.1 `
        --server.port=8080 `
        --server.servlet.session.cookie.secure=false

    if ($LASTEXITCODE -ne 0) {
        throw "Falha na inicializacao do CyberUF."
    }

} finally {

    if ($ponteiro -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiro)
    }

    Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:DB_USERNAME -ErrorAction SilentlyContinue
    Remove-Item Env:DB_URL -ErrorAction SilentlyContinue

    $senha.Dispose()
}