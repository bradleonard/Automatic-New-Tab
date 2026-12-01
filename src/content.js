// Intercepts link clicks (and optionally form submits) in top-level pages and
// sends them to a new tab, according to the options the user picked.
(() => {
  let s = { ...NTL_DEFAULTS };
  browser.storage.sync.get(NTL_DEFAULTS).then((v) => { s = v; });
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    for (const [k, { newValue }] of Object.entries(changes)) {
      s[k] = newValue ?? NTL_DEFAULTS[k];
    }
  });

  const stripWww = (h) => h.replace(/^www\./, "");

  function findLink(event) {
    for (const node of event.composedPath()) {
      if (
        node instanceof HTMLElement &&
        (node.localName === "a" || node.localName === "area") &&
        node.hasAttribute("href")
      ) {
        return node;
      }
    }
    return null;
  }

  window.addEventListener(
    "click",
    (e) => {
      if (!ntlActiveOn(location.hostname, s)) return;
      // Middle-click and Ctrl/Shift/Alt/Cmd clicks keep Firefox's own behavior.
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

      const a = findLink(e);
      if (!a || a.hasAttribute("download")) return;

      const raw = a.getAttribute("href").trim();
      if (!raw || raw.startsWith("#")) return; // in-page anchors, JS "buttons"

      const target = (a.getAttribute("target") || "").toLowerCase();
      const isBlank = target === "_blank";
      // Named frame targets (old framesets) keep working.
      if (target && !isBlank && !["_self", "_top", "_parent"].includes(target)) return;

      let url;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (url.protocol !== "http:" && url.protocol !== "https:") return; // mailto:, tel:, etc.

      // Same page, different #fragment -> just scroll.
      if (
        url.hash &&
        url.origin === location.origin &&
        url.pathname === location.pathname &&
        url.search === location.search
      ) return;

      if (isBlank) {
        if (!s.blankTarget) return; // let Firefox handle it as usual
      } else {
        const same = stripWww(url.hostname) === stripWww(location.hostname);
        if (same ? !s.sameSite : !s.crossSite) return;
      }

      // Stop the page and its scripts (SPA routers) from navigating this tab.
      e.preventDefault();
      e.stopImmediatePropagation();
      browser.runtime.sendMessage({ type: "open-tab", url: url.href });
    },
    true // capture phase: runs before the site's own handlers
  );

  window.addEventListener(
    "submit",
    (e) => {
      if (!s.forms || !ntlActiveOn(location.hostname, s)) return;
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      const target = (
        e.submitter?.getAttribute("formtarget") || form.getAttribute("target") || ""
      ).toLowerCase();
      if (target && target !== "_self") return;
      // Firefox opens this in a new tab; focus follows the
      // browser.tabs.loadDivertedInBackground pref (false = switch to it).
      form.target = "_blank";
    },
    true
  );
})();
