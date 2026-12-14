# Phase 65 — Smart Subtitle Synchronization & AI Subtitle Tools

## Delivered
- One-anchor synchronization: match a known subtitle cue timestamp to the current video timestamp and calculate the player delay offset.
- Two-anchor drift correction: linearly adjusts cue timestamps between two matched points. The correction scale is bounded to 0.95–1.05 to prevent extreme transformations.
- Local subtitle diagnostics: reports cue count, invalid cues, overlaps, repeated text, long lines, and approximate average words per minute.
- Conservative local cleanup: removes invalid and near-adjacent duplicate cues and normalizes whitespace.
- Corrected/cleaned cues are serialized back to SRT and remain available in the editor.

## AI scope and privacy
These are deterministic, on-device smart-assist tools, not a connected generative-AI model. No subtitle content is uploaded or sent to an AI provider. Translation, speech recognition, and semantic rewriting are not included in this phase.

## Usage
1. Open Player Settings → subtitle settings.
2. Enter the current video timestamp and the matching cue timestamp (seconds), then choose **Auto-sync from one anchor**.
3. For gradual drift, enter a second matched video/cue timestamp pair and choose **Correct timing drift (2 anchors)**.
4. Choose **Analyze subtitles** to inspect quality metrics or **Smart cleanup** to remove invalid/repeated cues.

## Validation
Run `npm run check:video-subtitle-smart-tools` and the existing subtitle/release audit scripts. Static audits do not replace TypeScript compilation, automated runtime tests, Android builds, or device QA.
