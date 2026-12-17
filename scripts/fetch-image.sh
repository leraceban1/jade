#!/bin/sh
# Download a Figma raw image and save it as an optimised JPEG under
# src/assets/images. Records the Figma image hash so the same picture is
# not downloaded twice (see scripts/image-hashes.txt).
#   usage: scripts/fetch-image.sh <imageHash> <url> <path-under-src/assets/images, no extension>
#   e.g.:  scripts/fetch-image.sh ff22e7fd… https://www.figma.com/api/mcp/asset/… menu/menu-wall
set -e
hash="$1"; url="$2"; rel="$3"
root="$(cd "$(dirname "$0")/.." && pwd)"
list="$root/scripts/image-hashes.txt"
touch "$list"
existing=$(grep "^$(echo $hash | cut -c1-8)" "$list" | head -1 | cut -d" " -f2)
if [ -n "$existing" ]; then echo "already have $hash -> $existing"; exit 0; fi
out="$root/src/assets/images/$rel.jpg"
mkdir -p "$(dirname "$out")"
tmp="$(mktemp -d)/raw"
curl -sfL -o "$tmp" "$url"
sips -s format jpeg -s formatOptions 88 -Z 2560 "$tmp" --out "$out" >/dev/null
echo "$hash $rel.jpg" >> "$list"
echo "saved $rel.jpg ($(sips -g pixelWidth -g pixelHeight "$out" | awk '/pixel/{printf "%s ", $2}'))"
