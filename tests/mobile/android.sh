#!/bin/bash
# installs the test app in the emulator, waits for its answer and shows it
cd "$(dirname "$0")"
ID=io.github.iagolirapasssos.vello_test
adb install -r out/*-test.apk || exit 1
adb shell pm grant $ID android.permission.POST_NOTIFICATIONS 2>/dev/null
adb shell pm grant $ID android.permission.ACCESS_LOCAL_NETWORK 2>/dev/null
# a new emulator is busy, and its own notices ("... is not responding") would stand over the app
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null 2>&1
adb logcat -c
adb shell am start -W -n $ID/.MainActivity
for i in $(seq 40); do
  R=$(adb shell run-as $ID cat files/documents/result.txt 2>/dev/null)
  case "$R" in *"ALL OK"*|*FAILED*) break;; esac
  sleep 2
done
adb exec-out screencap -p > out/screen.png
adb logcat -d -s VelloMobile AndroidRuntime | tail -40
echo "$R"
echo "in front: $(adb shell dumpsys window | grep -m1 mCurrentFocus)"
[[ "$R" == *"ALL OK"* ]] || exit 1
# turned, with the app in front again, and a link of the app
adb shell am start -W -a android.intent.action.VIEW -d "vellotest://hello" | grep -i status
adb shell input keyevent KEYCODE_BACK
