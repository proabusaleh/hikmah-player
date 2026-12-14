# Phase 61 — Subtitle Pro & Multi-Track System

Phase 61 is built cumulatively on the Phase 60 project. Existing subtitle import, legacy per-video subtitle settings, subtitle appearance controls, language detection, and subtitle library remain in place.

## Added
- Versioned multi-track storage, scoped to each media ID.
- Importing an SRT/VTT file adds a distinct subtitle track instead of replacing other tracks.
- Track metadata includes filename, detected language, timestamps, source text, and an independent timing offset.
- Subtitle Manager lists the new tracks alongside the legacy library.
- Users can switch tracks, adjust each track's delay in 250 ms increments (bounded to ±10 seconds), and delete a track with confirmation.
- Track loading applies its saved delay to the active player.
- Service API supports track rename, source replacement, delay updates, listing, validation, and deletion for future UI expansion.

## Storage
- New key namespace: `hikmah.subtitle-tracks.v1.<encoded-media-id>`.
- Legacy keys are not migrated destructively or removed; old entries remain visible in the existing library section.
- All subtitle content remains local in AsyncStorage. There is no cloud sync.

## Validation
Run:

```bash
npm run check:video-subtitle-multitrack
npm run check:video-subtitle-manager
npm run check:video-subtitle-discovery
npm run check:video-subtitle-library
npm run check:video-subtitles
```

These scripts are static source audits, not runtime or device tests. TypeScript/Jest/Android build/device QA must still be run in a configured development environment.
