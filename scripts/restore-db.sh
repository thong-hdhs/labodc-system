#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# LabOdc PostgreSQL Restore Script (VPS Linux)
# Hỗ trợ file .sql, .sql.gz và .dump (pg_dump custom format)
# Sử dụng:
#   chmod +x scripts/restore-db.sh
#   ./scripts/restore-db.sh backups/labodc_production_ready_20261215.sql
#   ./scripts/restore-db.sh backups/labodc_production_ready_20261215.dump
# ==============================================================================

if [ $# -lt 1 ]; then
  echo "Cách dùng: $0 <đường_dẫn_file_backup.sql|.sql.gz|.dump>"
  exit 1
fi

if [ -f ".env" ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

BACKUP_FILE="$1"
CONTAINER_NAME="${POSTGRES_CONTAINER:-labodc-postgres}"
DB_USER="${POSTGRES_USER:-labodc}"
DB_NAME="${POSTGRES_DB:-labodc_db}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Lỗi: Không tìm thấy file backup '${BACKUP_FILE}'."
  exit 1
fi

echo "CẢNH BÁO: Thao tác này sẽ ghi đè dữ liệu trong database '${DB_NAME}' (container '${CONTAINER_NAME}')."
echo "Đang khôi phục từ: ${BACKUP_FILE} ..."

case "$BACKUP_FILE" in
  *.sql)
    cat "$BACKUP_FILE" | docker exec -i "$CONTAINER_NAME" psql -v ON_ERROR_STOP=1 -U "$DB_USER" -d "$DB_NAME"
    ;;
  *.sql.gz)
    gunzip -c "$BACKUP_FILE" | docker exec -i "$CONTAINER_NAME" psql -v ON_ERROR_STOP=1 -U "$DB_USER" -d "$DB_NAME"
    ;;
  *.dump)
    cat "$BACKUP_FILE" | docker exec -i "$CONTAINER_NAME" pg_restore --clean --if-exists --no-owner --no-privileges -U "$DB_USER" -d "$DB_NAME"
    ;;
  *)
    echo "Lỗi: Định dạng file không được hỗ trợ (chỉ hỗ trợ .sql, .sql.gz, .dump)."
    exit 1
    ;;
esac

echo "✓ Khôi phục dữ liệu hoàn tất! Khuyến nghị chạy 'docker compose restart api' để đồng bộ cache nếu cần."
