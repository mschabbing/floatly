"use strict";

// Runs inside every frame of the page. With apply=false it only rates the
// frame's best video; with apply=true it switches that video's mode.
async function pipInFrame(apply, label) {
  const PIP = "picture-in-picture";

  // Players often hide their <video> in (open) shadow roots.
  const videos = [];
  (function collect(root) {
    videos.push(...root.querySelectorAll("video"));
    for (const el of root.querySelectorAll("*")) {
      if (el.shadowRoot) collect(el.shadowRoot);
    }
  })(document);

  function rate(video) {
    if (video.webkitPresentationMode === PIP) return Infinity;
    if (video.readyState === 0) return 0; // nothing loaded, cannot be shown
    const r = video.getBoundingClientRect();
    const width = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    const height = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const visible = Math.max(width, 0) * Math.max(height, 0);
    // Playing beats paused, then visible size, then size when scrolled away.
    return (video.paused ? 0 : 1e9) + visible + (r.width * r.height) / 1e4;
  }

  let best = null;
  let score = 0;
  for (const video of videos) {
    const s = rate(video);
    if (s > score) [best, score] = [video, s];
  }

  if (apply && best) {
    best.disablePictureInPicture = false; // some sites forbid it
    const active = best.webkitPresentationMode === PIP;
    best.webkitSetPresentationMode(active ? "inline" : PIP);
    if (!active) {
      // Safari silently ignores the call if it wants a gesture in the page.
      const started = await new Promise((resolve) => {
        best.addEventListener("webkitpresentationmodechanged", () => resolve(true), { once: true });
        setTimeout(() => resolve(best.webkitPresentationMode === PIP), 400);
      });
      if (!started) offerButton(best);
    }
  }

  // Puts a button on the video; clicking it is the gesture Safari asks for.
  function offerButton(video) {
    const id = "pip-extension-offer";
    document.getElementById(id)?.remove();
    const r = video.getBoundingClientRect();
    const button = document.createElement("button");
    button.id = id;
    button.style.cssText =
      "all:initial;position:fixed;z-index:2147483647;transform:translate(-50%,-50%);" +
      `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;` +
      "display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:12px;" +
      "background:rgba(28,28,30,.82);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);" +
      "border:1px solid rgba(255,255,255,.18);color:#fff;white-space:nowrap;cursor:pointer;" +
      "font:500 14px -apple-system,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.35)";
    // Built node by node because some sites forbid innerHTML.
    const SVG = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(SVG, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("width", "22");
    icon.setAttribute("height", "22");
    const screen = document.createElementNS(SVG, "path");
    screen.setAttribute("d", "M9 17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2");
    screen.style.cssText = "fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round";
    const floating = document.createElementNS(SVG, "path");
    floating.setAttribute("d", "M13.5 12h6a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-6a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z");
    floating.style.cssText = "fill:#ff9a1f";
    icon.append(screen, floating);
    button.append(icon, label);
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      button.remove();
      video.webkitSetPresentationMode(PIP);
    });
    (document.fullscreenElement ?? document.documentElement).append(button);
    setTimeout(() => button.remove(), 8000);
  }
  // Infinity does not survive JSON serialisation.
  return Math.min(score, Number.MAX_SAFE_INTEGER);
}

async function togglePip(tabId) {
  const results = await browser.scripting.executeScript({
    target: { tabId, allFrames: true },
    func: pipInFrame,
    args: [false],
  });

  let winner = null;
  for (const r of results) {
    if (r?.result > (winner?.result ?? 0)) winner = r;
  }
  if (!winner) return false;

  await browser.scripting.executeScript({
    target: { tabId, frameIds: [winner.frameId] },
    func: pipInFrame,
    args: [true, browser.i18n.getMessage("start")],
  });
  return true;
}

async function showNoVideo(tabId) {
  await browser.action.setBadgeText({ tabId, text: "\u2013" });
  await browser.action.setTitle({ tabId, title: browser.i18n.getMessage("noVideo") });
  setTimeout(() => {
    browser.action.setBadgeText({ tabId, text: "" });
    browser.action.setTitle({ tabId, title: browser.i18n.getMessage("toggle") });
  }, 2000);
}

// Fired by the toolbar button and by the keyboard shortcut (_execute_action).
browser.action.onClicked.addListener(async (tab) => {
  let found = false;
  try {
    found = await togglePip(tab.id);
  } catch (error) {
    console.error("Picture in Picture failed: " + error); // e.g. no site access
  }
  if (!found) {
    showNoVideo(tab.id).catch((error) => console.error("Badge failed: " + error));
  }
});

// Right-click menu of the toolbar button.
const SWITCHES = { auto: "autoLabel", youtubeButton: "youtubeLabel" };

async function buildMenu() {
  const settings = await browser.storage.local.get(DEFAULTS);
  await browser.menus.removeAll(); // Safari may keep items between launches
  for (const [id, label] of Object.entries(SWITCHES)) {
    browser.menus.create({
      id,
      type: "checkbox",
      checked: settings[id],
      title: browser.i18n.getMessage(label),
      contexts: ["action"],
    });
  }
  browser.menus.create({
    id: "update",
    title: browser.i18n.getMessage("updateTitle"),
    visible: false,
    contexts: ["action"],
  });
  browser.menus.create({
    id: "options",
    title: browser.i18n.getMessage("openSettings"),
    contexts: ["action"],
  });
}

browser.menus.onClicked.addListener(async ({ menuItemId }) => {
  if (menuItemId === "options") {
    await browser.runtime.openOptionsPage();
  } else if (menuItemId === "update") {
    await browser.tabs.create({ url: DOWNLOAD });
  } else if (menuItemId in SWITCHES) {
    const settings = await browser.storage.local.get(DEFAULTS);
    await browser.storage.local.set({ [menuItemId]: !settings[menuItemId] });
  }
});

async function showUpdate(settings) {
  const version = settings.updateCheck ? await availableUpdate() : "";
  browser.action.setBadgeText({ text: version ? "1" : "" });
  browser.menus.update("update", {
    visible: version !== "",
    title: browser.i18n.getMessage("updateAvailable", [version]),
  });
}

// Runs whenever Safari starts this script, but asks GitHub once a day at most.
async function dailyCheck() {
  const { updateCheck, lastCheck } = await browser.storage.local.get({ ...DEFAULTS, lastCheck: 0 });
  if (updateCheck && Date.now() - lastCheck > 24 * 60 * 60 * 1000) await checkForUpdate();
}

browser.action.setBadgeBackgroundColor({ color: "#c74a05" });
buildMenu()
  .then(() => watchSettings((settings) => {
    for (const id of Object.keys(SWITCHES)) browser.menus.update(id, { checked: settings[id] });
    return showUpdate(settings);
  }))
  .catch((error) => console.error("Menu failed: " + error));
dailyCheck().catch((error) => console.error("Update check failed: " + error)); // e.g. offline
