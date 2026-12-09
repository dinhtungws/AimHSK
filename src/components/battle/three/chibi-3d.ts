import * as THREE from "three";
import type { FighterState, HeroId } from "../types";
import { addToonMesh, type ToonContext } from "./toon-materials";

/**
 * Hệ xương 3D Chibi phong cách Châu Âu cổ điển (Hiệp sĩ Hoàng Gia Anh, Chiến binh Bắc Âu,
 * Kiếm sĩ Ngự Lâm Quân, Pháp sư Học viện Oxford) với khớp xương độc lập và chuyển tiếp mượt.
 */
export interface FighterRig3D {
  heroId: HeroId;
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  cape: THREE.Group;
  dizzyGroup: THREE.Group;
  normalEyes: THREE.Group;
  koEyes: THREE.Group;
  shadowDisc: THREE.Mesh;
  orbMesh: THREE.Mesh | null;
  orbRing: THREE.Mesh | null;
  hitMeshes: THREE.Mesh[];
  stateTime: number;
  lastState: FighterState;
  initialized: boolean;
}

function makeExtruded(points: Array<[number, number]>, depth = 0.055): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  points.forEach(([x, y], idx) => {
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function addEyes(
  headPivot: THREE.Group,
  tc: ToonContext,
  faceX: number,
  eyeY: number,
): { normalEyes: THREE.Group; koEyes: THREE.Group } {
  const normalEyes = new THREE.Group();
  const koEyes = new THREE.Group();
  koEyes.visible = false;

  const darkMat = tc.toon(0x1f1d1e);
  const whiteMat = tc.toon(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 });
  const blushMat = tc.toon(0xe88b72);

  for (const zSign of [-1, 1]) {
    const z = zSign * 0.165;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), darkMat);
    eye.position.set(faceX, eyeY, z);
    eye.scale.set(0.55, 1.22, 0.92);
    normalEyes.add(eye);

    const spec = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), whiteMat);
    spec.position.set(faceX + 0.028, eyeY + 0.026, z - zSign * 0.012);
    normalEyes.add(spec);

    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), blushMat);
    blush.position.set(faceX - 0.02, eyeY - 0.095, zSign * 0.24);
    blush.scale.set(0.5, 0.45, 1.15);
    normalEyes.add(blush);

    const barGeo = new THREE.BoxGeometry(0.03, 0.14, 0.032);
    const x1 = new THREE.Mesh(barGeo, darkMat);
    x1.position.set(faceX + 0.01, eyeY, z);
    x1.rotation.x = Math.PI / 4;
    const x2 = new THREE.Mesh(barGeo, darkMat);
    x2.position.set(faceX + 0.01, eyeY, z);
    x2.rotation.x = -Math.PI / 4;
    koEyes.add(x1, x2);
  }

  headPivot.add(normalEyes, koEyes);
  return { normalEyes, koEyes };
}

function buildCape(parent: THREE.Group, heroId: HeroId, tc: ToonContext): void {
  const color =
    heroId === "knight"
      ? 0x0f766e
      : heroId === "axe"
        ? 0xc4241e
        : heroId === "assassin"
          ? 0xfbcfe8
          : 0x1e3a8a;
  const capeGeo = new THREE.BoxGeometry(0.14, 0.72, 0.56);
  const cape = addToonMesh(parent, capeGeo, tc.toon(color), tc, { outline: 1.07 });
  cape.position.set(-0.26, -0.32, 0);
  cape.rotation.z = -0.22;
}

function buildLeg(parent: THREE.Group, heroId: HeroId, tc: ToonContext): void {
  const pants =
    heroId === "knight"
      ? 0x115e59
      : heroId === "axe"
        ? 0x14532d
        : heroId === "assassin"
          ? 0x881337
          : 0x172554;
  const leg = addToonMesh(parent, new THREE.CylinderGeometry(0.11, 0.1, 0.34, 12), tc.toon(pants), tc, {
    outline: 1.09,
  });
  leg.position.set(0, -0.17, 0);
  const boot = addToonMesh(parent, new THREE.BoxGeometry(0.28, 0.13, 0.22), tc.toon(0x231f20), tc, {
    outline: 1.09,
  });
  boot.position.set(0.04, -0.34, 0);
}

