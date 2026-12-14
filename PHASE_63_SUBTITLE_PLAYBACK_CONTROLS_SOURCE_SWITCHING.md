# Phase 63 — Subtitle Playback Controls & Source Switching

## Delivered
- Added active external subtitle name and ON/OFF control in the Tracks settings tab.
- External subtitle overlays can be hidden and re-enabled without deleting or re-importing the loaded cues.
- Selecting an external library track clears the embedded subtitle selection to prevent two subtitle sources rendering simultaneously.
- Selecting an embedded subtitle track disables the external subtitle overlay.
- The subtitle manager now reports the selected track name with the loaded cues and per-track delay.
- Existing Phase 62 manager features and earlier project files are retained in this cumulative project.

## Validation
Run `npm run check:video-subtitle-playback` and the existing subtitle/release audit commands.

Static source checks do not prove native decoder behavior. Validate on Android/iOS devices with media files containing embedded subtitle tracks, external SRT/VTT files, and media with no subtitle tracks. Web behavior depends on browser/player capabilities.
