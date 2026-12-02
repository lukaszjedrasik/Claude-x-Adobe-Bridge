#!/bin/bash
cd "$(dirname "$0")"
DEST="$HOME/Library/Application Support/Adobe/CEP/extensions/com.claude.bridge"
echo "Włączam niepodpisane rozszerzenia Adobe (PlayerDebugMode)..."
for v in 9 10 11 12 13 14; do defaults write com.adobe.CSXS.$v PlayerDebugMode 1; done
echo "Kopiuję panel do: $DEST"
rm -rf "$DEST"; mkdir -p "$DEST"; cp -R panel/. "$DEST/"
echo
echo "Gotowe. Zrestartuj Premiere / After Effects i otwórz: Window > Extensions > Claude Bridge"