function buildTorso(bodyPivot: THREE.Group, heroId: HeroId, tc: ToonContext): void {
  const robeColor =
    heroId === "knight"
      ? 0xf8fafc
      : heroId === "axe"
        ? 0x15803d
        : heroId === "assassin"
          ? 0xe11d48
          : 0x1e3a8a;
  const sashColor =
    heroId === "knight"
      ? 0x0f766e
      : heroId === "axe"
        ? 0xc4241e
        : heroId === "assassin"
          ? 0xfbbf24
          : 0xf59e0b;

  // Thân áo Hán phục / Giáp tướng
  const torso = addToonMesh(
    bodyPivot,
    new THREE.CylinderGeometry(0.32, 0.42, 0.72, 16),
    tc.toon(robeColor),
    tc,
    { outline: 1.06 },
  );
  torso.position.set(0, 0.36, 0);

  // Đai lưng hoàng kim / ngọc bích
  const belt = addToonMesh(
    bodyPivot,
    new THREE.CylinderGeometry(0.37, 0.38, 0.14, 16),
    tc.toon(sashColor),
    tc,
    { outline: 1.05 },
  );
  belt.position.set(0, 0.26, 0);

  // Khóa đai / bổ tử vàng trước ngực
  const buckle = addToonMesh(
    bodyPivot,
    new THREE.BoxGeometry(0.08, 0.18, 0.2),
    tc.toon(0xfbbf24),
    tc,
    { outline: 1.08 },
  );
  buckle.position.set(0.34, 0.34, 0);
}

function buildHead(
  headPivot: THREE.Group,
  heroId: HeroId,
  tc: ToonContext,
): { normalEyes: THREE.Group; koEyes: THREE.Group } {
  // Đầu Chibi tròn
  const head = addToonMesh(
    headPivot,
    new THREE.SphereGeometry(0.46, 20, 16),
    tc.toon(0xf5c79f),
    tc,
    { outline: 1.06 },
  );
  head.position.set(0, 0.42, 0);

  // Tóc đen ôm nửa trên đầu
  const hair = addToonMesh(
    headPivot,
    new THREE.SphereGeometry(0.485, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    tc.toon(0x1f1a1d),
    tc,
    { outline: 1.05 },
  );
  hair.position.set(-0.03, 0.44, 0);
  hair.rotation.z = 0.22;

  if (heroId === "knight") {
    // Búi tóc Võ Đang + Trâm ngọc bích
    const bun = addToonMesh(headPivot, new THREE.SphereGeometry(0.17, 14, 12), tc.toon(0x1f1a1d), tc, {
      outline: 1.08,
    });
    bun.position.set(-0.02, 0.94, 0);
    const pin = addToonMesh(headPivot, new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8), tc.toon(0x2dd4bf), tc);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(-0.02, 0.94, 0);
  } else if (heroId === "axe") {
    // Mũ Chiến Tướng Quan Vũ xanh lục + viền vàng + râu đen dài
    const cap = addToonMesh(
      headPivot,
      new THREE.CylinderGeometry(0.44, 0.48, 0.28, 16),
      tc.toon(0x15803d),
      tc,
      { outline: 1.06 },
    );
    cap.position.set(0, 0.78, 0);
    const band = addToonMesh(
      headPivot,
      new THREE.CylinderGeometry(0.49, 0.49, 0.08, 16),
      tc.toon(0xfbbf24),
      tc,
    );
    band.position.set(0, 0.66, 0);
    const beard = addToonMesh(
      headPivot,
      new THREE.ConeGeometry(0.18, 0.46, 10),
      tc.toon(0x1f1a1d),
      tc,
      { outline: 1.08 },
    );
    beard.rotation.x = Math.PI;
    beard.position.set(0.36, 0.02, 0);
  } else if (heroId === "assassin") {
    // Tóc song kế (2 búi hai bên) + trâm hoa đào hồng
    for (const zSign of [-1, 1]) {
      const bun = addToonMesh(headPivot, new THREE.SphereGeometry(0.17, 14, 12), tc.toon(0x1f1a1d), tc, {
        outline: 1.08,
      });
      bun.position.set(-0.02, 0.82, zSign * 0.34);
      const flower = addToonMesh(headPivot, new THREE.SphereGeometry(0.08, 10, 8), tc.toon(0xf472b6), tc);
      flower.position.set(0.08, 0.86, zSign * 0.38);
    }
  } else {
    // Mũ Ô Sa Trạng Nguyên có 2 cánh ngang đặc trưng
    const hat = addToonMesh(headPivot, new THREE.BoxGeometry(0.56, 0.34, 0.56), tc.toon(0x1f1a1d), tc, {
      outline: 1.06,
    });
    hat.position.set(-0.02, 0.86, 0);
    const wings = addToonMesh(headPivot, new THREE.BoxGeometry(0.1, 0.08, 1.35), tc.toon(0x1f1a1d), tc, {
      outline: 1.06,
    });
    wings.position.set(-0.06, 0.82, 0);
    const gem = addToonMesh(headPivot, new THREE.SphereGeometry(0.07, 10, 8), tc.toon(0xfbbf24), tc);
    gem.position.set(0.28, 0.78, 0);
  }

  return addEyes(headPivot, tc, 0.43, 0.42);
}

