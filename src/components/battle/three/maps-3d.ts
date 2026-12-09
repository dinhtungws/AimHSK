import * as THREE from "three";
import type { CefrLevel } from "@/types/content";
import { addToonMesh, type ToonContext } from "./toon-materials";

export interface BuiltMap3D {
  group: THREE.Group;
  skyTop: number;
  skyBottom: number;
  ambientHex: number;
  sunHex: number;
  /** Callback cập nhật hoạt ảnh 3D môi trường 60fps */
  update: (elapsed: number) => void;
}

function makeSkyBackdrop(colors: string[]): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    colors.forEach((c, i) => grad.addColorStop(i / Math.max(1, colors.length - 1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 32),
    new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }),
  );
  mesh.position.set(0, 7.5, -24);
  return mesh;
}

function addCloud(parent: THREE.Group, tc: ToonContext, x: number, y: number, z: number, s = 1, color = 0xffffff): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  const mat = tc.toon(color);
  for (const [cx, cy, cz, r] of [
    [0, 0.1, 0, 0.7],
    [-0.6, -0.06, 0.05, 0.52],
    [0.62, -0.08, 0.04, 0.5],
  ]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(cx, cy, cz);
    g.add(m);
  }
  parent.add(g);
  return g;
}

/** Rặng trúc xanh 3D */
function addBambooGrove(parent: THREE.Group, tc: ToonContext, x: number, z: number, count = 4): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  for (let i = 0; i < count; i++) {
    const h = 3.2 + (i % 3) * 0.85;
    const ox = (i - count / 2) * 0.42;
    const oz = (i % 2) * 0.32;
    const stalk = addToonMesh(g, new THREE.CylinderGeometry(0.08, 0.1, h, 8), tc.toon(0x22c55e), tc, { outline: 1.08 });
    stalk.position.set(ox, h / 2, oz);
    const crown = addToonMesh(g, new THREE.DodecahedronGeometry(0.45, 0), tc.toon(0x16a34a), tc, { outline: 1.05 });
    crown.position.set(ox, h, oz);
  }
  parent.add(g);
  return g;
}

/** Cây hoa đào / phong đỏ Trung Hoa */
function addBlossomTree(parent: THREE.Group, tc: ToonContext, x: number, z: number, leafHex: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const trunk = addToonMesh(g, new THREE.CylinderGeometry(0.18, 0.28, 2.3, 8), tc.toon(0x5c3a21), tc, { outline: 1.07 });
  trunk.position.y = 1.15;
  for (const [cx, cy, cz, r] of [
    [0, 2.75, 0, 1.15],
    [-0.75, 2.35, 0.25, 0.8],
    [0.78, 2.4, -0.15, 0.78],
  ]) {
    const c = addToonMesh(g, new THREE.DodecahedronGeometry(r, 1), tc.toon(leafHex), tc, { outline: 1.05 });
    c.position.set(cx, cy, cz);
  }
  parent.add(g);
  return g;
}

/** Cổng Bài Lâu (牌楼) sơn son thếp vàng */
function addPailouGate(parent: THREE.Group, tc: ToonContext, x: number, z: number, roofHex: number, scale = 1): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const red = tc.toon(0xb91c1c);
  const gold = tc.toon(0xeab308);
  const roof = tc.toon(roofHex);

  for (const px of [-2.4, -1.0, 1.0, 2.4]) {
    const h = Math.abs(px) > 1.5 ? 3.2 : 4.1;
    const p = addToonMesh(g, new THREE.CylinderGeometry(0.15, 0.17, h, 10), red, tc, { outline: 1.06 });
    p.position.set(px, h / 2, 0);
  }
  const beam1 = addToonMesh(g, new THREE.BoxGeometry(5.6, 0.3, 0.35), red, tc, { outline: 1.05 });
  beam1.position.set(0, 3.0, 0);
  const beam2 = addToonMesh(g, new THREE.BoxGeometry(2.6, 0.28, 0.35), red, tc, { outline: 1.05 });
  beam2.position.set(0, 3.85, 0);
  const plaque = addToonMesh(g, new THREE.BoxGeometry(1.15, 0.5, 0.14), gold, tc, { outline: 1.06 });
  plaque.position.set(0, 3.45, 0.12);

  // Mái ngói cong 2 tầng
  const r1 = addToonMesh(g, new THREE.ConeGeometry(3.4, 0.85, 4), roof, tc, { outline: 1.04 });
  r1.rotation.y = Math.PI / 4;
  r1.scale.set(1.2, 1, 0.45);
  r1.position.set(0, 3.55, 0);

  const r2 = addToonMesh(g, new THREE.ConeGeometry(1.9, 0.75, 4), roof, tc, { outline: 1.04 });
  r2.rotation.y = Math.PI / 4;
  r2.scale.set(1.1, 1, 0.48);
  r2.position.set(0, 4.35, 0);

  parent.add(g);
}

