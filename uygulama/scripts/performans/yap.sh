#!/bin/bash
# Ölçüm paketi üretir. Kullanım (proje kökünden):
#   bash scripts/performans/yap.sh src /tmp/sonra-dev.js development
#   bash scripts/performans/yap.sh src /tmp/sonra-prod.js production
# Gerekenler: node_modules (npm install), esbuild (npx esbuild ile indirilir).
set -e
H="$(cd "$(dirname "$0")" && pwd)"
KOK="$(cd "$H/../.." && pwd)"
NM="${NODE_PATH:-$KOK/node_modules}"
ESB="${ESBUILD:-npx --yes esbuild}"
KAYNAK="$(cd "$1" && pwd)"
EK=""
if [ "$3" = "production" ]; then EK="--alias:react-dom/client=$NM/react-dom/profiling.js"; fi
NODE_PATH=$NM $ESB "$H/giris.tsx" --bundle --outfile="$2" --format=iife --jsx=automatic --loader:.js=jsx \
  --define:process.env.NODE_ENV=\"$3\" --define:process.env.EXPO_PUBLIC_API_URL=\"\" --define:__DEV__=$([ "$3" = development ] && echo true || echo false) \
  --alias:@kaynak="$KAYNAK" \
  --alias:react-native="$H/shims/rn.js" --alias:react-native-reanimated="$H/shims/reanimated.js" --alias:react-native-svg="$H/shims/svg.js" \
  --alias:expo-router="$H/shims/expo.js" --alias:@expo/vector-icons="$H/shims/ikon.js" --alias:react-native-safe-area-context="$H/shims/safe.js" \
  --alias:@react-native-async-storage/async-storage="$H/shims/depo.js" --alias:expo-status-bar="$H/shims/bos.js" --alias:@react-navigation/native="$H/shims/bos.js" \
  $EK --resolve-extensions=.web.tsx,.web.ts,.tsx,.ts,.web.js,.js,.json --log-level=warning
