#!/bin/zsh
# Baut dist/Floatly.dmg für Apple- und Intel-Macs.
# Der Name bleibt gleich, damit der Download-Link in der README immer passt.
#   ./make-dmg.sh
#   NOTARY_PROFILE=<name> ./make-dmg.sh    zusätzlich von Apple beglaubigen lassen
# Mit einem "Developer ID Application"-Zertifikat im Schlüsselbund wird damit
# signiert, sonst mit dem Entwicklungszertifikat (andere Macs warnen dann).
# Das Profil legt man einmalig an: xcrun notarytool store-credentials <name>
set -euo pipefail
cd "${0:A:h}"
out="$PWD/build/dmg"
app="$out/Build/Products/Release/Floatly.app"

settings=(-destination "generic/platform=macOS" "ARCHS=arm64 x86_64" ONLY_ACTIVE_ARCH=NO
  CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO # ohne Debug-Berechtigung
  DEPLOYMENT_POSTPROCESSING=YES STRIP_INSTALLED_PRODUCT=YES) # ohne Symbole mit lokalen Pfaden
identity=""
if security find-identity -v -p codesigning | grep -q "Developer ID Application"; then
  identity="Developer ID Application"
  settings+=(CODE_SIGN_STYLE=Manual "CODE_SIGN_IDENTITY=$identity" OTHER_CODE_SIGN_FLAGS=--timestamp)
elif [[ -n "${NOTARY_PROFILE:-}" ]]; then
  echo "Beglaubigen geht nur mit einem Developer-ID-Zertifikat."; exit 1
fi
BUILD_DIR="$out" ./install.sh --build "${settings[@]}"

dmg="$PWD/dist/Floatly.dmg"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
ditto "$app" "$stage/Floatly.app"
ln -s /Applications "$stage/Applications"
cp tools/dmg-de.txt "$stage/Anleitung (Deutsch).txt"
cp tools/dmg-en.txt "$stage/Instructions (English).txt"
mkdir -p dist
hdiutil create -quiet -ov -volname "Floatly" -srcfolder "$stage" -format UDZO "$dmg"

[[ -n "$identity" ]] && codesign --sign "$identity" --timestamp "$dmg"
if [[ -n "${NOTARY_PROFILE:-}" ]]; then
  xcrun notarytool submit "$dmg" --keychain-profile "$NOTARY_PROFILE" --wait
  xcrun stapler staple "$dmg"
fi
echo "Fertig: $dmg"
echo "Im DMG öffentlich lesbar: $(codesign -dvv "$app" 2>&1 | grep -m1 ^Authority=)"
