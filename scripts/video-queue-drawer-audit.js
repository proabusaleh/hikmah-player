const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const screen = fs.readFileSync(path.join(root, 'src/app/player/video.tsx'), 'utf8');
const drawer = fs.readFileSync(path.join(root, 'src/components/video/VideoQueueDrawer.tsx'), 'utf8');
const player = fs.readFileSync(path.join(root, 'src/components/video/VideoPlayerView.tsx'), 'utf8');
const checks = [
  ['queue drawer component exists', fs.existsSync(path.join(root, 'src/components/video/VideoQueueDrawer.tsx'))],
  ['drawer is integrated into video route', screen.includes('<VideoQueueDrawer')],
  ['queue open action is available', screen.includes('setQueueVisible(true)')],
  ['remove action updates queue', screen.includes('onRemove={(id) => setQueue')],
  ['move up/down reorder actions exist', drawer.includes('onMove(item.id, -1)') && drawer.includes('onMove(item.id, 1)')],
  ['play next action exists', drawer.includes('onPlayNext(item.id)')],
  ['queue changes persist into route params', screen.includes('queue: JSON.stringify(nextQueue)')],
  ['natural end callback is wired', player.includes('onPlaybackEnd') && screen.includes('onPlaybackEnd={playFollowing}')],
  ['end callback is guarded against duplicate advance', player.includes('didHandleEndRef.current')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`\nVideo queue drawer audit: ${checks.length - failed}/${checks.length} passed`);
process.exitCode = failed ? 1 : 0;
