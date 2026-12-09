import type { CefrLevel } from "@/types/content";
import type { BattleHero, BattleMapConfig, HeroId } from "./types";

/** Hằng số cân bằng đấu trường AimHSK: 10 câu/trận, 100 HP, 20 sát thương cố định (không bạo kích). */
export const ARENA_TOTAL_ROUNDS = 10;
export const ARENA_MAX_HP = 100;
export const ARENA_FLAT_DAMAGE = 20;

export const BATTLE_HEROES: BattleHero[] = [
  {
    id: "knight",
    name: "Kiếm Khách Võ Đang",
    title: "Đệ tử Thái Cực Kiếm · Võ Đang",
    skillName: "Kiếm Khí Thái Cực",
    skillDesc: `Vung kiếm khí bích ngọc cắt gió · Gây cố định ${ARENA_FLAT_DAMAGE} sát thương khi đáp đúng trước`,
    accentClass: "bg-sky-200",
    attackStyle: "melee",
    trailColor: "#14B8A6",
  },
  {
    id: "axe",
    name: "Chiến Tướng Quan Vũ",
    title: "Mãnh Tướng Thanh Long Đao",
    skillName: "Thanh Long Hỏa Đao",
    skillDesc: `Xoay Thanh Long Yển Nguyệt Đao rực lửa · Gây cố định ${ARENA_FLAT_DAMAGE} sát thương khi đáp đúng trước`,
    accentClass: "bg-emerald-200",
    attackStyle: "melee",
    trailColor: "#EA580C",
  },
  {
    id: "assassin",
    name: "Hiệp Nữ Trường An",
    title: "Song Phiến Hoa Đào · Đại Đường",
    skillName: "Phi Hoa Liên Trảm",
    skillDesc: `Phóng song phiến cánh đào xoáy nhanh · Gây cố định ${ARENA_FLAT_DAMAGE} sát thương khi đáp đúng trước`,
    accentClass: "bg-rose-200",
    attackStyle: "melee",
    trailColor: "#E11D48",
  },
  {
    id: "mage",
    name: "Học Sĩ Thái Cực",
    title: "Trạng Nguyên Bút Mặc · Khổng Miếu",
    skillName: "Bát Quái Mặc Ấn",
    skillDesc: `Triệu hồi ấn Bát Quái ánh vàng-ngọc · Gây cố định ${ARENA_FLAT_DAMAGE} sát thương khi đáp đúng trước`,
    accentClass: "bg-indigo-200",
    attackStyle: "ranged",
    trailColor: "#4F46E5",
  },
];

export const HERO_BY_ID: Record<HeroId, BattleHero> = Object.fromEntries(
  BATTLE_HEROES.map((h) => [h.id, h]),
) as Record<HeroId, BattleHero>;

export const BATTLE_MAPS: Record<CefrLevel, BattleMapConfig> = {
  HSK1: {
    level: "HSK1",
    name: "Cổ Trấn Giang Nam",
    subtitle: "Đấu trường HSK 1 · Nhà ngói đen, liễu rủ, hoa đào & thuyền sông",
    opponentHeroId: "knight",
    opponentName: "Máy · Kiếm Khách Võ Đang",
    bossHp: ARENA_MAX_HP,
    bossDamage: ARENA_FLAT_DAMAGE,
  },
  HSK2: {
    level: "HSK2",
    name: "Phố Đêm Trường An",
    subtitle: "Đấu trường HSK 2 · Cổng thành Đại Đường, trà lâu & đèn lồng đỏ",
    opponentHeroId: "assassin",
    opponentName: "Máy · Hiệp Nữ Trường An",
    bossHp: ARENA_MAX_HP,
    bossDamage: ARENA_FLAT_DAMAGE,
  },
  HSK3: {
    level: "HSK3",
    name: "Thư Viện & Hồ Tây",
    subtitle: "Đấu trường HSK 3 · Lôi Phong Tháp, đèn hoa đăng & thẻ trúc bay",
    opponentHeroId: "axe",
    opponentName: "Máy · Chiến Tướng Quan Vũ",
    bossHp: ARENA_MAX_HP,
    bossDamage: ARENA_FLAT_DAMAGE,
  },
  HSK4: {
    level: "HSK4",
    name: "Tử Cấm Thành & Trường Thành",
    subtitle: "Đấu trường HSK 4 · Thái Hòa Điện ngói vàng & trụ Hoa Biểu rồng bay",
    opponentHeroId: "mage",
    opponentName: "Máy · Học Sĩ Thái Cực",
    bossHp: ARENA_MAX_HP,
    bossDamage: ARENA_FLAT_DAMAGE,
  },
};

export const BOT_PROFILE_BY_LEVEL: Record<
  CefrLevel,
  { minMs: number; maxMs: number; accuracy: number }
> = {
  HSK1: { minMs: 3600, maxMs: 5800, accuracy: 0.78 },
  HSK2: { minMs: 3100, maxMs: 5200, accuracy: 0.82 },
  HSK3: { minMs: 2600, maxMs: 4600, accuracy: 0.86 },
  HSK4: { minMs: 2200, maxMs: 4000, accuracy: 0.9 },
};

export function pickOpponentHero(level: CefrLevel, playerHeroId: HeroId): BattleHero {
  const defaultId = BATTLE_MAPS[level].opponentHeroId;
  if (defaultId !== playerHeroId) return HERO_BY_ID[defaultId];
  return BATTLE_HEROES.find((h) => h.id !== playerHeroId) ?? BATTLE_HEROES[0];
}

export interface StrikeResult {
  damage: number;
  heal: number;
  isCrit: false;
  label: string;
}

export function computeHeroStrike(hero: BattleHero): StrikeResult {
  return {
    damage: ARENA_FLAT_DAMAGE,
    heal: 0,
    isCrit: false,
    label: `⚔️ ${hero.skillName}! (-${ARENA_FLAT_DAMAGE} HP)`,
  };
}
