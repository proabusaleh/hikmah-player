# Hikmah Player — Master Recovery & Phase 65 Integration

This project was rebuilt using the user-provided `hikmah-player-master.zip` as the base, then overlaid with the Phase 65 project files. Existing Master files were retained. For paths under `assets/`, existing Master assets were preserved byte-for-byte; Phase 65-only assets were added without replacing original assets.

## Integration summary

- Original Master project files retained, including Master-only configuration and the bundled `hikmah-player.zip` archive.
- Phase 65 source, components, services, scripts, tests, docs, native modules, and CI files merged into the project.
- Existing original Master assets were not overwritten by smaller Phase 65 image variants.
- Phase 65 subtitle sync and subtitle smart-tools implementation is included.
- All static audits listed below were executed after the merge.

## Restored original Master assets

- `assets/icons/icon.png`: 1,225,463 bytes, 1254×1254, mode `RGB`
- `assets/images/icon.png`: 799,005 bytes, 1024×1024, mode `RGBA`
- `assets/images/logo-glow.png`: 331,624 bytes, 604×604, mode `RGBA`
- `assets/images/android-icon-foreground.png`: 78,796 bytes, 512×512, mode `RGBA`
- `assets/images/android-icon-monochrome.png`: 4,140 bytes, 432×432, mode `RGBA`

## Dependency / lockfile note

`package.json` declares `expo-document-picker` (`~57.0.0`) because the subtitle import UI imports it. The supplied `package-lock.json` does not yet contain this dependency. An offline lockfile refresh was attempted but could not complete because `expo-document-picker` was not present in the local npm cache and registry access was unavailable. After extraction, run:

```bash
npx expo install expo-document-picker
npm install
```

Then run `npm ci` only after the lockfile has been regenerated and checked in.

## Validation

Static source audits passed: modern features 8/8; video display 8/8; gestures 10/10; playlist 8/8; queue drawer 9/9; video settings 7/7; subtitle advanced 10/10; discovery 10/10; experience 8/8; library 10/10; manager 10/10; multi-track 12/12; playback 7/7; subtitle pro 10/10; smart tools 11/11; release readiness 19/19; RC preflight 33/33.

`device-qa-report.js` was not run as a passing audit because it requires a user/device-generated JSON report. TypeScript, Jest, ESLint, Android build, EAS build, and physical-device tests were not run in this environment. Static audits do not replace those tests.
