"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type MinigameMode = "quiz" | "typing" | "cloze" | "listen";

interface LessonMinigameProps {
  mode: MinigameMode;
  score: number;
  total: number;
  /** "correct" | "wrong" | null — kích hoạt animation mỗi khi người học trả lời */
  outcome: "correct" | "wrong" | null;
  /** Key thay đổi mỗi câu hỏi để reset animation kịp thời */
  stepKey: number;
}

const META: Record<MinigameMode, { title: string; unit: string; hanzi: string }> = {
  quiz: { title: "Gấu trúc ăn bánh bao", unit: "bánh bao", hanzi: "包子" },
  typing: { title: "Thắp sáng đèn lồng đỏ", unit: "đèn lồng", hanzi: "灯笼" },
  cloze: { title: "Trồng rừng trúc xanh", unit: "đốt trúc", hanzi: "翠竹" },
  listen: { title: "Gảy đàn Cổ Tranh ngũ cung", unit: "giai điệu", hanzi: "古筝" },
};

export function LessonMinigame({ mode, score, total, outcome, stepKey }: LessonMinigameProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [animState, setAnimState] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    if (!outcome) {
      setAnimState("idle");
      return;
    }
    setAnimState(outcome);
    setBurstKey((k) => k + 1);
    const t = setTimeout(() => setAnimState("idle"), 1100);
    return () => clearTimeout(t);
  }, [outcome, stepKey, score]);

  const info = META[mode];
  const cappedTotal = Math.max(1, Math.min(total, 10));
  const filled = Math.min(score, cappedTotal);

  return (
    <div className="chinese-frame relative overflow-hidden rounded-2xl px-4 py-3">
      <style>{`
        @keyframes bunFly {
          0% { transform: translate(0, 0) scale(0.75) rotate(0deg); opacity: 0; }
          20% { opacity: 1; }
          65% { transform: translate(86px, -28px) scale(1.1) rotate(18deg); opacity: 1; }
          100% { transform: translate(128px, 4px) scale(0.35) rotate(35deg); opacity: 0; }
        }
        @keyframes pandaChew {
          0%, 100% { transform: scale(1) translateY(0); }
          25% { transform: scale(1.08, 0.94) translateY(2px); }
          50% { transform: scale(0.96, 1.06) translateY(-3px); }
          75% { transform: scale(1.05, 0.96) translateY(1px); }
        }
        @keyframes pandaSweat {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px) rotate(-3deg); }
          75% { transform: translateX(4px) rotate(3deg); }
        }
        @keyframes floatUpFade {
          0% { transform: translateY(4px) scale(0.7); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(-24px) scale(1.1); opacity: 0; }
        }
        @keyframes lanternSway {
          0%, 100% { transform: rotate(-2.5deg); }
          50% { transform: rotate(2.5deg); }
        }
        @keyframes bambooPop {
          0% { transform: scaleY(0.2); opacity: 0; }
          70% { transform: scaleY(1.12); opacity: 1; }
          100% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes stringPluck {
          0%, 100% { transform: translateY(0); }
          20% { transform: translateY(-3px); }
          40% { transform: translateY(3px); }
          60% { transform: translateY(-2px); }
          80% { transform: translateY(1px); }
        }
        .mg-bun-fly { animation: bunFly 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .mg-panda-chew { animation: pandaChew 0.65s ease-in-out 2; transform-origin: center bottom; }
        .mg-panda-sweat { animation: pandaSweat 0.35s ease-in-out 2; transform-origin: center bottom; }
        .mg-float-up { animation: floatUpFade 0.95s ease-out forwards; }
        .mg-lantern-sway { animation: lanternSway 2.8s ease-in-out infinite; transform-origin: top center; }
        .mg-bamboo-pop { animation: bambooPop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; transform-origin: bottom center; }
        .mg-string-pluck { animation: stringPluck 0.5s ease-in-out 2; }
      `}</style>

      {/* Header minigame */}
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="seal-stamp h-5 px-1.5 text-[10px]">{info.hanzi}</span>
          <span className="font-display font-bold text-ink">{info.title}</span>
        </div>
        <span className="rounded-full border border-ink bg-paper px-2.5 py-0.5 font-bold text-brand">
          {score} {info.unit}
        </span>
      </div>

      {/* 1. TRẮC NGHIỆM: GẤU TRÚC ĂN BÁNH BAO */}
      {mode === "quiz" ? (
        <div className="relative flex h-24 items-center justify-between overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-r from-amber-50/90 via-paper to-rose-50/70 px-4 dark:from-stone-900/70 dark:via-card dark:to-red-950/30">
          {/* Xửng hấp bánh bao bên trái */}
          <div className="relative flex items-center gap-2">
            <svg viewBox="0 0 88 72" className="h-16 w-20 shrink-0" aria-hidden="true">
              {/* Hơi nước bốc lên */}
              <path d="M26 16 Q22 10 26 4" fill="none" stroke="rgb(var(--c-muted))" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              <path d="M44 14 Q40 8 44 2" fill="none" stroke="rgb(var(--c-muted))" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              <path d="M62 16 Q58 10 62 4" fill="none" stroke="rgb(var(--c-muted))" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              {/* Xửng tre */}
              <ellipse cx="44" cy="54" rx="34" ry="10" fill="#D4A373" stroke="#221714" strokeWidth="2" />
              <rect x="10" y="38" width="68" height="16" fill="#E6BE8A" stroke="#221714" strokeWidth="2" />
              <ellipse cx="44" cy="38" rx="34" ry="10" fill="#F3D5A5" stroke="#221714" strokeWidth="2" />
              {/* 3 chiếc bánh bao trong xửng */}
              <g>
                <ellipse cx="29" cy="36" rx="9" ry="7" fill="#FFFDF8" stroke="#221714" strokeWidth="1.8" />
                <path d="M26 31 Q29 28 32 31" fill="none" stroke="#221714" strokeWidth="1.5" />
                <ellipse cx="45" cy="33" rx="9" ry="7" fill="#FFFDF8" stroke="#221714" strokeWidth="1.8" />
                <path d="M42 28 Q45 25 48 28" fill="none" stroke="#221714" strokeWidth="1.5" />
                <ellipse cx="59" cy="37" rx="9" ry="7" fill="#FFFDF8" stroke="#221714" strokeWidth="1.8" />
                <path d="M56 32 Q59 29 62 32" fill="none" stroke="#221714" strokeWidth="1.5" />
              </g>
            </svg>

            {/* Bánh bao bay sang miệng gấu trúc khi trả lời đúng */}
            {animState === "correct" ? (
              <div key={burstKey} className="mg-bun-fly pointer-events-none absolute left-10 top-3 z-20">
                <svg viewBox="0 0 36 30" className="h-9 w-10 drop-shadow">
                  <ellipse cx="18" cy="17" rx="14" ry="10" fill="#FFFDF8" stroke="#221714" strokeWidth="2" />
                  <path d="M13 10 Q18 6 23 10" fill="none" stroke="#221714" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
            ) : null}
          </div>

          {/* Trạng thái giữa */}
          <div className="hidden text-center sm:block">
            <p className="text-xs font-semibold text-muted">
              {animState === "correct"
                ? "Ngon tuyệt! +1 bánh bao 🥟"
                : animState === "wrong"
                  ? "Ối, hụt mất rồi! Thử lại nhé"
                  : "Trả lời đúng để cho Gấu Trúc ăn bánh bao"}
            </p>
          </div>

          {/* Gấu trúc bên phải */}
          <div className="relative flex items-center">
            {animState === "correct" ? (
              <span key={`heart-${burstKey}`} className="mg-float-up absolute -left-3 top-0 text-sm font-bold text-brand">
                ♥ +1
              </span>
            ) : null}
            <svg
              viewBox="0 0 80 76"
              className={cn(
                "h-20 w-20 shrink-0",
                animState === "correct" && "mg-panda-chew",
                animState === "wrong" && "mg-panda-sweat",
              )}
              aria-hidden="true"
            >
              {/* Tai gấu trúc */}
              <circle cx="22" cy="18" r="9" fill="#221714" />
              <circle cx="58" cy="18" r="9" fill="#221714" />
              {/* Thân */}
              <ellipse cx="40" cy="60" rx="22" ry="13" fill="#FFFDF8" stroke="#221714" strokeWidth="2.2" />
              <path d="M22 54 Q40 62 58 54" fill="none" stroke="#221714" strokeWidth="5" strokeLinecap="round" />
              {/* Đầu */}
              <circle cx="40" cy="34" r="21" fill="#FFFDF8" stroke="#221714" strokeWidth="2.2" />
              {/* Quầng mắt */}
              <ellipse cx="31" cy="32" rx="6" ry="7" transform="rotate(-15 31 32)" fill="#221714" />
              <ellipse cx="49" cy="32" rx="6" ry="7" transform="rotate(15 49 32)" fill="#221714" />
              {/* Mắt */}
              {animState === "correct" ? (
                <>
                  <path d="M28 32 Q31 29 34 32" fill="none" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
                  <path d="M46 32 Q49 29 52 32" fill="none" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="31.5" cy="31" r="2.2" fill="#FFFDF8" />
                  <circle cx="48.5" cy="31" r="2.2" fill="#FFFDF8" />
                </>
              )}
              {/* Má hồng */}
              <ellipse cx="24" cy="39" rx="4" ry="2.5" fill="#F43F5E" opacity={animState === "correct" ? 0.65 : 0.35} />
              <ellipse cx="56" cy="39" rx="4" ry="2.5" fill="#F43F5E" opacity={animState === "correct" ? 0.65 : 0.35} />
              {/* Mũi & miệng */}
              <ellipse cx="40" cy="38" rx="3.2" ry="2.2" fill="#221714" />
              {animState === "correct" ? (
                <ellipse cx="40" cy="44" rx="4.5" ry="3.5" fill="#C4241E" stroke="#221714" strokeWidth="1.5" />
              ) : animState === "wrong" ? (
                <path d="M35 45 Q40 41 45 45" fill="none" stroke="#221714" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M35 42 Q40 46 45 42" fill="none" stroke="#221714" strokeWidth="2" strokeLinecap="round" />
              )}
              {/* Giọt mồ hôi khi sai */}
              {animState === "wrong" ? (
                <path d="M62 22 Q65 27 62 30 Q59 27 62 22 Z" fill="#38BDF8" stroke="#221714" strokeWidth="1.2" />
              ) : null}
            </svg>
          </div>
        </div>
      ) : null}

      {/* 2. GÕ TỪ: THẮP ĐÈN LỒNG ĐỎ */}
      {mode === "typing" ? (
        <div className="relative flex h-24 flex-col justify-between overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-b from-[#2A1512] to-[#1A0E0C] px-3 pb-2 pt-1.5 text-amber-100">
          {/* Thanh xà gỗ mái đình */}
          <div className="h-1.5 w-full rounded-full bg-amber-700/80" />
          <div className="flex items-center justify-around gap-1">
            {Array.from({ length: cappedTotal }).map((_, i) => {
              const lit = i < filled;
              const justLit = lit && i === filled - 1 && animState === "correct";
              return (
                <div
                  key={i}
                  className={cn("flex flex-col items-center", lit && "mg-lantern-sway")}
                  style={{ animationDelay: `${i * 0.18}s` }}
                >
                  <div className="h-2 w-0.5 bg-amber-400/70" />
                  <div
                    className={cn(
                      "flex h-9 w-7 items-center justify-center rounded-full border-2 transition-all duration-300",
                      lit
                        ? "border-amber-300 bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                        : "border-stone-600 bg-stone-800/70 opacity-50",
                      justLit && "scale-125",
                    )}
                  >
                    <span className="font-hanzi text-[10px] font-bold text-amber-200">{lit ? "福" : "·"}</span>
                  </div>
                  <div className={cn("h-2.5 w-0.5", lit ? "bg-amber-400" : "bg-stone-600")} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 3. ĐIỀN TỪ: TRỒNG TRÚC XANH */}
      {mode === "cloze" ? (
        <div className="relative flex h-24 items-end justify-between overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-t from-emerald-100/80 via-paper to-sky-50/70 px-4 pb-2 dark:from-emerald-950/40 dark:via-card dark:to-stone-900/50">
          <div className="flex items-end gap-3">
            {Array.from({ length: cappedTotal }).map((_, i) => {
              const grown = i < filled;
              const justGrown = grown && i === filled - 1 && animState === "correct";
              const heightPx = 22 + (i % 3) * 10;
              return (
                <div key={i} className="flex flex-col items-center">
                  {grown ? (
                    <div
                      className={cn("relative flex flex-col items-center", justGrown && "mg-bamboo-pop")}
                      style={{ height: `${heightPx}px` }}
                    >
                      {/* Lá trúc */}
                      <div className="flex -space-x-1">
                        <span className="h-2.5 w-4 -rotate-12 rounded-full border border-ink bg-emerald-500" />
                        <span className="h-2.5 w-4 rotate-12 rounded-full border border-ink bg-emerald-400" />
                      </div>
                      {/* Thân trúc */}
                      <div className="w-2.5 flex-1 rounded-sm border border-ink bg-gradient-to-b from-emerald-400 to-emerald-600" />
                    </div>
                  ) : (
                    <div className="h-2 w-2.5 rounded-full border border-ink/40 bg-amber-700/40" />
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-right text-xs font-semibold text-muted">
            {animState === "correct" ? "Mọc thêm đốt trúc mới! 🎍" : "Điền đúng để trồng rừng trúc"}
          </p>
        </div>
      ) : null}

      {/* 4. NGHE GHÉP CÂU: GẢY ĐÀN CỔ TRANH NGŨ CUNG */}
      {mode === "listen" ? (
        <div className="relative flex h-24 items-center justify-between overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-r from-amber-100/70 via-paper to-amber-50/80 px-4 dark:from-amber-950/30 dark:via-card dark:to-stone-900/50">
          <div className="flex flex-1 flex-col justify-center gap-2 pr-4">
            {["宫", "商", "角", "徵", "羽"].map((note, idx) => {
              const active = idx < Math.max(1, filled % 6);
              return (
                <div key={note} className="flex items-center gap-2">
                  <span className="w-4 font-hanzi text-[11px] font-bold text-brand">{note}</span>
                  <div
                    className={cn(
                      "h-[2px] flex-1 rounded-full transition-colors",
                      active ? "bg-amber-600 dark:bg-amber-400" : "bg-ink/25",
                      animState === "correct" && "mg-string-pluck bg-brand",
                    )}
                    style={{ animationDelay: `${idx * 60}ms` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="relative flex flex-col items-end">
            {animState === "correct" ? (
              <span key={`note-${burstKey}`} className="mg-float-up text-lg font-bold text-brand">
                ♪ ♫ ♬
              </span>
            ) : (
              <span className="text-lg">🎶</span>
            )}
            <span className="text-[11px] font-semibold text-muted">
              {animState === "correct" ? "Hòa âm chuẩn xác!" : "Nghe & ghép câu"}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
