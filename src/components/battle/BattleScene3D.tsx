"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { CefrLevel } from "@/types/content";
import type { ActiveTurnFx, BattleHero, FighterState, HeroId } from "./types";

/**
 * Đấu trường 3D Toon-Shading phong cách "chibi diorama" (giống video tham khảo):
 * camera góc thấp, sân cát lục giác, suối nước, đá tảng tiền cảnh, rừng phong/trúc/tùng hai bên,
 * cổng Bài Lâu + chính điện Trung Hoa, tháp & đèn đá, 4 anh hùng chibi viền mực và kỹ năng vòng sáng.
 */

interface BattleScene3DProps {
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
  className?: string;
}

interface Palette {
  sky: number;
  hill: number;
  grass: number;
  grassDark: number;
  sand: number;
  water: number;
  leaves: [number, number, number, number];
  roof: number;
  pillar: number;
  wall: number;
  night: boolean;
}

const PALETTES: Record<CefrLevel, Palette> = {
  HSK1: { sky: 0x86d9cc, hill: 0x4fa7a0, grass: 0x4dae5b, grassDark: 0x3a8f4a, sand: 0xe5d3a0, water: 0x5bc0d8, leaves: [0xb82b2e, 0xd9552e, 0x3f8f57, 0x5baa63], roof: 0x3e6e73, pillar: 0xb5342a, wall: 0xf2e8d2, night: false },
  HSK2: { sky: 0x3b2a6b, hill: 0x35307a, grass: 0x2e7a5a, grassDark: 0x21634a, sand: 0xb9a57e, water: 0x4a63b8, leaves: [0xe8a33b, 0xc4551f, 0x2f6f5c, 0x3f8a6b], roof: 0x2f3f66, pillar: 0xc23b2a, wall: 0xe9d9b8, night: true },
  HSK3: { sky: 0x9ad4f2, hill: 0x6fa9c9, grass: 0x62b86a, grassDark: 0x4a9a58, sand: 0xeadfc2, water: 0x7cc7ee, leaves: [0xf7a9c4, 0xfbc9dc, 0x4f9d6b, 0x6bb67c], roof: 0x2e5e8c, pillar: 0x9e3128, wall: 0xf6f0e2, night: false },
  HSK4: { sky: 0xbfe3f2, hill: 0x8fb5c4, grass: 0x86b85e, grassDark: 0x6c9c4a, sand: 0xe9d6a0, water: 0x7fc4d8, leaves: [0xe9b93a, 0xf4d35e, 0x6fa050, 0x8dbb62], roof: 0xe5b02e, pillar: 0xb82a22, wall: 0xe8d3a2, night: false },
};

const SKILL_COLORS: Record<HeroId, [number, number, number]> = {
  knight: [0xffffff, 0x76fcd6, 0x14b8a6],
  axe: [0xfff4d6, 0xff862a, 0xdc2626],
  assassin: [0xffffff, 0xff9ed6, 0xf8c83e],
  mage: [0xffffff, 0x9ad8ff, 0xffe066],
};

interface FighterRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  mats: THREE.MeshToonMaterial[];
}

interface Flight {
  seq: number;
  attacker: "player" | "bot";
  heroId: HeroId;
  heal: number;
  isCrit: boolean;
  age: number;
  hitAt: number;
  ranged: boolean;
  impacted: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  v: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface Ring {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  size: number;
}

export function BattleScene3D(props: BattleScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 140);
    camera.position.set(0, 1.55, 10.2);
    camera.lookAt(0, 1.25, 0);

    // ---- Toon helpers ----
    const gradient = new THREE.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;

    const toon = (color: number, _flat = false) => new THREE.MeshToonMaterial({ color, gradientMap: gradient });
    const inkMat = new THREE.MeshBasicMaterial({ color: 0x1b1210, side: THREE.BackSide });
    const outlined = <T extends THREE.Mesh>(m: T, t = 0.07): T => {
      const o = new THREE.Mesh(m.geometry, inkMat);
      o.scale.setScalar(1 + t);
      m.add(o);
      return m;
    };

