# maitools

maimai DX tools: a searchable list of every chart and its levels, and a DX rating calculator.
https://leejie03.github.io/maitools/

- Song data comes from SEGA's official Japanese song list. Utage charts are left out.
- "CN" shows whether a chart is on the Chinese server, based on the diving-fish song list.
- Each level shows its internal level underneath (e.g. 14+ → 14.8). It is left blank when it isn't known.
- Internal levels come from [DXRating](https://dxrating.net) (JP): Data from DXRating (dxrating.net). DXRating fills unknown ones with the lowest value the level allows, so such a value is kept only when [arcade-songs](https://arcade-songs.zetaraku.dev/maimai/) or diving-fish agrees (`scripts/jp_levels.py` builds `data/jp.json`). Charts DXRating doesn't know use the diving-fish (CN) value where the CN level matches JP's.
- The level range filter shows charts that have one difficulty in each range. With a mouse, levels are picked from dropdowns you can type into (Combobox); on touch screens, on wheels (Popover, Listbox and `bindScrollPicker`). Both are built with [ui-sdk](https://ui-sdk.dev).
- Search matches titles, artists and SEGA's sort reading, also in romaji or kana (`hanato`, `tizyou` = `chijou`). Artists match in romaji too (`kameria` finds かめりあ and Camellia).
- Cover images load from SEGA's maimai DX NET site (they are not stored in this repo).
- Bookmarks, level selections and the CN filter are saved in your browser. Bookmarks mode shows every bookmark; ones outside the level ranges show without range dots.
- `rating.html` (the bar-chart icon under each song's star) shows the DX rating each rank (AAA to SSS+) gives on a chart: internal level × achievement × rank factor, rounded down. Charts without a known internal level show the range their shown level allows.
  Pick a difficulty to see its curve (rating against achievement, animated when switching) and its value at each rank. A second card works the other way round: enter a target rating to see the lowest achievement each internal level needs for it, and the lowest level at each rank. Choosing a song starts it at what that chart gives at 97%. The page also explains the formula at the bottom (math drawn with [KaTeX](https://katex.org), loaded only when that part is scrolled to).

`shared.js` and `shared.css` hold the code and styles both pages use.

A GitHub Actions workflow (`.github/workflows/update-data.yml`) downloads both lists into `data/` every day, and rebuilds `data/jp.json` from DXRating and arcade-songs. To update the data locally, run `sh scripts/update-data.sh` (the workflow runs the same script).

To preview locally: `python3 -m http.server`, then open http://localhost:8000.
