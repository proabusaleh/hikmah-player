import type { SubtitleCue } from './externalSubtitles';

export type SubtitleLanguage = 'bn' | 'en' | 'ar' | 'unknown';
export type SubtitleCandidate = { name: string; uri?: string; language?: SubtitleLanguage };

const LANGUAGE_ALIASES: Record<Exclude<SubtitleLanguage, 'unknown'>, string[]> = {
  bn: ['bn', 'ben', 'bangla', 'bengali'],
  en: ['en', 'eng', 'english'],
  ar: ['ar', 'ara', 'arabic', 'arab'],
};

export function detectSubtitleLanguage(fileName: string, text = ''): SubtitleLanguage {
  const tokens = fileName.toLowerCase().replace(/\.[^.]+$/, '').split(/[._\-\s()[\]]+/).filter(Boolean);
  for (const language of Object.keys(LANGUAGE_ALIASES) as Exclude<SubtitleLanguage, 'unknown'>[]) {
    if (tokens.some((token) => LANGUAGE_ALIASES[language].includes(token))) return language;
  }
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text)) return 'ar';
  if (/[A-Za-z]/.test(text)) return 'en';
  return 'unknown';
}

export function normalizeMediaStem(value: string): string {
  return value.toLowerCase()
    .replace(/\.(mp4|mkv|mov|avi|webm|m4v|srt|vtt)$/i, '')
    .replace(/[._-]+(bn|ben|bangla|bengali|en|eng|english|ar|ara|arabic)$/i, '')
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim().replace(/\s+/g, ' ');
}

/** Returns candidates for the same title; language variants are retained for user selection. */
export function findMatchingSubtitles(mediaFileName: string, candidates: SubtitleCandidate[]): SubtitleCandidate[] {
  const target = normalizeMediaStem(mediaFileName);
  if (!target) return [];
  return candidates
    .filter((item) => /\.(srt|vtt)$/i.test(item.name))
    .map((item) => ({ item, stem: normalizeMediaStem(item.name) }))
    .filter(({ stem }) => stem === target || (stem.length >= 4 && target.length >= 4 && (stem.startsWith(target) || target.startsWith(stem))))
    .map(({ item }) => ({ ...item, language: item.language && item.language !== 'unknown' ? item.language : detectSubtitleLanguage(item.name) }));
}

export function subtitleLanguageLabel(language: SubtitleLanguage): string {
  return language === 'bn' ? 'বাংলা' : language === 'en' ? 'English' : language === 'ar' ? 'العربية' : 'Unknown';
}

export function getSubtitleTextSample(cues: SubtitleCue[], maxChars = 500): string {
  return cues.slice(0, 8).map((cue) => cue.text).join(' ').slice(0, Math.max(0, maxChars));
}
