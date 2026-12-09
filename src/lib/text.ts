/** Xử lý chuỗi cho các bài tập (chuẩn hoá đáp án, tạo câu điền khuyết). */

const HAS_CJK = /[\u4e00-\u9fff]/;

/** Chuẩn hoá để so sánh đáp án người dùng gõ: bỏ hoa/thường, dấu câu thừa, khoảng trắng (giữ nguyên chữ Hán). */
export function normalizeAnswer(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\u4e00-\u9fff ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Tiếng Trung không có khoảng trắng giữa các từ → bỏ hết khoảng trắng để so khớp
  return HAS_CJK.test(cleaned) ? cleaned.replace(/\s+/g, "") : cleaned;
}

export function isSameAnswer(input: string, expected: string): boolean {
  return normalizeAnswer(input) === normalizeAnswer(expected);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface Cloze {
  /** Câu đã che từ, ví dụ "I like to ____ books." */
  text: string;
  /** Dạng của từ xuất hiện trong câu gốc (có thể đã chia). */
  answer: string;
}

/**
 * Che từ cần học trong câu ví dụ. Hỗ trợ dạng chia đơn giản (study -> studies, close -> closes...).
 * Trả về null nếu không tìm thấy từ trong câu.
 */
export function makeCloze(sentence: string, word: string): Cloze | null {
  if (/[\u4e00-\u9fff]/.test(word)) {
    const idx = sentence.indexOf(word);
    if (idx === -1) return null;
    const blank = "____";
    return {
      text: sentence.slice(0, idx) + blank + sentence.slice(idx + word.length),
      answer: word,
    };
  }
  const base = escapeRegExp(word);
  const stem = word.length > 3 ? escapeRegExp(word.slice(0, -1)) : base;
  const pattern = new RegExp(`\\b(${base}\\w*|${stem}(?:ies|ied|ing|ed|es|s)?)\\b`, "i");
  const match = sentence.match(pattern);
  if (!match || match.index === undefined) return null;
  const blank = "_".repeat(Math.max(4, match[0].length));
  return {
    text: sentence.slice(0, match.index) + blank + sentence.slice(match.index + match[0].length),
    answer: match[0],
  };
}

/**
 * Tách câu thành các từ để làm bài ghép câu.
 * - Tiếng Trung (không có khoảng trắng): tách theo từ bằng Intl.Segmenter (zh-CN), bỏ dấu câu;
 *   nếu trình duyệt không hỗ trợ thì tách từng chữ Hán.
 * - Ngôn ngữ khác: tách theo khoảng trắng.
 */
export function splitWords(sentence: string): string[] {
  const text = sentence.trim();
  if (HAS_CJK.test(text)) {
    const SegmenterCtor = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment(s: string): Iterable<{ segment: string; isWordLike?: boolean }> } }).Segmenter;
    if (SegmenterCtor) {
      const parts: string[] = [];
      for (const seg of new SegmenterCtor("zh-CN", { granularity: "word" }).segment(text)) {
        const piece = seg.segment.trim();
        if (piece && HAS_CJK.test(piece)) parts.push(piece);
      }
      if (parts.length >= 2) return parts;
    }
    return Array.from(text).filter((ch) => HAS_CJK.test(ch));
  }
  return text.split(/\s+/).filter(Boolean);
}

/** Gợi ý: hiển thị n chữ cái đầu, còn lại là dấu gạch. */
export function hintMask(word: string, revealed: number): string {
  return word
    .split("")
    .map((char, index) => (char === " " ? " " : index < revealed ? char : "_"))
    .join(" ");
}
