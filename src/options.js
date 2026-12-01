const { version } = browser.runtime.getManifest();
document.getElementById("version").textContent = "v" + version;
document.getElementById("version2").textContent = "v" + version;

const boxes = ["enabled", "sameSite", "crossSite", "blankTarget", "forms", "focus", "adjacent", "urlbar", "searchbar", "bookmarks"];
const sitesEl = document.getElementById("sites");
const savedEl = document.getElementById("saved");
let timer;

function flashSaved() {
  savedEl.style.visibility = "visible";
  clearTimeout(timer);
  timer = setTimeout(() => (savedEl.style.visibility = "hidden"), 1200);
}

function parseSites(text) {
  return [...new Set(
    text.split(/\s+/)
      .map((l) => l.trim().toLowerCase()
        .replace(/^[a-z]+:\/\//, "")  // allow pasting full URLs
        .replace(/[\/:].*$/, "")
        .replace(/^www\./, ""))
      .filter(Boolean)
  )];
}

async function load() {
  const s = await browser.storage.sync.get(NTL_DEFAULTS);
  boxes.forEach((id) => (document.getElementById(id).checked = s[id]));
  document.querySelector(`input[name=mode][value=${s.mode}]`).checked = true;
  if (document.activeElement !== sitesEl) sitesEl.value = s.sites.join("\n");
}

boxes.forEach((id) =>
  document.getElementById(id).addEventListener("change", async (e) => {
    await browser.storage.sync.set({ [id]: e.target.checked });
    flashSaved();
  })
);
document.querySelectorAll("input[name=mode]").forEach((r) =>
  r.addEventListener("change", async (e) => {
    await browser.storage.sync.set({ mode: e.target.value });
    flashSaved();
  })
);
sitesEl.addEventListener("change", async () => {
  const sites = parseSites(sitesEl.value);
  sitesEl.value = sites.join("\n");
  await browser.storage.sync.set({ sites });
  flashSaved();
});

browser.storage.onChanged.addListener((_, area) => area === "sync" && load());
load();
