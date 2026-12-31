mkdir -p hasil; P=ceo.sang.furqon.kebun; f() { adb exec-out screencap -p > hasil/$1.png; }
adb install -r apk/app/build/outputs/apk/debug/app-debug.apk; adb shell cmd connectivity airplane-mode enable; adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 25; f 1-menu
W=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); echo ukuran $W; L=${W#*x}; T=${W%x*}
adb shell uiautomator dump /sdcard/u.xml; adb pull /sdcard/u.xml hasil/u1.xml
ketuk() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb pull /sdcard/u.xml hasil/u.xml >/dev/null; python3 apk/uji.py "$1" > hasil/xy; adb shell input tap $(cat hasil/xy); echo "$1 -> $(cat hasil/xy)"; }
ketuk Mulai; sleep 3; f 2-nama; ketuk '(Oke|Lanjut|Mulai|Masuk)'; sleep 6; f 3-intro; sleep 45; f 4-main
adb shell input keyevent BACK; sleep 3; f 5-kembali; adb shell input keyevent HOME; sleep 3; adb shell am start -n $P/.MainActivity; sleep 5; f 6-balik
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity; sleep 20; f 7-buka-lagi
adb logcat -d > hasil/log.txt; adb shell dumpsys gfxinfo $P | head -40 > hasil/gfx.txt; grep -E "FATAL|chromium.*(ERROR|CONSOLE)" hasil/log.txt | head -20; true
