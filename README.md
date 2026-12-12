# Radhe-Radhe

A Radha naam-jap counter for Android, plus the web preview pages it grew out of.

| Path | What it is |
| --- | --- |
| `android/` | The Android app source: plain Java, no Gradle. Radha button with a 108-bead mala, sankalp targets, auto-jap, 7-day graph and streak, Darshan slideshow, Gita shlok every 5 malas, bal-leela kathas, night mode, volume, sleep timer, reminders. |
| `index.html`, `about.html`, `birth.html`, `contact.html`, `movie.html` | Web preview pages and the small site around the app. |

## Versions

- `android/` in this repository: **1.2.0** (version code 3), built 29 Nov 2026.
- Later builds (1.3.0 to 1.3.4, cream and maroon devotional theme, Jap Arpan, Shwas Dhyan, Suvichar, Prabhu Vani, saint dohas, extra music) were built from a working tree that is **not** in this repository. Only their APKs exist on the owner's Drive. So this is not the newest source; it is the newest source snapshot that was kept.

## Build

See [BUILD.md](BUILD.md). The build uses the Android SDK command line tools directly (aapt2, javac, d8, apksigner) and needs your own keystore.

## Signing

The release keystore and its password are **not** in this repository. `build.sh` expects them at a path you provide.
