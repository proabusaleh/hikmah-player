import { ChevronDown, ChevronUp, ListVideo, Play, PlayCircle, Trash2, X } from 'lucide-react-native';
import React from 'react';
import { FlatList, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { VideoQueueItem } from './VideoThumbnailPlaylist';

interface Props {
  visible: boolean;
  items: VideoQueueItem[];
  activeId: string;
  onClose: () => void;
  onSelect: (item: VideoQueueItem) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onPlayNext: (id: string) => void;
}

export function VideoQueueDrawer({ visible, items, activeId, onClose, onSelect, onRemove, onMove, onPlayNext }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close queue" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.heading}><ListVideo color="#10B981" size={21} /><Text style={styles.title}>Playback Queue</Text><Text style={styles.count}>{items.length}</Text></View>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close queue"><X color="#CBD5E1" size={23} /></Pressable>
          </View>
          <Text style={styles.subtitle}>NOW PLAYING & UP NEXT</Text>
          <FlatList data={items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} renderItem={({ item, index }) => {
            const active = item.id === activeId;
            return <View style={[styles.row, active && styles.activeRow]}>
              <Pressable style={styles.main} onPress={() => onSelect(item)} accessibilityRole="button" accessibilityLabel={`Play ${item.title}`}>
                {item.thumbnailUrl ? <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} /> : <View style={styles.thumbFallback}><Play color="#E2E8F0" size={18} /></View>}
                <View style={styles.info}><Text numberOfLines={1} style={[styles.name, active && styles.activeName]}>{item.title}</Text><Text style={styles.meta}>{active ? 'NOW PLAYING' : index === 0 ? 'UP NEXT' : `IN QUEUE · ${index + 1}`}</Text></View>
                {active ? <View style={styles.liveDot} /> : <PlayCircle color="#94A3B8" size={20} />}
              </Pressable>
              <View style={styles.actions}>
                <Pressable onPress={() => onMove(item.id, -1)} disabled={index === 0} style={styles.action} accessibilityLabel="Move up"><ChevronUp color={index === 0 ? '#334155' : '#CBD5E1'} size={19} /></Pressable>
                <Pressable onPress={() => onMove(item.id, 1)} disabled={index === items.length - 1} style={styles.action} accessibilityLabel="Move down"><ChevronDown color={index === items.length - 1 ? '#334155' : '#CBD5E1'} size={19} /></Pressable>
                {!active && <Pressable onPress={() => onPlayNext(item.id)} style={styles.action} accessibilityLabel="Play next"><Play color="#10B981" size={16} /></Pressable>}
                {!active && <Pressable onPress={() => onRemove(item.id)} style={styles.action} accessibilityLabel="Remove from queue"><Trash2 color="#F87171" size={16} /></Pressable>}
              </View>
            </View>;
          }} ListEmptyComponent={<Text style={styles.empty}>Your queue is empty.</Text>} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.62)' },
  sheet: { maxHeight: '78%', minHeight: '42%', backgroundColor: '#07111F', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 10, paddingBottom: 24, borderWidth: 1, borderColor: '#1E293B' },
  handle: { width: 38, height: 4, borderRadius: 3, backgroundColor: '#475569', alignSelf: 'center', marginBottom: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9 }, title: { color: '#F8FAFC', fontSize: 18, fontWeight: '800' }, count: { color: '#10B981', fontSize: 12, fontWeight: '800', backgroundColor: '#064E3B', overflow: 'hidden', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  subtitle: { color: '#64748B', fontSize: 9, letterSpacing: 1.5, fontWeight: '800', paddingHorizontal: 20, marginTop: 18, marginBottom: 8 },
  list: { paddingHorizontal: 12, paddingBottom: 12 }, row: { flexDirection: 'row', alignItems: 'center', padding: 8, borderRadius: 14, marginVertical: 3, borderWidth: 1, borderColor: 'transparent' }, activeRow: { backgroundColor: '#0B2B2B', borderColor: '#10B981' }, main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }, thumb: { width: 66, height: 42, borderRadius: 7, backgroundColor: '#172554' }, thumbFallback: { width: 66, height: 42, borderRadius: 7, backgroundColor: '#14243A', alignItems: 'center', justifyContent: 'center' }, info: { flex: 1, minWidth: 0 }, name: { color: '#CBD5E1', fontSize: 12, fontWeight: '700' }, activeName: { color: '#FFFFFF' }, meta: { color: '#64748B', fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 5 }, liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#10B981', marginHorizontal: 7 }, actions: { flexDirection: 'row', alignItems: 'center', gap: 1, marginLeft: 5 }, action: { padding: 5 }, empty: { color: '#94A3B8', textAlign: 'center', padding: 30 },
});
