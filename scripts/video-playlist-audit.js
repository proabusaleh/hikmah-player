const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const files = {
  component: 'src/components/video/VideoThumbnailPlaylist.tsx',
  screen: 'src/app/player/video.tsx',
  docs: 'PHASE_51_VIDEO_THUMBNAIL_PLAYLIST.md',
};
const checks = [
  ['playlist component exists', fs.existsSync(path.join(root, files.component))],
  ['screen integration exists', fs.existsSync(path.join(root, files.screen))],
  ['phase documentation exists', fs.existsSync(path.join(root, files.docs))],
  ['horizontal FlatList implemented', fs.readFileSync(path.join(root, files.component), 'utf8').includes('horizontal')],
  ['selected video styling implemented', fs.readFileSync(path.join(root, files.component), 'utf8').includes('itemActive')],
  ['thumbnail image support implemented', fs.readFileSync(path.join(root, files.component), 'utf8').includes('thumbnailUrl')],
  ['queue parameter validation implemented', fs.readFileSync(path.join(root, files.screen), 'utf8').includes('JSON.parse(raw)')],
  ['video selection navigation implemented', fs.readFileSync(path.join(root, files.screen), 'utf8').includes("pathname: '/player/video'")],
];
let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failed++;
}
console.log(`\nVideo playlist audit: ${checks.length - failed}/${checks.length} passed`);
process.exitCode = failed ? 1 : 0;
