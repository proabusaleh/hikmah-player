# Phase 33 — Playback Position Persistence & Resume

## Delivered
- Added versioned `PlaybackSessionStorage` persistence for queue, selected index, position, duration, playback speed, volume/mute, shuffle, and repeat mode.
- Restores saved queue and track metadata at startup without automatically playing audio.
- Resume after cold start reloads the selected track, then seeks to the saved position.
- Root lifecycle uses a debounced store subscription and flushes the session when the app backgrounds or the root unmounts.
- Storage validates schema and bounds queue length, numeric values, and selected index.

## Manual QA
1. Play an audio track, seek to around 60 seconds, and leave a multi-track queue.
2. Background and force-stop the app; launch it again.
3. Confirm the selected track and queue appear paused, with no unexpected auto-play.
4. Tap Resume and confirm playback seeks near the saved position.
5. Repeat with an empty queue, malformed stored JSON, and a changed queue.
6. Confirm queue state survives a normal app restart and does not restore `playing` status.

## Validation notes
Automated tests, TypeScript, lint, and physical-device checks must be run in an environment with project dependencies installed. A valid ZIP archive alone does not verify native resume behavior.
