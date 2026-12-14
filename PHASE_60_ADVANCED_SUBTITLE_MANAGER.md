# Phase 60 — Advanced Subtitle Manager

## Delivered
- Added a dedicated Subtitle Manager section to Player Settings → Tracks.
- Enumerates saved subtitle records from local AsyncStorage keys.
- Shows subtitle filename, detected language, cue count, and current-video association.
- Loads a selected saved subtitle into the active player.
- Deletes an individual library entry only after confirmation.
- Adds an updated timestamp when subtitle settings are persisted, enabling recent-first ordering for newly saved entries.
- Preserves existing embedded-track selection, external subtitle import/paste, and subtitle appearance controls.

## Storage model
Existing per-video keys remain compatible: `hikmah.external-subtitles.v1.<mediaId>`. No migration is required. The library ignores malformed records and entries without valid parsed cues.

## Validation
Run `npm run check:video-subtitle-manager` and the existing subtitle/release audits. Static source checks do not replace TypeScript/Jest, Android build, or device QA.

## Limitations
- Subtitle records are local to the app installation; this is not cloud sync.
- Existing entries without `updatedAt` appear after entries with timestamps.
- Rename/replace and multi-track concurrent external subtitle rendering are not part of this phase.
