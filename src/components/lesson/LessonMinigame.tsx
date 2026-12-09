"use client";

import { Minigame25DStage } from "./Minigame25DStage";

export type MinigameMode = "quiz" | "typing" | "cloze" | "listen";

interface LessonMinigameProps {
  mode: MinigameMode;
  score: number;
  total: number;
  /** "correct" | "wrong" | null — kích hoạt animation 3D mỗi khi người học trả lời */
  outcome: "correct" | "wrong" | null;
  /** Key thay đổi mỗi câu hỏi để reset animation kịp thời */
  stepKey: number;
}

const META: Record<MinigameMode, { title: string; unit: string; hanzi: string; hint: string }> = {
  quiz: {
    title: "Gấu trúc 3D ăn bánh bao",
    unit: "bánh bao",
    hanzi: "包子",
    hint: "Trả lời đúng để phóng bánh bao 3D từ xửng tre sang cho Gấu Trúc",
  },
  typing: {
    title: "Thắp sáng đèn lồng đỏ 3D",
    unit: "đèn lồng",
    hanzi: "灯笼",
    hint: "Mỗi từ gõ đúng sẽ thắp sáng thêm 1 chiếc đèn lồng 3D đung đưa",
  },
  cloze: {
    title: "Trồng rừng trúc xanh 3D",
    unit: "đốt trúc",
    hanzi: "翠竹",
    hint: "Mỗi câu điền đúng sẽ mọc thêm một cây trúc 3D xanh non",
  },
  listen: {
    title: "Gảy đàn Cổ Tranh 3D ngũ cung",
    unit: "giai điệu",
    hanzi: "古筝",
    hint: "Ghép đúng câu để rung 5 dây đàn Cổ Tranh 3D",
  },
};

export function LessonMinigame({ mode, score, total, outcome, stepKey }: LessonMinigameProps) {
  const info = META[mode];

  return (
    <div className="chinese-frame relative overflow-hidden rounded-2xl px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="seal-stamp h-5 px-1.5 text-[10px]">{info.hanzi}</span>
          <span className="font-display font-bold text-ink">{info.title}</span>
        </div>
        <span className="rounded-full border border-ink bg-paper px-2.5 py-0.5 font-bold text-brand">
          {score} {info.unit}
        </span>
      </div>

      <Minigame25DStage mode={mode} score={score} total={total} outcome={outcome} stepKey={stepKey} />

      <p className="mt-1.5 text-center text-[11px] font-medium text-muted">
        {outcome === "correct" ? "✨ Tuyệt vời! +1 " + info.unit : outcome === "wrong" ? "Thử lại ở câu tiếp theo nhé!" : info.hint}
      </p>
    </div>
  );
}
