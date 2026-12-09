import type { CefrLevel } from "@/types/content";

export const SITE_NAME = "AimHSK";
export const SITE_TAGLINE = "Học tiếng Trung chuẩn HSK 1 đến HSK 4";

export interface LevelInfo {
  id: CefrLevel;
  name: string;
  /** Mô tả ngắn bằng tiếng Việt. */
  description: string;
  /** Nhãn mục tiêu năng lực chuẩn HSK. */
  cefrTag: string;
  /** Kỹ năng trọng tâm ở cấp độ. */
  skills: string[];
  /** Lớp CSS màu cho huy hiệu cấp độ. */
  badgeClass: string;
}

export const LEVELS: LevelInfo[] = [
  {
    id: "HSK1",
    name: "Nhập môn HSK 1",
    description: "Nắm chắc Pinyin, 4 thanh điệu và giao tiếp cơ bản: chào hỏi, gia đình, ăn uống, mua sắm, thời gian.",
    cefrTag: "HSK 1 · Khởi đầu",
    skills: ["Pinyin & 4 thanh điệu chuẩn Phổ Thông", "Câu chữ 是, lượng từ & trật tự câu", "Từ vựng giao tiếp đời sống đầu tiên"],
    badgeClass: "bg-emerald-300",
  },
  {
    id: "HSK2",
    name: "Sơ cấp HSK 2",
    description: "Tự tin hội thoại du lịch, sức khỏe, thể thao, công việc, so sánh và kể lại sự việc đã xảy ra.",
    cefrTag: "HSK 2 · Giao tiếp cơ bản",
    skills: ["Trợ từ động thái 了 & câu so sánh 比", "Bổ ngữ trạng thái 得 · 正在…呢", "Hội thoại sinh hoạt & du lịch"],
    badgeClass: "bg-sky-300",
  },
  {
    id: "HSK3",
    name: "Trung cấp HSK 3",
    description: "Diễn đạt mạch lạc quan điểm cá nhân, kể trải nghiệm, hiểu văn hóa và giao tiếp độc lập bằng tiếng Trung.",
    cefrTag: "HSK 3 · Độc lập",
    skills: ["Câu chữ 把, trợ từ 过 / 着", "Bổ ngữ kết quả & bổ ngữ xu hướng", "Đọc hiểu văn bản & giao tiếp tự nhiên"],
    badgeClass: "bg-amber-300",
  },
  {
    id: "HSK4",
    name: "Trung - cao cấp HSK 4",
    description: "Thảo luận học thuật, công việc, xã hội, công nghệ và sử dụng thuần thục liên từ ghép, bị động, bổ ngữ khả năng.",
    cefrTag: "HSK 4 · Thành thạo",
    skills: ["Câu bị động 被 & nhấn mạnh 是…的", "Liên từ cặp 不但…而且…, 只要…就…", "Bổ ngữ khả năng & lập luận chuyên sâu"],
    badgeClass: "bg-rose-300",
  },
];

export const LEVEL_IDS: CefrLevel[] = LEVELS.map((l) => l.id);

export function getLevelInfo(level: CefrLevel): LevelInfo {
  const info = LEVELS.find((l) => l.id === level);
  if (!info) throw new Error(`Cấp độ HSK không tồn tại: ${level}`);
  return info;
}

/** Khách chưa đăng nhập được học miễn phí N bài đầu của mỗi cấp độ. */
export const FREE_LESSONS_PER_LEVEL = 1;

/** Điểm kinh nghiệm. */
export const XP = {
  correctAnswer: 1,
  lessonComplete: 10,
  grammarPerfect: 15,
} as const;

/** Tỉ lệ đúng tối thiểu để tính là hoàn thành bài. */
export const PASS_RATIO = 0.8;

/** Số câu trong một lượt trắc nghiệm / ôn tập. */
export const QUIZ_LENGTH = 10;
export const REVIEW_SESSION_SIZE = 15;
