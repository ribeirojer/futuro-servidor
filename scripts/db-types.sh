#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

tmp_file="$(mktemp)"
trap 'rm -f "$tmp_file"' EXIT

# Se a geração falhar, o arquivo atual permanece intacto.
bash scripts/db.sh gen types typescript > "$tmp_file"
mv "$tmp_file" lib/database.types.ts
trap - EXIT

echo "Tipos atualizados em lib/database.types.ts"
