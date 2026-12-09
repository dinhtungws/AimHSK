"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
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

      {/* 1. TRẮC NGHIỆM: NHÀ HÀNG TRUNG HOA GẤU PANDA 2.5D */}
      {mode === "quiz" ? (
        <div className="relative flex h-full w-full items-end justify-between px-4 pb-2">
          {/* Mặt bàn gỗ 2.5D có chiều sâu + khăn trải đỏ */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 border-t-2 border-ink/70 bg-gradient-to-b from-[#D48A4C] to-[#9E5B28]" />
          <div className="pointer-events-none absolute bottom-0 left-1/2 h-8 w-28 -translate-x-1/2 border-x-2 border-t-2 border-ink/60 bg-gradient-to-b from-[#DC2626] to-[#991B1B]" />

          {/* Xửng tre 2.5D bên trái */}
          <div className="relative z-10 flex items-end">
            <svg viewBox="0 0 110 86" className="h-20 w-24 drop-shadow-[0_4px_4px_rgba(0,0,0,0.22)]" aria-hidden="true">
              <defs>
                <linearGradient id="bbBamboo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5D09B" />
                  <stop offset="100%" stopColor="#C98D4B" />
                </linearGradient>
                <radialGradient id="bbBun" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="75%" stopColor="#FFF6E8" />
                  <stop offset="100%" stopColor="#EBD8BE" />
                </radialGradient>
              </defs>
              {/* Hơi nước bốc lên */}
              <circle cx="34" cy="20" r="5" fill="#FFFFFF" className="bb-steam" />
              <circle cx="55" cy="14" r="6" fill="#FFFFFF" className="bb-steam" style={{ animationDelay: "0.6s" }} />
              <circle cx="75" cy="20" r="5" fill="#FFFFFF" className="bb-steam" style={{ animationDelay: "1.2s" }} />
              {/* Thân xửng tre 2.5D */}
              <ellipse cx="55" cy="68" rx="42" ry="12" fill="#A96E34" stroke="#221714" strokeWidth="2.2" />
              <rect x="13" y="46" width="84" height="22" fill="url(#bbBamboo)" stroke="#221714" strokeWidth="2.2" />
              <ellipse cx="55" cy="46" rx="42" ry="12" fill="#F8DFB8" stroke="#221714" strokeWidth="2.2" />
              {/* 3 bánh bao 2.5D bóng mịn */}
              <g>
                <ellipse cx="36" cy="44" rx="13" ry="10" fill="url(#bbBun)" stroke="#221714" strokeWidth="2" />
                <path d="M32 37 Q36 33 40 37" fill="none" stroke="#C8A986" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="57" cy="40" rx="13" ry="10" fill="url(#bbBun)" stroke="#221714" strokeWidth="2" />
                <path d="M53 33 Q57 29 61 33" fill="none" stroke="#C8A986" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="74" cy="45" rx="12" ry="9" fill="url(#bbBun)" stroke="#221714" strokeWidth="2" />
                <path d="M70 38 Q74 35 78 38" fill="none" stroke="#C8A986" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            </svg>

            {/* Bánh bao 2.5D bay sang miệng Gấu Panda */}
            {animState === "correct" ? (
              <div key={burstKey} className="bb-bun-arc pointer-events-none absolute left-10 top-2 z-30">
                <svg viewBox="0 0 44 36" className="h-10 w-12 drop-shadow-[0_6px_6px_rgba(0,0,0,0.25)]">
                  <ellipse cx="22" cy="20" rx="17" ry="12" fill="#FFFDF8" stroke="#221714" strokeWidth="2.2" />
                  <ellipse cx="17" cy="15" rx="6" ry="3" fill="#FFFFFF" opacity="0.9" />
                  <path d="M17 11 Q22 6 27 11" fill="none" stroke="#C8A986" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            ) : null}
          </div>

          {/* Gấu Panda Chibi 2.5D bên phải */}
          <div className="relative z-10 flex items-end">
            {animState === "correct" ? (
              <span key={`bb-heart-${burstKey}`} className="bb-steam absolute -left-5 top-1 text-base font-extrabold text-brand">
                ♥ +1
              </span>
            ) : null}
            <svg
              viewBox="0 0 110 100"
              className={cn(
                "h-24 w-28 drop-shadow-[0_5px_5px_rgba(0,0,0,0.24)]",
                animState === "correct" && "bb-panda-bounce",
                animState === "wrong" && "bb-panda-shake",
              )}
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="bbFur" cx="38%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="80%" stopColor="#FFF8EE" />
                  <stop offset="100%" stopColor="#E6DAC8" />
                </radialGradient>
              </defs>
              {/* Tai tròn */}
              <circle cx="28" cy="24" r="12" fill="#221714" />
              <circle cx="82" cy="24" r="12" fill="#221714" />
              <circle cx="26" cy="21" r="4" fill="#4A3A35" />
              <circle cx="80" cy="21" r="4" fill="#4A3A35" />
              {/* Thân mũm mĩm */}
              <ellipse cx="55" cy="78" rx="28" ry="18" fill="url(#bbFur)" stroke="#221714" strokeWidth="2.4" />
              {/* Khăn cổ đỏ đầu bếp */}
              <path d="M32 64 Q55 75 78 64 L73 72 Q55 82 37 72 Z" fill="#DC2626" stroke="#221714" strokeWidth="2" />
              {/* Tay vẫy */}
              <ellipse cx="26" cy="72" rx="9" ry="13" transform="rotate(28 26 72)" fill="#221714" />
              <ellipse cx="84" cy="72" rx="9" ry="13" transform="rotate(-28 84 72)" fill="#221714" />
              {/* Đầu tròn to chuẩn BabyBus */}
              <ellipse cx="55" cy="44" rx="31" ry="27" fill="url(#bbFur)" stroke="#221714" strokeWidth="2.4" />
              {/* Quầng mắt */}
              <ellipse cx="41" cy="43" rx="9" ry="10.5" transform="rotate(-14 41 43)" fill="#221714" />
              <ellipse cx="69" cy="43" rx="9" ry="10.5" transform="rotate(14 69 43)" fill="#221714" />
              {/* Mắt long lanh kiểu BabyBus */}
              {animState === "correct" ? (
                <>
                  <path d="M36 43 Q41 37 46 43" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M64 43 Q69 37 74 43" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="42" cy="42" r="4.5" fill="#FFFFFF" />
                  <circle cx="42.5" cy="42.5" r="2.3" fill="#221714" />
                  <circle cx="43.5" cy="40.5" r="1.4" fill="#FFFFFF" />
                  <circle cx="68" cy="42" r="4.5" fill="#FFFFFF" />
                  <circle cx="67.5" cy="42.5" r="2.3" fill="#221714" />
                  <circle cx="69" cy="40.5" r="1.4" fill="#FFFFFF" />
                </>
              )}
              {/* Má hồng */}
              <ellipse cx="31" cy="52" rx="6" ry="3.5" fill="#FB7185" opacity={animState === "correct" ? 0.75 : 0.45} />
              <ellipse cx="79" cy="52" rx="6" ry="3.5" fill="#FB7185" opacity={animState === "correct" ? 0.75 : 0.45} />
              {/* Mũi & miệng */}
              <ellipse cx="55" cy="50" rx="4.5" ry="3" fill="#221714" />
              {animState === "correct" ? (
                <ellipse cx="55" cy="58" rx="6.5" ry="5" fill="#E11D48" stroke="#221714" strokeWidth="2" />
              ) : animState === "wrong" ? (
                <path d="M48 59 Q55 54 62 59" fill="none" stroke="#221714" strokeWidth="2.2" strokeLinecap="round" />
              ) : (
                <path d="M48 56 Q55 61 62 56" fill="none" stroke="#221714" strokeWidth="2.2" strokeLinecap="round" />
              )}
            </svg>
          </div>
        </div>
      ) : null}

      {/* 2. GÕ TỪ: PHỐ ĐÈN LỒNG ĐỎ 2.5D */}
      {mode === "typing" ? (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#2A1210] to-[#170908] px-3 pb-2 pt-1.5">
          <div className="h-2 w-full rounded-full border border-amber-500/40 bg-gradient-to-r from-amber-800 via-amber-600 to-amber-800 shadow" />
          <div className="flex items-start justify-around gap-1">
            {Array.from({ length: cappedTotal }).map((_, i) => {
              const lit = i < filled;
              return (
                <div key={i} className={cn("flex flex-col items-center", lit && "bb-lantern")} style={{ animationDelay: `${i * 0.2}s` }}>
                  <div className="h-3 w-0.5 bg-amber-400/80" />
                  <div
                    className={cn(
                      "flex h-12 w-9 items-center justify-center rounded-full border-2 transition-all duration-300",
                      lit
                        ? "border-amber-300 bg-gradient-to-br from-red-400 via-red-600 to-red-800 shadow-[0_0_16px_rgba(251,191,36,0.85)]"
                        : "border-stone-600 bg-stone-800/70 opacity-45",
                    )}
                  >
                    <span className="font-hanzi text-xs font-bold text-amber-200">{lit ? "福" : "·"}</span>
                  </div>
                  <div className={cn("h-3 w-1 rounded-b-full", lit ? "bg-amber-400" : "bg-stone-600")} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 3. ĐIỀN TỪ: VƯỜN TRÚC XANH 2.5D */}
      {mode === "cloze" ? (
        <div className="relative flex h-full w-full items-end justify-around bg-gradient-to-t from-emerald-200/80 via-[#F4FBF6] to-sky-100/80 px-4 pb-2 dark:from-emerald-950/60 dark:via-card dark:to-stone-900">
          {Array.from({ length: cappedTotal }).map((_, i) => {
            const grown = i < filled;
            const h = 42 + (i % 3) * 16;
            return (
              <div key={i} className="flex flex-col items-center">
                {grown ? (
                  <div className="bb-bamboo flex flex-col items-center" style={{ height: `${h}px` }}>
                    <div className="flex -space-x-1">
                      <span className="h-3 w-5 -rotate-12 rounded-full border border-ink bg-gradient-to-r from-emerald-400 to-emerald-600 shadow-sm" />
                      <span className="h-3 w-5 rotate-12 rounded-full border border-ink bg-gradient-to-r from-emerald-300 to-emerald-500 shadow-sm" />
                    </div>
                    <div className="w-3.5 flex-1 rounded-sm border-2 border-ink bg-gradient-to-r from-emerald-300 via-emerald-500 to-emerald-700 shadow-sm" />
                  </div>
                ) : (
                  <div className="h-2.5 w-3.5 rounded-full border border-ink/50 bg-amber-800/40" />
                )}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* 4. NGHE GHÉP CÂU: ĐÀN CỔ TRANH 2.5D */}
      {mode === "listen" ? (
        <div className="relative flex h-full w-full items-center justify-between bg-gradient-to-r from-amber-100/90 via-[#FFF8EA] to-rose-100/70 px-5 dark:from-amber-950/40 dark:via-card dark:to-red-950/30">
          <div className="flex flex-1 flex-col justify-center gap-2.5 pr-4">
            {["宫", "商", "角", "徵", "羽"].map((note, idx) => (
              <div key={note} className="flex items-center gap-2.5">
                <span className="w-4 font-hanzi text-xs font-bold text-brand">{note}</span>
                <div
                  className={cn(
                    "h-[3px] flex-1 rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 shadow-sm",
                    animState === "correct" && "bb-string",
                  )}
                  style={{ animationDelay: `${idx * 45}ms` }}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center">
            <span className={cn("text-2xl", animState === "correct" && "bb-steam")}>🎶</span>
            <span className="text-[11px] font-bold text-brand">{score} giai điệu</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
