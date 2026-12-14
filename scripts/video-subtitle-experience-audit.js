const fs = require('node:fs');
const checks = [
  ['subtitle color control', 'textColor' in {} ? false : fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8').includes('Text color')],
  ['background opacity control', fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8').includes('Background opacity')],
  ['vertical position control', fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8').includes('Vertical position')],
  ['subtitle color applied to overlay', fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8').includes('color: subtitleTextColor')],
  ['background opacity applied to overlay', fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8').includes('subtitleBackgroundOpacity')],
  ['position applied to overlay', fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8').includes('bottom: subtitleVerticalOffset')],
  ['settings persisted per media', fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8').includes('verticalOffset: nextOffset')],
  ['SRT/VTT parser retained', fs.readFileSync('src/services/video/externalSubtitles.ts','utf8').includes('parseExternalSubtitles')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`Subtitle experience audit: ${checks.length - failed}/${checks.length}`);
process.exitCode = failed ? 1 : 0;
