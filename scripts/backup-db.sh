#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# LabOdc PostgreSQL Automated Backup Script (VPS Linux)
# Sử dụng:
#   chmod +x scripts/backup-db.sh
#   ./scripts/backup-db.sh
# Cron mẫu (backup tự động lúc 02:00 sáng mỗi ngày):
#   0 2 * * * cd /opt/labodc && ./scripts/backup-db.sh >> /var/log/labodc-backup.log 2>&1
# ==============================================================================

if [ -f ".env" ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

CONTAINER_NAME="${POSTGRES_CONTAINER:-labodc-postgres}"
DB_USER="${POSTGRES_USER:-labodc}"
DB_NAME="${POSTGRES_DB:-labodc_db}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"

mkdir -p "$BACKUP_DIR"

SQL_FILE="${BACKUP_DIR}/labodc_${TIMESTAMP}.sql"
DUMP_FILE="${BACKUP_DIR}/labodc_${TIMESTAMP}.dump"

echo "[$(date -Iseconds)] Bắt đầu sao lưu database '${DB_NAME}' từ container '${CONTAINER_NAME}'..."

docker exec "$CONTAINER_NAME" pg_dump \
  -U "$DB_USER" \
  -d "$DB_NAME" \
  --clean --if-exists --no-owner --no-privileges \
  > "$SQL_FILE"

docker exec "$CONTAINER_NAME" pg_dump \
  -U "$DB_USER" \
  -d "$DB_NAME" \
  -Fc --no-owner --no-privileges \
  > "$DUMP_FILE"

gzip -f "$SQL_FILE"

sha256sum "${SQL_FILE}.gz" "$DUMP_FILE" >> "${BACKUP_DIR}/SHA256SUMS.txt"

echo "[$(date -Iseconds)] Sao lưu thành công:"
echo "  - ${SQL_FILE}.gz"
echo "  - ${DUMP_FILE}"

# Tự động dọn bản sao lưu cũ quá RETENTION_DAYS ngày
find "$BACKUP_DIR" -type f \( -name "labodc_*.sql.gz" -o -name "labodc_*.dump" \) -mtime +"$RETENTION_DAYS" -delete
echo "[$(date -Iseconds)] Đã dọn bản sao lưu cũ hơn ${RETENTION_DAYS} ngày."
