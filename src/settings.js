// Shared defaults (loaded by background, content script and options page).
var NTL_DEFAULTS = {
  enabled: true,
  mode: "exclude",      // "exclude": everywhere except listed sites; "include": only listed sites
  sites: [],            // domains (cover subdomains too)
  sameSite: true,       // links to other pages on the same site
  crossSite: true,      // links that go to a different site
  blankTarget: true,    // links that already ask for a new tab (target=_blank) -> force focus
  forms: false,         // form submissions (searches, logins, filters)
  focus: true,          // switch to the new tab
  adjacent: true,       // open new tab right next to the current one
  urlbar: true,         // URLs and searches typed in the address bar
  searchbar: true,      // the separate search box (if shown)
  bookmarks: true       // bookmarks
};

function ntlSiteListed(host, sites) {
  return sites.filter((d) => host === d || host.endsWith("." + d));
}

function ntlActiveOn(host, s) {
  if (!s.enabled || !host) return false;
  const listed = ntlSiteListed(host, s.sites).length > 0;
  return s.mode === "include" ? listed : !listed;
}
