"use strict";

// Adds a Picture-in-Picture button to YouTube's own control bar.
(() => {
  const PIP = "picture-in-picture";
  const SVG = "http://www.w3.org/2000/svg";
  const CLASS = "pip-extension-button";

  // Built node by node because YouTube's Trusted Types policy blocks innerHTML.
  function createIcon() {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    const path = document.createElementNS(SVG, "path");
    path.setAttribute(
      "d",
      "M9 16H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2" +
        "M13.5 12h6a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-6a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    );
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#fff");
    path.setAttribute("stroke-width", "1.8");
    path.setAttribute("stroke-linecap", "round");
    svg.append(path);
    return svg;
  }

  function createButton(player) {
    const label = browser.i18n.getMessage("toggle");
    const button = document.createElement("button");
    button.className = `ytp-button ${CLASS}`;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.style.cssText =
      "display:inline-flex;align-items:center;justify-content:center;vertical-align:top;padding:0";
    button.append(createIcon());
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const video = player.querySelector("video");
      if (!video) return;
      video.disablePictureInPicture = false;
      const active = video.webkitPresentationMode === PIP;
      video.webkitSetPresentationMode(active ? "inline" : PIP);
    });
    return button;
  }

  let enabled = false; // until the settings are loaded

  function addButtons() {
    if (!enabled) return;
    for (const controls of document.querySelectorAll(".ytp-right-controls")) {
      if (controls.querySelector(`.${CLASS}`)) continue;
      const player = controls.closest(".html5-video-player");
      if (!player) continue;
      const anchor = controls.querySelector(".ytp-subtitles-button, .ytp-settings-button");
      if (anchor) anchor.before(createButton(player));
      else controls.prepend(createButton(player));
    }
  }

  // YouTube builds and rebuilds its player without page loads.
  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      addButtons();
    }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });

  watchSettings((settings) => {
    enabled = settings.youtubeButton;
    if (enabled) addButtons();
    else document.querySelectorAll(`.${CLASS}`).forEach((button) => button.remove());
  });
})();
