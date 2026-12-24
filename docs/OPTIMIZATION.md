# ScanivoQR 1.0.8 optimization and QA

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

For unsigned local verification only, append `-PscanivoqrAllowUnsignedRelease=true` to each command. Production releases still require the configured signing environment and validate the generated certificates and APK metadata. Signing credentials and the application ID remain unchanged.

## Device acceptance checklist
1. Fresh install: open scanner, grant first camera permission, scan without restarting.
2. Deny first request; Gallery remains available. Grant from Settings, return, scan.
3. Background and resume; switch tabs and return; retry after camera error.
4. Scan QR and supported barcodes; cancel gallery picker then scan again, import valid/invalid images, toggle flashlight.
5. Check history, result actions, settings, developer credit, light/dark mode and large text on small and large screens.
6. Test signed APK update from GitHub 1.0.6; test Play update through the same track. Do not cross-update different signing certificates.
7. Scan a valid UPI QR from camera, Gallery and History: review only the payee and UPI ID below the raw result; copy the ID via its copy icon. Tap Open in UPI App once; Android opens the default app if set, otherwise shows its standard resolver. Check cancel, no compatible app, and invalid QR. Confirm the app never submits payment automatically.
8. Verify zoom +/- and tap the displayed ratio to reset to neutral; verify hardware limits.
9. On Android 12+, select Dynamic theme, change wallpaper/system accent and light/dark mode, then return. Check contrast and status bar; older Android and iOS retain regular themes.
10. Check native alignment, unsigned build verification, release signer fingerprint and version metadata. No change to production signing credentials or application ID.

This change is intentionally on a separate branch. Device tests and actual size reductions require verification before merging.
