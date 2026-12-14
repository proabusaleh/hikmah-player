# Phase 55 — Advanced Player Settings

## Delivered
- Consolidated playback speed and quality presets in the Playback settings tab.
- Kept display aspect-ratio controls in the same settings surface.
- Removed misleading hard-coded language choices from the generic Playback tab. Audio and subtitle choices are presented in the Tracks tab from the active player's actual available tracks.
- Added an explicit quality-source limitation: quality selection only applies when a source exposes matching variants; local files retain their encoded resolution.
- Added a repeatable static audit: `npm run check:video-settings`.

## Important behavior notes
- A quality preference is not a transcoder and cannot create 720p/1080p variants for a single local file.
- Audio/subtitle selection is dependent on tracks exposed by the active playback backend. External subtitle import remains a separate feature.
- Frame-rate selection is not exposed as a fake control because the player cannot force arbitrary source frame rates.

## Validation
Run `npm run check:video-settings`. Native Android build, TypeScript, Jest and device playback validation must still be run in the target development environment.
