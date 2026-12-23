#!/bin/sh
# Used by CI only: it edits source files to prove that development tools work on Linux.
set -eu
cd "$(dirname "$0")/.."
[ "${CI:-}" = "true" ] || { echo "This script changes source files: it runs in CI only."; exit 1; }

url=https://localhost:8443

wait_for() { # wait_for <description> <path> <expected text>
  for _ in $(seq 1 30); do
    if curl -sk --max-time 5 "$url$2" | grep -q "$3"; then
      echo "ok    $1"
      return
    fi
    sleep 0.5
  done
  echo "FAIL  $1"
  exit 1
}

wait_for "Frontend serves the original page" /src/ConnectionTest.tsx "FeedMe"
sed -i 's/FeedMe/HotReload/' frontend/src/ConnectionTest.tsx
wait_for "Frontend hot reload" /src/ConnectionTest.tsx "HotReload"

sed -i 's/SELECT 1/SELECT broken/' backend/src/server.ts
wait_for "Backend hot reload" /api/health '"down"'
git checkout -- frontend/src backend/src
wait_for "Backend recovers" /api/health '"up"'

printf '\nmodel CiProbe {\n  id Int @id\n}\n' >> backend/prisma/schema.prisma
# Prisma asks for a terminal, which `script` provides.
script -qec "make migrate name=ci_probe" /dev/null
file=$(find backend/prisma/migrations -name migration.sql)
[ -O "$file" ] || { echo "FAIL  The migration does not belong to the current user"; exit 1; }
echo "ok    Migration created with the right owner"
wait_for "Backend restarts after the migration" /api/health '"up"'
