#!/usr/bin/env bash
# Boot the real server with `mamba`, probe every kind of route (the page, a
# style sheet, the script, an image, the SPA fallback, a missing file), check
# the status, the content type and the cache header, shut it down. `npm run smoke`.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f public/index.html ] || node_modules/.bin/mamba build.mamba > /dev/null
PORT=${PORT:-31999}
export PORT NODE_ENV=test
LOG=$(mktemp -t __APP_NAME__-smoke.XXXXXX)
node_modules/.bin/mamba server.mamba > "$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -f "$LOG"' EXIT
for i in $(seq 1 60); do
  if curl -fs -o /dev/null "http://localhost:$PORT/"; then break; fi
  sleep 0.1
done

probe () {
  curl -s -o /dev/null -w '%{http_code} %{content_type}' "http://localhost:$PORT$1"
  echo -n ' '
  curl -sI "http://localhost:$PORT$1" | grep -i '^cache-control' | tr -d '\r' | awk '{print $2 $3}'
  echo
}

check () {
  got=$(probe "$1")
  case "$got" in
    $2*) printf '  ok   %-22s %s\n' "$1" "$got" ;;
    *) echo "smoke: $1 answered '$got', expected '$2'"; cat "$LOG"; exit 1 ;;
  esac
}

check / "200 text/html; charset=utf-8 public,max-age=3600"
check /styles.css "200 text/css; charset=utf-8 public,max-age=3600"
check /app.js "200 text/javascript; charset=utf-8 public,max-age=3600"
check /favicon.svg "200 image/svg+xml public,max-age=3600"
check /apple-touch-icon.png "200 image/png public,max-age=86400"
check /assets/images/og-image.png "200 image/png public,max-age=86400"
check /anything-else "200 text/html; charset=utf-8 public,max-age=0"
check /missing.png "404"
curl -fs "http://localhost:$PORT/" | grep -q '<title>' || { echo "smoke: the page has no title"; exit 1; }
echo "smoke ok: page, styles, script, icons, SPA fallback and 404 on :$PORT"
