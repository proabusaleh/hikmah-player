import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HikmahButton } from '@/components/common/HikmahButton';
import { VideoThumbnailPlaylist, type VideoQueueItem } from '@/components/video/VideoThumbnailPlaylist';
import { VideoQueueDrawer } from '@/components/video/VideoQueueDrawer';
import { ListVideo } from 'lucide-react-native';
import { VideoPlayerView } from '@/components/video/VideoPlayerView';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useContinueWatchingStore } from '@/store/useContinueWatchingStore';
import { formatTime } from '@/utils/formatters';

export default function VideoPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { getResumePosition } = useContinueWatchingStore();

  const mediaId = (params.id as string) || 'v-1';
  const mediaTitle = (params.title as string) || 'Hikmah Video';
  const mediaUrl =
    (params.url as string) || 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
  const queueItems = useMemo<VideoQueueItem[]>(() => {
    const raw = params.queue as string | undefined;
    if (!raw) return [{ id: mediaId, title: mediaTitle, url: mediaUrl }];
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [{ id: mediaId, title: mediaTitle, url: mediaUrl }];
      const safe = parsed.filter((item): item is VideoQueueItem => !!item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.url === 'string' && /^https?:|^file:|^content:/i.test(item.url));
      return safe.length ? safe : [{ id: mediaId, title: mediaTitle, url: mediaUrl }];
    } catch { return [{ id: mediaId, title: mediaTitle, url: mediaUrl }]; }
  }, [params.queue, mediaId, mediaTitle, mediaUrl]);

  const resumeFromParam = params.resumePosition ? Number(params.resumePosition) : null;
  const savedResume = getResumePosition(mediaId);
  const resumePosition = useMemo(
    () => (resumeFromParam !== null && !Number.isNaN(resumeFromParam) ? resumeFromParam : savedResume),
    [resumeFromParam, savedResume]
  );

  const hasResume = resumePosition !== null && resumePosition > 5;
  const [showResumePrompt, setShowResumePrompt] = useState(hasResume);
  const [queueState, setQueueState] = useState({ source: queueItems, items: queueItems });
  const queue = queueState.source === queueItems ? queueState.items : queueItems;
  const [queueVisible, setQueueVisible] = useState(false);

  const updateQueue = (update: (current: VideoQueueItem[]) => VideoQueueItem[]) => {
    setQueueState((current) => {
      const currentItems = current.source === queueItems ? current.items : queueItems;
      return { source: queueItems, items: update(currentItems) };
    });
  };

  const navigateToVideo = (item: VideoQueueItem, nextQueue = queue) => {
    router.replace({ pathname: '/player/video', params: { id: item.id, title: item.title, url: item.url, ...(item.thumbnailUrl ? { thumbnailUrl: item.thumbnailUrl } : {}), queue: JSON.stringify(nextQueue), resumePosition: '0' } });
    setQueueVisible(false);
  };

  const moveQueueItem = (id: string, direction: -1 | 1) => updateQueue((current) => {
    const index = current.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= current.length || current[index].id === mediaId) return current;
    const next = [...current];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });

  const playNext = (id: string) => updateQueue((current) => {
    const selected = current.find((item) => item.id === id);
    if (!selected || id === mediaId) return current;
    const remaining = current.filter((item) => item.id !== id);
    const activeIndex = remaining.findIndex((item) => item.id === mediaId);
    remaining.splice(activeIndex >= 0 ? activeIndex + 1 : 0, 0, selected);
    return remaining;
  });

  const playFollowing = () => {
    const index = queue.findIndex((item) => item.id === mediaId);
    const next = queue[index + 1];
    if (next) navigateToVideo(next);
  };

  return (
    <View style={styles.container}>
      <View style={styles.playerArea}>
        <VideoPlayerView
          title={mediaTitle}
          mediaId={mediaId}
          videoUrl={mediaUrl}
          initialTime={showResumePrompt && hasResume ? resumePosition : 0}
          onPlaybackEnd={playFollowing}
        />
      </View>
      <View style={styles.queueBar}>
        <Text style={styles.queueLabel}>PLAYBACK QUEUE · {queue.length} VIDEOS</Text>
        <Pressable onPress={() => setQueueVisible(true)} style={styles.queueButton} accessibilityRole="button" accessibilityLabel="Open playback queue"><ListVideo color="#10B981" size={17} /><Text style={styles.queueButtonText}>QUEUE</Text></Pressable>
      </View>
      <VideoThumbnailPlaylist items={queue} activeId={mediaId} onSelect={(item) => { if (item.id !== mediaId) navigateToVideo(item); }} />
      <VideoQueueDrawer visible={queueVisible} items={queue} activeId={mediaId} onClose={() => setQueueVisible(false)} onSelect={(item) => navigateToVideo(item)} onRemove={(id) => updateQueue((current) => current.filter((item) => item.id !== id))} onMove={moveQueueItem} onPlayNext={playNext} />

      {showResumePrompt && hasResume && resumePosition !== null && (
        <View style={styles.resumeOverlay}>
          <View style={styles.resumeCard}>
            <Text style={styles.resumeTitle}>Continue Watching?</Text>
            <Text style={styles.resumeTime}>Resume from {formatTime(resumePosition)}</Text>
            <View style={styles.resumeActions}>
              <HikmahButton
                title="Resume"
                onPress={() => setShowResumePrompt(false)}
                variant="primary"
                size="md"
              />
              <HikmahButton
                title="Start Over"
                onPress={() => {
                  setShowResumePrompt(false);
                  router.setParams({ resumePosition: '0' });
                }}
                variant="outline"
                size="md"
              />
            </View>
          </View>
        </View>
      )}

      {!showResumePrompt && hasResume && (
        <View style={styles.resumeBadge}>
          <Text style={styles.resumeBadgeText}>Resume from {formatTime(resumePosition ?? 0)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  playerArea: { flex: 1, minHeight: 0 },
  queueBar: { minHeight: 38, backgroundColor: '#050914', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  queueLabel: { color: '#64748B', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  queueButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, backgroundColor: 'rgba(16,185,129,0.12)' },
  queueButtonText: { color: '#10B981', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  resumeOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  resumeCard: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resumeTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  resumeTime: {
    ...Typography.body,
    color: Colors.secondary,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  resumeActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  resumeBadge: {
    position: 'absolute',
    bottom: 92,
    left: Spacing.lg,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    zIndex: 9,
  },
  resumeBadgeText: {
    color: Colors.secondary,
    fontWeight: '700',
    fontSize: 12,
  },
});
