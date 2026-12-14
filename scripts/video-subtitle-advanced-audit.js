const fs = require('fs');
const checks = [
  ['Player exposes font family state', /subtitleFontFamily/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8'))],
  ['Player exposes font weight state', /subtitleFontWeight/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8'))],
  ['Outline styling reaches video overlay', /textShadowRadius: subtitleOutline/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8'))],
  ['Background can be disabled', /subtitleBackgroundEnabled \?/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8'))],
  ['Arabic text receives RTL direction', /writingDirection:.*rtl/.test(fs.readFileSync('src/components/video/VideoPlayerView.tsx','utf8'))],
  ['Live subtitle preview exists', /Subtitle preview/.test(fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8'))],
  ['Per-track appearance profile key exists', /profileKeyFor\(mediaId, trackName\)/.test(fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8'))],
  ['Appearance profile reset exists', /Reset appearance profile/.test(fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8'))],
  ['Font family controls exist', /Font family/.test(fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8'))],
  ['Font weight controls exist', /Font weight/.test(fs.readFileSync('src/components/video/ExternalSubtitleSettings.tsx','utf8'))],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`\nSubtitle Advanced Experience: ${checks.length - failed}/${checks.length} checks passed`);
if (failed) process.exit(1);
