"use strict";

// Moves the playing video to Picture in Picture when its tab is hidden and
// back into the page when the tab is shown again.
(() => {
  const PIP = "picture-in-picture";
  let settings = DEFAULTS;
  let mine = null; // the video we moved, never one the user moved

  watchSettings((current) => { settings = current; });

  // Embedded players follow the rule of the page they are embedded in.
  function isExcluded() {
    const top = [...(location.ancestorOrigins ?? [])].at(-1) ?? location.href;
    if (!URL.canParse(top)) return false; // sandboxed pages report "null"
    const host = new URL(top).hostname;
    return settings.excluded.some((site) => host === site || host.endsWith("." + site));
  }

  function collect(root, videos = []) {
    videos.push(...root.querySelectorAll("video"));
    for (const el of root.querySelectorAll("*")) {
      if (el.shadowRoot) collect(el.shadowRoot, videos);
    }
    return videos;
  }

  // Skips previews, decorative loops and silent adverts.
  function isWatched(video) {
    const r = video.getBoundingClientRect();
    return !video.paused && !video.ended && !video.muted && video.volume > 0 &&
      video.videoWidth > 0 && r.width >= 200 && r.height >= 110;
  }

  function onHidden() {
    if (!settings.auto || isExcluded()) return;
    const videos = collect(document);
    if (videos.some((v) => v.webkitPresentationMode === PIP)) return;
    const area = (v) => v.offsetWidth * v.offsetHeight;
    const [video] = videos.filter(isWatched).sort((a, b) => area(b) - area(a));
    if (!video) return;
    mine = video;
    video.addEventListener("webkitpresentationmodechanged", onModeChange);
    video.disablePictureInPicture = false;
    video.webkitSetPresentationMode(PIP);
  }

  function onModeChange(event) {
    if (event.target === mine && mine.webkitPresentationMode !== PIP) mine = null;
  }

  // Safari ignores the request while the window is still opening, so repeat it
  // until the video is back (onModeChange clears it) or the time is up.
  function bringBack(deadline) {
    if (!mine || document.hidden) return;
    if (Date.now() > deadline) {
      mine = null;
      return;
    }
    if (mine.webkitPresentationMode === PIP) mine.webkitSetPresentationMode("inline");
    setTimeout(bringBack, 200, deadline);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) onHidden();
    else bringBack(Date.now() + 3000);
  });
})();
