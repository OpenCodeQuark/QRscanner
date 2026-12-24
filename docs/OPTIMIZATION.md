# ScanivoQR 1.0.7 optimization and QA

Baseline from public GitHub release 1.0.6 (build 7), decimal MB:
- ARM64: 28.02 MB
- ARMv7: 22.42 MB
- Universal APK: 79.37 MB
- AAB: 38.00 MB

The universal file combines native libraries; a smaller architecture-specific APK is already available. The AAB is not the actual per-device Play download size. Keep all existing supported architectures, offline ML Kit decoding and gallery support. Resource shrinking and restricting the Gradle icon-font copy to MaterialIcons target resources rather than functionality; CI reports compressed sizes by category. Compare the new CI size report with the baseline before release. Do not assume a reduction until measured.

## Build and packaging

AGP 8.9+ can fail in `:app:buildReleasePreBundle` when APK ABI splits are enabled (Google issue 402800800). Keep the resource shrinker, but use separate invocations: build the AAB with APK splits disabled first, then build architecture-specific and universal APKs with splits enabled. Both release and verification workflows use this same sequence.

```sh
cd android
./gradlew :app:bundleRelease
./gradlew :app:assembleRelease
```

For unsigned local verification only, append `-PscanivoqrAllowUnsignedRelease=true` to each command. Production releases still require the configured signing environment and validate the generated certificates and APK metadata. No signing credential, version, or application ID changes are needed to retry the failed 1.0.7 release.

## Device acceptance checklist
1. Fresh install: open scanner, grant first camera permission, scan without restarting.
2. Deny first request; Gallery remains available. Grant from Settings, return, scan.
3. Background and resume; switch tabs and return; retry after camera error.
4. Scan QR and supported barcodes; cancel gallery picker then scan again, import valid/invalid images, toggle flashlight.
5. Check history, result actions, settings, developer credit, light/dark mode and large text on small and large screens.
6. Test signed APK update from GitHub 1.0.6; test Play update through the same track. Do not cross-update different signing certificates.
7. Scan a valid UPI QR from camera, Gallery and History: review the payee, ID and optional amount directly below the raw result. Tap Open in UPI App once; Android should show the system chooser, including when a default handler exists. Check cancel, no compatible app, and invalid QR. Confirm the app never submits payment automatically.
8. Check native alignment, unsigned build verification, release signer fingerprint and version metadata. No change to production signing credentials or application ID.

This change is intentionally on a separate branch. Device tests and actual size reductions require verification before merging.
