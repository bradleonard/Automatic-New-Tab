# Automatic New Tab: addons.mozilla.org listing

Paste each section into the matching field in the Developer Hub ("Describe Add-on" step).

---

## Name
Automatic New Tab

## Add-on URL (slug)
automatic-new-tab

## Summary  (limit 250 characters; this one is about 200)
Never lose your place again. Links, address-bar entries, searches and bookmarks open in a fresh tab and take you straight to it. Pick which links get the treatment and which sites are left alone.

## Categories
Tabs (primary), Other

## Tags (optional)
tabs, new tab, links, productivity, tab management

---

## Description

Clicking a link shouldn't throw away the page you were reading. **Automatic New Tab** sends every link to a new tab and switches you to it, so your original page stays exactly where you left it.

*In the tradition of Tab-Mix-Plus* — it brings back a favorite feature of the classic tab add-ons in a lightweight, modern extension.

**What opens in a new tab (each one can be turned on or off)**
- Links to other pages on the same site
- Links to other websites
- Links that already open in a new tab (so they get focus too)
- Form submissions such as site searches and filters (off by default)
- URLs and searches typed in the address bar
- Searches from the search bar
- Bookmarks

**Your rules, site by site**
- Use it everywhere *except* the sites you list, or *only* on the sites you list
- Click the toolbar button to switch the current site on or off
- Right-click the toolbar button to add the current site to your list, turn the whole extension on or off, or open Options
- An "OFF" badge shows when the current site is excluded

**Stays out of your way**
- Ctrl-click, Shift-click and middle-click work just like normal
- Links that jump within a page, email links and downloads are left alone
- New tabs open right next to the current one (optional), in the same container or private window
- Turning off an option, or the extension, puts Firefox's own settings back the way they were

**Privacy**
Automatic New Tab collects no data and makes no network requests. Your settings are stored in Firefox and sync between your devices only if you use Firefox Sync.

**Tip:** on web apps that use links as buttons (some email clients or dashboards), add the site to your exceptions list with one right-click.

Built by Brad Leonard. *Not affiliated with Tab Mix Plus or Mozilla.*

---

## Privacy policy
Not required: the extension collects and transmits no data. The manifest declares this (data_collection_permissions: none).

## License
Your choice. MIT or MPL-2.0 are common for small extensions.

## Support email / website
Optional, but reviewers and users like having one. A GitHub repository works well for both.

---

## Notes to reviewer (optional field on the upload step)
No build step or minification; the uploaded files are the source.
- content.js intercepts left-clicks on http(s) links in the capture phase and asks the background script to open them with tabs.create. Modifier clicks, in-page #anchors, downloads and non-http links are skipped.
- browserSettings is used only to toggle openUrlbarResultsInNewTabs, openSearchResultsInNewTabs and openBookmarksInNewTabs, and is cleared when the user turns an option off.
- cookies permission is used only so new tabs keep the opener tab's cookieStoreId (containers / private windows).
- No remote code, no network requests, no data collection.

---

## Screenshots (optional, recommended)
Recommended size 1280×800. Good choices:
1. The Options page (right-click the toolbar icon → Options…)
2. The toolbar right-click menu showing "Add example.com to the 'Except for' list"
