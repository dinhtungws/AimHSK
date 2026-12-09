import type { CefrLevel } from "@/types/content";

/**
 * 4 bản nhạc nền Ngũ Cung (Pentatonic Trung Hoa) cho Đấu trường AimHSK (HSK 1 → HSK 4):
 * - HSK1: Giang Nam Xuân Sắc (C Pentatonic, Sáo Trúc Địch Tử & Cổ Tranh)
 * - HSK2: Đêm Hội Trường An (D Pentatonic, Tỳ Bà & Trống Hội)
 * - HSK3: Tây Hồ Cổ Cầm (A Minor Pentatonic, Cổ Cầm & Chuông Gió)
 * - HSK4: Tử Cấm Thành Khải Hoàn (G Pentatonic, Trống Chiến Đại Đường)
 */

export type DrumHit = "K" | "S" | "H" | "W" | "T" | null;

export interface MapBgmTrack {
  level: CefrLevel;
  title: string;
  mood: string;
  bpm: number;
  stepsPerLoop: number;
  leadWave: OscillatorType;
  leadCutoff: number;
  leadGain: number;
  arpWave: OscillatorType;
  arpCutoff: number;
  arpGain: number;
  bassWave: OscillatorType;
  bassGain: number;
  echoWet: number;
  echoTime: number;
  lead: Array<number | null>;
  arp: Array<number | null>;
  bass: Array<number | null>;
  pads: Record<number, { notes: number[]; durationSteps: number; gain?: number }>;
  drums: DrumHit[];
}

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// HSK1: Cổ Trấn Giang Nam — C Pentatonic (C D E G A: 72 74 76 79 81 84)
const HSK1_TRACK: MapBgmTrack = {
  level: "HSK1",
  title: "Giang Nam Xuân Sắc",
  mood: "Cổ trấn sông nước · Sáo Địch Tử & Cổ Tranh",
  bpm: 112,
  stepsPerLoop: 32,
  leadWave: "triangle",
  leadCutoff: 2100,
  leadGain: 0.13,
  arpWave: "triangle",
  arpCutoff: 1600,
  arpGain: 0.055,
  bassWave: "sine",
  bassGain: 0.14,
  echoWet: 0.18,
  echoTime: 0.268,
  lead: [
    76, null, 79, 81, 84, null, 81, 79,
    76, null, 74, 72, 74, null, null, null,
    72, null, 74, 76, 79, null, 81, 79,
    76, null, 74, 72, 72, null, null, null,
  ],
  arp: [
    60, 64, 67, 72, 67, 64, 60, 64,
    57, 60, 64, 69, 64, 60, 57, 60,
    55, 57, 62, 67, 62, 57, 55, 57,
    60, 64, 67, 72, 67, 64, 60, null,
  ],
  bass: [
    48, null, null, null, 48, null, 55, null,
    45, null, null, null, 45, null, 52, null,
    43, null, null, null, 43, null, 50, null,
    48, null, null, null, 48, null, null, null,
  ],
  pads: {
    0: { notes: [60, 67, 72], durationSteps: 8, gain: 0.024 },
    8: { notes: [57, 64, 69], durationSteps: 8, gain: 0.024 },
    16: { notes: [55, 62, 67], durationSteps: 8, gain: 0.024 },
    24: { notes: [60, 64, 67], durationSteps: 8, gain: 0.024 },
  },
  drums: [
    "K", null, "W", null, "H", null, "W", null,
    "K", null, "W", null, "S", null, "H", null,
    "K", null, "W", null, "H", null, "W", null,
    "K", null, "S", null, "W", null, "H", null,
  ],
};

// HSK2: Phố Đêm Trường An — D Pentatonic (D E F# A B: 74 76 78 81 83 86)
const HSK2_TRACK: MapBgmTrack = {
  level: "HSK2",
  title: "Đêm Hội Trường An",
  mood: "Phố đèn lồng Đại Đường · Tỳ Bà & Trống Hội",
  bpm: 124,
  stepsPerLoop: 32,
  leadWave: "triangle",
  leadCutoff: 2400,
  leadGain: 0.135,
  arpWave: "sawtooth",
  arpCutoff: 1250,
  arpGain: 0.045,
  bassWave: "triangle",
  bassGain: 0.15,
  echoWet: 0.16,
  echoTime: 0.24,
  lead: [
    74, 78, 81, null, 83, 81, 78, 76,
    78, null, 74, 76, 81, null, null, null,
    86, null, 83, 81, 78, null, 76, 74,
    76, 78, 81, 76, 74, null, null, null,
  ],
  arp: [
    62, 66, 69, 74, 69, 66, 62, 66,
    59, 62, 66, 71, 66, 62, 59, 62,
    57, 62, 64, 69, 64, 62, 57, 62,
    62, 66, 69, 74, 69, 66, 62, null,
  ],
  bass: [
    50, null, 57, null, 50, null, 57, null,
    47, null, 54, null, 47, null, 54, null,
    45, null, 52, null, 45, null, 52, null,
    50, null, 57, null, 50, null, null, null,
  ],
  pads: {
    0: { notes: [62, 69, 74], durationSteps: 8, gain: 0.024 },
    8: { notes: [59, 66, 71], durationSteps: 8, gain: 0.024 },
    16: { notes: [57, 64, 69], durationSteps: 8, gain: 0.024 },
    24: { notes: [62, 66, 69], durationSteps: 8, gain: 0.024 },
  },
  drums: [
    "K", null, "W", "H", "S", null, "W", null,
    "K", null, "H", "W", "S", null, "K", null,
    "K", null, "W", "H", "S", null, "W", null,
    "K", "W", "S", null, "K", null, "H", null,
  ],
};

