"use strict";

// Shared by the background script and the options page. Only asks GitHub for
// the number of the latest version; installing stays with the user.
const RELEASE = "https://api.github.com/repos/mschabbing/floatly/releases/latest";
const DOWNLOAD = "https://github.com/mschabbing/floatly/releases/latest/download/Floatly.dmg";

function isNewer(version, than) {
  const a = version.split(".").map(Number);
  const b = than.split(".").map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return false;
}

async function checkForUpdate() {
  const response = await fetch(RELEASE, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("GitHub answered " + response.status);
  const version = /^v?(\d+(?:\.\d+)*)$/.exec((await response.json()).tag_name)?.[1];
  if (!version) throw new Error("Unknown version format");
  await browser.storage.local.set({ latestVersion: version, lastCheck: Date.now() });
}

// The newer version found by the last check, or "".
async function availableUpdate() {
  const { latestVersion } = await browser.storage.local.get({ latestVersion: "" });
  return latestVersion && isNewer(latestVersion, browser.runtime.getManifest().version) ? latestVersion : "";
}
