# Android release and signing

ScanivoQR uses Android package `org.opencodequark.scanivoqr`, version `1.0.4`, build `5`.
The GitHub `dev` branch validates builds; merging into `main` triggers signed releases.

Preserve the organization's existing Actions signing secrets and grant QRscanner access:

- `ANDROID_KEYSTORE_BASE64`: base64 of the **existing** upload keystore.
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

This repository uses SHA-256 Git commit IDs. All workflows use checkout v7 for
SHA-256 support. The dev push signing-readiness job checks secret availability
without printing values; PR builds deliberately run unsigned without secrets.
Production release is restricted to main and verifies the APK/AAB signer against
the existing upload key. For local unsigned CI-style verification use
`./gradlew :app:assembleRelease :app:bundleRelease -PscanivoqrAllowUnsignedRelease=true`
from the android directory.

**Security:** An upload keystore and its passwords were historically committed to this fork.
Removing the files from the branch does not erase Git history. Review signing key exposure,
securely back up the original keystore, and coordinate any rotation through Google Play
App Signing / upload-key reset. Do not change the signing certificate arbitrarily if
existing installations must update in place.

UPI QR links are normalized before app hand-off; the user must explicitly tap the
button and confirm payment inside a trusted UPI app.

Before merging, verify Actions quality and Android build checks. Validate camera, gallery QR (valid, cancelled, no code, multiple codes, camera permission denied),
UPI app chooser, history, light/dark mode and install-over-existing-app on a real device.

The release attaches universal and architecture-specific APKs as well as the Play Store AAB. Use the universal APK for direct installs if the device architecture is unknown.

**App-size optimization:** R8 release minification and an AAB with ABI splits are enabled. Removed four unreferenced dependencies, including the separate ML Kit scanner. Compare actual APK/AAB byte sizes before and after this update; no unmeasured size reduction is claimed.