    // ---- Ánh sáng ----
    const hemi = new THREE.HemisphereLight(0xfff4dc, 0x6a9a74, 1.45);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0cf, 1.5);
    sun.position.set(-5, 9, 6);
    scene.add(sun);

    // ---- Môi trường ----
    let envGroup: THREE.Group | null = null;
    let lanternMats: THREE.MeshBasicMaterial[] = [];

    const disposeGroup = (g: THREE.Object3D) => {
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat && mat !== inkMat) {
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat.dispose();
        }
      });
    };

    const makeTree = (pal: Palette, x: number, z: number, s: number, kind: "maple" | "pine" | "round", seed: number) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 3.4 * s, 7), toon(0x4a3a3a));
      trunk.position.y = 1.7 * s;
      g.add(trunk);
      const cols = kind === "maple" ? [pal.leaves[0], pal.leaves[1]] : [pal.leaves[2], pal.leaves[3]];
      const blobs = kind === "pine" ? 4 : 5;
      for (let i = 0; i < blobs; i++) {
        const r = (kind === "pine" ? 0.95 - i * 0.14 : 0.9 + ((i * 7 + seed) % 5) * 0.08) * s;
        const blob =
          kind === "pine"
            ? new THREE.Mesh(new THREE.ConeGeometry(r, 1.0 * s, 7), toon(cols[i % 2], true))
            : new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), toon(cols[(i + seed) % 2], true));
        if (kind === "pine") blob.position.set(0, (2.3 + i * 0.75) * s, 0);
        else blob.position.set(Math.sin(i * 2.1 + seed) * 0.9 * s, (3.5 + (i % 3) * 0.55) * s, Math.cos(i * 1.7 + seed) * 0.7 * s);
        g.add(blob);
      }
      g.position.set(x, 0, z);
      return g;
    };

    const makeBamboo = (pal: Palette, x: number, z: number, h: number) => {
      const g = new THREE.Group();
      const stalkMat = toon(0x6fbf6b);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, h, 8), stalkMat);
      stalk.position.y = h / 2;
      g.add(stalk);
      for (let n = 1; n < 5; n++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 10), toon(0x3d8f4a));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = (h * n) / 5;
        g.add(ring);
      }
      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.8, 4), toon(i % 2 ? pal.leaves[2] : pal.leaves[3], true));
        leaf.position.set(Math.sin(i * 1.3) * 0.35, h - 0.15 - (i % 3) * 0.35, Math.cos(i * 1.3) * 0.35);
        leaf.rotation.set(Math.cos(i * 1.3) * 1.2, 0, -Math.sin(i * 1.3) * 1.2);
        g.add(leaf);
      }
      g.position.set(x, 0, z);
      return g;
    };

    const makeRock = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number) => {
      const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), toon(color, true));
      r.scale.set(sx, sy, sz);
      r.position.set(x, y, z);
      r.rotation.set(0.3 * x, x, 0.2 * z);
      return r;
    };

    const makeRoof = (w: number, d: number, h: number, color: number) => {
      const g = new THREE.Group();
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1, h, 4), toon(color, true));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(w / 1.414, 1, d / 1.414);
      roof.position.y = h / 2;
      g.add(outlined(roof, 0.03));
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.1, 0.12), toon(0xf2c14e));
      ridge.position.y = h - 0.02;
      g.add(ridge);
      return g;
    };

    const makeTemple = (pal: Palette) => {
      const g = new THREE.Group();
      const steps = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.5, 3.2), toon(0xb9b3a6));
      steps.position.y = 0.25;
      g.add(outlined(steps, 0.015));
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.0, 2.0), toon(pal.wall));
      wall.position.y = 1.5;
      g.add(wall);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.08), toon(0x3a2a24));
      door.position.set(0, 1.3, 1.03);
      g.add(door);
      [-2.5, -0.9, 0.9, 2.5].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.2, 10), toon(pal.pillar));
        pillar.position.set(px, 1.6, 1.4);
        g.add(pillar);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.28, 0.4), toon(pal.pillar));
      lintel.position.set(0, 2.78, 1.4);
      g.add(lintel);
      const roof1 = makeRoof(6.8, 3.8, 1.5, pal.roof);
      roof1.position.y = 2.9;
      g.add(roof1);
      const roof2 = makeRoof(4.6, 2.6, 1.1, pal.roof);
      roof2.position.y = 4.1;
      g.add(roof2);
      // Đèn lồng đỏ treo hiên
      [-1.7, 0, 1.7].forEach((lx) => {
        const lm = new THREE.MeshBasicMaterial({ color: pal.night ? 0xffb347 : 0xd8372c });
        lanternMats.push(lm);
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lm);
        lan.scale.set(1, 1.2, 1);
        lan.position.set(lx, 2.3, 1.75);
        g.add(outlined(lan, 0.12));
      });
      return g;
    };

    const makePailou = (pal: Palette) => {
      const g = new THREE.Group();
      [-2.3, -0.9, 0.9, 2.3].forEach((px, i) => {
        const h = i === 0 || i === 3 ? 3.2 : 4.0;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, h, 10), toon(pal.pillar));
        p.position.set(px, h / 2, 0);
        g.add(outlined(p, 0.05));
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.5), toon(0xb9b3a6));
        base.position.set(px, 0.17, 0);
        g.add(base);
      });
      const beam1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 0.3), toon(pal.pillar));
      beam1.position.set(0, 2.9, 0);
      g.add(outlined(beam1, 0.05));
      const beam2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.3), toon(pal.pillar));
      beam2.position.set(0, 3.7, 0);
      g.add(outlined(beam2, 0.05));
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.12), toon(0x25314d));
      plaque.position.set(0, 3.25, 0.1);
      g.add(plaque);
      const gold = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.06), toon(0xf2c14e));
      gold.position.set(0, 3.25, 0.17);
      g.add(gold);
      const r1 = makeRoof(5.8, 1.4, 0.8, pal.roof);
      r1.position.set(0, 3.0, 0);
      g.add(r1);
      const r2 = makeRoof(2.8, 1.2, 0.7, pal.roof);
      r2.position.set(0, 3.82, 0);
      g.add(r2);
      return g;
    };

    const makePagoda = (pal: Palette) => {
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const s = 1 - i * 0.16;
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, 0.7, 1.1 * s), toon(pal.wall));
        box.position.y = i * 1.0 + 0.65;
        g.add(outlined(box, 0.03));
        const r = makeRoof(1.9 * s, 1.9 * s, 0.45, pal.roof);
        r.position.y = i * 1.0 + 1.0;
        g.add(r);
      }
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), toon(0xf2c14e));
      top.position.y = 4.4;
      g.add(top);
      return g;
    };

    const makeStoneLantern = () => {
      const g = new THREE.Group();
      const stone = 0xb7b2a5;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.3, 8), toon(stone));
      base.position.y = 0.15;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.9, 8), toon(stone));
      post.position.y = 0.75;
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.46), toon(stone));
      box.position.y = 1.4;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.48), new THREE.MeshBasicMaterial({ color: 0xffd77a }));
      glow.position.y = 1.4;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 6), toon(0x8f8a7e));
      cap.position.y = 1.78;
      [base, post, box, cap].forEach((m) => g.add(outlined(m, 0.05)));
      g.add(glow);
      return g;
    };

    const buildEnv = (level: CefrLevel) => {
      if (envGroup) {
        scene.remove(envGroup);
        disposeGroup(envGroup);
      }
      lanternMats = [];
      const pal = PALETTES[level];
      const env = new THREE.Group();

      scene.background = new THREE.Color(pal.sky);
      scene.fog = new THREE.Fog(pal.sky, 22, 70);
      hemi.intensity = pal.night ? 0.8 : 1.45;
      hemi.color.setHex(pal.night ? 0xa9a2ff : 0xfff4dc);
      sun.intensity = pal.night ? 0.8 : 1.5;
      sun.color.setHex(pal.night ? 0xb7b8ff : 0xfff0cf);

      // Mặt đất
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), toon(pal.grass));
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(0, 0, -30);
      env.add(ground);
      // Mảng cỏ đậm
      for (let i = 0; i < 9; i++) {
        const patch = new THREE.Mesh(new THREE.CircleGeometry(2 + (i % 3), 7), toon(pal.grassDark));
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(-16 + i * 4.2, 0.012, 4 - (i % 4) * 2.4);
        env.add(patch);
      }

      // Sân cát lục giác
      const arena = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.16, 6), toon(pal.sand));
      arena.scale.set(1.05, 1, 0.62);
      arena.position.set(0, 0.06, 0);
      arena.rotation.y = Math.PI / 6;
      env.add(arena);
      const trail = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.6), toon(pal.sand));
      trail.rotation.x = -Math.PI / 2;
      trail.position.set(0, 0.025, -4.4);
      env.add(trail);

      // Suối nước
      const river = new THREE.Mesh(new THREE.PlaneGeometry(70, 1.5), new THREE.MeshToonMaterial({ color: pal.water, gradientMap: gradient }));
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, 0.035, -3.2);
      env.add(river);

      // Núi xa
      [-26, -8, 12, 30].forEach((hx, i) => {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 2) * 4, 18, 10), toon(pal.hill));
        hill.scale.set(1.6, 0.55, 0.6);
        hill.position.set(hx, -3.5, -48);
        env.add(hill);
      });

      // Kiến trúc trung tâm
      const temple = makeTemple(pal);
      temple.position.set(0, 0, -11.5);
      env.add(temple);
      const gate = makePailou(pal);
      gate.position.set(0, 0, -7.4);
      env.add(gate);
      const pagoda = makePagoda(pal);
      pagoda.position.set(-8.5, 0, -10.5);
      pagoda.scale.setScalar(0.95);
      env.add(pagoda);
      const lan1 = makeStoneLantern();
      lan1.position.set(-3.6, 0, -5.6);
      env.add(lan1);
      const lan2 = makeStoneLantern();
      lan2.position.set(3.6, 0, -5.6);
      env.add(lan2);

      // Cây hai bên
      const treeSpots: [number, number, number, "maple" | "pine" | "round"][] = [
        [-13, -7, 1.35, "maple"], [-9.5, -9, 1.2, "round"], [-6.5, -8, 1.05, "pine"], [-16, -11, 1.5, "round"],
        [13, -7, 1.35, "maple"], [9.8, -9, 1.2, "round"], [6.8, -8.5, 1.0, "pine"], [16.5, -10, 1.5, "maple"],
        [-5, -15, 1.4, "maple"], [5.5, -15, 1.4, "round"], [-11, -16, 1.6, "pine"], [11.5, -16, 1.6, "maple"],
      ];
      treeSpots.forEach(([x, z, s, k], i) => env.add(makeTree(pal, x, z, s, k, i)));

      // Rặng trúc
      [-7.8, -7.1, -6.4, 7.0, 7.8, 8.5].forEach((bx, i) => env.add(makeBamboo(pal, bx, -6.4 - (i % 2) * 0.8, 3.4 + (i % 3) * 0.7)));

      // Bụi cây
      [-10, -4.8, 4.9, 10.2].forEach((bx, i) => {
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + (i % 2) * 0.3, 1), toon(pal.leaves[2 + (i % 2)], true));
        bush.position.set(bx, 0.55, -5.2 - (i % 2));
        bush.scale.y = 0.75;
        env.add(outlined(bush, 0.04));
      });

      // Đá Thái Hồ & đá tảng tiền cảnh
      env.add(makeRock(-9.5, 0.7, 1.5, 1.7, 1.1, 1.3, 0x8f959c));
      env.add(makeRock(9.2, 0.8, 2.5, 2.1, 1.3, 1.5, 0x8a9097));
      env.add(makeRock(-4.5, 0.25, 3.8, 0.8, 0.45, 0.6, 0x9aa0a6));
      env.add(makeRock(5.2, 0.22, 4.2, 0.7, 0.4, 0.55, 0x9aa0a6));
      env.add(makeRock(-3.4, 0.28, -1.9, 0.7, 0.45, 0.55, 0x959ba1));
      env.add(makeRock(12.5, 0.9, -1.5, 1.5, 1.2, 1.2, 0x8a9097));

      // Cỏ dại
      const tuftMat = toon(pal.grassDark, true);
      for (let i = 0; i < 70; i++) {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3 + (i % 3) * 0.1, 3), tuftMat);
        const a = i * 2.399;
        tuft.position.set(Math.cos(a) * (3 + (i % 11) * 1.1), 0.14, 1.8 + ((i * 7) % 6) * 0.6 - Math.abs(Math.sin(a)) * 3);
        tuft.rotation.z = Math.sin(a) * 0.4;
        env.add(tuft);
      }

      envGroup = env;
      scene.add(env);
    };

    // ---- Hiệp sĩ chibi ----
    const mkFighter = (heroId: HeroId): FighterRig => {
      const mats: THREE.MeshToonMaterial[] = [];
      const m = (c: number) => {
        const mat = toon(c);
        mats.push(mat);
        return mat;
      };
      const skin = 0xf8d6b5;
      const palette: Record<HeroId, { robe: number; trim: number; hair: number }> = {
        knight: { robe: 0xf4f1ea, trim: 0x2b4c8c, hair: 0x1f1a1c },
        axe: { robe: 0x2e7d4f, trim: 0xc23b2a, hair: 0x1f1a1c },
        assassin: { robe: 0x7b3f9e, trim: 0xf28bb5, hair: 0x2a1a2e },
        mage: { robe: 0x2f6db5, trim: 0xf2c14e, hair: 0x1f1a1c },
      };
      const c = palette[heroId];

      const root = new THREE.Group();
      const body = new THREE.Group();
      root.add(body);

      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.34, 6, 12), m(c.robe));
      torso.position.y = 0.78;
      body.add(outlined(torso, 0.08));
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14), m(c.trim));
      sash.position.y = 0.72;
      body.add(sash);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.34, 14), m(c.robe));
      skirt.position.y = 0.52;
      body.add(outlined(skirt, 0.06));

      const legMat = m(0x2c2430);
      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 4, 8), legMat);
      legL.position.set(-0.14, 0.2, 0);
      const legR = legL.clone();
      legR.position.x = 0.14;
      root.add(outlined(legL, 0.1), outlined(legR, 0.1));

      const head = new THREE.Group();
      head.position.y = 1.45;
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), m(skin));
      head.add(outlined(skull, 0.06));
      [-1, 1].forEach((sx) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a1214 }));
        eye.scale.set(0.9, 1.35, 0.5);
        eye.position.set(sx * 0.17, -0.02, 0.46);
        head.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        glint.position.set(sx * 0.17 + 0.02, 0.03, 0.5);
        head.add(glint);
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8fa3 }));
        blush.scale.set(1.3, 0.7, 0.3);
        blush.position.set(sx * 0.3, -0.13, 0.4);
        head.add(blush);
      });
      // tóc phần sau
      const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.53, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), m(c.hair));
      hairBack.rotation.x = -0.35;
      hairBack.position.set(0, 0.02, -0.04);
      head.add(outlined(hairBack, 0.05));

      const armL = new THREE.Group();
      armL.position.set(-0.36, 1.02, 0);
      const armR = new THREE.Group();
      armR.position.set(0.36, 1.02, 0);
      [armL, armR].forEach((arm) => {
        const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 4, 8), m(c.robe));
        limb.position.y = -0.2;
        arm.add(outlined(limb, 0.1));
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), m(skin));
        hand.position.y = -0.42;
        arm.add(hand);
        body.add(arm);
      });
      body.add(head);

      // Đặc trưng từng anh hùng
      if (heroId === "knight") {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), m(c.hair));
        bun.position.set(0, 0.55, -0.05);
        head.add(outlined(bun, 0.08));
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.03), new THREE.MeshToonMaterial({ color: 0xe8eef5, gradientMap: gradient }));
        blade.position.set(0, -0.05, 0.08);
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), m(0xf2c14e));
        hilt.position.set(0, -0.5, 0.08);
        armR.add(outlined(blade, 0.15), hilt);
      } else if (heroId === "axe") {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), m(0x2c6b3d));
        cap.position.y = 0.12;
        head.add(outlined(cap, 0.05));
        const beard = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), m(0x2a1f22));
        beard.scale.set(1, 1.6, 0.6);
        beard.position.set(0, -0.42, 0.28);
        head.add(outlined(beard, 0.08));
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), m(0x6b4426));
        pole.position.set(0, 0.1, 0.1);
        const bladeH = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 3), new THREE.MeshToonMaterial({ color: 0xcfd8e2, gradientMap: gradient }));
        bladeH.position.set(0.14, 0.82, 0.1);
        bladeH.rotation.z = -1.5;
        armR.add(pole, outlined(bladeH, 0.1));
      } else if (heroId === "assassin") {
        [-1, 1].forEach((sx) => {
          const bun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), m(c.hair));
          bun.position.set(sx * 0.42, 0.34, -0.02);
          head.add(outlined(bun, 0.08));
          const pin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), m(c.trim));
          pin.position.set(sx * 0.42, 0.52, 0);
          head.add(pin);
        });
        [armL, armR].forEach((arm) => {
          const dag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.03), new THREE.MeshToonMaterial({ color: 0xe8eef5, gradientMap: gradient }));
          dag.position.set(0, -0.62, 0.1);
          arm.add(outlined(dag, 0.15));
        });
      } else {
        const hat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.5), m(0x201a22));
        hat.position.y = 0.52;
        head.add(outlined(hat, 0.06));
        [-1, 1].forEach((sx) => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.1), m(0x201a22));
          wing.position.set(sx * 0.46, 0.5, -0.08);
          head.add(wing);
        });
        const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8), m(0xfff3d6));
        scroll.rotation.z = Math.PI / 2;
        scroll.position.set(0, -0.42, 0.1);
        armL.add(outlined(scroll, 0.12));
        const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), m(0x6b4426));
        brush.position.set(0, -0.1, 0.1);
        armR.add(brush);
      }

      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x0a2012, transparent: true, opacity: 0.32, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      root.add(shadow);

      root.scale.setScalar(1.35);
      return { root, body, head, armL, armR, legL, legR, mats };
    };

    // ---- Dựng cảnh ----
    let currentLevel = propsRef.current.level;
    buildEnv(currentLevel);

    const player = mkFighter(propsRef.current.playerHeroId);
    const opp = mkFighter(propsRef.current.opponentHeroId);
    let playerHero = propsRef.current.playerHeroId;
    let oppHero = propsRef.current.opponentHeroId;
    scene.add(player.root, opp.root);

    const BASE_X = 2.6;
    player.root.position.set(-BASE_X, 0.08, 0.4);
    opp.root.position.set(BASE_X, 0.08, 0.4);
    player.root.rotation.y = 1.05;
    opp.root.rotation.y = -1.05;

    // ---- VFX ----
    const particles: Particle[] = [];
    const rings: Ring[] = [];
    const flights: Flight[] = [];
    const projectile = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    projectile.visible = false;
    scene.add(projectile);
    let lastSeq = -1;
    let shakeT = 0;

    const spawnRing = (pos: THREE.Vector3, color: number, size: number, life = 0.55) => {
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.62, 0.86, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }),
      );
      mesh.position.copy(pos);
      scene.add(mesh);
      rings.push({ mesh, age: 0, life, size });
    };

    const spawnBurst = (pos: THREE.Vector3, colors: number[], count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.06 + Math.random() * 0.08, 0),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true }),
        );
        mesh.position.copy(pos);
        const a = Math.random() * Math.PI * 2;
        const e = Math.random() * 1.2 + 0.2;
        scene.add(mesh);
        particles.push({
          mesh,
          v: new THREE.Vector3(Math.cos(a) * power * Math.random(), e * power, Math.sin(a) * power * 0.6 * Math.random()),
          life: 0,
          maxLife: 0.6 + Math.random() * 0.5,
        });
      }
    };

    // ---- Điều khiển trạng thái ----
    const animateFighter = (
      rig: FighterRig,
      state: FighterState,
      dashing: boolean,
      melee: boolean,
      side: 1 | -1,
      t: number,
      dt: number,
      hurtFlash: number,
    ) => {
      const baseX = side * BASE_X;
      const forward = -side;
      const lunging = melee && (dashing || state === "dash" || state === "attack");
      const targetX = baseX + (lunging ? forward * 3.1 : 0) + (state === "hurt" ? side * 0.35 : 0);
      rig.root.position.x += (targetX - rig.root.position.x) * Math.min(1, dt * 11);

      const bob = Math.sin(t * 4 + side) * 0.03;
      let rotZ = 0;
      let y = 0.08;
      let armRx = 0.15;
      let armLx = 0.15;
      let lean = 0;
      let legSwing = 0;

      if (state === "idle") {
        y += bob;
        armRx = 0.15 + Math.sin(t * 3) * 0.08;
        armLx = 0.15 - Math.sin(t * 3) * 0.08;
      } else if (state === "dash") {
        lean = 0.35 * forward;
        legSwing = Math.sin(t * 22) * 0.9;
        armRx = -1.4;
        armLx = 0.8;
        y += Math.abs(Math.sin(t * 22)) * 0.12;
      } else if (state === "attack") {
        lean = 0.45 * forward;
        const sw = (t * 9) % 1;
        armRx = -2.6 + sw * 3.4;
        armLx = -0.6;
      } else if (state === "hurt") {
        lean = -0.3 * forward;
        rotZ = side * 0.18 * Math.sin(t * 40);
        armRx = -0.5;
        armLx = -0.5;
      } else if (state === "ko") {
        rotZ = (Math.PI / 2) * -forward * 0.95;
        y = 0.32;
        armRx = 0;
        armLx = 0;
      } else if (state === "victory") {
        y += Math.abs(Math.sin(t * 6)) * 0.45;
        armRx = -2.7;
        armLx = -2.7;
      }

      rig.root.position.y += (y - rig.root.position.y) * Math.min(1, dt * 16);
      rig.body.rotation.x += (lean - rig.body.rotation.x) * Math.min(1, dt * 14);
      rig.root.rotation.z += (rotZ - rig.root.rotation.z) * Math.min(1, dt * (state === "ko" ? 6 : 18));
      rig.armR.rotation.x += (armRx - rig.armR.rotation.x) * Math.min(1, dt * 22);
      rig.armL.rotation.x += (armLx - rig.armL.rotation.x) * Math.min(1, dt * 22);
      rig.legL.rotation.x = legSwing;
      rig.legR.rotation.x = -legSwing;
      rig.head.rotation.z = state === "hurt" ? 0.2 : Math.sin(t * 2.2) * 0.04;

      const flash = state === "hurt" ? Math.max(hurtFlash, 0.6) : hurtFlash;
      rig.mats.forEach((mat) => mat.emissive.setRGB(flash, flash * 0.25, flash * 0.2));
    };

    // ---- Vòng lặp ----
    let raf = 0;
    let last = performance.now();
    const clock0 = last;
    const tmp = new THREE.Vector3();

    const resize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - clock0) / 1000;
      const p = propsRef.current;

      if (p.level !== currentLevel) {
        currentLevel = p.level;
        buildEnv(currentLevel);
      }
      if (p.playerHeroId !== playerHero) {
        scene.remove(player.root);
        disposeGroup(player.root);
        Object.assign(player, mkFighter(p.playerHeroId));
        scene.add(player.root);
        playerHero = p.playerHeroId;
        player.root.position.set(-BASE_X, 0.08, 0.4);
        player.root.rotation.y = 1.05;
      }
      if (p.opponentHeroId !== oppHero) {
        scene.remove(opp.root);
        disposeGroup(opp.root);
        Object.assign(opp, mkFighter(p.opponentHeroId));
        scene.add(opp.root);
        oppHero = p.opponentHeroId;
        opp.root.position.set(BASE_X, 0.08, 0.4);
        opp.root.rotation.y = -1.05;
      }

      // Kích hoạt kỹ năng mới
      if (p.activeVfx && p.activeVfx.seq !== lastSeq) {
        lastSeq = p.activeVfx.seq;
        const ranged = (p.activeVfx.attacker === "player" ? p.playerAttackStyle : p.opponentAttackStyle) === "ranged";
        flights.push({
          seq: lastSeq,
          attacker: p.activeVfx.attacker,
          heroId: p.activeVfx.heroId,
          heal: p.activeVfx.heal,
          isCrit: p.activeVfx.isCrit,
          age: 0,
          hitAt: ranged ? 0.5 : 0.28,
          ranged,
          impacted: false,
        });
      }

      // Cập nhật kỹ năng
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        f.age += dt;
        const atkRig = f.attacker === "player" ? player : opp;
        const defRig = f.attacker === "player" ? opp : player;
        const cols = SKILL_COLORS[f.heroId];
        if (f.ranged && !f.impacted) {
          const k = Math.min(1, f.age / f.hitAt);
          projectile.visible = true;
          projectile.position.lerpVectors(
            tmp.set(atkRig.root.position.x, 1.2, 0.5),
            new THREE.Vector3(defRig.root.position.x, 1.1, 0.5),
            k,
          );
          projectile.position.y += Math.sin(k * Math.PI) * 0.5;
          (projectile.material as THREE.MeshBasicMaterial).color.setHex(cols[1]);
          projectile.scale.setScalar(0.9 + Math.sin(f.age * 30) * 0.2);
          if (Math.random() < 0.7) spawnBurst(projectile.position, [cols[0], cols[1]], 1, 0.6);
        }
        if (!f.impacted && f.age >= f.hitAt) {
          f.impacted = true;
          projectile.visible = false;
          const hit = new THREE.Vector3(defRig.root.position.x, 1.15, 0.7);
          spawnRing(hit, cols[0], f.isCrit ? 3.4 : 2.4);
          spawnRing(hit, cols[1], f.isCrit ? 4.6 : 3.2, 0.7);
          spawnRing(hit, cols[2], f.isCrit ? 6 : 4, 0.85);
          spawnBurst(hit, [cols[0], cols[1], cols[2]], f.isCrit ? 40 : 24, f.isCrit ? 5 : 3.4);
          shakeT = f.isCrit ? 0.4 : 0.22;
          if (f.heal > 0) {
            const hp = new THREE.Vector3(atkRig.root.position.x, 1.0, 0.7);
            spawnBurst(hp, [0x8cf5a8, 0xdfffe8], 16, 2);
            spawnRing(hp, 0x8cf5a8, 2.2);
          }
        }
        if (f.age > 1.4) flights.splice(i, 1);
      }
      if (!flights.some((f) => f.ranged && !f.impacted)) projectile.visible = false;

      // Cập nhật vòng sáng
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        const k = r.age / r.life;
        r.mesh.scale.setScalar(0.3 + k * r.size);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - k);
        r.mesh.quaternion.copy(camera.quaternion);
        if (k >= 1) {
          scene.remove(r.mesh);
          r.mesh.geometry.dispose();
          (r.mesh.material as THREE.Material).dispose();
          rings.splice(i, 1);
        }
      }
      // Cập nhật hạt
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        pt.v.y -= 6 * dt;
        pt.mesh.position.addScaledVector(pt.v, dt);
        (pt.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - pt.life / pt.maxLife);
        if (pt.life >= pt.maxLife) {
          scene.remove(pt.mesh);
          pt.mesh.geometry.dispose();
          (pt.mesh.material as THREE.Material).dispose();
          particles.splice(i, 1);
        }
      }

      // Nhấp nháy đèn lồng
      lanternMats.forEach((lm, i) => lm.color.setHSL(0.03 + Math.sin(t * 3 + i) * 0.005, 0.85, 0.5 + Math.sin(t * 3 + i) * 0.04));

      // Hoạt cảnh võ sĩ
      const pHurt = p.playerState === "hurt" ? 0.55 : 0;
      const oHurt = p.opponentState === "hurt" ? 0.55 : 0;
      animateFighter(player, p.playerState, p.playerDashingIn, p.playerAttackStyle === "melee", -1, t, dt, pHurt);
      animateFighter(opp, p.opponentState, p.opponentDashingIn, p.opponentAttackStyle === "melee", 1, t, dt, oHurt);

      // Rung camera khi trúng đòn + trôi nhẹ
      shakeT = Math.max(0, shakeT - dt);
      const sh = shakeT > 0 ? shakeT * 0.35 : 0;
      camera.position.set(Math.sin(t * 0.35) * 0.25 + (Math.random() - 0.5) * sh, 1.55 + (Math.random() - 0.5) * sh, 10.2);
      camera.lookAt(0, 1.25, 0);

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      disposeGroup(scene);
      gradient.dispose();
      inkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={props.className} aria-label="Đấu trường 3D Trung Hoa" />;
}
