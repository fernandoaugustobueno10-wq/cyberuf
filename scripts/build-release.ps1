$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root "frontend"
$backend = Join-Path $root "backend"

Push-Location $frontend

try {

    Write-Host "Instalando dependencias..." -ForegroundColor Cyan

    npm ci

    if ($LASTEXITCODE -ne 0) {
        throw "Falha na instalacao das dependencias."
    }

    Write-Host "Compilando Angular..." -ForegroundColor Cyan

    npm run build -- --configuration production --output-path dist/cyberuf-release --source-map=false

    if ($LASTEXITCODE -ne 0) {
        throw "Falha na compilacao do Angular."
    }

    $index = Join-Path $frontend "dist/cyberuf-release/browser/index.html"

    if (-not (Test-Path $index)) {
        throw "index.html nao encontrado na pasta de compilacao."
    }

} finally {

    Pop-Location
}

Push-Location $backend

try {

    Write-Host "Gerando pacote Spring Boot..." -ForegroundColor Cyan

    mvn -Prelease clean package -DskipTests

    if ($LASTEXITCODE -ne 0) {
        throw "Falha no empacotamento Maven."
    }

    $arquivos = @(
        Get-ChildItem "target" -Filter "*.jar" -File
    )

    if ($arquivos.Count -ne 1) {
        throw "Nao foi possivel identificar o JAR."
    }

    $arquivo = $arquivos[0]

    Add-Type -AssemblyName System.IO.Compression.FileSystem

    $zip = [System.IO.Compression.ZipFile]::OpenRead(
        $arquivo.FullName
    )

    try {
        $entradas = @(
            $zip.Entries |
                ForEach-Object { $_.FullName }
        )
    } finally {
        $zip.Dispose()
    }

    if ($entradas -notcontains "BOOT-INF/classes/static/index.html") {
        throw "Frontend nao encontrado dentro do JAR."
    }

    Write-Host ""
    Write-Host "Pacote gerado com sucesso!" -ForegroundColor Green
    Write-Host $arquivo.FullName

    Get-FileHash $arquivo.FullName -Algorithm SHA256

} finally {

    Pop-Location
}