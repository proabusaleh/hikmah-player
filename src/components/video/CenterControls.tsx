import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react-native';
import React from 'react';
import {
    ActivityIndicator,
    Text,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

import { Colors } from '@/constants/theme';

interface CenterControlsProps {
  isPlaying: boolean;
  isBuffering: boolean;
  onPlayPause: () => void;
  onRewind: () => void;
  onForward: () => void;
}

export const CenterControls: React.FC<CenterControlsProps> = ({
  isPlaying,
  isBuffering,
  onPlayPause,
  onRewind,
  onForward,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onRewind} style={styles.sideButton} activeOpacity={0.6} accessibilityLabel="Rewind 10 seconds">
        <RotateCcw size={32} color={Colors.white} />
        <View style={styles.secondsBadge}><Text style={styles.secondsText}>10</Text></View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onPlayPause}
        style={styles.playButton}
        activeOpacity={0.8}
        disabled={isBuffering}
      >
        {isBuffering ? (
          <ActivityIndicator size="large" color={Colors.white} />
        ) : isPlaying ? (
          <Pause size={38} color={Colors.white} fill={Colors.white} />
        ) : (
          <Play
            size={38}
            color={Colors.white}
            fill={Colors.white}
            style={{ marginLeft: 4 }}
          />
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={onForward} style={styles.sideButton} activeOpacity={0.6} accessibilityLabel="Forward 10 seconds">
        <RotateCw size={32} color={Colors.white} />
        <View style={styles.secondsBadge}><Text style={styles.secondsText}>10</Text></View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 54,
  },
  sideButton: {
    width: 54,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.95,
  },
  secondsBadge: {
    position: 'absolute',
    top: 20,
    backgroundColor: 'transparent',
  },
  secondsText: { color: Colors.white, fontSize: 11, fontWeight: '800' },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
});
