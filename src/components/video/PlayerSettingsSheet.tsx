import { Gauge, Monitor, Settings2, Captions } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BottomSheet } from '@/components/common/BottomSheet';
import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { useSettingsStore } from '@/store/useSettingsStore';
import { AdvancedSettings } from './settings/AdvancedSettings';
import { DisplaySettings } from './settings/DisplaySettings';
import { PlaybackSettings } from './settings/PlaybackSettings';
import { TrackSelectionSettings } from './TrackSelectionSettings';
import { ExternalSubtitleSettings } from './ExternalSubtitleSettings';
import { SubtitleManager } from './SubtitleManager';
import type { SubtitleCue } from '@/services/video/externalSubtitles';
import type { SelectableTrack } from '@/services/video/trackSelection';

type SettingsTab = 'playback' | 'display' | 'advanced' | 'tracks';

const TABS: { key: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { key: 'playback', label: 'Playback', icon: <Gauge size={16} color={Colors.secondary} /> },
  { key: 'display', label: 'Display', icon: <Monitor size={16} color={Colors.info} /> },
  { key: 'advanced', label: 'Advanced', icon: <Settings2 size={16} color={Colors.warning} /> },
  { key: 'tracks', label: 'Tracks', icon: <Captions size={16} color={Colors.secondary} /> },
];

interface PlayerSettingsSheetProps {
  visible: boolean;
  onClose: () => void;
  player?: { availableAudioTracks?: SelectableTrack[]; availableSubtitleTracks?: SelectableTrack[]; audioTrack?: SelectableTrack | null; subtitleTrack?: SelectableTrack | null; selectAudioTrack?: (track: SelectableTrack | null) => void; selectSubtitleTrack?: (track: SelectableTrack | null) => void } | null;
  isWeb?: boolean;
  mediaId?: string;
  subtitleCues: SubtitleCue[];
  activeSubtitleName: string;
  onSubtitleNameChange: (name: string) => void;
  subtitlesEnabled: boolean;
  onSubtitlesEnabledChange: (enabled: boolean) => void;
  onSubtitleCuesChange: (cues: SubtitleCue[]) => void;
  subtitleDelayMs: number;
  onSubtitleDelayChange: (delayMs: number) => void;
  subtitleFontSize: number;
  onSubtitleFontSizeChange: (fontSize: number) => void;
  subtitleTextColor: string; onSubtitleTextColorChange: (color: string) => void;
  subtitleBackgroundOpacity: number; onSubtitleBackgroundOpacityChange: (opacity: number) => void;
  subtitleVerticalOffset: number; onSubtitleVerticalOffsetChange: (offset: number) => void;
  subtitleFontFamily: 'system' | 'serif' | 'rounded' | 'mono'; onSubtitleFontFamilyChange: (value: 'system' | 'serif' | 'rounded' | 'mono') => void;
  subtitleFontWeight: '500' | '600' | '700' | '800'; onSubtitleFontWeightChange: (value: '500' | '600' | '700' | '800') => void;
  subtitleOutline: boolean; onSubtitleOutlineChange: (value: boolean) => void;
  subtitleBackgroundEnabled: boolean; onSubtitleBackgroundEnabledChange: (value: boolean) => void;
}

