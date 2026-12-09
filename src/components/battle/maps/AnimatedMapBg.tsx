"use client";

import type { CefrLevel } from "@/types/content";
import { ForestRuinsMap } from "./ForestRuinsMap";
import { GrandLibraryMap } from "./GrandLibraryMap";
import { HarborPierMap } from "./HarborPierMap";
import { StarlightCitadelMap } from "./StarlightCitadelMap";

interface AnimatedMapBgProps {
  level: CefrLevel;
  className?: string;
}

/**
 * 4 bản đồ 2.5D vẽ tay vector cel-shaded, cùng dùng hệ tọa độ 1280×720
 * và đường chân mặt đất cố định y = 382 (bottom: 47%) để nhân vật luôn đứng vững trên sân.
 */
export function AnimatedMapBg({ level, className = "h-full w-full" }: AnimatedMapBgProps) {
  switch (level) {
    case "HSK1":
      return <ForestRuinsMap className={className} />;
    case "HSK2":
      return <HarborPierMap className={className} />;
    case "HSK3":
      return <GrandLibraryMap className={className} />;
    case "HSK4":
      return <StarlightCitadelMap className={className} />;
  }
}
