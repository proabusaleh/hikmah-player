# Phase 64 — Advanced Subtitle Experience

## Delivered
- Added selectable subtitle font families (system, serif, rounded/sans, monospace) and font weights.
- Added optional text outline and background-box visibility controls.
- Added a live preview with Bangla and Arabic sample text.
- Added Arabic Unicode range detection and RTL writing direction in the playback overlay.
- Added appearance profile persistence scoped to the media ID and active subtitle track name.
- Added reset-to-default appearance action.
- Kept the existing subtitle import/library persistence key unchanged for backward compatibility.

## Validation
Run `npm run check:video-subtitle-advanced` and the existing subtitle/release audit scripts.

The audit is static source validation. It does not replace TypeScript compilation, Jest, Expo native builds, or device QA. Position remains adjustable through the existing vertical-position controls; direct drag positioning is not included in this phase.
