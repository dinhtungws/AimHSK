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
 * Sân khấu 3D WebGL (Three.js) cho 4 minigame trong bài học:
 * - quiz: Gấu trúc 3D ăn bánh bao bay từ xửng tre
 * - typing: Đèn lồng đỏ 3D thắp sáng & đung đưa
 * - cloze: Rừng trúc 3D mọc từng đốt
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
    const height = container.clientHeight || 128;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 6.2);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Ánh sáng 3D ấm kiểu Quốc Triều
    scene.add(new THREE.AmbientLight(0xfff5e4, 0.95));
    const dirLight = new THREE.DirectionalLight(0xffe6b3, 1.15);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight(0xff7b6b, 0.45);
    rimLight.position.set(-4, 2, -2);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // Tài liệu màu 3D dùng chung
    const inkMat = new THREE.MeshStandardMaterial({ color: 0x221714, roughness: 0.7 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.55 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xc4241e, roughness: 0.4, emissive: 0x3b0705 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, roughness: 0.3, metalness: 0.35 });
    const jadeMat = new THREE.MeshStandardMaterial({ color: 0x2a9d6f, roughness: 0.45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.65 });

    // References cho từng mode
    let pandaGroup: THREE.Group | null = null;
    let flyingBun: THREE.Group | null = null;
    const lanterns: { group: THREE.Group; body: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
    const bamboos: THREE.Group[] = [];
    const strings: THREE.Mesh[] = [];
    const noteSpheres: THREE.Mesh[] = [];

    if (mode === "quiz") {
      // Xửng tre 3D bên trái
      const steamer = new THREE.Group();
      steamer.position.set(-1.95, -0.25, 0);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.7, 0.45, 24), woodMat);
      steamer.add(base);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 10, 28), woodMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.22;
      steamer.add(rim);
      // 3 bánh bao 3D trong xửng
      [
        [-0.28, 0.32, 0.12],
        [0.24, 0.34, 0.1],
        [0, 0.36, -0.22],
      ].forEach(([bx, by, bz]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), whiteMat);
        b.scale.set(1, 0.75, 1);
        b.position.set(bx, by, bz);
        steamer.add(b);
      });
      root.add(steamer);

      // Bánh bao bay 3D
      flyingBun = new THREE.Group();
      const bunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), whiteMat);
      bunMesh.scale.set(1, 0.78, 1);
      flyingBun.add(bunMesh);
      flyingBun.visible = false;
      root.add(flyingBun);

      // Gấu trúc 3D bên phải
      pandaGroup = new THREE.Group();
      pandaGroup.position.set(1.85, -0.2, 0);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), whiteMat);
      body.scale.set(1, 1.05, 0.85);
      body.position.y = -0.1;
      pandaGroup.add(body);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.25, 20), inkMat);
      belt.position.y = 0.22;
      pandaGroup.add(belt);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 18), whiteMat);
      head.position.y = 0.78;
      pandaGroup.add(head);

      // Tai, mắt, mũi
      [-0.4, 0.4].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), inkMat);
        ear.position.set(ex, 1.24, -0.05);
        pandaGroup!.add(ear);

        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), inkMat);
        patch.scale.set(1, 1.2, 0.5);
        patch.position.set(ex * 0.55, 0.84, 0.48);
        pandaGroup!.add(patch);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), whiteMat);
        eye.position.set(ex * 0.55, 0.86, 0.54);
        pandaGroup!.add(eye);
      });

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), inkMat);
      nose.position.set(0, 0.72, 0.55);
      pandaGroup.add(nose);

      root.add(pandaGroup);
    } else if (mode === "typing") {
      // 8 đèn lồng 3D treo ngang
      const count = 8;
      for (let i = 0; i < count; i++) {
        const g = new THREE.Group();
        const x = -2.8 + i * 0.8;
        g.position.set(x, 0.75, 0);
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), goldMat);
        cord.position.y = -0.2;
        g.add(cord);

        const lMat = redMat.clone();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), lMat);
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
      // 8 đốt trúc 3D mọc từ đất
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        g.position.set(-2.6 + i * 0.74, -0.75, (i % 2) * 0.25 - 0.1);
        const h = 0.75 + (i % 3) * 0.35;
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
      // Đàn Cổ Tranh 3D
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
        if (isBursting && st.outcome === "correct") {
          const p = Math.min(1, elapsedSinceBurst / 0.75);
          flyingBun.visible = p < 1;
          flyingBun.position.set(
            THREE.MathUtils.lerp(-1.9, 1.75, p),
            0.15 + Math.sin(p * Math.PI) * 1.35,
            0.35,
          );
          flyingBun.rotation.z = p * Math.PI * 2;
          pandaGroup.scale.setScalar(1 + Math.sin(t * 22) * 0.07);
          pandaGroup.rotation.y = Math.sin(t * 14) * 0.18;
        } else if (isBursting && st.outcome === "wrong") {
          flyingBun.visible = false;
          pandaGroup.rotation.z = Math.sin(t * 28) * 0.12;
        } else {
          flyingBun.visible = false;
          pandaGroup.scale.setScalar(1);
          pandaGroup.rotation.set(0, Math.sin(t * 1.4) * 0.12, 0);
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
      const h = container.clientHeight || 128;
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
      className="h-28 w-full overflow-hidden rounded-xl border border-ink/25 bg-gradient-to-b from-amber-50/75 via-paper to-rose-50/60 dark:from-stone-900/75 dark:via-card dark:to-red-950/35"
      aria-label={`Minigame 3D ${mode}`}
    />
  );
}
