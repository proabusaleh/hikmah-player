const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const service = fs.readFileSync(path.join(root, 'src/services/video/subtitleDiscovery.ts'), 'utf8');
const settings = fs.readFileSync(path.join(root, 'src/components/video/ExternalSubtitleSettings.tsx'), 'utf8');
const checks = [
  ['Bangla language aliases', /bangla.*bengali|bengali.*bangla/.test(service)],
  ['English language aliases', /english/.test(service)],
  ['Arabic language aliases', /arabic/.test(service)],
  ['Bangla Unicode detection', /\\u0980-\\u09FF/.test(service)],
  ['Arabic Unicode detection', /\\u0600-\\u06FF/.test(service)],
  ['Filename normalization', /normalizeMediaStem/.test(service)],
  ['Subtitle filename matching', /findMatchingSubtitles/.test(service)],
  ['SRT and VTT filtering', /srt\|vtt/.test(service)],
  ['Language label shown in UI', /Language: \{subtitleLanguageLabel/.test(settings)],
  ['Detected language persisted/recovered from source', /setDetectedLanguage\(detectSubtitleLanguage/.test(settings)],
];
let failed = 0;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed++; }
console.log(`Subtitle discovery audit: ${checks.length - failed}/${checks.length}`);
process.exitCode = failed ? 1 : 0;
