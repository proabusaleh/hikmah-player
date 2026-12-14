const fs = require('node:fs');
const playback = fs.readFileSync('src/components/video/settings/PlaybackSettings.tsx', 'utf8');
const sheet = fs.readFileSync('src/components/video/PlayerSettingsSheet.tsx', 'utf8');
const tracks = fs.readFileSync('src/components/video/TrackSelectionSettings.tsx', 'utf8');
const checks = [
  ['Playback speed presets are rendered', playback.includes('PLAYBACK_SPEEDS.map')],
  ['Quality presets are rendered', playback.includes('QUALITY_PRESETS.map')],
  ['Quality source limitation is disclosed', playback.includes('Local files keep their original resolution')],
  ['Display aspect ratio controls remain available', playback.includes('ASPECT_RATIOS.map')],
  ['Real track-selection tab remains available', sheet.includes("key: 'tracks'")],
  ['Audio/subtitle track UI is sourced from actual player tracks', tracks.includes('availableAudioTracks') && tracks.includes('availableSubtitleTracks')],
  ['Settings are persisted through settings store', playback.includes("updateSetting('playbackSpeed'") && playback.includes("updateSetting('quality'")],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`${checks.length - failed}/${checks.length} checks passed`);
process.exitCode = failed ? 1 : 0;
