#!/bin/zsh
# Baut die App signiert und installiert sie nach /Applications.
#   ./install.sh          bauen und installieren
#   ./install.sh --build  nur bauen (weitere Angaben gehen an xcodebuild)
set -euo pipefail
cd "${0:A:h}"
out="${BUILD_DIR:-$PWD/build}"
app="$out/Build/Products/Release/Floatly.app"

# Team-ID aus dem Zertifikat lesen. Bei mehreren wählt SIGN_CERT eines aus,
# z. B. SIGN_CERT="Apple Development: name@example.com"
team=$(security find-certificate -c "${SIGN_CERT:-Apple Development}" -p | openssl x509 -noout -subject -nameopt multiline \
  | awk -F' = ' '/organizationalUnitName/ { print $2; exit }')
[[ -n "$team" ]] || { echo "Kein Apple-Development-Zertifikat gefunden (Xcode > Einstellungen > Accounts)."; exit 1 }

xcodebuild -quiet -project "Floatly/Floatly.xcodeproj" -scheme "Floatly" \
  -configuration Release -derivedDataPath "$out" DEVELOPMENT_TEAM="$team" "${@:2}" build
# Das Xcode-Projekt listet jede Datei einzeln auf; neue Dateien fehlen sonst unbemerkt.
diff -r Extension "$app/Contents/PlugIns/Floatly Extension.appex/Contents/Resources"
codesign --verify --deep --strict "$app"
# Sonst zeigt Safari die Kopie im Build-Ordner als zweite Erweiterung an.
lsregister=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister
pluginkit -r "$app/Contents/PlugIns/Floatly Extension.appex" || true
"$lsregister" -u "$app" || true
echo "Gebaut: $app"
[[ "${1:-}" == "--build" ]] && exit 0

ditto "$app" "/Applications/Floatly.app"
open "/Applications/Floatly.app"
echo "Installiert. Jetzt in Safari > Einstellungen > Erweiterungen aktivieren."
