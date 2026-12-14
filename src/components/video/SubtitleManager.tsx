import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Captions, CheckCircle2, RefreshCw, Trash2, Pencil, FilePenLine, Eye, Search, X } from 'lucide-react-native';
import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { parseExternalSubtitles, type SubtitleCue } from '@/services/video/externalSubtitles';
import { detectSubtitleLanguage, subtitleLanguageLabel, type SubtitleLanguage } from '@/services/video/subtitleDiscovery';
import { listSubtitleTracks, parseSubtitleTrack, removeSubtitleTrack, type SubtitleTrack, updateSubtitleTrack } from '@/services/video/subtitleTracks';

const PREFIX = 'hikmah.external-subtitles.v1.';
type Entry = { key: string; mediaId: string; name: string; language: SubtitleLanguage; cueCount: number; updatedAt?: number; sourceText: string };

interface Props { mediaId?: string; onLoad: (cues: SubtitleCue[], delayMs?: number, trackName?: string) => void; }

export const SubtitleManager: React.FC<Props> = ({ mediaId, onLoad }) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [tracks, setTracks] = useState<SubtitleTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [editingTrack, setEditingTrack] = useState<SubtitleTrack | null>(null);
  const [editName, setEditName] = useState('');
  const [previewTrack, setPreviewTrack] = useState<SubtitleTrack | null>(null);

  const loadLibrary = useCallback(async () => {
    const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(PREFIX));
    const pairs = await AsyncStorage.multiGet(keys);
    const nextEntries: Entry[] = [];
    for (const [key, raw] of pairs) {
      if (!key || !raw) continue;
      try {
        const data = JSON.parse(raw) as { sourceText?: string; importedFileName?: string; updatedAt?: number };
        if (!data.sourceText) continue;
        const name = data.importedFileName || 'Pasted subtitle';
        const cues = parseExternalSubtitles(data.sourceText);
        if (!cues.length) continue;
        nextEntries.push({ key, mediaId: key.slice(PREFIX.length), name, language: detectSubtitleLanguage(name, data.sourceText), cueCount: cues.length, updatedAt: data.updatedAt, sourceText: data.sourceText });
      } catch { /* Ignore malformed individual entries; keep the rest of the library usable. */ }
    }
    nextEntries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return { entries: nextEntries, tracks: await listSubtitleTracks(mediaId) };
  }, [mediaId]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const library = await loadLibrary();
      setEntries(library.entries);
      setTracks(library.tracks);
    } catch {
      setNotice('Could not read the subtitle library.');
    } finally {
      setLoading(false);
    }
  }, [loadLibrary]);

  useEffect(() => {
    let active = true;
    void loadLibrary().then((library) => {
      if (!active) return;
      setEntries(library.entries);
      setTracks(library.tracks);
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setNotice('Could not read the subtitle library.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [loadLibrary]);

  const remove = (entry: Entry) => Alert.alert('Delete subtitle?', `Remove “${entry.name}” from this device?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await AsyncStorage.removeItem(entry.key); setNotice('Subtitle removed from library.'); await refresh(); }
      catch { setNotice('Could not delete this subtitle.'); }
    } },
  ]);

  const load = (entry: Entry) => {
    const cues = parseExternalSubtitles(entry.sourceText);
    if (!cues.length) { setNotice('This subtitle has no valid cues.'); return; }
    onLoad(cues, 0, entry.name);
    setNotice(`Loaded ${entry.name} (${subtitleLanguageLabel(entry.language)}).`);
  };

  const removeTrack = (track: SubtitleTrack) => Alert.alert('Delete subtitle track?', `Remove “${track.name}” from this device?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await removeSubtitleTrack(track.id, track.mediaId); setNotice('Subtitle track removed.'); await refresh(); }
      catch { setNotice('Could not delete this subtitle track.'); }
    } },
  ]);

  const adjustTrackDelay = async (track: SubtitleTrack, delta: number) => {
    try {
      const next = Math.max(-10000, Math.min(10000, track.delayMs + delta));
      await updateSubtitleTrack(track.id, track.mediaId, { delayMs: next });
      await refresh();
      setNotice(`Saved ${next} ms offset for ${track.name}.`);
    } catch { setNotice('Could not save track timing offset.'); }
  };

  const loadTrack = (track: SubtitleTrack) => {
    const cues = parseSubtitleTrack(track);
    if (!cues.length) { setNotice('This subtitle track has no valid cues.'); return; }
    onLoad(cues, track.delayMs, track.name);
    setNotice(`Loaded ${track.name} (${subtitleLanguageLabel(track.language)}).`);
  };

  const saveTrackName = async () => {
    if (!editingTrack) return;
    const name = editName.trim();
    if (!name) { setNotice('Enter a subtitle name.'); return; }
    try { await updateSubtitleTrack(editingTrack.id, editingTrack.mediaId, { name }); setEditingTrack(null); setNotice('Subtitle renamed.'); await refresh(); }
    catch { setNotice('Could not rename this subtitle.'); }
  };

  const replaceTrackFile = async (track: SubtitleTrack) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['text/*', 'application/octet-stream'], copyToCacheDirectory: true, multiple: false });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (!/\.(srt|vtt)$/i.test(asset.name || '')) { setNotice('Choose an .srt or .vtt file.'); return; }
      const info = await FileSystem.getInfoAsync(asset.uri);
      if (!info.exists || (typeof info.size === 'number' && info.size > 5_000_000)) { setNotice('File is missing or exceeds 5 MB.'); return; }
      const sourceText = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.UTF8 });
      if (sourceText.length > 5_000_000 || !parseExternalSubtitles(sourceText).length) { setNotice('Replacement file has no valid subtitle cues or exceeds 5 MB.'); return; }
      await updateSubtitleTrack(track.id, track.mediaId, { sourceText, name: asset.name || track.name, delayMs: track.delayMs });
      setNotice(`Replaced subtitle file: ${asset.name || track.name}`); await refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not replace subtitle.'); }
  };

  const filteredTracks = tracks.filter((track) => `${track.name} ${track.language} ${subtitleLanguageLabel(track.language)}`.toLowerCase().includes(query.trim().toLowerCase()));

  return <View style={styles.container}>
    <View style={styles.header}>
      <View style={styles.heading}><Captions size={17} color={Colors.secondary} /><Text style={styles.title}>Subtitle library</Text></View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Refresh subtitle library" onPress={() => void refresh()} style={styles.refresh}><RefreshCw size={15} color={Colors.secondary} /></TouchableOpacity>
    </View>
    <Text style={styles.help}>Subtitles saved locally for your videos. Select one to load it into the current player.</Text>
    {notice ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text> : null}
    {tracks.length > 0 ? <Text style={styles.sectionTitle}>Multi-track subtitles · {tracks.length}</Text> : null}
    {tracks.length > 0 ? <View style={styles.searchBox}><Search size={14} color={Colors.muted}/><TextInput value={query} onChangeText={setQuery} placeholder="Search tracks or language" placeholderTextColor={Colors.muted} style={styles.searchInput}/>{query ? <TouchableOpacity onPress={() => setQuery('')}><X size={14} color={Colors.muted}/></TouchableOpacity> : null}</View> : null}
    {filteredTracks.map((track) => <View key={track.id} style={styles.item}><View style={styles.itemMain}><Text numberOfLines={1} style={styles.fileName}>{track.name}</Text><Text style={styles.meta}>{subtitleLanguageLabel(track.language)} · {parseSubtitleTrack(track).length.toLocaleString()} cues</Text><View style={styles.delayRow}><TouchableOpacity accessibilityRole="button" onPress={() => void adjustTrackDelay(track, -250)} style={styles.delayButton}><Text style={styles.delayText}>−250</Text></TouchableOpacity><Text style={styles.delayValue}>{track.delayMs} ms</Text><TouchableOpacity accessibilityRole="button" onPress={() => void adjustTrackDelay(track, 250)} style={styles.delayButton}><Text style={styles.delayText}>+250</Text></TouchableOpacity></View><View style={styles.trackActions}><TouchableOpacity accessibilityRole="button" onPress={() => setPreviewTrack(track)} style={styles.smallAction}><Eye size={13} color={Colors.secondary}/><Text style={styles.smallActionText}>Preview</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" onPress={() => { setEditingTrack(track); setEditName(track.name); }} style={styles.smallAction}><Pencil size={13} color={Colors.secondary}/><Text style={styles.smallActionText}>Rename</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" onPress={() => void replaceTrackFile(track)} style={styles.smallAction}><FilePenLine size={13} color={Colors.secondary}/><Text style={styles.smallActionText}>Replace</Text></TouchableOpacity></View></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={`Load ${track.name}`} onPress={() => loadTrack(track)} style={styles.action}><CheckCircle2 size={17} color={Colors.secondary} /></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete ${track.name}`} onPress={() => removeTrack(track)} style={styles.action}><Trash2 size={16} color={Colors.warning} /></TouchableOpacity></View>)}
    {tracks.length > 0 && filteredTracks.length === 0 ? <Text style={styles.empty}>No subtitle tracks match your search.</Text> : null}
    {loading ? <Text style={styles.empty}>Loading library…</Text> : entries.length === 0 && tracks.length === 0 ? <Text style={styles.empty}>No saved subtitles yet. Import an SRT or VTT file below.</Text> : entries.map((entry) => {
      const isCurrent = entry.mediaId === (mediaId || 'current');
      return <View key={entry.key} style={styles.item}>
        <View style={styles.itemMain}>
          <Text numberOfLines={1} style={styles.fileName}>{entry.name}</Text>
          <Text style={styles.meta}>{subtitleLanguageLabel(entry.language)} · {entry.cueCount.toLocaleString()} cues{isCurrent ? ' · Current video' : ''}</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Load ${entry.name}`} onPress={() => load(entry)} style={styles.action}><CheckCircle2 size={17} color={Colors.secondary} /></TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete ${entry.name}`} onPress={() => remove(entry)} style={styles.action}><Trash2 size={16} color={Colors.warning} /></TouchableOpacity>
      </View>;
    })}
    <Modal transparent visible={!!editingTrack} animationType="fade" onRequestClose={() => setEditingTrack(null)}><View style={styles.modalBackdrop}><View style={styles.modalCard}><Text style={styles.modalTitle}>Rename subtitle</Text><TextInput value={editName} onChangeText={setEditName} autoFocus placeholder="Subtitle name" placeholderTextColor={Colors.muted} style={styles.modalInput}/><View style={styles.modalActions}><TouchableOpacity onPress={() => setEditingTrack(null)} style={styles.modalButton}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity><TouchableOpacity onPress={() => void saveTrackName()} style={[styles.modalButton, styles.modalPrimary]}><Text style={styles.modalSave}>Save</Text></TouchableOpacity></View></View></View></Modal>
    <Modal transparent visible={!!previewTrack} animationType="fade" onRequestClose={() => setPreviewTrack(null)}><View style={styles.modalBackdrop}><View style={styles.modalCard}><Text style={styles.modalTitle}>{previewTrack?.name || 'Subtitle preview'}</Text><Text style={styles.meta}>{previewTrack ? subtitleLanguageLabel(previewTrack.language) : ''} · First 8 cues</Text>{previewTrack ? parseSubtitleTrack(previewTrack).slice(0, 8).map((cue, index) => <Text key={`${cue.start}-${index}`} style={styles.previewCue}>{cue.text}</Text>) : null}<TouchableOpacity onPress={() => setPreviewTrack(null)} style={[styles.modalButton, styles.modalPrimary, { alignSelf: 'flex-end', marginTop: 12 }]}><Text style={styles.modalSave}>Close</Text></TouchableOpacity></View></View></Modal>
  </View>;
};

const styles = StyleSheet.create({
  container: { gap: Spacing.sm, paddingBottom: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  title: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  sectionTitle: { color: Colors.secondary, fontSize: 12, fontWeight: '800', marginTop: Spacing.xs },
  delayRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  delayButton: { paddingHorizontal: 7, paddingVertical: 3, backgroundColor: Colors.card, borderRadius: 5 },
  delayText: { color: Colors.text, fontSize: 9, fontWeight: '700' },
  delayValue: { color: Colors.secondary, fontSize: 9, minWidth: 45, textAlign: 'center' },
  refresh: { padding: 8, borderRadius: BorderRadius.sm, backgroundColor: Colors.card },
  help: { color: Colors.muted, fontSize: 11, lineHeight: 16 },
  notice: { color: Colors.secondary, fontSize: 11 },
  empty: { color: Colors.muted, fontSize: 12, padding: Spacing.md, backgroundColor: Colors.card, borderRadius: BorderRadius.md },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border },
  itemMain: { flex: 1, gap: 3 },
  fileName: { color: Colors.text, fontSize: 12, fontWeight: '700' },
  meta: { color: Colors.muted, fontSize: 10 },
  action: { padding: 8 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.card, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 10 },
  searchInput: { flex: 1, color: Colors.text, fontSize: 12, paddingVertical: 9 },
  trackActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 5 },
  smallAction: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3 },
  smallActionText: { color: Colors.secondary, fontSize: 10, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', padding: 22 },
  modalCard: { backgroundColor: Colors.background, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: 16, gap: 10, maxHeight: '80%' },
  modalTitle: { color: Colors.text, fontSize: 15, fontWeight: '800' },
  modalInput: { color: Colors.text, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: 10, fontSize: 13 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  modalButton: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: BorderRadius.md, backgroundColor: Colors.card },
  modalPrimary: { backgroundColor: Colors.secondary },
  modalCancel: { color: Colors.text, fontSize: 12, fontWeight: '700' },
  modalSave: { color: '#052E25', fontSize: 12, fontWeight: '800' },
  previewCue: { color: Colors.text, fontSize: 12, lineHeight: 18, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: Colors.border },
});
