import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Captions, Check, Trash2 } from 'lucide-react-native';
import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { parseExternalSubtitles, type SubtitleCue } from '@/services/video/externalSubtitles';
import { detectSubtitleLanguage, subtitleLanguageLabel } from '@/services/video/subtitleDiscovery';
import { addSubtitleTrack } from '@/services/video/subtitleTracks';
import { cleanSubtitleCues, correctSubtitleDrift, diagnoseSubtitles, estimateSubtitleOffset, serializeSrt } from '@/services/video/subtitleSmartTools';

interface Props {
  mediaId?: string;
  trackName?: string;
  cues: SubtitleCue[];
  onCuesChange: (cues: SubtitleCue[]) => void;
  delayMs: number;
  onDelayChange: (delayMs: number) => void;
  fontSize: number;
  onFontSizeChange: (fontSize: number) => void;
  textColor: string;
  onTextColorChange: (color: string) => void;
  backgroundOpacity: number;
  onBackgroundOpacityChange: (opacity: number) => void;
  verticalOffset: number;
  onVerticalOffsetChange: (offset: number) => void;
  fontFamily: 'system' | 'serif' | 'rounded' | 'mono'; onFontFamilyChange: (value: 'system' | 'serif' | 'rounded' | 'mono') => void;
  fontWeight: '500' | '600' | '700' | '800'; onFontWeightChange: (value: '500' | '600' | '700' | '800') => void;
  outline: boolean; onOutlineChange: (value: boolean) => void;
  backgroundEnabled: boolean; onBackgroundEnabledChange: (value: boolean) => void;
}

const keyFor = (mediaId?: string) => `hikmah.external-subtitles.v1.${mediaId || 'current'}`;
const profileKeyFor = (mediaId?: string, trackName?: string) => `hikmah.subtitle-profile.v1.${mediaId || 'current'}.${encodeURIComponent(trackName || 'default')}`;

