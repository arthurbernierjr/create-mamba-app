#!/usr/bin/env bash
# Boot the real server with `mamba`, hit it over HTTP, shut it down. `npm run smoke`.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=${PORT:-3999}
export PORT NODE_ENV=test
unset MONGO_URI
LOG=$(mktemp -t __APP_NAME__-smoke.XXXXXX)
node_modules/.bin/mamba server.mamba > "$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -f "$LOG"' EXIT
for i in $(seq 1 50); do
  if curl -fs "http://localhost:$PORT/health" > /dev/null 2>&1; then break; fi
  sleep 0.1
done
curl -fs "http://localhost:$PORT/health" | grep -q '"ok":true' || { echo "smoke: /health failed"; cat "$LOG"; exit 1; }
REG=$(curl -fs -X POST "http://localhost:$PORT/register" -H 'Content-Type: application/json' \
  -d '{"username":"smoke","email":"smoke@example.com","password":"smoke-123"}')
echo "$REG" | grep -q '"token"' || { echo "smoke: /register failed: $REG"; exit 1; }
LOGIN=$(curl -fs -X POST "http://localhost:$PORT/login" -H 'Content-Type: application/json' \
  -d '{"username":"smoke","password":"smoke-123"}')
echo "$LOGIN" | grep -q '"logins":1' || { echo "smoke: /login failed: $LOGIN"; exit 1; }
TOKEN=$(echo "$LOGIN" | sed -E 's/.*"token":"([^"]+)".*/\1/')
ME=$(curl -fs "http://localhost:$PORT/me" -H "Authorization: Bearer $TOKEN")
echo "$ME" | grep -q '"username":"smoke"' || { echo "smoke: /me failed: $ME"; exit 1; }
ANON=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/me")
[ "$ANON" = "401" ] || { echo "smoke: anonymous /me gave $ANON, expected 401"; exit 1; }
echo "smoke ok: health, register, login, /me with a token, 401 without, on :$PORT"
