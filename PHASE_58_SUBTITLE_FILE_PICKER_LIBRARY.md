# Phase 58 — Subtitle File Picker & Library

## Delivered
- Added Expo native document-picker integration for local `.srt` and `.vtt` files.
- Reads selected files as UTF-8 from the picker cache and validates extension, non-empty content, parser output, and a 5 MB size ceiling.
- Imports valid cues directly into the current video player session.
- Persists the selected subtitle text, selected filename, and up to five recent import names per media ID in local AsyncStorage.
- Retains manual SRT/WebVTT paste, timing offset, text styling, and clear controls.
- Added a static audit: `npm run check:video-subtitle-library`.

## Dependency setup
`expo-document-picker` is declared as an Expo SDK 57 dependency. The existing lockfile has not been regenerated in this environment (package registry access timed out). Run `npx expo install expo-document-picker` after extracting the project so Expo selects the SDK-compatible release and refreshes `package-lock.json`, then run `npm install`. Rebuild the Android development/production app because document picker includes native code:

```bash
npx expo install expo-document-picker
npm install
npx expo prebuild --clean
npx expo run:android
```

## Current scope / limitations
- Recent imports are a per-video history of filenames; the imported subtitle content currently remains scoped to the selected video rather than a cross-device cloud library.
- Filename auto-match is not automatic in this phase; the player uses the imported file explicitly. A future phase can add safe title matching across the media library.
- Import is local; no subtitle file is uploaded to a server.
- This environment did not install dependencies or run an Android build/device test. Run the setup commands above before release.
