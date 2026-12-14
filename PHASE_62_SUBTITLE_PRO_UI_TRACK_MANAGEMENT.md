# Phase 62 — Subtitle Pro UI & Track Management

Built cumulatively on the Phase 61 project. Existing audio/video playback, playlist, queue, gestures, display controls, subtitle file import, subtitle library and multi-track storage are retained.

## Added
- Search subtitle tracks by name or detected language.
- Rename a saved subtitle track with an Android-compatible modal dialog.
- Recalculate detected language when a track is renamed or its source text is replaced.
- Replace a saved track from the native document picker; accepts `.srt` and `.vtt`, validates parsed cues, and enforces a 5 MB size limit.
- Preview the first eight parsed cues before loading a track.
- Preserve per-track delay when replacing a subtitle file.
- Existing embedded audio/subtitle selection remains available through `TrackSelectionSettings` in the same player settings sheet.

## Validation
Run `npm run check:video-subtitle-pro` plus the existing subtitle and player audits. These are static source checks. They do not prove native picker behavior, TypeScript correctness, rendering, or device compatibility. Run lint, Jest, Android build and manual device checks before release.
