function hostOf(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.hostname : null;
  } catch {
    return null;
  }
}

const getSettings = () => browser.storage.sync.get(NTL_DEFAULTS);

browser.runtime.onMessage.addListener(async (msg, sender) => {
  if (msg?.type !== "open-tab" || !sender.tab) return;
  const s = await getSettings();
  const t = sender.tab;
  const props = {
    url: msg.url,
    active: s.focus,
    windowId: t.windowId,
    openerTabId: t.id,
    cookieStoreId: t.cookieStoreId // stay in the same container / private window
  };
  if (s.adjacent) props.index = t.index + 1;
  await browser.tabs.create(props);
});

// Toolbar button: add/remove the current site from the list.
async function toggleSite(tab) {
  const host = hostOf(tab?.url || "");
  if (!host) return;
  const s = await getSettings();
  const hits = ntlSiteListed(host, s.sites);
  const sites = hits.length
    ? s.sites.filter((d) => !hits.includes(d))
    : [...s.sites, host.replace(/^www\./, "")];
  await browser.storage.sync.set({ sites });
}
browser.browserAction.onClicked.addListener(toggleSite);

async function updateBadge(tab) {
  if (!tab?.id) return;
  const s = await getSettings();
  const host = hostOf(tab.url || "");
  const on = ntlActiveOn(host, s);
  let title;
  if (!s.enabled) title = "Automatic New Tab: turned off (see options)";
  else if (!host) title = "Automatic New Tab: not active on this page";
  else title = `Automatic New Tab: ${on ? "ON" : "OFF"} for ${host} (click to toggle)`;
  browser.browserAction.setBadgeText({ tabId: tab.id, text: host && !on ? "OFF" : "" });
  browser.browserAction.setTitle({ tabId: tab.id, title });
}

async function updateAllBadges() {
  (await browser.tabs.query({})).forEach(updateBadge);
}

browser.browserAction.setBadgeBackgroundColor({ color: "#8a8a8a" });
browser.tabs.onActivated.addListener(({ tabId }) => browser.tabs.get(tabId).then(updateBadge));
browser.tabs.onUpdated.addListener((id, info, tab) => {
  if (info.url || info.status === "complete") updateBadge(tab);
});
browser.storage.onChanged.addListener((_, area) => {
  if (area === "sync") updateAllBadges();
});
updateAllBadges();

// Address bar / search bar / bookmarks use Firefox's own settings, which an
// extension is allowed to control. Unchecking (or disabling) restores
// whatever Firefox had before.
const BROWSER_SETTINGS = {
  urlbar: "openUrlbarResultsInNewTabs",
  searchbar: "openSearchResultsInNewTabs",
  bookmarks: "openBookmarksInNewTabs"
};

async function applyBrowserSettings() {
  const s = await getSettings();
  for (const [opt, name] of Object.entries(BROWSER_SETTINGS)) {
    const setting = browser.browserSettings[name];
    if (!setting) continue; // not supported by this Firefox version
    try {
      if (s.enabled && s[opt]) await setting.set({ value: true });
      else await setting.clear({});
    } catch (err) {
      console.warn(`Automatic New Tab: could not change ${name}`, err);
    }
  }
}

browser.storage.onChanged.addListener((_, area) => {
  if (area === "sync") applyBrowserSettings();
});
applyBrowserSettings();

// Right-click menu on the toolbar icon.
browser.menus.create({ id: "ntl-options", title: "Options…", contexts: ["browser_action"] });
browser.menus.create({ id: "ntl-enabled", title: "Enabled", type: "checkbox", checked: true, contexts: ["browser_action"] });
browser.menus.create({ id: "ntl-site", title: "Add this site to the list", contexts: ["browser_action"] });

// Relabel the site item for whatever tab is open when the menu is shown.
browser.menus.onShown.addListener(async (info, tab) => {
  if (!info.contexts.includes("browser_action")) return;
  const host = hostOf(tab?.url || "");
  const s = await getSettings();
  const listName = s.mode === "include" ? "“Only on” list" : "“Except for” list";
  let title, enabled = true;
  if (!host) {
    title = "Add this site to the list (not available on this page)";
    enabled = false;
  } else {
    const shown = host.replace(/^www\./, "");
    title = ntlSiteListed(host, s.sites).length
      ? `Remove ${shown} from the ${listName}`
      : `Add ${shown} to the ${listName}`;
  }
  await browser.menus.update("ntl-site", { title, enabled });
  browser.menus.refresh();
});

async function syncMenu() {
  const { enabled } = await getSettings();
  browser.menus.update("ntl-enabled", { checked: enabled });
}

browser.menus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "ntl-options") browser.runtime.openOptionsPage();
  if (info.menuItemId === "ntl-enabled") browser.storage.sync.set({ enabled: info.checked });
  if (info.menuItemId === "ntl-site") toggleSite(tab);
});
browser.storage.onChanged.addListener((_, area) => {
  if (area === "sync") syncMenu();
});
syncMenu();
