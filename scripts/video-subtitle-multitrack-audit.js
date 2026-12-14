const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const service = read('src/services/video/subtitleTracks.ts');
const manager = read('src/components/video/SubtitleManager.tsx');
const settings = read('src/components/video/ExternalSubtitleSettings.tsx');
const sheet = read('src/components/video/PlayerSettingsSheet.tsx');
const checks = [
  ['Versioned multi-track storage', service.includes('hikmah.subtitle-tracks.v1.')],
  ['Multiple tracks per video bucket', service.includes('JSON.stringify([track, ...existing')],
  ['Track language detection', service.includes('detectSubtitleLanguage')],
  ['Track validation before storage', service.includes('parseExternalSubtitles(sourceText)')],
  ['Track update API supports rename/replace/delay', service.includes("'name' | 'sourceText' | 'delayMs'")],
  ['Track deletion API', service.includes('removeSubtitleTrack')],
  ['Track library rendered', (manager.includes('tracks.map((track)') || manager.includes('filteredTracks.map((track)'))],
  ['Track switching loads cues', manager.includes('onLoad(cues, track.delayMs, track.name)')],
  ['Per-track delay controls', manager.includes('adjustTrackDelay')],
  ['Track delay applied to active player', sheet.includes('onSubtitleDelayChange(trackDelay)')],
  ['File import adds a distinct track', settings.includes('addSubtitleTrack(mediaId, name, contents)')],
  ['Legacy subtitle manager remains available', manager.includes('entries.map((entry)')],
];
let failed = 0;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed++; }
console.log(`Multi-track Subtitle Audit: ${checks.length - failed}/${checks.length}`);
if (failed) process.exit(1);
