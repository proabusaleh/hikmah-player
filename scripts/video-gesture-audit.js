const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const layer = fs.readFileSync(path.join(root, 'src/components/video/GestureLayer.tsx'), 'utf8');
const player = fs.readFileSync(path.join(root, 'src/components/video/VideoPlayerView.tsx'), 'utf8');
const checks = [
  ['double-tap left/right seek callbacks remain wired', player.includes('onDoubleTapLeft') && player.includes('onDoubleTapRight')],
  ['vertical volume and brightness gesture remains wired', player.includes('onVerticalSwipe={handleVerticalSwipe}')],
  ['horizontal seeking gesture remains wired', player.includes('onSwipeProgress={(direction, delta)')],
  ['long press has a 450ms activation threshold', layer.includes('}, 450)')],
  ['long press restores previous playback rate', player.includes('preLongPressRateRef.current') && player.includes("setRate(preLongPressRateRef.current)")],
  ['long press temporarily enables 2x playback', player.includes('setRate(2)')],
  ['pinch gesture detects two touch points', layer.includes('touches.length >= 2')],
  ['pinch gesture updates fit mode', player.includes('onPinch={(scale)') && player.includes("setVideoFit(nextFit)")],
  ['locked player blocks pinch and long press changes', player.includes('if (isLocked) return;')],
  ['long press timers are cleared on touch end', layer.includes('clearTimeout(longPressTimerRef.current)')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`\nVideo gesture audit: ${checks.length - failed}/${checks.length} passed`);
process.exitCode = failed ? 1 : 0;
