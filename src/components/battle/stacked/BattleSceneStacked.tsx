"use client";

import { useEffect, useRef } from "react";
import type { CefrLevel } from "@/types/content";
import type { ActiveTurnFx, BattleHero, FighterState, HeroId } from "../types";
import {
  blitStackToArtBuffer,
  loadStack,
  packABGR,
  StackScratch,
  type LoadedStack,
} from "./stack-renderer";

interface BattleSceneStackedProps {
  level: CefrLevel;
  playerHeroId: HeroId;
  opponentHeroId: HeroId;
  playerAttackStyle: BattleHero["attackStyle"];
  opponentAttackStyle: BattleHero["attackStyle"];
  playerState: FighterState;
  opponentState: FighterState;
  playerDashingIn: boolean;
  opponentDashingIn: boolean;
  activeVfx: ActiveTurnFx | null;
  orbitTurn?: number;
  className?: string;
}

const ART_W = 320;
const ART_H = 180;

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface ActiveSkillFlight {
  seq: number;
  heroId: HeroId;
  attacker: "player" | "bot";
  age: number;
  duration: number;
  impactSpawned: boolean;
}

const SKILL_COLORS: Record<HeroId, [string, string, string]> = {
  knight: ["#FFFFFF", "#76FCD6", "#14B8A6"],
  axe: ["#FFF4D6", "#FF862A", "#DC2626"],
  assassin: ["#FFFFFF", "#FF9ED6", "#F8C83E"],
  mage: ["#FFFFFF", "#76FCD6", "#FFE066"],
};

