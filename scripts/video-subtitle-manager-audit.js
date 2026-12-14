const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const checks = [
  ['Dedicated SubtitleManager component', fs.existsSync(path.join(root, 'src/components/video/SubtitleManager.tsx'))],
  ['Library enumerates saved subtitle keys', read('src/components/video/SubtitleManager.tsx').includes('AsyncStorage.getAllKeys')],
  ['Library loads saved subtitle entries', read('src/components/video/SubtitleManager.tsx').includes('multiGet')],
  ['Library validates parsed cue data', read('src/components/video/SubtitleManager.tsx').includes('parseExternalSubtitles')],
  ['Language labels shown in library', read('src/components/video/SubtitleManager.tsx').includes('subtitleLanguageLabel')],
  ['Subtitle can be loaded into active player', read('src/components/video/SubtitleManager.tsx').includes('onLoad(cues, 0, entry.name)')],
  ['Deletion requires confirmation', read('src/components/video/SubtitleManager.tsx').includes("Alert.alert('Delete subtitle?'")],
  ['Deletion removes selected storage entry', read('src/components/video/SubtitleManager.tsx').includes('AsyncStorage.removeItem(entry.key)')],
  ['Library is integrated in Tracks settings', read('src/components/video/PlayerSettingsSheet.tsx').includes('<SubtitleManager')],
  ['Saved entries include updated timestamp', read('src/components/video/ExternalSubtitleSettings.tsx').includes('updatedAt: Date.now()')],
];
let failed = 0;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed++; }
console.log(`Subtitle Manager Audit: ${checks.length - failed}/${checks.length}`);
if (failed) process.exit(1);
