"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { MinigameMode } from "./LessonMinigame";

interface Minigame3DStageProps {
  mode: MinigameMode;
  score: number;
  total: number;
  outcome: "correct" | "wrong" | null;
  stepKey: number;
}

/**
 * Sân khấu 3D WebGL (Three.js) phong cách Nhà hàng Trung Hoa Gấu Panda (BabyBus 3D):
 * - quiz: Bàn gỗ nhà hàng Trung Hoa, xửng tre bốc khói, bánh bao 3D, đũa & Gấu Panda 3D vẫy tay ăn bánh bao
 * - typing: Hàng đèn lồng đỏ 3D dưới mái đình phát sáng & đung đưa
 * - cloze: Rừng trúc xanh 3D mọc từng đốt
 * - listen: Đàn Cổ Tranh 3D rung dây ngũ cung
 */
export function Minigame3DStage({ mode, score, total, outcome, stepKey }: Minigame3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ score, total, outcome, burstAt: 0 });

  useEffect(() => {
    stateRef.current = {
      score,
      total: Math.max(1, Math.min(total, 10)),
      outcome,
      burstAt: outcome ? performance.now() : stateRef.current.burstAt,
    };
  }, [score, total, outcome, stepKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 140;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 1.55, 6.1);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Ánh sáng nhà hàng ấm áp
    scene.add(new THREE.AmbientLight(0xfff6e5, 1.05));
    const keyLight = new THREE.DirectionalLight(0xffe4b5, 1.2);
    keyLight.position.set(3, 5.5, 4.5);
    scene.add(keyLight);
    const warmFill = new THREE.PointLight(0xff9e6d, 0.7, 12);
    warmFill.position.set(-2.5, 2.2, 2.5);
    scene.add(warmFill);

    const root = new THREE.Group();
    scene.add(root);

    // Vật liệu 3D chuẩn Chibi / Toon ấm
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x221714, roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.45 });
    const blushMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xc4241e, roughness: 0.4, emissive: 0x3b0705 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, roughness: 0.3, metalness: 0.3 });
    const jadeMat = new THREE.MeshStandardMaterial({ color: 0x2a9d6f, roughness: 0.45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb87642, roughness: 0.65 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xd9a76a, roughness: 0.6 });
    const steamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.9 });

    let pandaGroup: THREE.Group | null = null;
    let leftArm: THREE.Mesh | null = null;
    let rightArm: THREE.Mesh | null = null;
    let flyingBun: THREE.Group | null = null;
    const steamPuffs: THREE.Mesh[] = [];
    const lanterns: { group: THREE.Group; body: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
    const bamboos: THREE.Group[] = [];
    const strings: THREE.Mesh[] = [];
    const noteSpheres: THREE.Mesh[] = [];

    if (mode === "quiz") {
      // Mặt bàn gỗ nhà hàng Trung Hoa + khăn trải đỏ
      const table = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 2.4), woodMat);
      table.position.set(0, -0.82, 0);
      root.add(table);

      const runner = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.29, 2.42), redMat);
      runner.position.set(0, -0.815, 0);
      root.add(runner);

      // Xửng tre 3D bên trái + 3 bánh bao có núm xoắn
      const steamer = new THREE.Group();
      steamer.position.set(-1.95, -0.46, 0.15);
      const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.42, 24), bambooMat);
      steamer.add(sBase);
      const sRim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.06, 10, 28), woodMat);
      sRim.rotation.x = Math.PI / 2;
      sRim.position.y = 0.21;
      steamer.add(sRim);

      [
        [-0.28, 0.28, 0.14],
        [0.26, 0.3, 0.12],
        [0, 0.32, -0.22],
      ].forEach(([bx, by, bz]) => {
        const bun = new THREE.Group();
        const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), whiteMat);
        bBody.scale.set(1, 0.76, 1);
        bun.add(bBody);
        const bTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.09, 8), whiteMat);
        bTip.position.y = 0.16;
        bun.add(bTip);
        bun.position.set(bx, by, bz);
        steamer.add(bun);
      });
      root.add(steamer);

      // Hơi nước 3D bốc lên từ xửng
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), steamMat);
        puff.position.set(-1.95 + (i - 1.5) * 0.25, 0.1 + i * 0.15, 0.15);
        root.add(puff);
        steamPuffs.push(puff);
      }

      // Đĩa sứ + đũa trước mặt Gấu Panda
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.38, 0.08, 20), whiteMat);
      plate.position.set(0.55, -0.64, 0.45);
      root.add(plate);

      [-0.06, 0.06].forEach((cz) => {
        const chop = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.85, 8), redMat);
        chop.rotation.z = Math.PI / 2;
        chop.rotation.y = 0.18;
        chop.position.set(0.58, -0.58, 0.75 + cz);
        root.add(chop);
      });

      // Bánh bao bay 3D
      flyingBun = new THREE.Group();
      const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), whiteMat);
      fBody.scale.set(1, 0.78, 1);
      flyingBun.add(fBody);
      const fTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.1, 8), whiteMat);
      fTip.position.y = 0.17;
      flyingBun.add(fTip);
      flyingBun.visible = false;
      root.add(flyingBun);

      // Gấu Panda Chibi 3D bên phải
      pandaGroup = new THREE.Group();
      pandaGroup.position.set(1.75, -0.22, -0.15);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 16), whiteMat);
      body.scale.set(1, 1.05, 0.88);
      body.position.y = -0.1;
      pandaGroup.add(body);

      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 22), redMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 0.36;
      pandaGroup.add(scarf);

      leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.32, 6, 10), inkMat);
      leftArm.position.set(-0.56, 0.08, 0.18);
      leftArm.rotation.z = 0.55;
      pandaGroup.add(leftArm);

      rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.32, 6, 10), inkMat);
      rightArm.position.set(0.56, 0.08, 0.18);
      rightArm.rotation.z = -0.55;
      pandaGroup.add(rightArm);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 18), whiteMat);
      head.position.y = 0.82;
      pandaGroup.add(head);

      [-0.42, 0.42].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), inkMat);
        ear.position.set(ex, 1.28, -0.05);
        pandaGroup!.add(ear);

        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), inkMat);
        patch.scale.set(1, 1.22, 0.5);
        patch.position.set(ex * 0.56, 0.88, 0.49);
        pandaGroup!.add(patch);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), whiteMat);
        eye.position.set(ex * 0.56, 0.9, 0.55);
        pandaGroup!.add(eye);

        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), blushMat);
        blush.scale.set(1.2, 0.7, 0.4);
        blush.position.set(ex * 0.85, 0.72, 0.48);
        pandaGroup!.add(blush);
      });

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), inkMat);
      nose.position.set(0, 0.75, 0.56);
      pandaGroup.add(nose);

      root.add(pandaGroup);
    } else if (mode === "typing") {
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        g.position.set(-2.8 + i * 0.8, 0.8, 0);
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), goldMat);
        cord.position.y = -0.2;
        g.add(cord);

        const lMat = redMat.clone();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), lMat);
        body.scale.set(1.05, 1.2, 1.05);
        body.position.y = -0.58;
        g.add(body);

        const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.07, 12), goldMat);
        capTop.position.y = -0.3;
        g.add(capTop);

        const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.07, 12), goldMat);
        capBot.position.y = -0.88;
        g.add(capBot);

        root.add(g);
        lanterns.push({ group: g, body, mat: lMat });
      }
    } else if (mode === "cloze") {
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        g.position.set(-2.6 + i * 0.74, -0.75, (i % 2) * 0.25 - 0.1);
        const h = 0.78 + (i % 3) * 0.35;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h, 12), jadeMat);
        stalk.position.y = h / 2;
        g.add(stalk);

        const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), jadeMat);
        leaf1.rotation.z = -0.9;
        leaf1.position.set(0.14, h * 0.85, 0);
        g.add(leaf1);

        const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), jadeMat);
        leaf2.rotation.z = 0.9;
        leaf2.position.set(-0.14, h * 0.65, 0);
        g.add(leaf2);

        g.scale.y = 0.05;
        root.add(g);
        bamboos.push(g);
      }
    } else if (mode === "listen") {
      const board = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 1.3), woodMat);
      board.position.set(0, -0.3, 0);
      board.rotation.x = 0.28;
      root.add(board);

      for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 4.4, 8), goldMat);
        s.rotation.z = Math.PI / 2;
        s.position.set(0, -0.14 + (i - 2) * 0.04, -0.36 + i * 0.18);
        root.add(s);
        strings.push(s);

        const note = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), i % 2 === 0 ? goldMat : redMat);
        note.position.set(-1.6 + i * 0.8, 0.35, 0);
        root.add(note);
        noteSpheres.push(note);
      }
    }

    let rafId = 0;
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const t = now * 0.001;
      const st = stateRef.current;
      const elapsedSinceBurst = (now - st.burstAt) * 0.001;
      const isBursting = st.outcome !== null && elapsedSinceBurst < 1.0;

      if (mode === "quiz" && pandaGroup && flyingBun) {
        steamPuffs.forEach((p, idx) => {
          const cycle = (t * 0.65 + idx * 0.25) % 1;
          p.position.y = 0.02 + cycle * 0.75;
          p.scale.setScalar(0.6 + cycle * 0.7);
        });

        if (isBursting && st.outcome === "correct") {
          const p = Math.min(1, elapsedSinceBurst / 0.72);
          flyingBun.visible = p < 1;
          flyingBun.position.set(
            THREE.MathUtils.lerp(-1.9, 1.55, p),
            0.05 + Math.sin(p * Math.PI) * 1.4,
            0.35,
          );
          flyingBun.rotation.z = p * Math.PI * 2;
          pandaGroup.scale.setScalar(1 + Math.sin(t * 24) * 0.07);
          pandaGroup.rotation.y = Math.sin(t * 14) * 0.18;
          if (leftArm && rightArm) {
            leftArm.rotation.z = 1.1 + Math.sin(t * 20) * 0.35;
            rightArm.rotation.z = -1.1 - Math.sin(t * 20) * 0.35;
          }
        } else if (isBursting && st.outcome === "wrong") {
          flyingBun.visible = false;
          pandaGroup.rotation.z = Math.sin(t * 28) * 0.12;
        } else {
          flyingBun.visible = false;
          pandaGroup.scale.setScalar(1);
          pandaGroup.rotation.set(0, Math.sin(t * 1.4) * 0.12, 0);
          if (leftArm && rightArm) {
            leftArm.rotation.z = 0.55 + Math.sin(t * 2.2) * 0.08;
            rightArm.rotation.z = -0.55 - Math.sin(t * 2.2) * 0.08;
          }
        }
      } else if (mode === "typing") {
        const litCount = Math.min(lanterns.length, st.score);
        lanterns.forEach((l, i) => {
          const lit = i < litCount;
          l.group.rotation.z = lit ? Math.sin(t * 2.2 + i * 0.6) * 0.09 : 0;
          l.mat.emissive.setHex(lit ? 0xd9480f : 0x110504);
          l.mat.emissiveIntensity = lit ? 1.15 : 0.15;
          l.body.scale.setScalar(lit && i === litCount - 1 && isBursting ? 1.18 : 1);
        });
      } else if (mode === "cloze") {
        const grownCount = Math.min(bamboos.length, st.score);
        bamboos.forEach((b, i) => {
          const target = i < grownCount ? 1 : 0.06;
          b.scale.y = THREE.MathUtils.lerp(b.scale.y, target, 0.14);
          b.rotation.z = i < grownCount ? Math.sin(t * 1.8 + i) * 0.04 : 0;
        });
      } else if (mode === "listen") {
        strings.forEach((s, i) => {
          s.position.y = -0.14 + (i - 2) * 0.04 + (isBursting ? Math.sin(t * 45 + i) * 0.035 : 0);
        });
        noteSpheres.forEach((n, i) => {
          n.rotation.y = t * 1.8 + i;
          n.position.y = 0.35 + Math.sin(t * 2.6 + i * 0.9) * (isBursting ? 0.35 : 0.12);
        });
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 140;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [mode]);

  return (
    <div
      ref={mountRef}
      className="h-32 w-full overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-b from-amber-50/80 via-paper to-rose-50/70 dark:from-stone-900/80 dark:via-card dark:to-red-950/35"
      aria-label={`Minigame 3D ${mode}`}
    />
  );
}
