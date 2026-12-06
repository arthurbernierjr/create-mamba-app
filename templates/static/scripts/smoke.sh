#!/usr/bin/env bash
 set -euo pipefail
 npm run build
 node tools/smoke.js
