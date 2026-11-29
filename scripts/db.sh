#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env.local ]; then
  echo "Arquivo .env.local não encontrado." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. ./.env.local
set +a

: "${SUPABASE_PROJECT_REF:?Defina SUPABASE_PROJECT_REF no .env.local}"
: "${SUPABASE_POOLER_HOST:?Defina SUPABASE_POOLER_HOST no .env.local}"
: "${SUPABASE_PROJECT_PASSWORD:?Defina SUPABASE_PROJECT_PASSWORD no .env.local}"

encoded_password="$(node -p 'encodeURIComponent(process.env.SUPABASE_PROJECT_PASSWORD)')"
db_url="postgresql://postgres.${SUPABASE_PROJECT_REF}:${encoded_password}@${SUPABASE_POOLER_HOST}:5432/postgres"

exec supabase "$@" --db-url "$db_url"
