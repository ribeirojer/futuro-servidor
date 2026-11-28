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

if [ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" ] || [ -z "${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}" ]; then
  echo "NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias." >&2
  exit 1
fi

base="${NEXT_PUBLIC_SUPABASE_URL}/rest/v1"
anon="${NEXT_PUBLIC_SUPABASE_ANON_KEY}"

status_for() {
  curl -s -o /dev/null -w '%{http_code}' \
    -H "apikey: ${anon}" \
    -H "Authorization: Bearer ${anon}" \
    "${base}/$1?select=*"
}

failures=0

check() {
  local table="$1"
  local expected="$2"
  local status
  status="$(status_for "$table")"

  if [ "$status" = "$expected" ]; then
    echo "ok   ${table}: ${status}"
  else
    echo "FAIL ${table}: esperado ${expected}, recebido ${status}" >&2
    failures=$((failures + 1))
  fi
}

echo "Catálogo público (anon deve receber 200):"
for table in exams products courses modules lessons; do
  check "$table" 200
done

echo "Dados sensíveis (anon deve receber 401):"
for table in profiles orders order_items payments entitlements lesson_progress lesson_materials coupons webhook_events; do
  check "$table" 401
done

if [ "$failures" -ne 0 ]; then
  echo "${failures} verificação(ões) falharam." >&2
  exit 1
fi

echo "RLS smoke test concluído."
