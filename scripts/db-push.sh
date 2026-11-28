#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env.local ]; then
  echo "Arquivo .env.local não encontrado. Copie .env.example e preencha as variáveis." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. ./.env.local
set +a

if [ -z "${SUPABASE_DB_PASSWORD:-}" ]; then
  echo "SUPABASE_DB_PASSWORD não definida em .env.local." >&2
  exit 1
fi

supabase db push --linked --password "$SUPABASE_DB_PASSWORD"