/** Tháp Cổ Trung Hoa nhiều tầng (Lôi Phong Tháp / Chùa Tháp) */
function addPagoda(parent: THREE.Group, tc: ToonContext, x: number, z: number, tiers: number, wallHex: number, roofHex: number, scale = 1): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  for (let i = 0; i < tiers; i++) {
    const s = 1 - i * 0.14;
    const y = i * 1.15;
    const body = addToonMesh(g, new THREE.CylinderGeometry(0.75 * s, 0.82 * s, 0.78, 8), tc.toon(wallHex), tc, { outline: 1.05 });
    body.position.y = y + 0.4;
    const roof = addToonMesh(g, new THREE.ConeGeometry(1.45 * s, 0.52, 8), tc.toon(roofHex), tc, { outline: 1.04 });
    roof.position.y = y + 0.95;
  }
  const spire = addToonMesh(g, new THREE.ConeGeometry(0.12, 0.85, 8), tc.toon(0xeab308), tc);
  spire.position.y = tiers * 1.15 + 0.35;
  parent.add(g);
}

/** Đèn lồng đỏ 3D phát sáng */
function addLantern(parent: THREE.Group, tc: ToonContext, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const body = addToonMesh(
    g,
    new THREE.SphereGeometry(0.28, 12, 10),
    tc.toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.75 }),
    tc,
    { outline: 1.08 },
  );
  body.scale.set(1, 1.25, 1);
  const cap = addToonMesh(g, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), tc.toon(0xeab308), tc);
  cap.position.y = 0.34;
  parent.add(g);
  return g;
}

/** Sân đấu lát đá/cát + sông + núi xa dùng chung cho 4 bản đồ Trung Hoa */
function addChineseTerrain(
  group: THREE.Group,
  tc: ToonContext,
  opts: { grassHex: number; sandHex: number; waterHex: number; hillHex: number },
): void {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(76, 48), tc.toon(opts.grassHex));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, -8);
  group.add(ground);

  const arena = addToonMesh(group, new THREE.CylinderGeometry(4.9, 5.1, 0.14, 8), tc.toon(opts.sandHex), tc, { outline: false });
  arena.scale.set(1.1, 1, 0.58);
  arena.position.set(0, 0.03, 0.2);

  const river = new THREE.Mesh(new THREE.PlaneGeometry(70, 1.6), tc.toon(opts.waterHex));
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.01, -3.1);
  group.add(river);

  for (const [hx, r] of [
    [-16, 8],
    [-4, 9.5],
    [9, 8.5],
    [20, 7.5],
  ]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), tc.toon(opts.hillHex));
    hill.scale.set(1.5, 0.55, 0.55);
    hill.position.set(hx, -1.8, -20);
    group.add(hill);
  }
}

