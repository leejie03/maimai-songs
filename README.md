# maitools

maimai DX tools: a searchable list of every chart and its levels, and a DX rating calculator.
https://leejie03.github.io/maitools/

- Song data comes from SEGA's official Japanese song list. Utage charts are left out.
- "CN" shows whether a chart is on the Chinese server, based on the diving-fish song list.
- Each level shows its internal level underneath (e.g. 14+ → 14.8), taken from diving-fish where the CN level matches JP's. It is left blank when it isn't known.
- The level range filter shows charts that have one difficulty in each range. With a mouse, levels are picked from dropdowns you can type into (Combobox); on touch screens, on wheels (Popover, Listbox and `bindScrollPicker`). Both are built with [ui-sdk](https://ui-sdk.dev).
- Search matches titles, artists and SEGA's sort reading, also in romaji or kana (`hanato`, `tizyou` = `chijou`). Artists match in romaji too (`kameria` finds かめりあ and Camellia).
- Cover images load from SEGA's maimai DX NET site (they are not stored in this repo).
- Bookmarks, level selections and the CN filter are saved in your browser. Bookmarks mode shows every bookmark; ones outside the level ranges show without range dots.
- `rating.html` (the bar-chart icon under each song's star) shows the DX rating each rank (AAA to SSS+) gives on a chart: internal level × achievement × rank factor, rounded down. Internal levels come from diving-fish, and are only used where the CN level matches JP's. Other charts show the range their shown level allows.
  Pick a difficulty to see its curve (rating against achievement, animated when switching) and its value at each rank. A second card works the other way round: enter a target rating to see the lowest achievement each internal level needs for it, and the lowest level at each rank. Choosing a song starts it at what that chart gives at 97%. The page also explains the formula at the bottom (math drawn with [KaTeX](https://katex.org), loaded only when that part is scrolled to).

`shared.js` and `shared.css` hold the code and styles both pages use.

A GitHub Actions workflow (`.github/workflows/update-data.yml`) downloads both lists into `data/` every day.

To preview locally: `python3 -m http.server`, then open http://localhost:8000.
