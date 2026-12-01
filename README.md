<p align="center"><img src="assets/icon-128.png" width="96" alt="Automatic New Tab logo"></p>

<h1 align="center">Automatic New Tab</h1>
<p align="center"><em>In the tradition of Tab-Mix-Plus</em></p>

A Firefox extension that opens links, address-bar entries, searches and bookmarks in a new tab and switches you to it, so the page you were on stays put.

## Features

- **Choose which links open in a new tab:** same-site links, links to other sites, `target="_blank"` links, and (optionally) form submissions
- **Address bar, search bar and bookmarks** open in new tabs too (uses Firefox's built-in settings, restored when turned off)
- **Per-site control:** run everywhere *except* listed sites, or *only* on listed sites
- **Toolbar button:** click to toggle the current site; right-click for Options, an Enabled switch, and "Add this site to the list"
- Ctrl/Shift/middle-clicks, in-page `#` links, `mailto:` links and downloads behave normally
- New tabs open next to the current one, in the same container or private window
- No data collection, no network requests

## Install

- **Firefox Add-ons:** _link coming once the listing is approved_
- **From source (temporary):** open `about:debugging` → *This Firefox* → *Load Temporary Add-on…* → choose `src/manifest.json`

Requires Firefox 140 or later.

## Project layout

```
src/      the extension itself (what gets zipped and uploaded)
assets/   logo source (SVG) and 128px listing icon
docs/     addons.mozilla.org listing text
```

## Building a release

There is no build step. Zip the **contents** of `src/` (not the folder itself) and upload it to addons.mozilla.org. Bump `version` in `src/manifest.json` first.

Windows PowerShell, from the repository folder:

```powershell
Compress-Archive -Path src\* -DestinationPath automatic-new-tab.zip -Force
```

## License

[MIT](LICENSE) © 2026 Brad Leonard

*Not affiliated with Tab Mix Plus or Mozilla.*