function buildWeaponArm(
  rightArm: THREE.Group,
  heroId: HeroId,
  tc: ToonContext,
): { orbMesh: THREE.Mesh | null; orbRing: THREE.Mesh | null } {
  const hand = addToonMesh(rightArm, new THREE.SphereGeometry(0.11, 12, 10), tc.toon(0xf5c79f), tc, {
    outline: 1.1,
  });
  hand.position.set(0.14, -0.02, 0);

  if (heroId === "knight") {
    // Thái Cực Kiếm ánh ngọc
    const hilt = addToonMesh(rightArm, new THREE.BoxGeometry(0.12, 0.24, 0.08), tc.toon(0xfbbf24), tc);
    hilt.position.set(0.28, 0, 0);
    const blade = addToonMesh(
      rightArm,
      makeExtruded(
        [
          [0, -0.06],
          [0.95, -0.035],
          [1.12, 0],
          [0.95, 0.035],
          [0, 0.06],
        ],
        0.04,
      ),
      tc.toon(0xe2e8f0, { emissive: 0x2dd4bf, emissiveIntensity: 0.22 }),
      tc,
      { outline: 1.08 },
    );
    blade.position.set(0.32, 0, 0);
    return { orbMesh: null, orbRing: null };
  }

  if (heroId === "axe") {
    // Thanh Long Yển Nguyệt Đao
    const pole = addToonMesh(rightArm, new THREE.CylinderGeometry(0.035, 0.035, 1.45, 8), tc.toon(0x7c2d12), tc);
    pole.rotation.z = -Math.PI / 2 + 0.3;
    pole.position.set(0.55, 0.16, 0);
    const blade = addToonMesh(
      rightArm,
      makeExtruded(
        [
          [0, -0.04],
          [0.42, 0.24],
          [0.52, -0.06],
          [0.24, -0.18],
        ],
        0.045,
      ),
      tc.toon(0xcbd5e1, { emissive: 0x22c55e, emissiveIntensity: 0.18 }),
      tc,
      { outline: 1.08 },
    );
    blade.position.set(1.02, 0.34, 0);
    return { orbMesh: null, orbRing: null };
  }

  if (heroId === "assassin") {
    // Quạt Hoa Đào Đại Đường
    const fan = addToonMesh(
      rightArm,
      makeExtruded(
        [
          [0, 0],
          [0.62, 0.36],
          [0.72, 0],
          [0.62, -0.36],
        ],
        0.035,
      ),
      tc.toon(0xf472b6, { emissive: 0xe11d48, emissiveIntensity: 0.2 }),
      tc,
      { outline: 1.08 },
    );
    fan.position.set(0.24, 0, 0);
    return { orbMesh: null, orbRing: null };
  }

  // Bút Lông Thái Cực + Ấn hào quang
  const staff = addToonMesh(rightArm, new THREE.CylinderGeometry(0.036, 0.042, 1.15, 8), tc.toon(0x78350f), tc);
  staff.rotation.z = -Math.PI / 2 + 0.12;
  staff.position.set(0.52, 0.06, 0);
  const orbMesh = addToonMesh(
    rightArm,
    new THREE.SphereGeometry(0.17, 16, 14),
    tc.toon(0x5eead4, { emissive: 0x2dd4bf, emissiveIntensity: 0.65 }),
    tc,
    { outline: 1.08 },
  );
  orbMesh.position.set(1.12, 0.14, 0);
  const orbRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.022, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
  );
  orbRing.position.copy(orbMesh.position);
  rightArm.add(orbRing);
  return { orbMesh, orbRing };
}

