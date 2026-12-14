# Phase 35 — Queue UX & Playback History

## Goal
Make playback history easier to inspect and give users a clear, safe way to clear the Recently Played view without deleting media or changing play counts.

## Implemented
- Added a Playback History header with the current item count and newest-first hint when the Recently Played library section is selected.
- Added a confirmation dialog before clearing history.
- Added `clearPlaybackHistory` to the library store. It clears only `lastPlayed`, preserving media files, favorites, playlists, progress, and play counts.
- Persisted history clearing through the existing `LibraryDatabase.updateMediaItem` path and synchronized the Zustand store after writes.
- The existing recent media cards continue to play audio or open video using their current handlers.

## Manual QA
1. Play several media items and open Library → Recent.
2. Confirm the newest item appears first and the item count matches the visible history.
3. Tap Clear history, then Cancel; confirm nothing changes.
4. Tap Clear history again and confirm; Recently Played should become empty.
5. Confirm source files, favorites, playlists, progress, and play counts remain intact.
6. Restart the app and confirm cleared history stays cleared.

## Validation status
- ZIP archive integrity should be checked after packaging.
- Jest, TypeScript, and lint have not been run in this environment because dependencies are not installed.
- Device-level playback and persistence QA remains required.
