"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BambooAsset } from "./BambooAsset";
import { BunAsset, GuzhengAsset, LanternAsset, PandaAsset, SteamerAsset } from "./MinigameAssets";
import type { MinigameMode } from "./LessonMinigame";

interface Minigame25DStageProps {
  mode: MinigameMode;
  score: number;
  total: number;
  outcome: "correct" | "wrong" | null;
  stepKey: number;
}

/**
 * Sân khấu 2.5D phong cách hoạt hình BabyBus (đổ bóng nhiều lớp, khối nổi 3D, mắt long lanh):
 * - quiz: Nhà hàng Trung Hoa Gấu Panda ăn bánh bao
 * - typing: Phố đèn lồng đỏ 2.5D phát sáng lung linh
 * - cloze: Vườn trúc xanh 2.5D mọc từng đốt
 * - listen: Đàn Cổ Tranh 2.5D rung dây ngũ cung
 */
export function Minigame25DStage({ mode, score, total, outcome, stepKey }: Minigame25DStageProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [animState, setAnimState] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    if (!outcome) {
      setAnimState("idle");
      return;
    }
    setAnimState(outcome);
    setBurstKey((k) => k + 1);
    const t = setTimeout(() => setAnimState("idle"), 1150);
    return () => clearTimeout(t);
  }, [outcome, stepKey, score]);

  const cappedTotal = Math.max(1, Math.min(total, 8));
  const filled = Math.min(score, cappedTotal);

  return (
    <div className="relative h-32 w-full overflow-hidden rounded-xl border-2 border-ink/80 bg-gradient-to-b from-[#FFF3DA] via-[#FFE6C7] to-[#F7C99B] shadow-inner dark:from-[#2B1B17] dark:via-[#221411] dark:to-[#180D0B]">
      <style>{`
        @keyframes bbBunArc {
          0% { transform: translate(0, 0) scale(0.75) rotate(0deg); opacity: 0; }
          18% { opacity: 1; }
          60% { transform: translate(115px, -38px) scale(1.12) rotate(14deg); opacity: 1; }
          100% { transform: translate(175px, 6px) scale(0.32) rotate(28deg); opacity: 0; }
        }
        @keyframes bbPandaBounce {
          0%, 100% { transform: translateY(0) scale(1, 1); }
          30% { transform: translateY(-6px) scale(0.96, 1.05); }
          60% { transform: translateY(2px) scale(1.06, 0.94); }
        }
        @keyframes bbPandaShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px) rotate(-3deg); }
          75% { transform: translateX(5px) rotate(3deg); }
        }
        @keyframes bbSteam {
          0% { transform: translateY(4px) scale(0.7); opacity: 0; }
          40% { opacity: 0.75; }
          100% { transform: translateY(-20px) scale(1.25); opacity: 0; }
        }
        @keyframes bbLanternSway {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        @keyframes bbBambooGrow {
          0% { transform: scaleY(0.2); opacity: 0; }
          70% { transform: scaleY(1.1); opacity: 1; }
          100% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes bbStringVibe {
          0%, 100% { transform: translateY(0); }
          25% { transform: translateY(-2.5px); }
          75% { transform: translateY(2.5px); }
        }
        .bb-bun-arc { animation: bbBunArc 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .bb-panda-bounce { animation: bbPandaBounce 0.55s ease-in-out 2; transform-origin: bottom center; }
        .bb-panda-shake { animation: bbPandaShake 0.35s ease-in-out 2; transform-origin: bottom center; }
        .bb-steam { animation: bbSteam 2.2s ease-out infinite; }
        .bb-lantern { animation: bbLanternSway 2.6s ease-in-out infinite; transform-origin: top center; }
        .bb-bamboo { animation: bbBambooGrow 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; transform-origin: bottom center; }
        .bb-string { animation: bbStringVibe 0.25s ease-in-out 4; }
      `}</style>

      {/* 1. TRẮC NGHIỆM: QUÁN TRÀ TRUNG HOA - GẤU PANDA ĂN BÁNH BAO */}
      {mode === "quiz" ? (
        <div className="relative flex h-full w-full items-end justify-between overflow-hidden bg-gradient-to-b from-[#FFF1D6] via-[#FFE2BC] to-[#F5C9A0] px-4 pb-2 dark:from-[#2B1B17] dark:via-[#221411] dark:to-[#180D0B]">
          {/* Tường gạch + cửa sổ tròn */}
          <div className="pointer-events-none absolute left-1/2 top-2 h-12 w-12 -translate-x-1/2 rounded-full border-4 border-[#C98F5B]/70 bg-[#CFEBD3]/70" />
          {/* Bàn gỗ + khăn đỏ */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-[#E0A468] to-[#B67A43]" />
          <div className="pointer-events-none absolute bottom-0 left-1/2 h-8 w-32 -translate-x-1/2 rounded-t-md bg-gradient-to-b from-[#EF6A5C] to-[#C8372D]" />

          <div className="relative z-10 flex items-end">
            <SteamerAsset className="h-[88px] w-[110px]" />
            {animState === "correct" ? (
              <div key={burstKey} className="bb-bun-arc pointer-events-none absolute left-12 top-3 z-30">
                <BunAsset className="h-9 w-11 drop-shadow-[0_5px_5px_rgba(0,0,0,0.2)]" />
              </div>
            ) : null}
          </div>

          <div className="relative z-10 flex items-end">
            {animState === "correct" ? (
              <span key={`bb-heart-${burstKey}`} className="bb-steam absolute -left-5 top-1 text-base font-extrabold text-brand">
                ♥ +1
              </span>
            ) : null}
            <PandaAsset
              state={animState}
              className={cn(
                "h-[104px] w-[112px]",
                animState === "correct" && "bb-panda-bounce",
                animState === "wrong" && "bb-panda-shake",
              )}
            />
          </div>
        </div>
      ) : null}

      {/* 2. GÕ TỪ: PHỐ ĐÈN LỒNG ĐỎ */}
      {mode === "typing" ? (
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#3A1A2B] via-[#4A2236] to-[#6B3347] px-3 pt-1.5">
          {/* Xà ngang + mái ngói */}
          <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-[#B8793F] via-[#E0A468] to-[#B8793F] shadow" />
          <div className="mt-0.5 flex flex-1 items-start justify-around">
            {Array.from({ length: cappedTotal }).map((_, i) => {
              const lit = i < filled;
              return (
                <div key={i} className={cn("origin-top", lit && "bb-lantern")} style={{ animationDelay: `${i * 0.2}s` }}>
                  <LanternAsset lit={lit} className={cn("h-[92px] w-[54px] transition-transform", lit && i === filled - 1 && animState === "correct" && "scale-110")} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 3. ĐIỀN TỪ: VƯỜN TRÚC XANH 2.5D (phong cách quán trà Trung Hoa) */}
      {mode === "cloze" ? (
        <div className="relative flex h-full w-full items-end justify-around overflow-hidden bg-gradient-to-b from-[#E3F4E4] via-[#CDEBD0] to-[#A8D8A8] px-3 pb-1 dark:from-emerald-950/70 dark:via-emerald-950/50 dark:to-stone-900">
          {/* Sàn đá xanh lát gạch */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-[repeating-linear-gradient(90deg,#BFE3C2_0_34px,#B2D9B6_34px_36px)] opacity-80" />
          {Array.from({ length: cappedTotal }).map((_, i) => {
            const grown = i < filled;
            const h = 78 + (i % 3) * 14;
            return (
              <div key={i} className="relative z-10 flex items-end justify-center" style={{ width: 52 }}>
                {grown ? (
                  <div className="bb-bamboo" style={{ height: h }}>
                    <BambooAsset height={h} variant={i} />
                  </div>
                ) : (
                  <div className="mb-1 h-2 w-5 rounded-full bg-[#8CBF8E]/70" />
                )}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* 4. NGHE GHÉP CÂU: ĐÀN CỔ TRANH */}
      {mode === "listen" ? (
        <div className="relative flex h-full w-full items-center justify-between overflow-hidden bg-gradient-to-b from-[#E8F3FF] via-[#F3F8E9] to-[#DCEFD2] px-3 dark:from-[#1B2A38] dark:via-[#1E2B22] dark:to-[#18241B]">
          <GuzhengAsset vibrate={animState === "correct"} className="h-[104px] w-[78%] drop-shadow-[0_4px_4px_rgba(0,0,0,0.18)]" />
          <div className="flex w-[22%] flex-col items-center">
            <span className={cn("text-2xl", animState === "correct" && "bb-steam")}>🎶</span>
            <span className="text-[11px] font-bold text-brand">{score} giai điệu</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
