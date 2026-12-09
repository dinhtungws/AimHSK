import * as THREE from "three";
import type { CefrLevel } from "@/types/content";
import { addToonMesh, type ToonContext } from "./toon-materials";

export interface BuiltMap3D {
  group: THREE.Group;
  skyTop: number;
  skyBottom: number;
  ambientHex: number;
  sunHex: number;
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
    new THREE.PlaneGeometry(72, 34),
    new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }),
  );
  mesh.position.set(0, 7.5, -24);
  return mesh;
}

function addLantern(parent: THREE.Group, tc: ToonContext, x: number, y: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const body = addToonMesh(
    g,
    new THREE.SphereGeometry(0.28, 12, 10),
    tc.toon(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.8 }),
    tc,
    { outline: 1.08 },
  );
  body.scale.set(1, 1.25, 1);
  const cap = addToonMesh(g, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), tc.toon(0xeab308), tc);
  cap.position.y = 0.34;
  parent.add(g);
  return g;
}

function addPailou(parent: THREE.Group, tc: ToonContext, x: number, z: number, roofHex: number, scale = 1): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const red = tc.toon(0xb91c1c);
  const gold = tc.toon(0xeab308);
  const roof = tc.toon(roofHex);
  for (const px of [-2.4, -1.0, 1.0, 2.4]) {
    const h = Math.abs(px) > 1.5 ? 3.2 : 4.2;
    const p = addToonMesh(g, new THREE.CylinderGeometry(0.15, 0.17, h, 10), red, tc, { outline: 1.06 });
    p.position.set(px, h / 2, 0);
  }
  const b1 = addToonMesh(g, new THREE.BoxGeometry(5.6, 0.3, 0.35), red, tc, { outline: 1.05 });
  b1.position.set(0, 3.0, 0);
  const b2 = addToonMesh(g, new THREE.BoxGeometry(2.6, 0.28, 0.35), red, tc, { outline: 1.05 });
  b2.position.set(0, 3.9, 0);
  const plaque = addToonMesh(g, new THREE.BoxGeometry(1.15, 0.5, 0.14), gold, tc, { outline: 1.06 });
  plaque.position.set(0, 3.45, 0.12);
  const r1 = addToonMesh(g, new THREE.ConeGeometry(3.4, 0.85, 4), roof, tc, { outline: 1.04 });
  r1.rotation.y = Math.PI / 4;
  r1.scale.set(1.2, 1, 0.45);
  r1.position.set(0, 3.55, 0);
  const r2 = addToonMesh(g, new THREE.ConeGeometry(1.9, 0.75, 4), roof, tc, { outline: 1.04 });
  r2.rotation.y = Math.PI / 4;
  r2.scale.set(1.1, 1, 0.48);
  r2.position.set(0, 4.4, 0);
  parent.add(g);
}

