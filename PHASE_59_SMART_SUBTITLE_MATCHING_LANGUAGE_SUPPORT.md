# Phase 59 — Smart Subtitle Matching & Language Support

## Added
- Added `src/services/video/subtitleDiscovery.ts` with filename normalization, subtitle candidate matching, language labels, and language detection.
- Detects Bangla, English, and Arabic from common filename tags and Unicode script ranges. Unknown is retained when evidence is insufficient.
- Matches SRT/VTT candidates against a video filename while preserving language variants for user choice.
- Subtitle settings now display the detected language for the currently imported file and recover it from saved local subtitle text.
- Added `npm run check:video-subtitle-discovery` static audit.

## Matching behavior
The discovery helper is intentionally conservative: it returns candidates with exact normalized title matches, plus close prefix matches for filenames with extra release metadata. It does not automatically activate a subtitle; the user should choose the intended language/track. The current UI detects the imported subtitle language but does not yet scan arbitrary device folders or auto-select files.

## Validation
Run:

```bash
npm run check:video-subtitle-discovery
npm run check:video-subtitle-library
npm run check:video-subtitles
npm run check:release
npm run check:rc
```

These are static source audits, not a substitute for TypeScript/Jest, Android build, or real-device testing.