export function createFighterRig3D(heroId: HeroId, tc: ToonContext): FighterRig3D {
  const root = new THREE.Group();

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 24),
    new THREE.MeshBasicMaterial({
      color: 0x1a1917,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.018;
  root.add(shadowDisc);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0, 0.38, -0.15);
  buildLeg(leftLeg, heroId, tc);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0, 0.38, 0.15);
  buildLeg(rightLeg, heroId, tc);
  bodyPivot.add(rightLeg);

  buildTorso(bodyPivot, heroId, tc);

  const cape = new THREE.Group();
  cape.position.set(-0.27, 0.84, 0);
  buildCape(cape, heroId, tc);
  bodyPivot.add(cape);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.88, 0);
  const { normalEyes, koEyes } = buildHead(headPivot, heroId, tc);
  bodyPivot.add(headPivot);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.08, 0.68, 0.33);
  const { orbMesh, orbRing } = buildWeaponArm(rightArm, heroId, tc);
  bodyPivot.add(rightArm);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.06, 0.68, -0.32);
  addToonMesh(
    leftArm,
    new THREE.SphereGeometry(0.11, 12, 10),
    tc.toon(heroId === "knight" ? 0xcbd5e1 : heroId === "assassin" ? 0xf8fafc : 0xf6c9a2),
    tc,
    { position: [0.1, -0.04, 0], outline: 1.1 },
  );
  bodyPivot.add(leftArm);

  const dizzyGroup = new THREE.Group();
  dizzyGroup.visible = false;
  dizzyGroup.position.set(-0.95, 0.92, 0);
  const starGeo = new THREE.OctahedronGeometry(0.085, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.22);
    dizzyGroup.add(star);
  }
  root.add(dizzyGroup);

  const hitMeshes: THREE.Mesh[] = [];
  bodyPivot.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material !== tc.outlineMat) {
      hitMeshes.push(obj);
    }
  });

  return {
    heroId,
    root,
    bodyPivot,
    headPivot,
    leftLeg,
    rightLeg,
    rightArm,
    leftArm,
    cape,
    dizzyGroup,
    normalEyes,
    koEyes,
    shadowDisc,
    orbMesh,
    orbRing,
    hitMeshes,
    stateTime: 0,
    lastState: "idle",
    initialized: false,
  };
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function updateFighterRig3D(
  rig: FighterRig3D,
  state: FighterState,
  elapsed: number,
  dt: number,
  facingSign: 1 | -1,
): void {
  if (state !== rig.lastState) {
    rig.lastState = state;
    rig.stateTime = 0;
  } else {
    rig.stateTime += dt;
  }

  const t = rig.stateTime;
  const isKo = state === "ko";
  rig.normalEyes.visible = !isKo;
  rig.koEyes.visible = isKo;
  rig.dizzyGroup.visible = isKo;

  if (rig.orbRing) {
    rig.orbRing.rotation.y = elapsed * 2.2;
    rig.orbRing.rotation.x = 0.6 + Math.sin(elapsed * 1.8) * 0.35;
  }

  const baseYaw = facingSign === 1 ? -0.24 : Math.PI + 0.24;
  if (!rig.initialized) {
    rig.root.rotation.y = baseYaw;
    rig.initialized = true;
  }

  let rootYaw = baseYaw;
  let bodyX = 0;
  let bodyY = 0;
  let bodyRotY = 0;
  let bodyRotZ = 0;
  let bodyScaleX = 1;
  let bodyScaleY = 1;
  let bodyScaleZ = 1;
  let headRotZ = 0;
  let leftLegZ = 0;
  let rightLegZ = 0;
  let rightArmX = 0.08;
  let rightArmY = 0.68;
  let rightArmRotY = 0;
  let rightArmRotZ = 0;
  let leftArmRotZ = 0;
  let capeRotZ = -0.08;
  let shadowX = 0;
  let shadowScaleX = 1;
  let shadowScaleZ = 1;
  let blendSpeed = 16;

  if (state === "idle") {
    const breath = Math.sin(elapsed * 3.1 + (facingSign === 1 ? 0 : 1.7));
    bodyY = breath * 0.03;
    bodyScaleX = 1 - breath * 0.015;
    bodyScaleY = 1 + breath * 0.024;
    bodyScaleZ = 1 - breath * 0.015;
    headRotZ = breath * 0.035;
    rightArmRotZ = breath * 0.065;
    capeRotZ = -0.08 + Math.sin(elapsed * 2.6) * 0.075;
    blendSpeed = 12;
    if (rig.orbMesh) {
      rig.orbMesh.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.07);
    }
  } else if (state === "dash") {
    const stride = Math.sin(elapsed * 24);
    const lowLean = rig.heroId === "assassin" ? -0.36 : -0.26;
    bodyRotZ = lowLean;
    bodyY = Math.abs(stride) * 0.11;
    rootYaw = baseYaw + facingSign * 0.34;
    leftLegZ = stride * 0.72;
    rightLegZ = -stride * 0.72;
    capeRotZ = -0.58 - Math.abs(stride) * 0.18;
    if (rig.heroId === "mage") {
      rightArmX = 0.02;
      rightArmRotZ = 0.12;
      if (rig.orbMesh) rig.orbMesh.scale.setScalar(1.18 + Math.sin(elapsed * 18) * 0.08);
    } else if (rig.heroId === "assassin") {
      rightArmRotZ = -0.18;
      leftArmRotZ = 0.42;
    } else {
      rightArmRotZ = 1.25;
      bodyRotY = -0.35;
    }
    blendSpeed = 20;
  } else if (state === "attack") {
    const p = Math.min(1, t / 0.56);
    blendSpeed = 28;
    if (rig.heroId === "mage") {
      const thrust = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      bodyRotZ = -0.16 * thrust;
      bodyScaleX = 1 + thrust * 0.05;
      bodyScaleY = 1 - thrust * 0.04;
      rightArmX = 0.08 + thrust * 0.34;
      rightArmRotZ = thrust * 0.16;
      capeRotZ = -0.34 * thrust;
      if (rig.orbMesh) rig.orbMesh.scale.setScalar(1 + thrust * 0.45);
    } else if (rig.heroId === "assassin") {
      // Kiếm sĩ Ngự Lâm đâm kiếm liễu chớp nhoáng 2 nhịp (lunge)
      const lunge = Math.sin(p * Math.PI * 2.1);
      bodyRotZ = -0.28;
      bodyRotY = lunge * 0.58;
      rightArmX = 0.08 + Math.abs(lunge) * 0.32;
      rightArmRotZ = lunge * 0.95;
      rightArmRotY = -lunge * 0.42;
      leftArmRotZ = 0.65;
      capeRotZ = -0.54;
    } else {
      const strike = Math.min(1, p / 0.24);
      const strikeEase = 1 - Math.pow(1 - strike, 3);
      const recover = p > 0.52 ? (p - 0.52) / 0.48 : 0;
      const recoverEase = recover * recover * (3 - 2 * recover);

      rightArmRotZ = 1.25 - strikeEase * 2.3 + recoverEase * 1.05;
      bodyRotZ = 0.12 - strikeEase * 0.5 + recoverEase * 0.38;
      bodyRotY = -0.35 + strikeEase * 1.05 - recoverEase * 0.7;
      bodyScaleX = 1 + Math.sin(strike * Math.PI) * 0.07;
      bodyScaleY = 1 - Math.sin(strike * Math.PI) * 0.06;
      capeRotZ = -0.22 - strikeEase * 0.42 + recoverEase * 0.35;
    }
  } else if (state === "hurt") {
    const p = Math.min(1, t / 0.46);
    const recoil = Math.sin(p * Math.PI);
    const snap = Math.exp(-t * 9);
    bodyRotZ = 0.36 * recoil;
    bodyX = -0.24 * recoil;
    bodyY = Math.sin(p * Math.PI) * 0.06;
    bodyScaleX = 1 - snap * 0.11;
    bodyScaleY = 1 + snap * 0.11;
    bodyScaleZ = 1 - snap * 0.06;
    headRotZ = 0.24 * recoil;
    rightArmRotZ = -0.35 * recoil;
    leftArmRotZ = 0.32 * recoil;
    capeRotZ = 0.28 * recoil;
    blendSpeed = 24;
  } else if (state === "ko") {
    const fall = Math.min(1, t / 0.46);
    const easeOutBounce =
      fall < 0.72
        ? (fall / 0.72) * (fall / 0.72)
        : 1 - Math.sin(((fall - 0.72) / 0.28) * Math.PI) * 0.08;

    bodyRotZ = easeOutBounce * (Math.PI * 0.49);
    bodyX = -easeOutBounce * 0.36;
    bodyY = easeOutBounce * 0.34;
    leftLegZ = -0.28 * easeOutBounce;
    rightLegZ = 0.18 * easeOutBounce;
    rightArmRotZ = -0.65 * easeOutBounce;
    capeRotZ = 0.25 * easeOutBounce;
    shadowX = -0.62 * easeOutBounce;
    shadowScaleX = 1 + easeOutBounce * 0.85;
    shadowScaleZ = 0.95;
    blendSpeed = 22;

    rig.dizzyGroup.rotation.y = elapsed * 4.2;
    rig.dizzyGroup.position.y = 0.88 + Math.sin(elapsed * 5) * 0.04;
  } else if (state === "victory") {
    const hop = Math.abs(Math.sin(elapsed * 5.2));
    bodyY = hop * 0.36;
    bodyRotY = Math.sin(elapsed * 2.6) * 0.24;
    bodyScaleX = 1 - hop * 0.04;
    bodyScaleY = 1 + hop * 0.06;
    rightArmRotZ = 0.85 + hop * 0.35;
    leftArmRotZ = 0.65 + hop * 0.25;
    capeRotZ = -0.2 - hop * 0.25;
    shadowScaleX = 1 - hop * 0.22;
    shadowScaleZ = 1 - hop * 0.22;
    blendSpeed = 15;
  }

  rig.root.rotation.y = damp(rig.root.rotation.y, rootYaw, blendSpeed, dt);
  rig.bodyPivot.position.x = damp(rig.bodyPivot.position.x, bodyX, blendSpeed, dt);
  rig.bodyPivot.position.y = damp(rig.bodyPivot.position.y, bodyY, blendSpeed, dt);
  rig.bodyPivot.rotation.y = damp(rig.bodyPivot.rotation.y, bodyRotY, blendSpeed, dt);
  rig.bodyPivot.rotation.z = damp(rig.bodyPivot.rotation.z, bodyRotZ, blendSpeed, dt);
  rig.bodyPivot.scale.x = damp(rig.bodyPivot.scale.x, bodyScaleX, blendSpeed, dt);
  rig.bodyPivot.scale.y = damp(rig.bodyPivot.scale.y, bodyScaleY, blendSpeed, dt);
  rig.bodyPivot.scale.z = damp(rig.bodyPivot.scale.z, bodyScaleZ, blendSpeed, dt);
  rig.headPivot.rotation.z = damp(rig.headPivot.rotation.z, headRotZ, blendSpeed, dt);
  rig.leftLeg.rotation.z = damp(rig.leftLeg.rotation.z, leftLegZ, blendSpeed, dt);
  rig.rightLeg.rotation.z = damp(rig.rightLeg.rotation.z, rightLegZ, blendSpeed, dt);
  rig.rightArm.position.x = damp(rig.rightArm.position.x, rightArmX, blendSpeed, dt);
  rig.rightArm.position.y = damp(rig.rightArm.position.y, rightArmY, blendSpeed, dt);
  rig.rightArm.rotation.y = damp(rig.rightArm.rotation.y, rightArmRotY, blendSpeed, dt);
  rig.rightArm.rotation.z = damp(rig.rightArm.rotation.z, rightArmRotZ, blendSpeed, dt);
  rig.leftArm.rotation.z = damp(rig.leftArm.rotation.z, leftArmRotZ, blendSpeed, dt);
  rig.cape.rotation.z = damp(rig.cape.rotation.z, capeRotZ, blendSpeed, dt);
  rig.shadowDisc.position.x = damp(rig.shadowDisc.position.x, shadowX, blendSpeed, dt);
  rig.shadowDisc.scale.x = damp(rig.shadowDisc.scale.x, shadowScaleX, blendSpeed, dt);
  rig.shadowDisc.scale.z = damp(rig.shadowDisc.scale.z, shadowScaleZ, blendSpeed, dt);
}
