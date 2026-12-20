# ==============================================================================
# LabOdc PostgreSQL Backup Script (Windows PowerShell)
# Chạy: .\scripts\backup-db.ps1
# ==============================================================================
param(
    [string]$ContainerName = "labodc-postgres",
    [string]$DbUser = "labodc",
    [string]$DbName = "labodc_db",
    [string]$BackupDir = ".\backups"
)

$ErrorActionPreference = "Stop"
if (!(Test-Path $BackupDir)) { New-Item -ItemType Directory -Path $BackupDir | Out-Null }

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$sqlFile = Join-Path $BackupDir "labodc_$stamp.sql"
$dumpFile = Join-Path $BackupDir "labodc_$stamp.dump"

Write-Host "Đang xuất SQL backup (UTF-8 không BOM, tương thích Linux psql) -> $sqlFile ..."
docker exec $ContainerName pg_dump -U $DbUser -d $DbName --clean --if-exists --no-owner --no-privileges -f "/tmp/labodc_$stamp.sql"
docker cp "${ContainerName}:/tmp/labodc_$stamp.sql" $sqlFile
docker exec $ContainerName rm -f "/tmp/labodc_$stamp.sql"

Write-Host "Đang xuất Custom Format backup -> $dumpFile ..."
docker exec $ContainerName pg_dump -U $DbUser -d $DbName -Fc --no-owner --no-privileges -f "/tmp/labodc_$stamp.dump"
docker cp "${ContainerName}:/tmp/labodc_$stamp.dump" $dumpFile
docker exec $ContainerName rm -f "/tmp/labodc_$stamp.dump"

$sqlHash = (Get-FileHash -Algorithm SHA256 $sqlFile).Hash
$dumpHash = (Get-FileHash -Algorithm SHA256 $dumpFile).Hash
Add-Content -Path (Join-Path $BackupDir "SHA256SUMS.txt") -Value "$sqlHash  $(Split-Path $sqlFile -Leaf)"
Add-Content -Path (Join-Path $BackupDir "SHA256SUMS.txt") -Value "$dumpHash  $(Split-Path $dumpFile -Leaf)"

Write-Host "✓ Hoàn tất sao lưu!"
Write-Host "  SQL : $sqlFile ($((Get-Item $sqlFile).Length) bytes)"
Write-Host "  DUMP: $dumpFile ($((Get-Item $dumpFile).Length) bytes)"
