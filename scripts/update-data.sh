#!/bin/sh
# Download the song data into data/. Run from anywhere: sh scripts/update-data.sh
# The daily GitHub Actions workflow runs this too.
set -eu
cd "$(dirname "$0")/.."
mkdir -p data
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
get() { curl -sfL -m 60 -A "Mozilla/5.0" -o "$1" "$2"; }

# SEGA (JP song list) and diving-fish (CN). Required: stop on a failed or broken download,
# so a bad file never replaces a good one.
get "$tmp/sega.json" https://maimai.sega.jp/data/maimai_songs.json
get "$tmp/cn.json" https://www.diving-fish.com/api/maimaidxprober/music_data
python3 -c "import json, sys; [json.load(open(f)) for f in sys.argv[1:]]" "$tmp/sega.json" "$tmp/cn.json"
mv "$tmp/sega.json" "$tmp/cn.json" data/
echo "Updated data/sega.json and data/cn.json."

# JP internal levels (DXRating, checked against arcade-songs and diving-fish). Optional:
# if a download fails, the last data/jp.json stays.
if get "$tmp/dxdata.json" https://miruku.dxrating.net/api/v1/dxdata; then
  get "$tmp/zeta.json" https://dp4p6x0xfi5o9.cloudfront.net/maimai/data.json ||
    echo "No arcade-songs data: fewer internal levels are confirmed."
  if python3 scripts/jp_levels.py "$tmp/dxdata.json" "$tmp/zeta.json" data/cn.json >"$tmp/jp.json"; then
    mv "$tmp/jp.json" data/jp.json
    echo "Updated data/jp.json."
  else
    echo "Kept the old data/jp.json."
  fi
else
  echo "No DXRating data: kept the old data/jp.json."
fi
