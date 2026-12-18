"use strict";

const switches = document.querySelectorAll("input[type=checkbox]"); // id = setting
const exceptions = document.getElementById("exceptions");
const site = document.getElementById("site");
const error = document.getElementById("error");
const list = document.getElementById("excluded");
const t = (...args) => browser.i18n.getMessage(...args); // needs its "this" in Safari
let excluded = [];

document.title = `${t("name")} – ${t("settingsTitle")}`;
document.documentElement.lang = browser.i18n.getUILanguage();
document.getElementById("version").textContent = `Version ${browser.runtime.getManifest().version}`;
for (const el of document.querySelectorAll("[data-i18n]")) {
  el.textContent = t(el.dataset.i18n);
}

// Accepts "www.example.com" as well as a complete pasted address.
function toHost(line) {
  try {
    const url = new URL(/^https?:\/\//i.test(line) ? line : "https://" + line);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function saveExcluded(sites) {
  excluded = sites;
  return browser.storage.local.set({ excluded: sites });
}

function createRow(host) {
  const SVG = "http://www.w3.org/2000/svg";
  const row = document.createElement("li");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.title = t("remove", [host]);
  remove.setAttribute("aria-label", remove.title);
  const icon = document.createElementNS(SVG, "svg");
  icon.setAttribute("viewBox", "0 0 16 16");
  const cross = document.createElementNS(SVG, "path");
  cross.setAttribute("d", "M4 4l8 8M12 4l-8 8");
  cross.setAttribute("stroke", "currentColor");
  cross.setAttribute("stroke-width", "1.5");
  cross.setAttribute("stroke-linecap", "round");
  icon.append(cross);
  remove.append(icon);
  remove.addEventListener("click", () => {
    saveExcluded(excluded.filter((other) => other !== host));
    site.focus();
  });
  row.append(host, remove);
  return row;
}

for (const box of switches) {
  box.addEventListener("change", () => browser.storage.local.set({ [box.id]: box.checked }));
}

site.addEventListener("input", () => { error.textContent = ""; });
document.getElementById("add").addEventListener("submit", (event) => {
  event.preventDefault();
  const host = toHost(site.value.trim());
  if (!host.includes(".") && host !== "localhost") {
    error.textContent = t("invalidSite");
    return;
  }
  if (!excluded.includes(host)) saveExcluded([...excluded, host].sort());
  site.value = "";
  error.textContent = "";
});

watchSettings((settings) => {
  for (const box of switches) box.checked = settings[box.id];
  exceptions.disabled = !settings.auto;
  excluded = settings.excluded;
  list.replaceChildren(...excluded.map(createRow));
});

browser.commands.getAll().then((commands) => {
  const shortcut = commands.find(({ name }) => name === "_execute_action")?.shortcut;
  if (!shortcut) return;
  const symbols = { Alt: "⌥", Command: "⌘", Ctrl: "⌃", MacCtrl: "⌃", Shift: "⇧" };
  document.getElementById("shortcut").textContent =
    shortcut.split("+").map((key) => symbols[key] ?? key).join("");
  document.getElementById("shortcutRow").hidden = false;
});

const updateStatus = document.getElementById("updateStatus");
const updateButton = document.getElementById("updateButton");
let newVersion = "";

async function showUpdate() {
  newVersion = await availableUpdate();
  const { lastCheck } = await browser.storage.local.get({ lastCheck: 0 });
  updateStatus.textContent = newVersion ? t("updateAvailable", [newVersion])
    : lastCheck ? t("upToDate") : t("notChecked");
  updateButton.textContent = newVersion ? t("download") : t("checkNow");
  document.getElementById("updateSteps").hidden = !newVersion;
}

updateButton.addEventListener("click", async () => {
  if (newVersion) {
    browser.tabs.create({ url: DOWNLOAD });
    return;
  }
  updateButton.disabled = true;
  try {
    await checkForUpdate();
    await showUpdate();
  } catch (problem) {
    console.error("Update check failed: " + problem);
    updateStatus.textContent = t("checkFailed");
  }
  updateButton.disabled = false;
});

browser.storage.onChanged.addListener((changes) => {
  if ("latestVersion" in changes) showUpdate();
});
showUpdate();
