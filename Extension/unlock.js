"use strict";

// Safari only allows Picture in Picture after a user gesture inside the page;
// toolbar clicks and shortcuts do not count. Calling play() on an already
// playing video during a gesture lifts that restriction for the video without
// changing playback, so the toolbar button works afterwards.
(() => {
  const unlocked = new WeakSet();

  function unlock(event) {
    if (!event.isTrusted) return;
    // composedPath() also reaches players inside open shadow roots.
    const roots = new Set([document]);
    for (const node of event.composedPath()) {
      if (node instanceof ShadowRoot) roots.add(node);
    }
    for (const root of roots) {
      for (const video of root.querySelectorAll("video")) {
        if (video.paused || unlocked.has(video)) continue;
        unlocked.add(video);
        video.play().catch(() => unlocked.delete(video));
      }
    }
  }

  for (const type of ["mouseup", "keydown"]) {
    addEventListener(type, unlock, { capture: true, passive: true });
  }
})();
