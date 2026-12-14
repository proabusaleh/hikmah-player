const fs = require('node:fs');
const manager = fs.readFileSync('src/components/video/SubtitleManager.tsx', 'utf8');
const service = fs.readFileSync('src/services/video/subtitleTracks.ts', 'utf8');
const checks = [
  ['Subtitle track search', manager.includes('Search tracks or language') && manager.includes('filteredTracks')],
  ['Rename dialog', manager.includes('Rename subtitle') && manager.includes('saveTrackName')],
  ['Rename persistence', manager.includes("updateSubtitleTrack(editingTrack.id")],
  ['Replace file picker', manager.includes('DocumentPicker.getDocumentAsync') && manager.includes('replaceTrackFile')],
  ['Replacement validation', manager.includes('parseExternalSubtitles(sourceText).length')],
  ['5 MB replacement limit', manager.includes('info.size > 5_000_000')],
  ['Subtitle preview', manager.includes('First 8 cues') && manager.includes('previewTrack')],
  ['Independent track delay retained', manager.includes('track.delayMs + delta')],
  ['Track language recalculated after rename', service.includes('patch.name !== undefined')],
  ['Embedded track selector remains integrated', fs.readFileSync('src/components/video/PlayerSettingsSheet.tsx', 'utf8').includes('TrackSelectionSettings')],
];
let failed = 0;
for (const [name, pass] of checks) { console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); if (!pass) failed++; }
console.log(`Subtitle Pro audit: ${checks.length - failed}/${checks.length}`);
if (failed) process.exit(1);
