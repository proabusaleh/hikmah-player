# Phase 39 — Playback Reliability Tests & Regression Protection

## Scope
- Extract end-of-track deduplication into a small testable `TrackCompletionGuard` used by `useAudioPlayback`.
- Ensure repeated native completion events for the same track are handled only once.
- Ensure a new track ID is eligible for completion and a new play event resets the guard (including Repeat One).
- Ignore completion events without a selected track ID.
- Preserve the store regression coverage for Repeat One, Repeat All, normal queue completion, and empty queues.

## Files changed
- `services/playback/trackCompletionGuard.ts` (new)
- `hooks/useAudioPlayback.ts`
- `__tests__/services/trackCompletionGuard.test.ts` (new)
- `PHASE_39_PLAYBACK_RELIABILITY_REGRESSION_TESTS.md`
- `REPAIR_NOTES.md`

## QA status
- Static source review and archive integrity check are performed during packaging.
- Jest, TypeScript, lint, and physical device playback are not claimed unless run in an environment with project dependencies and a device/runtime.

## Manual verification
1. Complete a track and confirm only one transition occurs despite duplicate native end signals.
2. Confirm Repeat One replays the same track and the next completion is accepted.
3. Confirm Repeat All wraps at the end of the queue.
4. Confirm Repeat Off ends in a normal stopped state with no stale playback error.
5. Switch tracks rapidly near completion and ensure late events do not advance the newly selected track.