export function buildMap3D(level: CefrLevel, tc: ToonContext): BuiltMap3D {
  const group = new THREE.Group();

  // =========================================================================
  // HSK1: CỔ TRẤN GIANG NAM — Kênh đào, cầu đá vòm, nhà tường trắng ngói xám, rặng trúc
  // =========================================================================
  if (level === "HSK1") {
    group.add(makeSkyBackdrop(["#7DD3C8", "#B7EFE3", "#E8FBF5"]));
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(76, 48), tc.toon(0x4ca962));
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.02, -8);
    group.add(grass);

    const courtyard = addToonMesh(group, new THREE.CylinderGeometry(4.9, 5.1, 0.14, 8), tc.toon(0xe6d7b0), tc, { outline: false });
    courtyard.scale.set(1.1, 1, 0.58);
    courtyard.position.set(0, 0.03, 0.2);

    const canal = new THREE.Mesh(new THREE.PlaneGeometry(70, 2.2), tc.toon(0x38bdf8));
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(0, 0.01, -3.5);
    group.add(canal);

    // Cầu đá vòm Giang Nam
    const bridge = addToonMesh(group, new THREE.TorusGeometry(1.8, 0.35, 8, 18, Math.PI), tc.toon(0xe2e8f0), tc, { outline: 1.05 });
    bridge.position.set(0, -0.1, -3.5);
    bridge.scale.set(1.2, 0.75, 1.4);

    // Nhà cổ Giang Nam tường trắng ngói xám hai bên
    for (const hx of [-6.8, 6.8]) {
      const wall = addToonMesh(group, new THREE.BoxGeometry(3.8, 2.8, 2.8), tc.toon(0xf8fafc), tc, { outline: 1.04 });
      wall.position.set(hx, 1.4, -7.8);
      const roof = addToonMesh(group, new THREE.ConeGeometry(3.2, 1.3, 4), tc.toon(0x334155), tc, { outline: 1.04 });
      roof.rotation.y = Math.PI / 4;
      roof.position.set(hx, 3.4, -7.8);
    }

    // Rặng trúc xanh
    for (const bx of [-5.2, -4.5, 4.5, 5.2]) {
      const stalk = addToonMesh(group, new THREE.CylinderGeometry(0.09, 0.11, 3.8, 8), tc.toon(0x22c55e), tc, { outline: 1.08 });
      stalk.position.set(bx, 1.9, -5.2);
      const leaf = addToonMesh(group, new THREE.DodecahedronGeometry(0.55, 0), tc.toon(0x16a34a), tc, { outline: 1.05 });
      leaf.position.set(bx, 3.9, -5.2);
    }

    const lanterns = [addLantern(group, tc, -4.8, 2.2, -6.2), addLantern(group, tc, 4.8, 2.2, -6.2)];
    return {
      group,
      skyTop: 0x7dd3c8,
      skyBottom: 0xe8fbf5,
      ambientHex: 0xfff8eb,
      sunHex: 0xfff1cc,
      update: (t) => {
        lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 2.2 + i) * 0.1));
      },
    };
  }

  // =========================================================================
  // HSK2: PHỐ ĐÊM TRƯỜNG AN — Đường lát đá đen (KHÔNG cỏ, KHÔNG sông), sạp hàng mái đỏ, đèn lồng
  // =========================================================================
  if (level === "HSK2") {
    group.add(makeSkyBackdrop(["#0F172A", "#1E1B4B", "#4C1D95"]));
    // Mặt đường phố lát đá xanh đậm
    const street = new THREE.Mesh(new THREE.PlaneGeometry(76, 48), tc.toon(0x334155));
    street.rotation.x = -Math.PI / 2;
    street.position.set(0, -0.02, -8);
    group.add(street);

    // Thảm đá lát chính giữa phố đêm
    const plaza = addToonMesh(group, new THREE.BoxGeometry(11.5, 0.12, 4.8), tc.toon(0x475569), tc, { outline: false });
    plaza.position.set(0, 0.02, 0.2);

    // Cổng Bài Lâu lớn giữa phố
    addPailou(group, tc, 0, -6.8, 0xd99a26, 1.2);

    // Sạp hàng chợ đêm hai bên với mái đỏ & quầy gỗ
    for (const sx of [-6.4, 6.4]) {
      const counter = addToonMesh(group, new THREE.BoxGeometry(3.4, 1.1, 1.6), tc.toon(0x78350f), tc, { outline: 1.05 });
      counter.position.set(sx, 0.55, -4.8);
      const awning = addToonMesh(group, new THREE.BoxGeometry(3.8, 0.35, 2.1), tc.toon(0xb91c1c), tc, { outline: 1.05 });
      awning.position.set(sx, 2.5, -4.8);
      awning.rotation.x = 0.2;
      for (const px of [-1.5, 1.5]) {
        const post = addToonMesh(group, new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), tc.toon(0x92400e), tc);
        post.position.set(sx + px, 1.25, -4.8);
      }
    }

    const lanterns: THREE.Group[] = [];
    for (const lx of [-5.2, -2.6, 0, 2.6, 5.2]) {
      lanterns.push(addLantern(group, tc, lx, 3.2, -5.8, 1.05));
    }

    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 14), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    moon.position.set(8.5, 7.2, -19);
    group.add(moon);

    return {
      group,
      skyTop: 0x0f172a,
      skyBottom: 0x4c1d95,
      ambientHex: 0xc7d2fe,
      sunHex: 0xfde68a,
      update: (t) => {
        lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 2.5 + i * 0.7) * 0.13));
      },
    };
  }

  // =========================================================================
  // HSK3: THƯ VIỆN CỔ & KHỔNG MIẾU — NỘI THẤT TRONG NHÀ (Sàn gỗ ấm, tủ sách, cửa sổ giấy, cuộn thư)
  // =========================================================================
  if (level === "HSK3") {
    // Tường gỗ ấm bên trong Thư viện (không có trời/cỏ)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(52, 24), tc.toon(0x5c2d16));
    backWall.position.set(0, 6.5, -9.5);
    group.add(backWall);

    // Sàn gỗ đánh bóng
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 28), tc.toon(0x92400e));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.02, 0);
    group.add(floor);

    // Thảm đỏ viền vàng giữa phòng
    const rug = addToonMesh(group, new THREE.BoxGeometry(10.8, 0.08, 4.4), tc.toon(0x991b1b), tc, { outline: false });
    rug.position.set(0, 0.02, 0.2);
    const rugTrim = addToonMesh(group, new THREE.BoxGeometry(10.0, 0.09, 3.8), tc.toon(0xd99a26), tc, { outline: false });
    rugTrim.position.set(0, 0.025, 0.2);

    // Cửa sổ tròn Nguyệt Động phát ánh sáng ấm ở giữa tường
    const windowGlow = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 28),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
    );
    windowGlow.position.set(0, 3.6, -9.2);
    group.add(windowGlow);
    const windowRing = addToonMesh(group, new THREE.TorusGeometry(2.45, 0.18, 10, 28), tc.toon(0x3b1a0a), tc);
    windowRing.position.set(0, 3.6, -9.1);

    // Tủ sách gỗ cao hai bên đầy sách/cuộn thư
    for (const bx of [-6.4, 6.4]) {
      const shelf = addToonMesh(group, new THREE.BoxGeometry(4.2, 5.8, 1.2), tc.toon(0x451a03), tc, { outline: 1.04 });
      shelf.position.set(bx, 2.9, -8.4);
      for (let row = 0; row < 4; row++) {
        const books = addToonMesh(
          group,
          new THREE.BoxGeometry(3.6, 0.72, 0.9),
          tc.toon(row % 2 === 0 ? 0xd97706 : 0x0f766e),
          tc,
        );
        books.position.set(bx, 0.9 + row * 1.35, -8.1);
      }
    }

    const lanterns = [
      addLantern(group, tc, -3.5, 4.6, -6.5, 1.15),
      addLantern(group, tc, 3.5, 4.6, -6.5, 1.15),
    ];

    return {
      group,
      skyTop: 0x5c2d16,
      skyBottom: 0x78350f,
      ambientHex: 0xffedd5,
      sunHex: 0xfde68a,
      update: (t) => {
        lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 1.8 + i) * 0.08));
      },
    };
  }

  // =========================================================================
  // HSK4: ĐỈNH TRƯỜNG THÀNH & TỬ CẤM THÀNH — Thành lũy đá cao trên mây, chòi canh mái vàng, cờ đỏ
  // =========================================================================
  group.add(makeSkyBackdrop(["#1D4ED8", "#60A5FA", "#FEF3C7"]));

  // Sàn đá thành lũy Trường Thành
  const rampart = new THREE.Mesh(new THREE.PlaneGeometry(76, 18), tc.toon(0x94a3b8));
  rampart.rotation.x = -Math.PI / 2;
  rampart.position.set(0, 0, -1.5);
  group.add(rampart);

  // Tường thành có răng cưa (merlons) chạy dọc phía sau
  const wallBase = addToonMesh(group, new THREE.BoxGeometry(42, 1.5, 0.8), tc.toon(0x64748b), tc, { outline: 1.03 });
  wallBase.position.set(0, 0.75, -4.6);
  for (let mx = -14; mx <= 14; mx += 2.2) {
    const merlon = addToonMesh(group, new THREE.BoxGeometry(1.1, 0.7, 0.85), tc.toon(0x475569), tc, { outline: 1.05 });
    merlon.position.set(mx, 1.85, -4.6);
  }

  // Hai chòi canh Tử Cấm Thành (tường đỏ Chu Sa + mái ngói Lưu Ly Vàng)
  for (const tx of [-7.5, 7.5]) {
    const tower = addToonMesh(group, new THREE.BoxGeometry(3.8, 3.6, 3.2), tc.toon(0xb91c1c), tc, { outline: 1.04 });
    tower.position.set(tx, 1.8, -6.5);
    const roof = addToonMesh(group, new THREE.ConeGeometry(3.4, 1.4, 4), tc.toon(0xeab308), tc, { outline: 1.04 });
    roof.rotation.y = Math.PI / 4;
    roof.position.set(tx, 4.3, -6.5);
  }

  // Đỉnh núi xa mờ dưới tầng mây
  for (const [hx, r] of [
    [-14, 9],
    [0, 11],
    [14, 9.5],
  ]) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, 11, 5), tc.toon(0x475569));
    peak.position.set(hx, -2.5, -20);
    group.add(peak);
  }

  // Cờ chiến đỏ hoàng gia phấp phới
  const banners: THREE.Mesh[] = [];
  for (const fx of [-3.6, 3.6]) {
    const pole = addToonMesh(group, new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), tc.toon(0xeab308), tc);
    pole.position.set(fx, 2.1, -4.2);
    const flag = addToonMesh(group, new THREE.BoxGeometry(1.3, 0.85, 0.06), tc.toon(0xdc2626), tc, { outline: 1.06 });
    flag.position.set(fx + 0.65, 3.6, -4.2);
    banners.push(flag);
  }

  return {
    group,
    skyTop: 0x1d4ed8,
    skyBottom: 0xfef3c7,
    ambientHex: 0xfffbeb,
    sunHex: 0xfef08a,
    update: (t) => {
      banners.forEach((b, i) => (b.rotation.y = Math.sin(t * 4.0 + i) * 0.28));
    },
  };
}
