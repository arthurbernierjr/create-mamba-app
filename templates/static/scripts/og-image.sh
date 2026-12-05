#!/usr/bin/env bash
# The social sharing image, the way the Website Creation SOP makes it: a
# 1280x720 brand-colour canvas with the hero cutout composited on the right.
#   npm run og-image                        # public/assets/images/hero-cutout.png -> og-image.png
#   BG=0x1A1A1A CUTOUT=path/to.png npm run og-image
# Make the cutout first (`rembg i photo.jpg public/assets/images/hero-cutout.png`).
set -euo pipefail
cd "$(dirname "$0")/.."
BG=${BG:-0x08080A}
CUTOUT=${CUTOUT:-public/assets/images/hero-cutout.png}
OUT=${OUT:-public/assets/images/og-image.png}
command -v ffmpeg > /dev/null || { echo "og-image: ffmpeg is not installed (apt install ffmpeg / brew install ffmpeg)"; exit 1; }
[ -f "$CUTOUT" ] || { echo "og-image: no cutout at $CUTOUT"; exit 1; }
ffmpeg -y -loglevel error \
  -f lavfi -i "color=c=$BG:s=1280x720:d=1" \
  -i "$CUTOUT" \
  -filter_complex "[1:v]scale=-1:680[photo];[0:v][photo]overlay=W-w-80:H-h" \
  -frames:v 1 "$OUT"
echo "og-image: wrote $OUT (1280x720, $BG background, $CUTOUT on the right)"
