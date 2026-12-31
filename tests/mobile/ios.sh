#!/bin/bash
# installs the test app in the simulator, waits for its answer and shows it
cd "$(dirname "$0")"
ID=io.github.iagolirapasssos.vello-test
UDID=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];print([x['udid'] for k in sorted(d) if 'iOS' in k for x in d[k] if 'iPhone' in x['name']][-1])")
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" >/dev/null
xcrun simctl install "$UDID" ios/build/Build/Products/Debug-iphonesimulator/App.app || exit 1
xcrun simctl launch "$UDID" $ID || exit 1
BOX=$(xcrun simctl get_app_container "$UDID" $ID data)
for i in $(seq 60); do
  R=$(cat "$BOX/Documents/result.txt" 2>/dev/null)
  case "$R" in *"ALL OK"*|*FAILED*) break;; esac
  sleep 2
done
xcrun simctl io "$UDID" screenshot out/screen.png
echo "$R"
[[ "$R" == *"ALL OK"* ]]
