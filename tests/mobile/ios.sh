#!/bin/bash
# installs the test app in the simulator, waits for its answer and shows it. PHONE says in which one: the newest whose name fits
cd "$(dirname "$0")"
ID=io.github.iagolirapasssos.vello-test
xcodebuild -version
PHONES=$(xcrun simctl list devices available -j | python3 -c "
import json, sys, re
d = json.load(sys.stdin)['devices']
key = lambda k: [int(n) for n in re.findall(r'\d+', k)]
found = [(x, k) for k in sorted(d, key=key) if 'iOS' in k for x in d[k] if re.fullmatch(sys.argv[1], x['name'])]
for x, k in found[-1:]: print(x['udid'], x['name'].replace(' ', '_'), k.split('.')[-1])" "${PHONE:-iPhone \d+}")
[ -n "$PHONES" ] || { echo "no simulator called ${PHONE:-iPhone}"; exit 1; }
echo "$PHONES"
all=0
while read -r UDID NAME SYSTEM <&3; do
  echo "== $NAME ($SYSTEM)"
  xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" >/dev/null
  xcrun simctl install "$UDID" ios/build/Build/Products/Debug-iphonesimulator/App.app || exit 1
  xcrun simctl launch "$UDID" $ID || exit 1
  BOX=$(xcrun simctl get_app_container "$UDID" $ID data)
  R=""
  END=$((SECONDS + 600))
  while [ $SECONDS -lt $END ]; do
    R=$(cat "$BOX/Documents/result.txt" 2>/dev/null)
    case "$R" in *"ALL OK"*|*FAILED*) break;; esac
    sleep 2
  done
  echo "$R"
  # a phone that folds has two screens
  xcrun simctl io "$UDID" screenshot "out/$NAME.png" 2>/dev/null || for n in 1 2 3; do xcrun simctl io "$UDID" screenshot --display=$n "out/$NAME-$n.png" 2>/dev/null; done
  if [[ "$R" != *"ALL OK"* ]]; then
    all=1
    xcrun simctl spawn "$UDID" launchctl list | grep -i vello
    xcrun simctl spawn "$UDID" log show --last 6m --style compact --predicate 'process == "App" AND (messageType >= 16 OR subsystem CONTAINS "WebKit")' | tail -60 | cut -c1-300
    ls -t ~/Library/Logs/DiagnosticReports 2>/dev/null | head -5
  fi
  xcrun simctl shutdown "$UDID"
done 3<<< "$PHONES"
exit $all