export const ExternalSubtitleSettings: React.FC<Props> = ({ mediaId, trackName, cues, onCuesChange, delayMs, onDelayChange, fontSize, onFontSizeChange, textColor, onTextColorChange, backgroundOpacity, onBackgroundOpacityChange, verticalOffset, onVerticalOffsetChange, fontFamily, onFontFamilyChange, fontWeight, onFontWeightChange, outline, onOutlineChange, backgroundEnabled, onBackgroundEnabledChange }) => {
  const [sourceText, setSourceText] = useState('');
  const [message, setMessage] = useState('Choose an SRT/VTT file or paste subtitle text.');
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState<'bn' | 'en' | 'ar' | 'unknown'>('unknown');
  const [recentFiles, setRecentFiles] = useState<{ name: string; importedAt: number }[]>([]);
  const [videoAnchorA, setVideoAnchorA] = useState('');
  const [cueAnchorA, setCueAnchorA] = useState('');
  const [videoAnchorB, setVideoAnchorB] = useState('');
  const [cueAnchorB, setCueAnchorB] = useState('');
  const [diagnosticSummary, setDiagnosticSummary] = useState('');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(keyFor(mediaId)).then((raw) => {
      if (!active || !raw) return;
      try {
        const saved = JSON.parse(raw) as { sourceText?: string; delayMs?: number; fontSize?: number; textColor?: string; backgroundOpacity?: number; verticalOffset?: number; fontFamily?: 'system' | 'serif' | 'rounded' | 'mono'; fontWeight?: '500' | '600' | '700' | '800'; outline?: boolean; backgroundEnabled?: boolean; importedFileName?: string; recentFiles?: { name: string; importedAt: number }[] };
        if (saved.sourceText) {
          setSourceText(saved.sourceText);
          onCuesChange(parseExternalSubtitles(saved.sourceText));
        }
        if (typeof saved.importedFileName === 'string') { setImportedFileName(saved.importedFileName); setDetectedLanguage(detectSubtitleLanguage(saved.importedFileName, saved.sourceText || '')); }
        if (Array.isArray(saved.recentFiles)) setRecentFiles(saved.recentFiles.filter((item) => item && typeof item.name === 'string' && Number.isFinite(item.importedAt)).slice(0, 5));
        if (Number.isFinite(saved.delayMs)) onDelayChange(Math.max(-10000, Math.min(10000, saved.delayMs ?? 0)));
        if (Number.isFinite(saved.fontSize)) onFontSizeChange(Math.max(14, Math.min(32, saved.fontSize ?? 20)));
        if (typeof saved.textColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(saved.textColor)) onTextColorChange(saved.textColor);
        if (Number.isFinite(saved.backgroundOpacity)) onBackgroundOpacityChange(Math.max(0, Math.min(1, saved.backgroundOpacity ?? 0.78)));
        if (Number.isFinite(saved.verticalOffset)) onVerticalOffsetChange(Math.max(40, Math.min(180, saved.verticalOffset ?? 82)));
        if (['system','serif','rounded','mono'].includes(saved.fontFamily || '')) onFontFamilyChange(saved.fontFamily!);
        if (['500','600','700','800'].includes(saved.fontWeight || '')) onFontWeightChange(saved.fontWeight!);
        if (typeof saved.outline === 'boolean') onOutlineChange(saved.outline);
        if (typeof saved.backgroundEnabled === 'boolean') onBackgroundEnabledChange(saved.backgroundEnabled);
      } catch { setMessage('Saved subtitle settings could not be read. You can paste the subtitle again.'); }
    }).catch(() => setMessage('Subtitle settings could not be loaded.'));
    return () => { active = false; };
  // mediaId intentionally scopes persisted subtitle text to the selected video.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaId, trackName]);

  const persist = async (nextText: string, nextDelay = delayMs, nextFontSize = fontSize, nextColor = textColor, nextOpacity = backgroundOpacity, nextOffset = verticalOffset, nextFileName = importedFileName, nextRecent = recentFiles) => {
    try { await AsyncStorage.setItem(keyFor(mediaId), JSON.stringify({ sourceText: nextText, delayMs: nextDelay, fontSize: nextFontSize, textColor: nextColor, backgroundOpacity: nextOpacity, verticalOffset: nextOffset, fontFamily, fontWeight, outline, backgroundEnabled, importedFileName: nextFileName, recentFiles: nextRecent, updatedAt: Date.now() })); }
    catch { setMessage('Could not save subtitle settings. Check available storage.'); }
  };

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(profileKeyFor(mediaId, trackName)).then((raw) => {
      if (!active || !raw) return;
      try { const profile = JSON.parse(raw) as { fontFamily?: string; fontWeight?: string; outline?: boolean; backgroundEnabled?: boolean; fontSize?: number; textColor?: string; backgroundOpacity?: number; verticalOffset?: number };
        if (['system','serif','rounded','mono'].includes(profile.fontFamily || '')) onFontFamilyChange(profile.fontFamily as Props['fontFamily']);
        if (['500','600','700','800'].includes(profile.fontWeight || '')) onFontWeightChange(profile.fontWeight as Props['fontWeight']);
        if (typeof profile.outline === 'boolean') onOutlineChange(profile.outline);
        if (typeof profile.backgroundEnabled === 'boolean') onBackgroundEnabledChange(profile.backgroundEnabled);
        if (Number.isFinite(profile.fontSize)) onFontSizeChange(Math.max(14, Math.min(32, profile.fontSize!)));
        if (typeof profile.textColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(profile.textColor)) onTextColorChange(profile.textColor);
        if (Number.isFinite(profile.backgroundOpacity)) onBackgroundOpacityChange(Math.max(0, Math.min(1, profile.backgroundOpacity!)));
        if (Number.isFinite(profile.verticalOffset)) onVerticalOffsetChange(Math.max(40, Math.min(180, profile.verticalOffset!)));
      } catch { setMessage('Subtitle appearance profile could not be read.'); }
    }).catch(() => {});
    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaId, trackName]);

  useEffect(() => {
    void AsyncStorage.setItem(profileKeyFor(mediaId, trackName), JSON.stringify({ fontFamily, fontWeight, outline, backgroundEnabled, fontSize, textColor, backgroundOpacity, verticalOffset, updatedAt: Date.now() })).catch(() => setMessage('Could not save subtitle appearance profile.'));
  }, [mediaId, trackName, fontFamily, fontWeight, outline, backgroundEnabled, fontSize, textColor, backgroundOpacity, verticalOffset]);

  const importSubtitleFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/*', 'application/x-subrip', 'application/octet-stream'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const name = asset.name || 'subtitle-file';
      if (!/\.(srt|vtt)$/i.test(name)) {
        setMessage('Unsupported file. Please choose a .srt or .vtt subtitle.');
        return;
      }
      const info = await FileSystem.getInfoAsync(asset.uri);
      if (!info.exists || (typeof info.size === 'number' && info.size > 5_000_000)) {
        setMessage('Subtitle file is missing or larger than the 5 MB import limit.');
        return;
      }
      const contents = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.UTF8 });
      if (!contents.trim() || contents.length > 5_000_000) {
        setMessage('Subtitle file is empty or larger than the 5 MB import limit.');
        return;
      }
      const parsed = parseExternalSubtitles(contents);
      if (!parsed.length) {
        setMessage('No valid SRT/WebVTT cues found in this file.');
        return;
      }
      const nextRecent = [{ name, importedAt: Date.now() }, ...recentFiles.filter((item) => item.name !== name)].slice(0, 5);
      setSourceText(contents);
      setImportedFileName(name);
      setDetectedLanguage(detectSubtitleLanguage(name, contents));
      setRecentFiles(nextRecent);
      onCuesChange(parsed);
      await persist(contents, delayMs, fontSize, textColor, backgroundOpacity, verticalOffset, name, nextRecent);
      await addSubtitleTrack(mediaId, name, contents);
      setMessage(`Imported ${name} · ${parsed.length.toLocaleString()} cues loaded.`);
    } catch (error) {
      setMessage(error instanceof Error ? `Could not import subtitle: ${error.message}` : 'Could not import subtitle file.');
    }
  };

  const apply = () => {
    const parsed = parseExternalSubtitles(sourceText);
    if (!parsed.length) { setMessage('No valid SRT/WebVTT cues found. Check the timestamps and format.'); return; }
    onCuesChange(parsed);
    void persist(sourceText);
    void addSubtitleTrack(mediaId, importedFileName || 'Pasted subtitle', sourceText).catch(() => setMessage('Subtitle loaded, but could not add it to the multi-track library.'));
    setMessage(`Loaded ${parsed.length.toLocaleString()} subtitle cues.`);
  };

  const clear = () => {
    setSourceText(''); setImportedFileName(null); setDetectedLanguage('unknown'); onCuesChange([]); setMessage('External subtitles cleared.');
    void AsyncStorage.removeItem(keyFor(mediaId)).catch(() => setMessage('Could not remove saved subtitles.'));
  };

  const adjustDelay = (delta: number) => {
    const next = Math.max(-10000, Math.min(10000, delayMs + delta));
    onDelayChange(next); void persist(sourceText, next);
  };
  const adjustFont = (delta: number) => {
    const next = Math.max(14, Math.min(32, fontSize + delta));
    onFontSizeChange(next); void persist(sourceText, delayMs, next);
  };
  const colors = ['#FFFFFF', '#FFE082', '#80DEEA', '#A5D6A7'];
  const runDiagnostics = () => { const report = diagnoseSubtitles(cues); setDiagnosticSummary(`${report.total} cues · ${report.invalid} invalid · ${report.overlaps} overlaps · ${report.duplicates} duplicates · ${report.longLines} long lines · ${report.averageReadingSpeed} words/min`); };
  const applyAnchorSync = () => { const video = Number(videoAnchorA); const subtitle = Number(cueAnchorA); if (!videoAnchorA.trim() || !cueAnchorA.trim() || !Number.isFinite(video) || !Number.isFinite(subtitle)) { setMessage('Enter valid video and subtitle timestamps in seconds.'); return; } const next = estimateSubtitleOffset(video, subtitle); onDelayChange(next); void persist(sourceText, next); setMessage(`Smart sync applied: ${next > 0 ? '+' : ''}${next} ms offset.`); };
  const applyDriftCorrection = () => { const values = [cueAnchorA, videoAnchorA, cueAnchorB, videoAnchorB].map(Number); if ([cueAnchorA, videoAnchorA, cueAnchorB, videoAnchorB].some((value) => !value.trim()) || !values.every(Number.isFinite) || values[0] >= values[2] || values[1] >= values[3]) { setMessage('Enter two valid anchors in chronological order.'); return; } const corrected = correctSubtitleDrift(cues, values[0], values[1], values[2], values[3]); const nextText = serializeSrt(corrected); onCuesChange(corrected); setSourceText(nextText); void persist(nextText); setMessage('Subtitle drift correction applied using two sync anchors.'); };
  const runCleanup = () => { const cleaned = cleanSubtitleCues(cues); const nextText = serializeSrt(cleaned); onCuesChange(cleaned); setSourceText(nextText); void persist(nextText); setMessage(`Smart cleanup complete: ${cues.length - cleaned.length} invalid/duplicate cues removed.`); };
  const adjustOpacity = (delta: number) => { const next = Math.max(0, Math.min(1, Math.round((backgroundOpacity + delta) * 100) / 100)); onBackgroundOpacityChange(next); void persist(sourceText, delayMs, fontSize, textColor, next); };
  const adjustOffset = (delta: number) => { const next = Math.max(40, Math.min(180, verticalOffset + delta)); onVerticalOffsetChange(next); void persist(sourceText, delayMs, fontSize, textColor, backgroundOpacity, next); };

  return <View style={styles.container}>
    <View style={styles.heading}><Captions size={18} color={Colors.secondary} /><Text style={styles.title}>External subtitles</Text></View>
    <Text style={styles.help}>Import a local .srt or .vtt file, or paste subtitle text manually. Files are read locally and limited to 5 MB.</Text>
    <TouchableOpacity accessibilityRole="button" style={styles.primaryButton} onPress={() => void importSubtitleFile()}><Captions size={16} color="#052E25" /><Text style={styles.primaryText}>Choose subtitle file</Text></TouchableOpacity>
    {importedFileName ? <Text style={styles.fileLabel}>Current file: {importedFileName} · Language: {subtitleLanguageLabel(detectedLanguage)}</Text> : null}
    {recentFiles.length > 0 ? <Text style={styles.footer}>Recent imports: {recentFiles.map((item) => item.name).join(' · ')}</Text> : null}
    <TextInput value={sourceText} onChangeText={setSourceText} multiline textAlignVertical="top" autoCapitalize="none" autoCorrect={false} placeholder={'WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nSubtitle text'} placeholderTextColor={Colors.muted} style={styles.input} accessibilityLabel="Subtitle file contents" />
    <View style={styles.actions}>
      <TouchableOpacity accessibilityRole="button" style={styles.primaryButton} onPress={apply}><Check size={16} color="#052E25" /><Text style={styles.primaryText}>Load subtitles</Text></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={clear}><Trash2 size={15} color={Colors.text} /><Text style={styles.secondaryText}>Clear</Text></TouchableOpacity>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
    <View style={styles.smartPanel}>
      <Text style={styles.controlLabel}>Smart Sync & AI-assisted tools (on-device)</Text>
      <Text style={styles.help}>Match a subtitle cue to the video time. Use two anchors to correct gradual timing drift. No cloud AI request is made.</Text>
      <View style={styles.anchorRow}><TextInput value={videoAnchorA} onChangeText={setVideoAnchorA} keyboardType="decimal-pad" placeholder="Video time (sec)" placeholderTextColor={Colors.muted} style={styles.anchorInput} /><TextInput value={cueAnchorA} onChangeText={setCueAnchorA} keyboardType="decimal-pad" placeholder="Cue time (sec)" placeholderTextColor={Colors.muted} style={styles.anchorInput} /></View>
      <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={applyAnchorSync}><Text style={styles.secondaryText}>Auto-sync from one anchor</Text></TouchableOpacity>
      <View style={styles.anchorRow}><TextInput value={videoAnchorB} onChangeText={setVideoAnchorB} keyboardType="decimal-pad" placeholder="2nd video time" placeholderTextColor={Colors.muted} style={styles.anchorInput} /><TextInput value={cueAnchorB} onChangeText={setCueAnchorB} keyboardType="decimal-pad" placeholder="2nd cue time" placeholderTextColor={Colors.muted} style={styles.anchorInput} /></View>
      <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={applyDriftCorrection}><Text style={styles.secondaryText}>Correct timing drift (2 anchors)</Text></TouchableOpacity>
      <View style={styles.actions}><TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={runDiagnostics}><Text style={styles.secondaryText}>Analyze subtitles</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={runCleanup}><Text style={styles.secondaryText}>Smart cleanup</Text></TouchableOpacity></View>
      {diagnosticSummary ? <Text accessibilityLiveRegion="polite" style={styles.message}>{diagnosticSummary}</Text> : null}
    </View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Timing offset</Text><View style={styles.stepper}><TouchableOpacity onPress={() => adjustDelay(-250)} style={styles.step}><Text style={styles.stepText}>−250</Text></TouchableOpacity><Text style={styles.value}>{delayMs} ms</Text><TouchableOpacity onPress={() => adjustDelay(250)} style={styles.step}><Text style={styles.stepText}>+250</Text></TouchableOpacity></View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Text size</Text><View style={styles.stepper}><TouchableOpacity onPress={() => adjustFont(-2)} style={styles.step}><Text style={styles.stepText}>A−</Text></TouchableOpacity><Text style={styles.value}>{fontSize}</Text><TouchableOpacity onPress={() => adjustFont(2)} style={styles.step}><Text style={styles.stepText}>A+</Text></TouchableOpacity></View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Text color</Text><View style={styles.swatches}>{colors.map((color) => <TouchableOpacity key={color} accessibilityRole="button" accessibilityLabel={`Subtitle color ${color}`} accessibilityState={{ selected: textColor === color }} onPress={() => { onTextColorChange(color); void persist(sourceText, delayMs, fontSize, color); }} style={[styles.swatch, { backgroundColor: color }, textColor === color && styles.swatchSelected]} />)}</View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Background opacity</Text><View style={styles.stepper}><TouchableOpacity onPress={() => adjustOpacity(-0.1)} style={styles.step}><Text style={styles.stepText}>−</Text></TouchableOpacity><Text style={styles.value}>{Math.round(backgroundOpacity * 100)}%</Text><TouchableOpacity onPress={() => adjustOpacity(0.1)} style={styles.step}><Text style={styles.stepText}>+</Text></TouchableOpacity></View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Font family</Text><View style={styles.stepper}>{(['system','serif','rounded','mono'] as const).map((value) => <TouchableOpacity key={value} onPress={() => { onFontFamilyChange(value); void persist(sourceText); }} style={[styles.step, fontFamily === value && styles.swatchSelected]}><Text style={styles.stepText}>{value}</Text></TouchableOpacity>)}</View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Font weight</Text><View style={styles.stepper}>{(['500','600','700','800'] as const).map((value) => <TouchableOpacity key={value} onPress={() => { onFontWeightChange(value); void persist(sourceText); }} style={[styles.step, fontWeight === value && styles.swatchSelected]}><Text style={styles.stepText}>{value}</Text></TouchableOpacity>)}</View></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Outline / Background</Text><View style={styles.stepper}><TouchableOpacity onPress={() => { onOutlineChange(!outline); void persist(sourceText); }} style={styles.step}><Text style={styles.stepText}>Outline {outline ? 'On' : 'Off'}</Text></TouchableOpacity><TouchableOpacity onPress={() => { onBackgroundEnabledChange(!backgroundEnabled); void persist(sourceText); }} style={styles.step}><Text style={styles.stepText}>Box {backgroundEnabled ? 'On' : 'Off'}</Text></TouchableOpacity></View></View>
    <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={() => { onFontFamilyChange('system'); onFontWeightChange('700'); onOutlineChange(true); onBackgroundEnabledChange(true); onFontSizeChange(20); onTextColorChange('#FFFFFF'); onBackgroundOpacityChange(0.78); onVerticalOffsetChange(82); setMessage('Appearance profile reset to defaults.'); }}><Text style={styles.secondaryText}>Reset appearance profile</Text></TouchableOpacity>
    <View style={styles.preview}><Text style={[styles.previewText, { color: textColor, fontSize, fontWeight, fontFamily: fontFamily === 'serif' ? 'serif' : fontFamily === 'mono' ? 'monospace' : 'sans-serif', backgroundColor: backgroundEnabled ? `rgba(0,0,0,${backgroundOpacity})` : 'transparent', textShadowColor: outline ? '#000' : 'transparent', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: outline ? 3 : 0 } as any]}>Subtitle preview · বাংলা · العربية</Text></View>
    <View style={styles.controlRow}><Text style={styles.controlLabel}>Vertical position</Text><View style={styles.stepper}><TouchableOpacity onPress={() => adjustOffset(-10)} style={styles.step}><Text style={styles.stepText}>Up</Text></TouchableOpacity><Text style={styles.value}>{verticalOffset}</Text><TouchableOpacity onPress={() => adjustOffset(10)} style={styles.step}><Text style={styles.stepText}>Down</Text></TouchableOpacity></View></View>
    <Text style={styles.footer}>{cues.length ? `${cues.length.toLocaleString()} cues ready · settings saved for this video` : 'Supported formats: SRT and WebVTT. Subtitle text is stored locally on this device.'}</Text>
  </View>;
};

export const externalSubtitleFontSize = (fontSize: number) => Math.max(14, Math.min(32, fontSize));

const styles = StyleSheet.create({
  container: { gap: Spacing.md, paddingBottom: Spacing.xl },
  smartPanel: { gap: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.card },
  anchorRow: { flexDirection: 'row', gap: Spacing.sm },
  anchorInput: { flex: 1, minWidth: 0, color: Colors.text, backgroundColor: '#111827', borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.sm, paddingVertical: 9, fontSize: 12 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  title: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  help: { color: Colors.muted, fontSize: 12, lineHeight: 18 },
  fileLabel: { color: Colors.secondary, fontSize: 11, fontWeight: '700' },
  input: { minHeight: 150, maxHeight: 240, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.card, color: Colors.text, padding: Spacing.md, fontSize: 12, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  primaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, flex: 1 },
  primaryText: { color: '#052E25', fontWeight: '800', fontSize: 12 },
  secondaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.card, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  secondaryText: { color: Colors.text, fontSize: 12, fontWeight: '600' },
  message: { color: Colors.secondary, fontSize: 12, lineHeight: 17 },
  controlRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  controlLabel: { color: Colors.text, fontSize: 12, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  step: { minWidth: 44, minHeight: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.card, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border },
  stepText: { color: Colors.text, fontSize: 11, fontWeight: '700' },
  value: { minWidth: 48, textAlign: 'center', color: Colors.secondary, fontSize: 12, fontWeight: '700' },
  swatches: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: '#64748B' },
  swatchSelected: { borderWidth: 3, borderColor: Colors.secondary },
  preview: { minHeight: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: '#17202B', borderRadius: BorderRadius.md, padding: 8 },
  previewText: { textAlign: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  footer: { color: Colors.muted, fontSize: 11, lineHeight: 16 },
});
