# Build Radhe-Radhe (Android)

The project is plain Java with a hand-rolled build: no Gradle, no AndroidX dependency injection. `build.sh` drives the Android SDK tools.

## Requirements

- JDK 17 (`JAVA_HOME` set)
- Android SDK with platform 34 and build tools 34 (`aapt2`, `d8`, `zipalign`, `apksigner`)
- Your own release keystore. The original one is **not** in this repository.

## Steps

```
cd android
export JAVA_HOME=/path/to/jdk17
export SDK=/path/to/Android/Sdk          # build.sh reads $SDK
export KS=/path/to/your-release.keystore
export KS_PASS_FILE=/path/to/a-file-holding-the-password
./build.sh
```

The script compiles resources with `aapt2`, compiles the Java sources, dexes them with `d8`, packs `app/assets`, aligns, signs and verifies. The APK lands at `build/RadheRadhe.apk`.

Version and version code are set inside `build.sh` (`--version-code 3 --version-name 1.2.0`) and in `app/AndroidManifest.xml`.

## Tests

`test/` holds the node-based end-to-end and unit checks used during development (`core.test.js`, `e2e*.mjs`, `mock.js`). They need node and run against a local harness; they are not wired to a single command.

## Note

No password, keystore or key file is committed. `KS_PASS_FILE` points outside the repository on purpose.
