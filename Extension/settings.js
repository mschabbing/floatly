"use strict";

// Shared by the content scripts, the background script and the options page.
const DEFAULTS = { auto: true, youtubeButton: true, updateCheck: true, excluded: [] };

// Calls back with the current settings now and after every change.
function watchSettings(callback) {
  const load = () =>
    browser.storage.local.get(DEFAULTS).then(callback)
      .catch((error) => console.error("Settings failed: " + error));
  browser.storage.onChanged.addListener(load);
  return load();
}
