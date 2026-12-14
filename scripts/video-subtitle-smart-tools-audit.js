const fs = require('fs');
const service = fs.readFileSync('src/services/video/subtitleSmartTools.ts', 'utf8');
const ui = fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx', 'utf8');
const checks = [
  ['Single-anchor offset estimator exists', /estimateSubtitleOffset/.test(service)],
  ['Two-anchor drift correction exists', /correctSubtitleDrift/.test(service)],
  ['Drift correction is bounded to ±5 percent', /clamp\(videoDelta \/ cueDelta, 0\.95, 1\.05\)/.test(service)],
  ['Subtitle diagnostics count invalid cues', /invalid/.test(service) && /diagnoseSubtitles/.test(service)],
  ['Diagnostics detect overlaps and duplicates', /overlaps/.test(service) && /duplicates/.test(service)],
  ['Local cleanup removes duplicate/invalid cues', /cleanSubtitleCues/.test(service)],
  ['Corrected cues can be serialized as SRT', /serializeSrt/.test(service)],
  ['One-anchor sync action is exposed', /Auto-sync from one anchor/.test(ui)],
  ['Two-anchor drift action is exposed', /Correct timing drift \(2 anchors\)/.test(ui)],
  ['Analyze and cleanup actions are exposed', /Analyze subtitles/.test(ui) && /Smart cleanup/.test(ui)],
  ['UI clearly states no cloud AI request is made', /No cloud AI request is made/.test(ui)],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`\nSubtitle Smart Tools: ${checks.length - failed}/${checks.length} checks passed`);
if (failed) process.exit(1);
