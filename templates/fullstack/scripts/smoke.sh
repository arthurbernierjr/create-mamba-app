#!/usr/bin/env bash
# Boot the real server with `mamba` (in-memory store, self-seeded), sign up,
# fetch the menu with the token, check the SPA catch-all, shut it down.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=${PORT:-3998}
export PORT NODE_ENV=test SECRET=${SECRET:-smoke-secret}
# (an empty value, not unset: dotenv would read MONGO_URI from .env otherwise)
export MONGO_URI=
LOG=$(mktemp -t __APP_NAME__-smoke.XXXXXX)
node_modules/.bin/mamba server.mamba > "$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -f "$LOG"' EXIT
for i in $(seq 1 100); do
  if curl -s -o /dev/null "http://localhost:$PORT/api/items"; then break; fi
  sleep 0.1
done
ANON=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/api/items")
#@if auth
[ "$ANON" = "401" ] || { echo "smoke: anonymous /api/items gave $ANON, expected 401"; cat "$LOG"; exit 1; }
#@end
#@unless auth
[ "$ANON" = "200" ] || { echo "smoke: anonymous /api/items gave $ANON, expected 200 (no login wall)"; cat "$LOG"; exit 1; }
#@end
TOKEN=$(curl -fs -X POST "http://localhost:$PORT/api/users" -H 'Content-Type: application/json' \
  -d '{"name":"Smoke","email":"smoke@example.com","password":"smoke-123"}' | tr -d '"')
[ -n "$TOKEN" ] || { echo "smoke: signup returned no token"; cat "$LOG"; exit 1; }
ITEMS=$(curl -fs "http://localhost:$PORT/api/items" -H "Authorization: Bearer $TOKEN")
echo "$ITEMS" | grep -q '"name":"Hamburger"' || { echo "smoke: /api/items missing the seed: $ITEMS"; exit 1; }
COUNT=$(echo "$ITEMS" | grep -o '"emoji"' | wc -l)
[ "$COUNT" = "22" ] || { echo "smoke: expected 22 items, got $COUNT"; exit 1; }
CART=$(curl -fs "http://localhost:$PORT/api/orders/cart" -H "Authorization: Bearer $TOKEN")
echo "$CART" | grep -q '"isPaid":false' || { echo "smoke: /api/orders/cart failed: $CART"; exit 1; }
if [ -f public/index.html ]; then
  curl -fs "http://localhost:$PORT/orders/new" | grep -q '<div id="\?app"\?>' || { echo "smoke: SPA catch-all failed"; exit 1; }
  echo "smoke ok: anonymous /api/items $ANON, signup, 22 items with a token, cart, SPA catch-all on :$PORT"
else
  echo "smoke ok: anonymous /api/items $ANON, signup, 22 items with a token, cart on :$PORT (run npm run build for the SPA)"
fi
