"""Build data/jp.json: internal levels (譜面定数) for the JP version.

Usage: python3 scripts/jp_levels.py DXDATA [ZETARAKU] [CN] > data/jp.json

DXDATA is DXRating's dxdata (https://miruku.dxrating.net/api/v1/dxdata), the main source.
DXRating fills a level it doesn't know with the lowest value that level allows (13 -> 13.0),
without marking it. So a value at that lowest point is kept only when another source agrees:
zetaraku's arcade-songs data (internalLevel is empty when unknown) or diving-fish (CN), at the
same level.

Output: {"songs": [[title, artist, "DX" | "STD", [[level, value | null] x 5]], ...]}, one
entry per chart type, difficulties basic to re:master. The level is the JP level the value
belongs to, so the pages can drop a value once SEGA changes the level.
"""

import json
import re
import sys
import unicodedata

DIFFS = ['basic', 'advanced', 'expert', 'master', 'remaster']
TYPES = {'dx': 'DX', 'std': 'STD'}
CN_TYPES = {'dx': 'DX', 'std': 'SD'}


def key(s):
    return unicodedata.normalize('NFKC', s).strip().lower()


def floor_of(level):
    """The lowest internal level a shown level allows: 13 -> 13.0, 13+ -> 13.6."""
    return int(level.rstrip('+')) + (0.6 if level.endswith('+') else 0)


def fits(level, value):
    low = floor_of(level)
    if low >= 15:
        high = 15
    elif level.endswith('+') or low < 7:
        high = int(low) + 0.9
    else:
        high = low + 0.5
    return low - 1e-9 <= value <= high + 1e-9


def load(path):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def main():
    dx = load(sys.argv[1])
    if not dx or not dx.get('songs'):
        sys.exit('No DXRating data.')
    zeta = load(sys.argv[2]) if len(sys.argv) > 2 else None
    cn = load(sys.argv[3]) if len(sys.argv) > 3 else None

    # Values the other sources confirm: (title, type, difficulty) -> {value, ...}
    confirmed = {}
    for song in (zeta or {}).get('songs', []):
        for sheet in song.get('sheets', []):
            if sheet.get('internalLevel') and sheet.get('type') in TYPES:
                k = (key(song['title']), sheet['type'], sheet.get('difficulty'))
                confirmed.setdefault(k, set()).add(round(float(sheet['internalLevel']), 1))
    for song in cn or []:
        t = next((t for t, c in CN_TYPES.items() if c == song.get('type')), None)
        for d, level, value in zip(DIFFS, song.get('level', []), song.get('ds', [])):
            if t and value:
                confirmed.setdefault((key(song['title']), t, d), set()).add(round(value, 1))

    out = []
    for song in dx['songs']:
        for t, label in TYPES.items():
            sheets = {s['difficulty']: s for s in song.get('sheets', []) if s.get('type') == t}
            if not sheets or not any('jp' in s.get('serverIds', []) for s in sheets.values()):
                continue
            charts = []
            for d in DIFFS:
                s = sheets.get(d)
                level, value = (s or {}).get('level'), (s or {}).get('internalLevelValue')
                ok = level and re.fullmatch(r'\d+\+?', level) and isinstance(value, (int, float))
                if not ok or not fits(level, value):
                    charts.append([level or '', None])
                    continue
                value = round(value, 1)
                at_floor = abs(value - floor_of(level)) < 1e-9 and floor_of(level) < 15
                if at_floor and value not in confirmed.get((key(song['title']), t, d), ()):
                    value = None  # probably DXRating's stand-in for "unknown"
                charts.append([level, value])
            if any(v is not None for _, v in charts):
                out.append([song['title'], song.get('artist', ''), label, charts])

    json.dump({'source': 'DXRating (dxrating.net)', 'songs': out}, sys.stdout, ensure_ascii=False,
              separators=(',', ':'))


main()
