# Phase 57 — Advanced Subtitle Experience

## Implemented
- External SRT and WebVTT paste/import-by-text remains supported and validated by the existing parser.
- Subtitle font size controls remain available (14–32 px).
- Subtitle timing offset remains available (−10,000 to +10,000 ms).
- Added text color presets: white, warm yellow, cyan, and soft green.
- Added subtitle background opacity control (0–100%).
- Added vertical subtitle position control (40–180 px from the bottom edge).
- Subtitle appearance and source text are persisted locally per media ID.
- Existing embedded audio/subtitle track selection is retained.

## Important limitations
- This phase does not add a native file picker; users paste SRT/WebVTT contents into the existing input.
- Embedded subtitle rendering and selectable tracks depend on the platform video engine and source format.
- No claim is made that every remote stream exposes multiple audio or subtitle tracks.

## Validation
Run `npm run check:video-subtitles`, `npm run check:release`, and `npm run check:rc`.
