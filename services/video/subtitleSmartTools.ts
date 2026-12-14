import type { SubtitleCue } from './externalSubtitles';

export type SubtitleDiagnostics = {
  total: number;
  invalid: number;
  overlaps: number;
  duplicates: number;
  longLines: number;
  averageReadingSpeed: number;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Estimate player delay from one manually matched subtitle/video timestamp pair. */
export function estimateSubtitleOffset(videoSeconds: number, cueSeconds: number): number {
  if (!Number.isFinite(videoSeconds) || !Number.isFinite(cueSeconds)) return 0;
  return Math.round(clamp((videoSeconds - cueSeconds) * 1000, -60000, 60000));
}

/** Apply a two-anchor linear drift correction to cue timestamps (seconds). */
export function correctSubtitleDrift(cues: SubtitleCue[], cueAnchorA: number, videoAnchorA: number, cueAnchorB: number, videoAnchorB: number): SubtitleCue[] {
  const cueDelta = cueAnchorB - cueAnchorA;
  const videoDelta = videoAnchorB - videoAnchorA;
  if (![cueAnchorA, videoAnchorA, cueAnchorB, videoAnchorB].every(Number.isFinite) || cueDelta <= 0 || videoDelta <= 0) return cues;
  const scale = clamp(videoDelta / cueDelta, 0.95, 1.05);
  return cues.map((cue) => ({ ...cue, start: Math.max(0, videoAnchorA + (cue.start - cueAnchorA) * scale), end: Math.max(0, videoAnchorA + (cue.end - cueAnchorA) * scale) }));
}

export function diagnoseSubtitles(cues: SubtitleCue[]): SubtitleDiagnostics {
  let invalid = 0; let overlaps = 0; let duplicates = 0; let longLines = 0; let words = 0; let duration = 0;
  const seen = new Set<string>();
  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start || !cue.text.trim()) invalid += 1;
    if (i > 0 && cue.start < cues[i - 1].end) overlaps += 1;
    const normalized = cue.text.toLowerCase().replace(/\s+/g, ' ').trim();
    if (seen.has(normalized)) duplicates += 1;
    seen.add(normalized);
    if (cue.text.split('\n').some((line) => line.length > 42)) longLines += 1;
    words += cue.text.trim().split(/\s+/).filter(Boolean).length;
    duration += Math.max(0, cue.end - cue.start);
  }
  return { total: cues.length, invalid, overlaps, duplicates, longLines, averageReadingSpeed: duration > 0 ? Math.round((words / duration) * 60 * 10) / 10 : 0 };
}

/** Conservative local cleanup: normalize whitespace and remove exact adjacent duplicates. */
export function cleanSubtitleCues(cues: SubtitleCue[]): SubtitleCue[] {
  const result: SubtitleCue[] = [];
  for (const cue of cues) {
    const text = cue.text.split('\n').map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
    if (!text || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start) continue;
    const previous = result[result.length - 1];
    if (previous && previous.text.toLowerCase() === text.toLowerCase() && Math.abs(previous.start - cue.start) < 0.25) continue;
    result.push({ ...cue, text });
  }
  return result;
}

export function serializeSrt(cues: SubtitleCue[]): string {
  const stamp = (seconds: number) => {
    const ms = Math.max(0, Math.round(seconds * 1000));
    const h = Math.floor(ms / 3600000); const m = Math.floor((ms % 3600000) / 60000); const s = Math.floor((ms % 60000) / 1000); const f = ms % 1000;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(f).padStart(3, '0')}`;
  };
  return cues.map((cue, index) => `${index + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text}`).join('\n\n');
}
