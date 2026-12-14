import {
    Check,
    Gauge,
    Monitor,
    RectangleHorizontal,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import {
    PLAYBACK_SPEEDS,
    QUALITY_PRESETS
} from '@/services/video/videoEngine';
import { type AspectRatioMode, useSettingsStore } from '@/store/useSettingsStore';

const ASPECT_RATIOS: { value: AspectRatioMode; label: string; icon: string }[] = [
  { value: 'fit', label: 'Fit', icon: '⊡' },
  { value: 'fill', label: 'Fill', icon: '⊞' },
  { value: 'stretch', label: 'Stretch', icon: '↔' },
  { value: '16:9', label: '16:9', icon: '▭' },
  { value: '4:3', label: '4:3', icon: '□' },
];

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
  <View style={styles.sectionHeader}>
    {icon}
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const Chip: React.FC<{ label: string; isActive: boolean; onPress: () => void }> = ({
  label,
  isActive,
  onPress,
}) => (
  <TouchableOpacity
    style={[styles.chip, isActive && styles.chipActive]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{label}</Text>
    {isActive ? <Check size={12} color={Colors.background} /> : null}
  </TouchableOpacity>
);

export const PlaybackSettings: React.FC = () => {
  const { playbackSpeed, quality, aspectRatio, updateSetting } = useSettingsStore();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <SectionTitle icon={<Gauge size={18} color={Colors.secondary} />} title="Playback Speed" />
      <View style={styles.chipGrid}>
        {PLAYBACK_SPEEDS.map((speed) => (
          <Chip
            key={speed}
            label={`${speed}x`}
            isActive={playbackSpeed === speed}
            onPress={() => updateSetting('playbackSpeed', speed)}
          />
        ))}
      </View>

      <View style={styles.sectionGap} />
      <SectionTitle icon={<Monitor size={18} color={Colors.info} />} title="Video Quality" />
      <View style={styles.chipGrid}>
        {QUALITY_PRESETS.map((preset) => (
          <Chip
            key={preset.value}
            label={preset.label}
            isActive={quality === preset.value}
            onPress={() => updateSetting('quality', preset.value)}
          />
        ))}
      </View>

      <View style={styles.qualityNote}>
        <Text style={styles.qualityNoteText}>
          Quality selection applies only when the video source provides matching quality variants. Local files keep their original resolution.
        </Text>
      </View>

      <View style={styles.divider} />
      <SectionTitle icon={<RectangleHorizontal size={18} color={Colors.muted} />} title="Aspect Ratio" />
      <View style={styles.chipGrid}>
        {ASPECT_RATIOS.map((ratio) => (
          <Chip
            key={ratio.value}
            label={`${ratio.icon} ${ratio.label}`}
            isActive={aspectRatio === ratio.value}
            onPress={() => updateSetting('aspectRatio', ratio.value)}
          />
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: Spacing.lg,
  },
  qualityNote: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.18)',
  },
  qualityNoteText: { fontSize: 12, lineHeight: 18, color: Colors.muted },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h4,
    fontSize: 14,
    color: Colors.text,
  },
  sectionGap: {
    height: Spacing.xl,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  chipTextActive: {
    color: Colors.background,
    fontWeight: '800',
  },
  expandableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  currentValue: {
    fontSize: 13,
    color: Colors.secondary,
    fontWeight: '600',
  },
  expandableContent: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  listOptionActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  listOptionText: {
    fontSize: 14,
    color: Colors.muted,
    fontWeight: '500',
  },
  listOptionTextActive: {
    color: Colors.secondary,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
});