export function buildMap3D(level: CefrLevel, tc: ToonContext): BuiltMap3D {
  const group = new THREE.Group();
  const clouds: THREE.Group[] = [];
  const lanterns: THREE.Group[] = [];

  if (level === "HSK1") {
    // HSK1: Cổ Trấn Giang Nam (Tường trắng ngói xám, cầu đá, rặng trúc, đèn lồng)
    group.add(makeSkyBackdrop(["#7DD3C8", "#B7EFE3", "#E8FBF5"]));
    addChineseTerrain(group, tc, { grassHex: 0x4ca962, sandHex: 0xe6d7b0, waterHex: 0x38bdf8, hillHex: 0x4a9b8e });
    addPailouGate(group, tc, 0, -6.8, 0x334155, 1.05);
    addPagoda(group, tc, -7.2, -9.5, 3, 0xf8fafc, 0x334155, 1.0);
    addPagoda(group, tc, 7.4, -9.2, 2, 0xf8fafc, 0x334155, 0.95);
    addBambooGrove(group, tc, -5.6, -5.0, 5);
    addBambooGrove(group, tc, 5.6, -5.0, 5);
    addBlossomTree(group, tc, -9.5, -5.8, 0x22c55e, 1.1);
    addBlossomTree(group, tc, 9.5, -5.8, 0x16a34a, 1.1);
    lanterns.push(addLantern(group, tc, -2.2, 2.5, -6.4), addLantern(group, tc, 2.2, 2.5, -6.4));
    clouds.push(addCloud(group, tc, -8, 7.2, -16, 1.2), addCloud(group, tc, 7, 6.8, -17, 1.1));
    return {
      group,
      skyTop: 0x7dd3c8,
      skyBottom: 0xe8fbf5,
      ambientHex: 0xfff8eb,
      sunHex: 0xfff1cc,
      update: (t) => {
        clouds.forEach((c, i) => (c.position.x = -12 + ((t * 0.35 + i * 11) % 24)));
        lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 2.2 + i) * 0.1));
      },
    };
  }

  if (level === "HSK2") {
    // HSK2: Phố Đêm Trường An (Trời đêm tím lam, dãy đèn lồng đỏ-vàng rực rỡ)
    group.add(makeSkyBackdrop(["#1E1B4B", "#312E81", "#6D28D9"]));
    addChineseTerrain(group, tc, { grassHex: 0x275d4c, sandHex: 0xc2ab82, waterHex: 0x3b82f6, hillHex: 0x312e81 });
    addPailouGate(group, tc, 0, -6.8, 0xd99a26, 1.15);
    addPagoda(group, tc, -7.5, -9.5, 4, 0xb91c1c, 0xd99a26, 1.05);
    addPagoda(group, tc, 7.5, -9.5, 4, 0xb91c1c, 0xd99a26, 1.05);
    addBlossomTree(group, tc, -5.8, -5.4, 0xf59e0b, 1.05);
    addBlossomTree(group, tc, 5.8, -5.4, 0xef4444, 1.05);
    for (const lx of [-4.2, -2.2, 0, 2.2, 4.2]) {
      lanterns.push(addLantern(group, tc, lx, 2.8, -6.2));
    }
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 14), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    moon.position.set(8.5, 7.2, -19);
    group.add(moon);
    return {
      group,
      skyTop: 0x1e1b4b,
      skyBottom: 0x6d28d9,
      ambientHex: 0xc7d2fe,
      sunHex: 0xfde68a,
      update: (t) => {
        lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.12));
      },
    };
  }

  if (level === "HSK3") {
    // HSK3: Thư Viện & Hồ Tây (Hoa đào hồng, Tháp Lôi Phong, nước hồ trong xanh)
    group.add(makeSkyBackdrop(["#93C5FD", "#FBCFE8", "#FEF3C7"]));
    addChineseTerrain(group, tc, { grassHex: 0x56b36a, sandHex: 0xf0e4c8, waterHex: 0x60a5fa, hillHex: 0x6495b5 });
    addPailouGate(group, tc, 0, -6.8, 0x1e40af, 1.05);
    addPagoda(group, tc, -7.2, -9.5, 5, 0xfef3c7, 0x1e40af, 1.05);
    addBlossomTree(group, tc, -5.6, -5.2, 0xf472b6, 1.15);
    addBlossomTree(group, tc, 5.6, -5.2, 0xf9a8d4, 1.15);
    addBlossomTree(group, tc, 9.2, -7.5, 0xf472b6, 1.2);
    addBambooGrove(group, tc, -9.2, -6.5, 4);
    clouds.push(addCloud(group, tc, -7, 7.4, -16, 1.25, 0xfff1f2), addCloud(group, tc, 6, 6.8, -17, 1.1, 0xffffff));
    return {
      group,
      skyTop: 0x93c5fd,
      skyBottom: 0xfef3c7,
      ambientHex: 0xfff5f7,
      sunHex: 0xffe4c4,
      update: (t) => {
        clouds.forEach((c, i) => (c.position.x = -12 + ((t * 0.3 + i * 12) % 24)));
      },
    };
  }

  // HSK4: Tử Cấm Thành & Trường Thành (Tường đỏ Chu Sa, mái ngói Lưu Ly Vàng Hoàng Gia)
  group.add(makeSkyBackdrop(["#38BDF8", "#BAE6FD", "#FEF3C7"]));
  addChineseTerrain(group, tc, { grassHex: 0x6ea858, sandHex: 0xebd7a7, waterHex: 0x38bdf8, hillHex: 0x7c9eb2 });
  addPailouGate(group, tc, 0, -6.6, 0xeab308, 1.2);
  addPagoda(group, tc, -7.8, -9.8, 4, 0xb91c1c, 0xeab308, 1.1);
  addPagoda(group, tc, 7.8, -9.8, 4, 0xb91c1c, 0xeab308, 1.1);
  addBlossomTree(group, tc, -5.8, -5.2, 0xeab308, 1.1);
  addBlossomTree(group, tc, 5.8, -5.2, 0xdc2626, 1.1);
  lanterns.push(addLantern(group, tc, -2.5, 2.7, -6.1), addLantern(group, tc, 2.5, 2.7, -6.1));
  clouds.push(addCloud(group, tc, -9, 7.5, -16, 1.3), addCloud(group, tc, 8, 7.0, -17, 1.2));
  return {
    group,
    skyTop: 0x38bdf8,
    skyBottom: 0xfef3c7,
    ambientHex: 0xfffbeb,
    sunHex: 0xfef08a,
    update: (t) => {
      clouds.forEach((c, i) => (c.position.x = -12 + ((t * 0.32 + i * 12) % 24)));
      lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 2.0 + i) * 0.1));
    },
  };
}
