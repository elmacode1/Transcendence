#!/bin/sh
# Checks a running environment from the outside, exactly as a browser reaches it.
set -u
cd "$(dirname "$0")/.."

url=https://localhost:8443
cert=$(mktemp)
trap 'rm -f "$cert"' EXIT
failed=0

check() { # check <description> <expected text> <actual text>
  case $3 in
    *"$2"*) echo "ok    $1" ;;
    *)
      echo "FAIL  $1 (expected: $2, got: $3)"
      failed=1
      ;;
  esac
}

# Using Caddy's own certificate proves that HTTPS is valid, unlike `curl -k`.
docker compose exec -T caddy cat /data/caddy/pki/authorities/local/root.crt > "$cert"
get() { curl -sS --max-time 10 --cacert "$cert" "$@" 2>&1; }

check "HTTPS serves the React page" '<div id="root">' "$(get $url/)"
check "API answers through Caddy" '"status":"ok"' "$(get $url/api/health)"
check "Backend reaches PostgreSQL" '"database":"up"' "$(get $url/api/health)"
check "Unknown API route returns a JSON error" '"code":"NOT_FOUND"' "$(get $url/api/unknown)"
check "Socket.IO answers through Caddy" '"sid"' "$(get "$url/socket.io/?EIO=4&transport=polling")"
# The connection stays open after the upgrade, so curl always stops on its timeout.
check "WebSocket upgrade works" " 101 " "$(curl -s -i --http1.1 --max-time 2 --cacert "$cert" \
  -H 'Connection: Upgrade' -H 'Upgrade: websocket' -H 'Sec-WebSocket-Version: 13' \
  -H 'Sec-WebSocket-Key: dGVzdGluZy1mZWVkbWUtMQ==' \
  "$url/socket.io/?EIO=4&transport=websocket" | tr -d '\0' | head -n 1)"

published=$(docker compose ps --format '{{.Service}} {{.Ports}}' | grep -e '->' | cut -d' ' -f1)
check "Only Caddy publishes a port" "[caddy]" "[$published]"

exit "$failed"