// HSK3: Thư Viện Hồ Tây — A Minor Pentatonic (A C D E G: 69 72 74 76 79 81)
const HSK3_TRACK: MapBgmTrack = {
  level: "HSK3",
  title: "Tây Hồ Cổ Cầm",
  mood: "Thư viện ánh trăng · Cổ Cầm & Sáo Trúc trầm lắng",
  bpm: 106,
  stepsPerLoop: 32,
  leadWave: "sine",
  leadCutoff: 2200,
  leadGain: 0.14,
  arpWave: "triangle",
  arpCutoff: 1550,
  arpGain: 0.05,
  bassWave: "sine",
  bassGain: 0.14,
  echoWet: 0.24,
  echoTime: 0.283,
  lead: [
    81, null, 79, 76, 74, null, 72, 74,
    76, null, null, 72, 69, null, null, null,
    72, null, 74, 76, 79, null, 81, 79,
    76, null, 74, 72, 69, null, null, null,
  ],
  arp: [
    57, 60, 64, 69, 64, 60, 57, 60,
    55, 60, 62, 67, 62, 60, 55, 60,
    53, 57, 60, 64, 60, 57, 53, 57,
    52, 57, 60, 64, 57, 60, 57, null,
  ],
  bass: [
    45, null, null, null, 52, null, null, null,
    43, null, null, null, 50, null, null, null,
    41, null, null, null, 48, null, null, null,
    40, null, 45, null, 45, null, null, null,
  ],
  pads: {
    0: { notes: [57, 64, 69], durationSteps: 8, gain: 0.026 },
    8: { notes: [55, 62, 67], durationSteps: 8, gain: 0.026 },
    16: { notes: [53, 60, 64], durationSteps: 8, gain: 0.026 },
    24: { notes: [57, 60, 64], durationSteps: 8, gain: 0.026 },
  },
  drums: [
    "K", null, null, "T", "W", null, null, "H",
    "K", null, "T", null, "W", null, null, null,
    "K", null, null, "T", "W", null, null, "H",
    "K", null, "T", null, "W", null, "T", null,
  ],
};

// HSK4: Tử Cấm Thành & Trường Thành — Heroic G Pentatonic (G A B D E: 67 69 71 74 76 79)
const HSK4_TRACK: MapBgmTrack = {
  level: "HSK4",
  title: "Tử Cấm Thành Khải Hoàn",
  mood: "Hoàng cung tráng lệ · Trống Chiến & Nhị Hồ hào hùng",
  bpm: 132,
  stepsPerLoop: 32,
  leadWave: "sawtooth",
  leadCutoff: 1750,
  leadGain: 0.11,
  arpWave: "triangle",
  arpCutoff: 1850,
  arpGain: 0.055,
  bassWave: "sawtooth",
  bassGain: 0.13,
  echoWet: 0.2,
  echoTime: 0.227,
  lead: [
    79, null, 76, 74, 79, null, 81, 83,
    86, null, 83, 81, 79, null, 74, null,
    76, null, 79, 81, 83, null, 81, 79,
    74, null, 76, 79, 79, null, null, null,
  ],
  arp: [
    55, 59, 62, 67, 62, 59, 55, 62,
    52, 55, 59, 64, 59, 55, 52, 59,
    50, 55, 57, 62, 57, 55, 50, 57,
    55, 59, 62, 67, 62, 59, 55, 62,
  ],
  bass: [
    43, null, 43, 50, 43, null, 50, null,
    40, null, 40, 47, 40, null, 47, null,
    38, null, 38, 45, 38, null, 45, null,
    43, null, 50, null, 43, null, 43, null,
  ],
  pads: {
    0: { notes: [55, 62, 67], durationSteps: 8, gain: 0.025 },
    8: { notes: [52, 59, 64], durationSteps: 8, gain: 0.025 },
    16: { notes: [50, 57, 62], durationSteps: 8, gain: 0.025 },
    24: { notes: [55, 62, 67], durationSteps: 8, gain: 0.025 },
  },
  drums: [
    "K", null, "H", "K", "S", null, "K", "H",
    "K", null, "W", "H", "S", null, "K", "S",
    "K", null, "H", "K", "S", null, "K", "H",
    "K", "K", "S", null, "K", "W", "S", null,
  ],
};

export const MAP_BGM_TRACKS: Record<CefrLevel, MapBgmTrack> = {
  HSK1: HSK1_TRACK,
  HSK2: HSK2_TRACK,
  HSK3: HSK3_TRACK,
  HSK4: HSK4_TRACK,
};
