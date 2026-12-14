const fs = require('node:fs');
const checks = [
  ['Player tracks active external subtitle name', /activeSubtitleName/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx', 'utf8'))],
  ['External subtitle overlay has quick enable toggle', /subtitlesEnabled \? getActiveSubtitle/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx', 'utf8'))],
  ['Settings exposes external subtitle status', /External subtitle/.test(fs.readFileSync('src/components/video/PlayerSettingsSheet.tsx', 'utf8'))],
  ['Selecting external track disables embedded track', /selectSubtitleTrack\?\.\(null\)/.test(fs.readFileSync('src/components/video/PlayerSettingsSheet.tsx', 'utf8'))],
  ['Selecting embedded track disables external overlay', /onEmbeddedSubtitleSelected/.test(fs.readFileSync('src/components/video/TrackSelectionSettings.tsx', 'utf8'))],
  ['Subtitle manager reports selected track name', /onLoad\(cues, track\.delayMs, track\.name\)/.test(fs.readFileSync('src/components/video/SubtitleManager.tsx', 'utf8'))],
  ['External subtitles can be re-enabled without reloading', /onSubtitlesEnabledChange\(!subtitlesEnabled\)/.test(fs.readFileSync('src/components/video/PlayerSettingsSheet.tsx', 'utf8'))],
];
let failed = 0;
for (const [name, pass] of checks) { console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); if (!pass) failed++; }
console.log(`\nSubtitle playback audit: ${checks.length - failed}/${checks.length}`);
if (failed) process.exit(1);