export const PlayerSettingsSheet: React.FC<PlayerSettingsSheetProps> = ({ visible, onClose, player = null, isWeb = false, mediaId, subtitleCues, activeSubtitleName, onSubtitleNameChange, subtitlesEnabled, onSubtitlesEnabledChange, onSubtitleCuesChange, subtitleDelayMs, onSubtitleDelayChange, subtitleFontSize, onSubtitleFontSizeChange, subtitleTextColor, onSubtitleTextColorChange, subtitleBackgroundOpacity, onSubtitleBackgroundOpacityChange, subtitleVerticalOffset, onSubtitleVerticalOffsetChange, subtitleFontFamily, onSubtitleFontFamilyChange, subtitleFontWeight, onSubtitleFontWeightChange, subtitleOutline, onSubtitleOutlineChange, subtitleBackgroundEnabled, onSubtitleBackgroundEnabledChange }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('playback');
  const { isLoaded, loadSettings, playbackSpeed, quality } = useSettingsStore();

  useEffect(() => {
    if (visible && !isLoaded) {
      void loadSettings();
    }
  }, [visible, isLoaded, loadSettings]);

  const renderContent = () => {
    switch (activeTab) {
      case 'playback':
        return <PlaybackSettings />;
      case 'display':
        return <DisplaySettings />;
      case 'advanced':
        return <AdvancedSettings />;
      case 'tracks':
        return <View><TrackSelectionSettings player={player} isWeb={isWeb} onEmbeddedSubtitleSelected={() => { onSubtitlesEnabledChange(false); onSubtitleNameChange('Embedded subtitle track'); }} /><View style={styles.externalDivider} /><View style={styles.subtitleStatus}><View style={{ flex: 1 }}><Text style={styles.subtitleStatusTitle}>External subtitle</Text><Text style={styles.subtitleStatusMeta}>{activeSubtitleName || 'No external track selected'}</Text></View><TouchableOpacity onPress={() => onSubtitlesEnabledChange(!subtitlesEnabled)} style={[styles.subtitleToggle, subtitlesEnabled && styles.subtitleToggleActive]}><Text style={[styles.subtitleToggleText, subtitlesEnabled && styles.subtitleToggleTextActive]}>{subtitlesEnabled ? 'ON' : 'OFF'}</Text></TouchableOpacity></View><SubtitleManager mediaId={mediaId} onLoad={(cues, trackDelay, trackName) => { onSubtitleCuesChange(cues); if (typeof trackDelay === 'number') onSubtitleDelayChange(trackDelay); if (trackName) { onSubtitleNameChange(trackName); onSubtitlesEnabledChange(true); player?.selectSubtitleTrack?.(null); } }} /><View style={styles.externalDivider} /><ExternalSubtitleSettings mediaId={mediaId} trackName={activeSubtitleName} cues={subtitleCues} onCuesChange={onSubtitleCuesChange} delayMs={subtitleDelayMs} onDelayChange={onSubtitleDelayChange} fontSize={subtitleFontSize} onFontSizeChange={onSubtitleFontSizeChange} textColor={subtitleTextColor} onTextColorChange={onSubtitleTextColorChange} backgroundOpacity={subtitleBackgroundOpacity} onBackgroundOpacityChange={onSubtitleBackgroundOpacityChange} verticalOffset={subtitleVerticalOffset} onVerticalOffsetChange={onSubtitleVerticalOffsetChange} fontFamily={subtitleFontFamily} onFontFamilyChange={onSubtitleFontFamilyChange} fontWeight={subtitleFontWeight} onFontWeightChange={onSubtitleFontWeightChange} outline={subtitleOutline} onOutlineChange={onSubtitleOutlineChange} backgroundEnabled={subtitleBackgroundEnabled} onBackgroundEnabledChange={onSubtitleBackgroundEnabledChange} /></View>;
      default:
        return null;
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} height={620} title="Player Settings">
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.7}
            >
              {tab.icon}
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
              {isActive ? <View style={styles.tabIndicator} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.storeHint}>
        <Text style={styles.storeHintText}>Current: {playbackSpeed}x · {quality}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        {renderContent()}
        <View style={{ height: Spacing.huge }} />
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  subtitleStatus: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: BorderRadius.md, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, marginBottom: 10 },
  subtitleStatusTitle: { color: Colors.text, fontSize: 12, fontWeight: '700' },
  subtitleStatusMeta: { color: Colors.muted, fontSize: 10, marginTop: 2 },
  subtitleToggle: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.border },
  subtitleToggleActive: { backgroundColor: Colors.secondary },
  subtitleToggleText: { color: Colors.text, fontSize: 10, fontWeight: '800' },
  subtitleToggleTextActive: { color: '#052E25' },
  externalDivider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.xl },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xl,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    minHeight: 46,
    borderRadius: BorderRadius.md,
    position: 'relative',
  },
  tabActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
  },
  tabLabelActive: {
    color: Colors.secondary,
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 2,
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.secondary,
  },
  content: {
    flex: 1,
  },
  storeHint: {
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  storeHintText: {
    fontSize: 11,
    letterSpacing: 0.25,
    color: Colors.muted,
    textAlign: 'center',
  },
});
