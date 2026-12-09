import { allLessonWords, dictionary } from "./index";
import type { CefrLevel, DictionaryEntry, DictionaryResult } from "@/types/content";

/** Nghĩa tiếng Việt có sẵn từ các bài học đã biên soạn (theo từ). */
const viFromLessons = new Map<string, string>();
for (const word of allLessonWords) {
  if (!viFromLessons.has(word.word)) viFromLessons.set(word.word, word.vi);
}

/** Chuẩn hoá Pinyin / tiếng Việt bỏ dấu để tra nhanh kiểu "nihao", "xuexi", "xin chao". */
function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .replace(/ü/gi, "u")
    .toLowerCase()
    .trim();
}

export interface DictionaryQuery {
  q?: string;
  level?: CefrLevel | "";
  pos?: string;
  limit?: number;
  offset?: number;
  /** Nghĩa tiếng Việt do admin chỉnh, khoá "từ|loại từ". */
  overrides?: Record<string, string>;
}

export interface DictionaryPage {
  total: number;
  results: DictionaryResult[];
}

export function overrideKey(word: string, pos: string): string {
  return `${word.toLowerCase()}|${pos}`;
}

export function viFor(
  word: string,
  pos: string,
  overrides: Record<string, string> = {},
  fallbackVi?: string | null,
): string | null {
  return overrides[overrideKey(word, pos)] ?? fallbackVi ?? viFromLessons.get(word) ?? null;
}

/** Điểm khớp đa chiều: Chữ Hán -> Pinyin -> Pinyin không dấu -> Nghĩa tiếng Việt / Hán–Việt. */
function rank(entry: DictionaryEntry, vi: string | null, needle: string, asciiNeedle: string): number {
  if (entry.w === needle) return 0;
  if (entry.w.startsWith(needle)) return 1;
  if (entry.w.includes(needle)) return 2;

  const pinyinRaw = (entry.ipa ?? "").toLowerCase();
  const pinyinPlain = stripDiacritics(pinyinRaw);
  const pinyinCompact = pinyinPlain.replace(/\s+/g, "");
  const asciiCompact = asciiNeedle.replace(/\s+/g, "");

  if (pinyinRaw === needle || pinyinPlain === asciiNeedle || pinyinCompact === asciiCompact) return 1;
  if (pinyinPlain.startsWith(asciiNeedle) || pinyinCompact.startsWith(asciiCompact)) return 2;
  if (pinyinPlain.includes(asciiNeedle) || pinyinCompact.includes(asciiCompact)) return 3;

  if (vi) {
    const viPlain = stripDiacritics(vi);
    if (viPlain === asciiNeedle) return 2;
    if (viPlain.includes(asciiNeedle)) return 4;
  }
  if (entry.def && stripDiacritics(entry.def).includes(asciiNeedle)) return 5;

  return -1;
}

export function searchDictionary(query: DictionaryQuery): DictionaryPage {
  const needle = (query.q ?? "").trim().toLowerCase();
  const asciiNeedle = stripDiacritics(needle);
  const limit = Math.min(Math.max(query.limit ?? 30, 1), 100);
  const offset = Math.max(query.offset ?? 0, 0);
  const overrides = query.overrides ?? {};

  const matched: Array<{ score: number; entry: DictionaryResult }> = [];
  for (const entry of dictionary) {
    if (query.level && entry.level !== query.level) continue;
    if (query.pos && entry.pos !== query.pos) continue;
    const vi = viFor(entry.w, entry.pos, overrides, entry.vi);
    let score = 0;
    if (needle) {
      score = rank(entry, vi, needle, asciiNeedle);
      if (score < 0) continue;
    }
    matched.push({ score, entry: { ...entry, vi } });
  }

  if (needle) matched.sort((a, b) => a.score - b.score || (a.entry.ipa ?? "").localeCompare(b.entry.ipa ?? ""));

  return {
    total: matched.length,
    results: matched.slice(offset, offset + limit).map((item) => item.entry),
  };
}

export function listPartsOfSpeech(): string[] {
  return [...new Set(dictionary.map((entry) => entry.pos))].sort();
}
