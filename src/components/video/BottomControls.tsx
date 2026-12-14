import {
    Gauge,
    Lock,
    Maximize,
    Minimize,
    Settings,
    Unlock,
    Volume2,
    VolumeX,
    Bookmark,
    RectangleHorizontal,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { formatTime } from '@/utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BottomControlsProps {
  currentTime: number;
  duration: number;
  isMuted: boolean;
  isFullscreen: boolean;
  isLocked: boolean;
  playbackRate: number;
  onSeek: (timeInSeconds: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onToggleLock: () => void;
  fitMode: 'contain' | 'cover' | 'fill';
  onToggleFit: () => void;
  onOpenSettings: () => void;
  onOpenBookmarks?: () => void;
}

export const BottomControls: React.FC<BottomControlsProps> = ({
  currentTime,
  duration,
  isMuted,
  isFullscreen,
  isLocked,
  playbackRate,
  onSeek,
  onToggleMute,
  onToggleFullscreen,
  onToggleLock,
  fitMode,
  onToggleFit,
  onOpenSettings,
  onOpenBookmarks,
}) => {
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);

  const displayTime = isSeeking ? seekPosition : currentTime;
  const progressPercent = duration > 0 ? (displayTime / duration) * 100 : 0;

  const handleProgressPress = (locationX: number) => {
    const trackWidth = SCREEN_WIDTH - (isFullscreen ? 64 : 32);
    const fraction = Math.max(0, Math.min(1, locationX / trackWidth));
    const targetTime = fraction * duration;
    setSeekPosition(targetTime);
    onSeek(targetTime);
  };

  return (
    <View style={[styles.container, isFullscreen && styles.fullscreenPadding]}>
      <View style={styles.progressSection}>
        <TouchableOpacity
          style={styles.progressTrack}
          activeOpacity={1}
          onPressIn={() => setIsSeeking(true)}
          onPressOut={() => setIsSeeking(false)}
          onPress={(event) => handleProgressPress(event.nativeEvent.locationX)}
        >
          <View style={[styles.bufferedBar, { width: `${Math.min(progressPercent + 10, 100)}%` }]} />
          <View style={[styles.playedBar, { width: `${progressPercent}%` }]} />
          <View
            style={[
              styles.thumb,
              { left: `${Math.min(progressPercent, 97)}%` },
              isSeeking && styles.thumbActive,
            ]}
          />
        </TouchableOpacity>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(displayTime)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity onPress={onToggleLock} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel={isLocked ? 'Unlock controls' : 'Lock controls'}>
          {isLocked ? <Lock size={21} color={Colors.accent} /> : <Unlock size={21} color={Colors.white} />}
        </TouchableOpacity>

        <TouchableOpacity onPress={onToggleMute} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel={isMuted ? 'Unmute' : 'Mute'}>
          {isMuted ? <VolumeX size={22} color={Colors.white} /> : <Volume2 size={22} color={Colors.white} />}
        </TouchableOpacity>

        <TouchableOpacity onPress={onToggleFit} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel="Toggle video fit">
          <View style={styles.fitControl}><RectangleHorizontal size={20} color={Colors.white} /><Text style={styles.actionCaption}>{fitMode === 'contain' ? 'FIT' : fitMode === 'cover' ? 'CROP' : 'STRETCH'}</Text></View>
        </TouchableOpacity>

        <TouchableOpacity onPress={onOpenSettings} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel={`Playback speed ${playbackRate}x`}>
          <Gauge size={21} color={playbackRate !== 1 ? Colors.accent : Colors.white} />
          <Text style={styles.actionCaption}>{playbackRate}x</Text>
        </TouchableOpacity>

        {onOpenBookmarks ? (
          <TouchableOpacity onPress={onOpenBookmarks} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel="Video bookmarks">
            <Bookmark size={21} color={Colors.white} />
          </TouchableOpacity>
        ) : null}

        <View style={styles.spacer} />

        <TouchableOpacity onPress={onOpenSettings} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel="More video settings">
          <Settings size={22} color={Colors.white} />
        </TouchableOpacity>

        <TouchableOpacity onPress={onToggleFullscreen} style={styles.actionBtn} activeOpacity={0.7} accessibilityLabel={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
          {isFullscreen ? <Minimize size={22} color={Colors.white} /> : <Maximize size={22} color={Colors.white} />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  fullscreenPadding: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxl,
  },
  progressSection: {
    width: '100%',
    marginBottom: Spacing.sm,
  },
  progressTrack: {
    height: 24,
    justifyContent: 'center',
    position: 'relative',
  },
  bufferedBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
  },
  playedBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    height: 4,
    backgroundColor: Colors.secondary,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    top: 5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.accent,
    marginLeft: -7,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  thumbActive: {
    width: 18,
    height: 18,
    borderRadius: 9,
    top: 3,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  timeText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    justifyContent: 'space-between',
  },
  actionBtn: {
    minWidth: 38,
    minHeight: 42,
    paddingHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCaption: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 9,
    marginTop: 1,
    fontWeight: '600',
  },
  fitControl: { alignItems: 'center', justifyContent: 'center' },
  speedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(52,211,153,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    marginHorizontal: 4,
  },
  speedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
  },
  spacer: {
    flex: 1,
  },
});
