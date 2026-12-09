/** Kiểu dữ liệu nội dung học tiếng Trung (khớp với JSON sinh ra từ scripts/build_hsk_data.py). */

export type HskLevel = "HSK1" | "HSK2" | "HSK3" | "HSK4";
export type CefrLevel = HskLevel;

export interface VocabWord {
  id: string;
  word: string;
  pos: string;
  /** Phiên âm Pinyin chuẩn có dấu thanh điệu. */
  ipa: string | null;
  /** Cấp độ HSK 1–4 của từ. */
  cefr: CefrLevel | null;
  /** Nghĩa tiếng Việt do biên soạn. */
  vi: string;
  /** Âm Hán–Việt và ghi chú dùng từ. */
  definition: string | null;
  example: string;
  exampleVi: string;
}

export interface VocabLesson {
  id: string;
  level: CefrLevel;
  title: string;
  titleEn: string;
  icon: string;
  words: VocabWord[];
}

/** Một mục trong từ điển tổng hợp HSK 1–4 (Chữ Hán + Pinyin + Hán–Việt + Nghĩa Việt). */
export interface DictionaryEntry {
  w: string;
  pos: string;
  level: CefrLevel;
  ipa: string | null;
  def: string | null;
  vi?: string | null;
}

/** Mục từ điển đã gắn nghĩa tiếng Việt (nếu có). */
export interface DictionaryResult extends DictionaryEntry {
  vi: string | null;
}

export interface GrammarExample {
  en: string;
  vi: string;
}

export interface GrammarTable {
  headers: string[];
  rows: string[][];
}

export interface GrammarSection {
  heading: string;
  body: string;
  examples?: GrammarExample[];
  table?: GrammarTable;
}

export interface GrammarExercise {
  id: string;
  type: "choice";
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface GrammarTopic {
  slug: string;
  level: CefrLevel;
  order: number;
  title: string;
  titleEn: string;
  summary: string;
  sections: GrammarSection[];
  tips: string[];
  exercises: GrammarExercise[];
}

export interface SoundExample {
  word: string;
  ipa: string | null;
}

export interface PhoneticSound {
  symbol: string;
  type: "vowel" | "diphthong" | "consonant";
  group: string;
  voiced: boolean | null;
  tipVi: string;
  examples: SoundExample[];
}

export interface DataSource {
  name: string;
  owner: string;
  url: string;
}

export interface DataMeta {
  generatedAt: string;
  dictionary: { total: number; with_ipa: number; with_definition: number };
  lessons: number;
  lessonWords: number;
  grammarTopics: number;
  grammarExercises: number;
  sounds: number;
  sources: DataSource[];
}
