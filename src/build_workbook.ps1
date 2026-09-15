<#
.SYNOPSIS
  Build primário do Precificador.xlsx via officecli (skill excel).

  Fonte única de dados: src/precificador_builder/seed.py.
  O script src/emit_officecli_ops.py gera .build/chunk_XX.json e cada
  chunk é aplicado com `officecli batch`.

.EXAMPLE
  .\src\build_workbook.ps1
  .\src\build_workbook.ps1 -OutFile .\Precificador.xlsx
#>
[CmdletBinding()]
param(
    [string]$OutFile = "$PSScriptRoot\..\Precificador.xlsx",
    [string]$OfficeCli = "officecli"
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path "$PSScriptRoot\..").Path
$out = Join-Path $root (Split-Path $OutFile -Leaf)
$buildDir = Join-Path $root ".build"

if (-not (Get-Command $OfficeCli -ErrorAction SilentlyContinue)) {
    throw "officecli nao encontrado. Execute 'officecli load_skill excel' antes."
}

$py = Join-Path $root ".venv\Scripts\python.exe"
if (-not (Test-Path $py)) { $py = "python" }

if (-not (Test-Path $buildDir)) { New-Item -ItemType Directory -Path $buildDir | Out-Null }

# Libera eventual processo residente do officecli antes de substituir o arquivo
& $OfficeCli close "$out" 2>$null | Out-Null
Get-Process $OfficeCli -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

Write-Host "[build] removendo artefato anterior..."
if (Test-Path $out) { Remove-Item $out -Force }

Write-Host "[build] officecli create: $out"
& $OfficeCli create "$out" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Falha no 'officecli create'" }

Write-Host "[build] emitindo comandos (seed -> chunks)..."
& $py "$PSScriptRoot\emit_officecli_ops.py"
if ($LASTEXITCODE -ne 0) { throw "Falha no emissor de comandos" }

$chunks = Get-ChildItem "$buildDir\chunk_*.json" | Sort-Object Name
if (-not $chunks) { throw "Nenhum chunk gerado em $buildDir" }

# Todos os batches entram em memória com um único residente; o disco é
# gravado uma só vez (save). OFFICECLI_RESIDENT_FLUSH=off evita os
# auto-flushes (2-10s idle) que causam travas de arquivo no Windows.
Write-Host "[build] abrindo residente (flush automático desligado)..."
$env:OFFICECLI_RESIDENT_FLUSH = "off"
& $OfficeCli open "$out" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Falha no 'officecli open'" }

Write-Host "[build] aplicando $($chunks.Count) chunks via officecli batch..."
foreach ($chunk in $chunks) {
    Write-Host "  -> $($chunk.Name)"
    & $OfficeCli batch "$out" --input $chunk.FullName | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Falha no batch $($chunk.Name)" }
}

Write-Host "[build] officecli save..."
& $OfficeCli save "$out" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Falha no 'officecli save'" }

Write-Host "[build] officecli close..."
& $OfficeCli close "$out" | Out-Null
Remove-Item Env:\OFFICECLI_RESIDENT_FLUSH -ErrorAction SilentlyContinue

Write-Host "[build] validação OpenXML..."
& $OfficeCli validate "$out"
if ($LASTEXITCODE -ne 0) { throw "Falha na validação do arquivo" }

Write-Host "[build] OK -> $out"