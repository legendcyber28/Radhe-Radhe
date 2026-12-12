#!/bin/bash
: "${KS_PASS_FILE:?set KS_PASS_FILE to a private file holding the keystore password (from the vault)}"
KS="${KS:-$HOME/radhe-keys/radhe-release.keystore}"
set -e
export JAVA_HOME=$HOME/android/jdk PATH=$HOME/android/jdk/bin:$PATH
SDK=$HOME/android/sdk; BT=$SDK/build-tools/34.0.0; AJ=$SDK/platforms/android-34/android.jar
cd ~/radhe; rm -rf build; mkdir -p build/{res,gen,cls,dex}
$BT/aapt2 compile --dir app/res -o build/res
$BT/aapt2 link -o build/base.apk -I $AJ --manifest app/AndroidManifest.xml --java build/gen -R build/res/*.flat --min-sdk-version 24 --target-sdk-version 34 --version-code 3 --version-name 1.2.0 --auto-add-overlay
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath $AJ -d build/cls $(find app/src build/gen -name '*.java')
$BT/d8 --release --min-api 24 --lib $AJ --output build/dex $(find build/cls -name '*.class')
cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -j ../unsigned.apk classes.dex)
(cd app && zip -q -r -D ../build/unsigned.apk assets)
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk
[ -f "$KS" ] || { echo "keystore missing at $KS: restore it from the private backup, do not create a new key"; exit 1; }
$BT/apksigner sign --ks "$KS" --ks-pass file:"$KS_PASS_FILE" --out build/RadheRadhe.apk build/aligned.apk
$BT/apksigner verify --verbose build/RadheRadhe.apk | head -5
ls -l build/RadheRadhe.apk
