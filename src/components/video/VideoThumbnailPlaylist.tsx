import { Check, Play } from 'lucide-react-native';
import React, { memo } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/constants/theme';

export interface VideoQueueItem {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
}

interface Props {
  items: VideoQueueItem[];
  activeId: string;
  onSelect: (item: VideoQueueItem) => void;
}

const Thumbnail = memo(({ item, active, onPress }: { item: VideoQueueItem; active: boolean; onPress: () => void }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.82}
    accessibilityRole="button"
    accessibilityLabel={`Play ${item.title}`}
    accessibilityState={{ selected: active }}
    style={[styles.item, active && styles.itemActive]}
  >
    <View style={styles.thumbnail}>
      {item.thumbnailUrl ? (
        <Image source={{ uri: item.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <View style={styles.placeholder}><Play size={23} color={Colors.white} fill={Colors.white} /></View>
      )}
      <View style={styles.playOverlay}><Play size={15} color={Colors.white} fill={Colors.white} /></View>
      {active ? <View style={styles.activeMark}><Check size={12} color={Colors.black} /></View> : null}
    </View>
    <Text numberOfLines={1} style={[styles.title, active && styles.titleActive]}>{item.title}</Text>
  </TouchableOpacity>
));
Thumbnail.displayName = 'VideoThumbnail';

export const VideoThumbnailPlaylist: React.FC<Props> = ({ items, activeId, onSelect }) => {
  if (items.length < 2) return null;
  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>UP NEXT</Text>
        <Text style={styles.count}>{items.length} VIDEOS</Text>
      </View>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Thumbnail item={item} active={item.id === activeId} onPress={() => onSelect(item)} />
        )}
        extraData={activeId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#050914', paddingTop: 11, paddingBottom: 12, borderTopWidth: 1, borderTopColor: 'rgba(148,163,184,0.16)' },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 9 },
  heading: { color: '#E2E8F0', fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  count: { color: '#64748B', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  listContent: { paddingHorizontal: 13, gap: 10 },
  item: { width: 124, padding: 3, borderRadius: 12, borderWidth: 2, borderColor: 'transparent', backgroundColor: 'transparent' },
  itemActive: { borderColor: '#FFFFFF', backgroundColor: '#102B35' },
  thumbnail: { height: 68, borderRadius: 8, overflow: 'hidden', backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' },
  placeholder: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F2740' },
  playOverlay: { position: 'absolute', right: 6, bottom: 5, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  activeMark: { position: 'absolute', left: 6, top: 6, width: 19, height: 19, borderRadius: 10, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#CBD5E1', fontSize: 11, fontWeight: '600', marginTop: 6, paddingHorizontal: 2 },
  titleActive: { color: '#FFFFFF', fontWeight: '800' },
});