const MAP_PROPS_BY_LEVEL: Record<CefrLevel, string[]> = {
  HSK1: ["prop_jiangnan_house", "prop_willow", "prop_peach_tree", "prop_sampan", "prop_red_lantern"],
  HSK2: ["prop_changan_gate", "prop_teahouse", "prop_red_lantern"],
  HSK3: ["prop_pagoda", "prop_bamboo_scroll", "prop_lotus_lantern", "prop_peach_tree"],
  HSK4: ["prop_imperial_hall", "prop_dragon_pillar", "prop_red_lantern"],
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function drawPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  stroke?: string,
) {
  ctx.beginPath();
  ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** Paint the 4 living Chinese pixel-art diorama scenes (HSK 1 -> HSK 4). */
function drawChineseBackdrop(ctx: CanvasRenderingContext2D, level: CefrLevel, t: number) {
  if (level === "HSK1") {
    // HSK1: Cổ Trấn Giang Nam (Misty Jade Spring Sky & Canal)
    const sky = ctx.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, "#7AC6DF");
    sky.addColorStop(1, "#E8F6F2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ART_W, 96);

    // Ink-wash distant green karst hills
    drawPixelCircle(ctx, 64, 98, 95, 34, "#74B09A");
    drawPixelCircle(ctx, 185, 102, 115, 38, "#5F9C88");
    drawPixelCircle(ctx, 290, 98, 92, 34, "#6CA892");

    // Drifting clouds
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 88 + t * (4.5 + i * 1.1)) % (ART_W + 60)) - 30;
      const cy = 14 + (i % 2) * 14;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(Math.round(cx), cy, 26, 6);
      ctx.fillRect(Math.round(cx) + 5, cy - 3, 14, 4);
    }

    // Jiangnan jade canal river (y=86..112)
    const river = ctx.createLinearGradient(0, 86, 0, 114);
    river.addColorStop(0, "#4CB0A4");
    river.addColorStop(1, "#328680");
    ctx.fillStyle = river;
    ctx.fillRect(0, 86, ART_W, 28);
    ctx.fillStyle = "#A4F0E4";
    for (let x = 0; x < ART_W; x += 26) {
      const rx = Math.round((x + t * 12) % ART_W);
      ctx.fillRect(rx, 94 + (x % 3) * 4, 8, 1);
    }

    // Stone riverbank & courtyard
    ctx.fillStyle = "#9BA0A2";
    ctx.fillRect(0, 112, ART_W, 4);
    ctx.fillStyle = "#7BC076";
    ctx.fillRect(0, 116, ART_W, ART_H - 116);

    // Jiangnan Courtyard Battle Arena
    drawPixelCircle(ctx, 160, 140, 98, 25, "#74787C", "#2C2E32");
    drawPixelCircle(ctx, 160, 139, 92, 22, "#DFD8C8");
    drawPixelCircle(ctx, 160, 139, 76, 17, "#CEC4B0");
    // Center Yin-Yang jade emblem
    drawPixelCircle(ctx, 160, 139, 18, 5, "#4CB0A4", "#18181B");
    return;
  }

  if (level === "HSK2") {
    // HSK2: Phố Đêm Trường An (Warm Lantern Festival Dusk)
    const sky = ctx.createLinearGradient(0, 0, 0, 98);
    sky.addColorStop(0, "#1D1B3E");
    sky.addColorStop(0.55, "#5C2A58");
    sky.addColorStop(1, "#D86246");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ART_W, 98);

    // Glowing Harvest Moon
    drawPixelCircle(ctx, 252, 34, 16, 16, "#FFE694");
    drawPixelCircle(ctx, 252, 34, 12, 12, "#FFF8DC");

    // Floating Kongming sky lanterns drifting upward!
    for (let i = 0; i < 8; i++) {
      const lx = Math.round((i * 42 + Math.sin(t * 0.9 + i) * 8 + ART_W) % ART_W);
      const ly = Math.round((90 - ((t * 7 + i * 16) % 86) + 86) % 86 + 4);
      ctx.fillStyle = "#FF6B35";
      ctx.fillRect(lx, ly, 4, 5);
      ctx.fillStyle = "#FFE680";
      ctx.fillRect(lx + 1, ly + 2, 2, 2);
    }

    // Distant Tang city rooftops
    ctx.fillStyle = "#2E1C36";
    ctx.fillRect(0, 82, ART_W, 18);

    // Chang'an stone boulevard
    ctx.fillStyle = "#5C4C58";
    ctx.fillRect(0, 98, ART_W, ART_H - 98);
    ctx.fillStyle = "#4A3C48";
    for (let y = 104; y < ART_H; y += 10) {
      ctx.fillRect(0, y, ART_W, 1);
    }

    // Crimson & Gold Tang Festival Arena
    drawPixelCircle(ctx, 160, 139, 100, 25, "#7F1D1D", "#F59E0B");
    drawPixelCircle(ctx, 160, 138, 92, 21, "#A83232");
    drawPixelCircle(ctx, 160, 138, 76, 16, "#C24136", "#FDE047");
    drawPixelCircle(ctx, 160, 138, 20, 5, "#F59E0B", "#FFFBEB");
    return;
  }

  if (level === "HSK3") {
    // HSK3: Thư Viện & Hồ Tây (Moonlit West Lake & Lotus)
    const sky = ctx.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, "#14213D");
    sky.addColorStop(0.6, "#284B6E");
    sky.addColorStop(1, "#4E8098");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ART_W, 96);

    // Silver-gold Full Moon + Reflection
    drawPixelCircle(ctx, 76, 30, 15, 15, "#FFF2B8");
    // Distant misty Hangzhou mountains
    drawPixelCircle(ctx, 90, 96, 110, 30, "#243B55");
    drawPixelCircle(ctx, 240, 98, 120, 34, "#1C304A");

    // West Lake Moonlit Water
    ctx.fillStyle = "#1E4D6B";
    ctx.fillRect(0, 90, ART_W, ART_H - 90);
    ctx.fillStyle = "#88D4E8";
    for (let i = 0; i < 16; i++) {
      const rx = Math.round((i * 22 + Math.sin(t * 2 + i) * 5 + ART_W) % ART_W);
      const ry = 94 + (i % 4) * 5;
      ctx.fillRect(rx, ry, 8, 1);
    }

    // Stone Lakeside Pavilion Arena Deck
    drawPixelCircle(ctx, 160, 139, 102, 26, "#4A4E5A", "#18181B");
    drawPixelCircle(ctx, 160, 138, 94, 22, "#D8D2C2");
    drawPixelCircle(ctx, 160, 138, 78, 17, "#C2BBA8", "#78716C");
    drawPixelCircle(ctx, 160, 138, 20, 5, "#2DD4BF", "#0F766E");
    return;
  }

  // HSK4: Tử Cấm Thành & Vạn Lý Trường Thành (Imperial Sunset Gold & Crimson)
  const sky = ctx.createLinearGradient(0, 0, 0, 100);
  sky.addColorStop(0, "#23122C");
  sky.addColorStop(0.55, "#6E2334");
  sky.addColorStop(1, "#E88B38");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ART_W, 100);

  // Twinkling twilight stars
  for (let i = 0; i < 18; i++) {
    const sx = (i * 39 + 11) % ART_W;
    const sy = (i * 17 + 5) % 48;
    if (Math.sin(t * 3 + i) > -0.2) {
      ctx.fillStyle = "#FFF4C4";
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  // Winding Great Wall silhouette across mountain ridges!
  ctx.fillStyle = "#3E1F2E";
  ctx.beginPath();
  ctx.moveTo(0, 98);
  ctx.lineTo(70, 48);
  ctx.lineTo(150, 74);
  ctx.lineTo(240, 42);
  ctx.lineTo(320, 78);
  ctx.lineTo(320, 98);
  ctx.closePath();
  ctx.fill();
  // Great wall watchtowers on ridge
  ctx.fillStyle = "#7A4942";
  ctx.fillRect(66, 40, 8, 10);
  ctx.fillRect(236, 34, 8, 10);

  // Forbidden City Imperial Marble Square
  ctx.fillStyle = "#8C7D70";
  ctx.fillRect(0, 96, ART_W, ART_H - 96);
  ctx.fillStyle = "#76685C";
  for (let y = 104; y < ART_H; y += 10) {
    ctx.fillRect(0, y, ART_W, 1);
  }

  // Imperial Dragon-Gold Marble Battle Circle
  drawPixelCircle(ctx, 160, 139, 102, 26, "#991B1B", "#FBBF24");
  drawPixelCircle(ctx, 160, 138, 94, 22, "#E5DCCB");
  drawPixelCircle(ctx, 160, 138, 78, 17, "#D6CBB4", "#D97706");
  drawPixelCircle(ctx, 160, 138, 22, 6, "#F59E0B", "#7C2D12");
}

export function BattleSceneStacked({
  level,
  playerHeroId,
  opponentHeroId,
  playerState,
  opponentState,
  playerDashingIn,
  opponentDashingIn,
  activeVfx,
  orbitTurn = 0,
  className,
}: BattleSceneStackedProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stacksRef = useRef<Map<string, LoadedStack>>(new Map());
  const propsRef = useRef({
    level,
    playerHeroId,
    opponentHeroId,
    playerState,
    opponentState,
    playerDashingIn,
    opponentDashingIn,
    activeVfx,
    orbitTurn,
  });
  propsRef.current = {
    level,
    playerHeroId,
    opponentHeroId,
    playerState,
    opponentState,
    playerDashingIn,
    opponentDashingIn,
    activeVfx,
    orbitTurn,
  };

  useEffect(() => {
    let alive = true;
    const needed = new Set<string>([
      `hero_${playerHeroId}`,
      `hero_${opponentHeroId}`,
      `skill_${playerHeroId}`,
      `skill_${opponentHeroId}`,
      ...MAP_PROPS_BY_LEVEL[level],
    ]);

    for (const name of needed) {
      if (stacksRef.current.has(name)) continue;
      void loadStack(name)
        .then((loaded) => {
          if (alive) stacksRef.current.set(name, loaded);
        })
        .catch((err) => console.error("[AimHSK BattleSceneStacked] load error:", name, err));
    }
    return () => {
      alive = false;
    };
  }, [level, playerHeroId, opponentHeroId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = ART_W;
    canvas.height = ART_H;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const scratch = new StackScratch();
    const particles: PixelParticle[] = [];
    let activeFlight: ActiveSkillFlight | null = null;
    let lastVfxSeq = -1;
    let revealAge = 0;
    let lastLevel = propsRef.current.level;

    let playerX = 104;
    let oppX = 216;
    let playerFlash = 0;
    let oppFlash = 0;
    let shakeTimer = 0;
    let petalAccum = 0;

    let rafId = 0;
    let lastTime = performance.now();

    function spawnBurst(x: number, y: number, colors: [string, string, string], count: number, spread = 52) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = spread * (0.4 + Math.random() * 0.85);
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 16,
          life: 0,
          maxLife: 0.3 + Math.random() * 0.25,
          size: Math.random() > 0.45 ? 2 : 1,
          color: colors[i % colors.length],
          gravity: 85,
        });
      }
    }

    function frame(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now / 1000;
      const p = propsRef.current;

      if (p.level !== lastLevel) {
        lastLevel = p.level;
        revealAge = 0;
        particles.length = 0;
      }
      revealAge = Math.min(1.2, revealAge + dt);
      const reveal = Math.min(1, revealAge / 0.65);

      if (p.activeVfx && p.activeVfx.seq !== lastVfxSeq) {
        lastVfxSeq = p.activeVfx.seq;
        activeFlight = {
          seq: p.activeVfx.seq,
          heroId: p.activeVfx.heroId,
          attacker: p.activeVfx.attacker,
          age: 0,
          duration: 0.52,
          impactSpawned: false,
        };
      } else if (!p.activeVfx && activeFlight && activeFlight.age >= activeFlight.duration) {
        activeFlight = null;
      }

      const smooth = 1 - Math.exp(-12 * dt);
      const targetPlayerX = p.playerDashingIn ? 168 : p.playerState === "hurt" ? 92 : 104;
      const targetOppX = p.opponentDashingIn ? 152 : p.opponentState === "hurt" ? 228 : 216;
      playerX = lerp(playerX, targetPlayerX, smooth);
      oppX = lerp(oppX, targetOppX, smooth);

      playerFlash = Math.max(0, playerFlash - dt * 3.8);
      oppFlash = Math.max(0, oppFlash - dt * 3.8);
      shakeTimer = Math.max(0, shakeTimer - dt);

      if (activeFlight) {
        activeFlight.age += dt;
        const progress = Math.min(1, activeFlight.age / activeFlight.duration);
        if (progress >= 0.42 && !activeFlight.impactSpawned) {
          activeFlight.impactSpawned = true;
          const hitX = activeFlight.attacker === "player" ? oppX : playerX;
          spawnBurst(hitX, 120, SKILL_COLORS[activeFlight.heroId], 18, 66);
          if (activeFlight.attacker === "player") oppFlash = 1;
          else playerFlash = 1;
          shakeTimer = 0.22;
        }
        if (activeFlight.age >= activeFlight.duration) activeFlight = null;
      }

      // Drifting peach blossom petals in HSK1 & HSK3, golden embers in HSK4
      petalAccum += dt;
      if (petalAccum > 0.24) {
        petalAccum = 0;
        const col = p.level === "HSK4" ? "#FFE066" : p.level === "HSK2" ? "#FF8A30" : "#FFBCD2";
        particles.push({
          x: Math.random() * ART_W,
          y: 12,
          vx: 8 + Math.random() * 10,
          vy: 12 + Math.random() * 8,
          life: 0,
          maxLife: 2.8,
          size: 2,
          color: col,
          gravity: 2,
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }

      ctx!.save();
      ctx!.imageSmoothingEnabled = false;
      if (shakeTimer > 0) {
        const mag = shakeTimer * 14;
        ctx!.translate(Math.round((Math.random() - 0.5) * mag), Math.round((Math.random() - 0.5) * mag));
      }
      drawChineseBackdrop(ctx!, p.level, t);
      ctx!.restore();

      const frameImg = ctx!.getImageData(0, 0, ART_W, ART_H);
      const dst32 = new Uint32Array(frameImg.data.buffer);
      const jobs: Array<{ sortY: number; draw: () => void }> = [];
      const stacks = stacksRef.current;

      const pushStack = (name: string, sortY: number, opts: Parameters<typeof blitStackToArtBuffer>[4]) => {
        const st = stacks.get(name);
        if (!st) return;
        jobs.push({
          sortY,
          draw: () => blitStackToArtBuffer(dst32, ART_W, ART_H, st, opts, scratch),
        });
      };

      if (p.level === "HSK1") {
        // Jiangnan Watertown
        pushStack("prop_jiangnan_house", 108, { x: 56, y: 108, turn: -0.25 + p.orbitTurn * 0.25, scale: 0.92, reveal });
        pushStack("prop_jiangnan_house", 108, { x: 266, y: 108, turn: 0.28 + p.orbitTurn * 0.25, scale: 0.88, reveal });
        const boatX = ((t * 14) % (ART_W + 60)) - 30;
        pushStack("prop_sampan", 102, {
          x: boatX,
          y: 102 + Math.sin(t * 2.5) * 1.1,
          turn: -Math.PI / 2,
          scale: 0.72,
          shadow: false,
          leanX: Math.sin(t * 2.8) * 1.1,
        });
        pushStack("prop_peach_tree", 116, { x: 22, y: 116, turn: 0.3, scale: 0.86, swayAmp: 2.2, swayPhase: t * 2.0, reveal });
        pushStack("prop_willow", 116, { x: 298, y: 116, turn: -0.4, scale: 0.88, swayAmp: 2.8, swayPhase: t * 1.8 + 1.0, reveal });
        pushStack("prop_red_lantern", 122, { x: 112, y: 122, turn: 0, scale: 0.72, reveal });
        pushStack("prop_red_lantern", 122, { x: 208, y: 122, turn: Math.PI, scale: 0.72, reveal });
      } else if (p.level === "HSK2") {
        // Chang'an Night Market
        pushStack("prop_changan_gate", 104, { x: 160, y: 104, turn: p.orbitTurn * 0.22, scale: 0.95, reveal });
        pushStack("prop_teahouse", 112, { x: 50, y: 112, turn: -0.35 + p.orbitTurn * 0.2, scale: 0.88, reveal });
        pushStack("prop_teahouse", 112, { x: 270, y: 112, turn: 0.35 + p.orbitTurn * 0.2, scale: 0.88, reveal });
        pushStack("prop_red_lantern", 122, { x: 96, y: 122, turn: 0, scale: 0.78, reveal });
        pushStack("prop_red_lantern", 122, { x: 224, y: 122, turn: Math.PI, scale: 0.78, reveal });
      } else if (p.level === "HSK3") {
        // West Lake Pagoda & Library
        pushStack("prop_pagoda", 106, { x: 160, y: 106, turn: t * 0.14 + p.orbitTurn * 0.25, scale: 0.92, reveal });
        pushStack("prop_peach_tree", 112, { x: 34, y: 112, turn: 0.4, scale: 0.85, swayAmp: 2.0, swayPhase: t * 1.8, reveal });
        pushStack("prop_peach_tree", 112, { x: 286, y: 112, turn: -0.4, scale: 0.85, swayAmp: 2.0, swayPhase: t * 1.8 + 1.5, reveal });
        pushStack("prop_bamboo_scroll", 116, { x: 74, y: 116, turn: t * 1.1, scale: 0.78, floatZ: 14 + Math.sin(t * 2.5) * 3 });
        pushStack("prop_bamboo_scroll", 116, { x: 246, y: 116, turn: -t * 1.1 + 1, scale: 0.78, floatZ: 14 + Math.cos(t * 2.5) * 3 });
        pushStack("prop_lotus_lantern", 108, { x: 108, y: 108, turn: t * 0.5, scale: 0.65, shadow: false, floatZ: Math.sin(t * 2.2) * 1.2 });
        pushStack("prop_lotus_lantern", 108, { x: 212, y: 108, turn: -t * 0.5, scale: 0.65, shadow: false, floatZ: Math.cos(t * 2.2) * 1.2 });
      } else {
        // HSK4: Forbidden City & Great Wall
        pushStack("prop_imperial_hall", 106, { x: 160, y: 106, turn: p.orbitTurn * 0.22, scale: 0.96, reveal });
        pushStack("prop_dragon_pillar", 120, { x: 52, y: 120, turn: t * 0.8, scale: 0.88, reveal });
        pushStack("prop_dragon_pillar", 120, { x: 268, y: 120, turn: -t * 0.8, scale: 0.88, reveal });
        pushStack("prop_red_lantern", 124, { x: 96, y: 124, turn: 0, scale: 0.76, reveal });
        pushStack("prop_red_lantern", 124, { x: 224, y: 124, turn: Math.PI, scale: 0.76, reveal });
      }

      // Player & Opponent Chinese Wuxia Heroes
      const pBreath = Math.sin(t * 3.6);
      const pTurnBase = -0.88 + p.orbitTurn;
      const pTurn =
        p.playerState === "attack"
          ? pTurnBase - 0.55 + Math.sin(t * 26) * 0.4
          : p.playerState === "ko"
            ? pTurnBase + 1.1
            : pTurnBase + Math.sin(t * 1.6) * 0.14;
      const pLean =
        p.playerDashingIn || p.playerState === "attack"
          ? 7.5
          : p.playerState === "hurt"
            ? -6.5
            : p.playerState === "ko"
              ? -14
              : pBreath * 0.8;

      pushStack(`hero_${p.playerHeroId}`, 139, {
        x: playerX,
        y: 139,
        turn: pTurn,
        scale: 1.08,
        leanX: pLean,
        floatZ: p.playerState === "dash" ? 4 : p.playerState === "ko" ? 0 : Math.max(0, pBreath * 1.4),
        flash: playerFlash,
        flashRgb: [255, 110, 110],
      });

      const oBreath = Math.sin(t * 3.4 + 1.1);
      const oTurnBase = 0.88 + p.orbitTurn;
      const oTurn =
        p.opponentState === "attack"
          ? oTurnBase + 0.55 - Math.sin(t * 26) * 0.4
          : p.opponentState === "ko"
            ? oTurnBase - 1.1
            : oTurnBase + Math.sin(t * 1.5 + 1.4) * 0.14;
      const oLean =
        p.opponentDashingIn || p.opponentState === "attack"
          ? -7.5
          : p.opponentState === "hurt"
            ? 6.5
            : p.opponentState === "ko"
              ? 14
              : -oBreath * 0.8;

      pushStack(`hero_${p.opponentHeroId}`, 139.5, {
        x: oppX,
        y: 139,
        turn: oTurn,
        scale: 1.08,
        leanX: oLean,
        floatZ: p.opponentState === "dash" ? 4 : p.opponentState === "ko" ? 0 : Math.max(0, oBreath * 1.4),
        flash: oppFlash,
        flashRgb: [255, 255, 255],
      });

      if (activeFlight) {
        const u = Math.min(1, activeFlight.age / activeFlight.duration);
        const ease = 1 - Math.pow(1 - Math.min(1, u / 0.55), 3);
        const fromX = activeFlight.attacker === "player" ? playerX + 12 : oppX - 12;
        const toX = activeFlight.attacker === "player" ? oppX : playerX;
        const fxX = lerp(fromX, toX, ease);
        const fxArc = Math.sin(Math.min(1, u / 0.65) * Math.PI) * 14;
        const dirSign = activeFlight.attacker === "player" ? 1 : -1;
        const fxScale = u < 0.7 ? 0.95 + u * 0.45 : Math.max(0.25, 1.35 * (1 - (u - 0.7) / 0.3));
        const fxTurn =
          activeFlight.heroId === "axe" || activeFlight.heroId === "mage"
            ? t * 14 * dirSign
            : dirSign > 0
              ? -Math.PI / 2
              : Math.PI / 2;

        pushStack(`skill_${activeFlight.heroId}`, 148, {
          x: fxX,
          y: 136,
          turn: fxTurn,
          scale: fxScale,
          floatZ: 10 + fxArc,
          outline: true,
          outlineColor: packABGR(255, 252, 232, 255),
          shadow: false,
        });
      }

      jobs.sort((a, b) => a.sortY - b.sortY);
      for (const job of jobs) job.draw();
      ctx!.putImageData(frameImg, 0, 0);

      if (activeFlight && activeFlight.age >= activeFlight.duration * 0.38 && activeFlight.age <= activeFlight.duration * 0.78) {
        const hitX = Math.round(activeFlight.attacker === "player" ? oppX : playerX);
        const hitY = 122;
        const pulse = 1 - Math.abs((activeFlight.age / activeFlight.duration - 0.55) / 0.22);
        const arm = Math.round(14 * Math.max(0.2, pulse));
        const cols = SKILL_COLORS[activeFlight.heroId];
        ctx!.fillStyle = cols[1];
        ctx!.fillRect(hitX - arm, hitY - 2, arm * 2, 4);
        ctx!.fillRect(hitX - 2, hitY - arm, 4, arm * 2);
        ctx!.fillStyle = cols[0];
        ctx!.fillRect(hitX - Math.round(arm * 0.6), hitY - 1, Math.round(arm * 1.2), 2);
        ctx!.fillRect(hitX - 1, hitY - Math.round(arm * 0.6), 2, Math.round(arm * 1.2));
      }

      for (const pt of particles) {
        ctx!.fillStyle = pt.color;
        ctx!.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={ART_W}
      height={ART_H}
      style={{ imageRendering: "pixelated" }}
      className={className}
      aria-label="Sân đấu Sprite-Stacking 3D phong cách Trung Hoa AimHSK"
    />
  );
}
