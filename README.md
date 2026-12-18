# Floatly

English · [Deutsch](README.de.md)

**Picture in Picture for Safari on the Mac.**

### [⬇ Download Floatly](https://github.com/mschabbing/floatly/releases/latest/download/Floatly.dmg)

For macOS 14 or later with Safari 17.5, on Apple silicon and Intel Macs.

1. Open the DMG and drag Floatly to the Applications folder.
2. Open Floatly. If macOS blocks it, go to System Settings › Privacy & Security and click “Open Anyway”.
3. In Safari, turn on “Floatly” under Settings › Extensions.

## Features

Plays web videos in a floating window.

- **Toolbar:** Click the icon to toggle the page's video. If there are several, the one playing wins, then the largest visible one.
- **YouTube:** A button of its own in the player's control bar.
- **Automatic:** A video playing with sound keeps floating when you switch tabs and returns to the page when you come back. You can exclude individual websites.
- **Settings:** Right-click the toolbar icon. You can turn off the automatic start and the YouTube button there.
- **Keyboard shortcut:** ⌥P
- **Languages:** English and German

## Build it yourself

Requires macOS 14, Safari 17.5, Xcode and a free “Apple Development” certificate (Xcode › Settings › Accounts).

```bash
./install.sh
```

Then turn on “Floatly” in Safari under Settings › Extensions and allow access to websites.

## For other Macs

```bash
./make-dmg.sh
```

Creates a DMG for Apple silicon and Intel Macs in `dist/`. Without a Developer ID certificate and notarization by Apple, macOS blocks the first launch on other Macs; see the top of the script for details.

## Good to know

Safari only allows Picture in Picture after you have interacted with the page itself. If you have not clicked anything there yet, a “Start Picture in Picture” button appears on the video.

The extension needs access to websites to find their videos. It transmits nothing. Only your settings are stored, locally on your Mac.

## Structure

- `Extension/` – the extension: `background.js` (icon, menu and shortcut), `unlock.js` (lifts Safari's restriction on the first click), `autopip.js` (start when switching tabs), `youtube.js` (player button), `options.html`/`options.js` (settings page), `settings.js` (shared defaults)
- `Floatly/` – Xcode project of the app Safari needs as a container
- `tools/make-icons.swift` – draws the icons
