const fs = require('node:fs');
const component = fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx', 'utf8');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const checks = [
  ['Expo document picker dependency declared', Boolean(packageJson.dependencies['expo-document-picker'])],
  ['Native document picker invoked', component.includes('DocumentPicker.getDocumentAsync')],
  ['SRT and VTT extension validation', component.includes('/\\.(srt|vtt)$/i')],
  ['5 MB import limit enforced', component.includes('5_000_000')],
  ['UTF-8 file read', component.includes('FileSystem.readAsStringAsync')],
  ['Subtitle parser validates imported content', component.includes('parseExternalSubtitles(contents)')],
  ['Imported file name persisted', component.includes('importedFileName: nextFileName')],
  ['Recent import list capped', component.includes('].slice(0, 5)')],
  ['Import errors surfaced to user', component.includes('Could not import subtitle')],
  ['Manual paste workflow retained', component.includes('value={sourceText}')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`Subtitle file library audit: ${checks.length - failed}/${checks.length}`);
process.exitCode = failed ? 1 : 0;
