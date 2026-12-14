#!/bin/sh
# Railway / Docker start: migrate, generate, seed if User is empty, then next start.
# Volumes are only mounted at runtime — do not run this as a build or pre-deploy step.
set -eu

cd "$(dirname "$0")/.."
export PATH="$PWD/node_modules/.bin:$PATH"

if [ -z "${DATABASE_URL:-}" ]; then
  export DATABASE_URL="file:/data/prod.db"
fi

if [ -z "${UPLOAD_DIR:-}" ]; then
  export UPLOAD_DIR="/data/uploads"
fi

if [ -z "${NEXTAUTH_URL:-}" ] && [ -n "${RAILWAY_PUBLIC_DOMAIN:-}" ]; then
  export NEXTAUTH_URL="https://${RAILWAY_PUBLIC_DOMAIN}"
fi

mkdir -p "$UPLOAD_DIR"

SCHEMA="$(node scripts/prisma-provider.mjs)"

# One-time safety copy of the SQLite file before the Product.labelState migration runs.
# Only for file: databases, only if the file exists, never overwrites, and never blocks boot.
case "$DATABASE_URL" in
  file:/*)
    DB_FILE="${DATABASE_URL#file:}"
    DB_FILE="${DB_FILE%%\?*}"
    if [ -f "$DB_FILE" ] && [ ! -e "$DB_FILE.bak-pre-label-state" ]; then
      cp "$DB_FILE" "$DB_FILE.bak-pre-label-state" \
        && echo "db backup written: $DB_FILE.bak-pre-label-state" \
        || echo "db backup skipped (copy failed)"
    fi
    ;;
esac

npx prisma migrate deploy --schema="$SCHEMA"
npx prisma generate --schema="$SCHEMA"
# First boot only: seed Francis + MAX A/C when User is empty.
node scripts/seed-if-empty.mjs
# Idempotent: publish approved Animal Star Cookies if it is not already live.
node scripts/publish-animal-star-cookies.mjs
node scripts/publish-thai-wedding-cake.mjs
# Idempotent: photo-only Nov 15 catalog pages.
node scripts/publish-nov15-photos.mjs
# Idempotent: fill Product.batchId from confirmed label photos when empty.
node scripts/apply-batch-ids.mjs
# Idempotent: set Product.labelState (state printed on the label) by slug; only that column.
node scripts/apply-label-states.mjs

if [ "$#" -gt 0 ]; then
  exec "$@"
fi

exec npx next start -H 0.0.0.0 -p "${PORT:-3000}"
