import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseExternalSubtitles, type SubtitleCue } from './externalSubtitles';
import { detectSubtitleLanguage, type SubtitleLanguage } from './subtitleDiscovery';

const PREFIX = 'hikmah.subtitle-tracks.v1.';
export type SubtitleTrack = {
  id: string; mediaId: string; name: string; language: SubtitleLanguage;
  sourceText: string; createdAt: number; updatedAt: number; delayMs: number;
};
const storageKey = (mediaId: string) => `${PREFIX}${encodeURIComponent(mediaId || 'current')}`;
const makeId = () => `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export async function listSubtitleTracks(mediaId?: string): Promise<SubtitleTrack[]> {
  const keys = mediaId ? [storageKey(mediaId)] : (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(PREFIX));
  const pairs = await AsyncStorage.multiGet(keys);
  const tracks: SubtitleTrack[] = [];
  for (const [, raw] of pairs) {
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const track = item as SubtitleTrack;
        if (typeof track.id !== 'string' || typeof track.sourceText !== 'string' || !parseExternalSubtitles(track.sourceText).length) continue;
        tracks.push(track);
      }
    } catch { /* Ignore a damaged media bucket without hiding other tracks. */ }
  }
  return tracks.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function addSubtitleTrack(mediaId: string | undefined, name: string, sourceText: string): Promise<SubtitleTrack> {
  const id = mediaId || 'current';
  const cues = parseExternalSubtitles(sourceText);
  if (!cues.length) throw new Error('Subtitle contains no valid cues.');
  const now = Date.now();
  const track: SubtitleTrack = { id: makeId(), mediaId: id, name: name.trim() || 'Subtitle', language: detectSubtitleLanguage(name, sourceText), sourceText, createdAt: now, updatedAt: now, delayMs: 0 };
  const key = storageKey(id);
  const existing = await listSubtitleTracks(id);
  await AsyncStorage.setItem(key, JSON.stringify([track, ...existing.filter((item) => item.id !== track.id)]));
  return track;
}

export async function updateSubtitleTrack(trackId: string, mediaId: string, patch: Partial<Pick<SubtitleTrack, 'name' | 'sourceText' | 'delayMs'>>): Promise<SubtitleTrack> {
  const key = storageKey(mediaId || 'current');
  const tracks = await listSubtitleTracks(mediaId);
  const current = tracks.find((track) => track.id === trackId);
  if (!current) throw new Error('Subtitle track not found.');
  const next = { ...current, ...patch, language: (patch.sourceText !== undefined || patch.name !== undefined) ? detectSubtitleLanguage(patch.name || current.name, patch.sourceText ?? current.sourceText) : current.language, updatedAt: Date.now() };
  if (patch.sourceText !== undefined && !parseExternalSubtitles(patch.sourceText).length) throw new Error('Replacement subtitle is invalid.');
  await AsyncStorage.setItem(key, JSON.stringify(tracks.map((track) => track.id === trackId ? next : track)));
  return next;
}

export async function removeSubtitleTrack(trackId: string, mediaId: string): Promise<void> {
  const key = storageKey(mediaId || 'current');
  const tracks = await listSubtitleTracks(mediaId);
  await AsyncStorage.setItem(key, JSON.stringify(tracks.filter((track) => track.id !== trackId)));
}

export function parseSubtitleTrack(track: SubtitleTrack): SubtitleCue[] { return parseExternalSubtitles(track.sourceText); }
