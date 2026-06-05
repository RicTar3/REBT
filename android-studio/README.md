# Android Studio offline APK (no external URL)

This project now loads the app from local bundled assets:

- `file:///android_asset/web/index.html`

No server URL is required to run the APK.
Login/Register also work locally in the APK (native bridge + local storage on device).

## 1) Rebuild local web assets (important after web changes)

Run:

`node tools/build-offline-web.js`

This regenerates:

- `android-studio/app/src/main/assets/web/`

## 2) Open in Android Studio

1. Open Android Studio.
2. Select `Open`.
3. Choose `android-studio/`.
4. Wait for Gradle sync.
5. Ensure JDK is `17` (or at least `11`):
   - `File > Settings > Build, Execution, Deployment > Build Tools > Gradle`
   - `Gradle JDK`: select `Embedded JDK (17)` or another installed JDK 17.

## 3) Build and install APK

1. Connect phone or start emulator.
2. Run configuration `app` for debug install.

Or build APK file:

- `Build > Build APK(s)`

Generated file:

- `android-studio/app/build/outputs/apk/debug/app-debug.apk`

Install manually on your phone:

1. Copy `app-debug.apk` to the phone.
2. Enable install from unknown apps for your file manager.
3. Open the APK and install.

## 4) Signed release APK

1. `Build > Generate Signed Bundle / APK`
2. Select `APK`
3. Create/use keystore
4. Build `release`

Output:

- `android-studio/app/build/outputs/apk/release/app-release.apk`
