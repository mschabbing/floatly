# Floatly

[English](README.md) · Deutsch

**Bild in Bild für Safari auf dem Mac.**

### [⬇ Floatly herunterladen](https://github.com/mschabbing/floatly/releases/latest/download/Floatly.dmg)

Für macOS 14 oder neuer mit Safari 17.5, Apple- und Intel-Macs.

1. DMG öffnen und Floatly in den Ordner „Programme“ ziehen.
2. Floatly öffnen. Blockiert macOS das, unter Systemeinstellungen › Datenschutz & Sicherheit auf „Dennoch öffnen“ klicken.
3. In Safari unter Einstellungen › Erweiterungen „Floatly“ aktivieren.

## Funktionen

Spielt Videos aus Webseiten in einem schwebenden Fenster ab.

- **Symbolleiste:** Klick auf das Symbol schaltet das Video der Seite um. Bei mehreren Videos gewinnt das laufende, dann das größte sichtbare.
- **YouTube:** eigener Knopf in der Steuerleiste des Players.
- **Automatisch:** Läuft ein Video mit Ton, schwebt es beim Tabwechsel weiter und springt bei der Rückkehr in die Seite zurück. Ausnahmen für einzelne Websites sind möglich.
- **Einstellungen:** Rechtsklick auf das Symbol in der Symbolleiste. Dort lassen sich der automatische Start und der YouTube-Knopf abschalten.
- **Tastenkürzel:** ⌥P
- **Sprachen:** Deutsch und Englisch

## Selbst bauen

Benötigt macOS 14, Safari 17.5, Xcode und ein kostenloses „Apple Development“-Zertifikat (Xcode › Einstellungen › Accounts).

```bash
./install.sh
```

Danach in Safari unter Einstellungen › Erweiterungen „Floatly“ aktivieren und den Zugriff auf Websites erlauben.

## Für andere Macs

```bash
./make-dmg.sh
```

Erzeugt ein DMG für Apple- und Intel-Macs im Ordner `dist/`. Ohne Developer-ID-Zertifikat und Beglaubigung durch Apple blockiert macOS auf fremden Rechnern das erste Öffnen; Näheres steht im Kopf des Skripts.

## Gut zu wissen

Safari erlaubt Bild in Bild erst nach einer Aktion auf der Seite selbst. Hast du dort noch nichts angeklickt, erscheint auf dem Video der Knopf „Bild in Bild starten“.

Die Erweiterung braucht Zugriff auf die Websites, um deren Videos zu finden. Sie überträgt nichts. Gespeichert werden nur deine Einstellungen, und zwar lokal auf dem Mac.

## Aufbau

- `Extension/` – die Erweiterung: `background.js` (Symbol, Menü und Kürzel), `unlock.js` (hebt Safaris Sperre beim ersten Klick auf), `autopip.js` (Start beim Tabwechsel), `youtube.js` (Player-Knopf), `options.html`/`options.js` (Einstellungsseite), `settings.js` (gemeinsame Vorgaben)
- `Floatly/` – Xcode-Projekt der App, die Safari als Hülle braucht
- `tools/make-icons.swift` – zeichnet die Symbole
