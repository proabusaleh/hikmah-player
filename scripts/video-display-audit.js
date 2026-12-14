const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const player = fs.readFileSync(path.join(root, 'src/components/video/VideoPlayerView.tsx'), 'utf8');
const controls = fs.readFileSync(path.join(root, 'src/components/video/BottomControls.tsx'), 'utf8');
const checks = [
  ['video view receives the selected content fit mode', player.includes('contentFit={videoFit}')],
  ['Fit mode uses contain', player.includes("useState<'contain' | 'cover' | 'fill'>('contain')")],
  ['Crop mode uses cover', player.includes("scale > 1.08 ? 'cover'")],
  ['pinch-in returns to Fit', player.includes("scale < 0.92 ? 'contain'")],
  ['toolbar cycles Fit, Crop, Stretch', player.includes("prev === 'contain' ? 'cover' : prev === 'cover' ? 'fill' : 'contain'")],
  ['toolbar displays the active display mode', controls.includes("fitMode === 'contain' ? 'FIT' : fitMode === 'cover' ? 'CROP' : 'STRETCH'")],
  ['all three modes are typed in toolbar props', controls.includes("fitMode: 'contain' | 'cover' | 'fill'")],
  ['display mode action remains accessible', controls.includes('accessibilityLabel="Toggle video fit"')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`\nVideo display audit: ${checks.length - failed}/${checks.length} passed`);
process.exitCode = failed ? 1 : 0;
