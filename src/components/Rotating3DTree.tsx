"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SafeGiftMetadata, UnlockedGift } from "@/lib/types";
import { getGiftColorConfig, GIFT_MATERIALS } from "@/lib/constants";

type AnyGift = SafeGiftMetadata | UnlockedGift;

interface Rotating3DTreeProps {
  gifts?: AnyGift[];
  onGiftClick?: (gift: AnyGift) => void;
  className?: string;
}

const SIZE_SCALE: Record<string, number> = {
  small: 0.28,
  medium: 0.36,
  large: 0.44,
};

function createStarShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function Rotating3DTree({
  gifts = [],
  onGiftClick,
  className = "",
}: Rotating3DTreeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onGiftClickRef = useRef(onGiftClick);
  onGiftClickRef.current = onGiftClick;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 430;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 7.2);
    camera.lookAt(0, 1.3, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xfff5e4, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe6b3, 2.1);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4ade80, 0.65);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const starLight = new THREE.PointLight(0xf5d99b, 3.2, 8);
    starLight.position.set(0, 3.45, 0.4);
    scene.add(starLight);

    // Motorized Rotating Turntable Group
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    // 1. Wide Motorized Rotating Tree Stand
    const standTopMat = new THREE.MeshStandardMaterial({
      color: 0x2b1810,
      roughness: 0.45,
      metalness: 0.2,
    });
    const standTop = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.65, 0.18, 48),
      standTopMat
    );
    standTop.position.y = 0.08;
    turntableGroup.add(standTop);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9ae59,
      metalness: 0.85,
      roughness: 0.22,
    });
    const standRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.04, 12, 48),
      goldMat
    );
    standRim.rotation.x = Math.PI / 2;
    standRim.position.y = 0.16;
    turntableGroup.add(standRim);

    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.0, 2.25, 0.16, 36),
      standTopMat
    );
    standBase.position.y = -0.05;
    turntableGroup.add(standBase);

    // 2. Tree Trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.28, 0.7, 16),
      new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 })
    );
    trunk.position.y = 0.5;
    turntableGroup.add(trunk);

    // 3. 4-Tier Pine Foliage
    const tiers = [
      { radius: 1.38, height: 1.25, y: 1.15, color: 0x0f3d2e },
      { radius: 1.12, height: 1.12, y: 1.75, color: 0x134b38 },
      { radius: 0.86, height: 0.98, y: 2.3, color: 0x175a43 },
      { radius: 0.56, height: 0.82, y: 2.78, color: 0x1b6b50 },
    ];
    tiers.forEach((t) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(t.radius, t.height, 32),
        new THREE.MeshStandardMaterial({
          color: t.color,
          roughness: 0.72,
          metalness: 0.08,
        })
      );
      cone.position.y = t.y;
      turntableGroup.add(cone);
    });

    // 4. Large Glowing 5-Pointed Golden Star
    const starShape = createStarShape(0.38, 0.16);
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    starGeo.center();
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xf5d99b,
      emissive: 0xd9ae59,
      emissiveIntensity: 1.1,
      metalness: 0.88,
      roughness: 0.15,
    });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 3.45;
    turntableGroup.add(star);

    // 5. Golden Spiral Garland
    const garlandPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const angle = t * Math.PI * 8;
      const y = 0.72 + t * 2.3;
      const r = (1 - t * 0.78) * 1.32;
      garlandPoints.push(
        new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r)
      );
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
    const garlandMesh = new THREE.Mesh(
      new THREE.TubeGeometry(garlandCurve, 80, 0.022, 8, false),
      goldMat
    );
    turntableGroup.add(garlandMesh);

    // 6. Ornaments, Fairy Lights, Bells, Candy Canes, Snowflakes & Bows
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xb52e37,
      roughness: 0.3,
      metalness: 0.3,
    });
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      emissive: 0xffffff,
      emissiveIntensity: 0.2,
    });

    const ornamentColors = [0xb52e37, 0xd9ae59, 0xf5d99b, 0xc95b78, 0xc8d1d3];
    const lightMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < 48; i++) {
      const t = i / 47;
      const angle = i * 1.32;
      const y = 0.76 + t * 2.28;
      const radius = (1 - t * 0.8) * 1.28;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius;

      if (i % 2 === 0) {
        // Twinkling fairy light
        const lightColor = i % 4 === 0 ? 0xfff0c2 : 0xffd166;
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 12, 12),
          new THREE.MeshStandardMaterial({
            color: lightColor,
            emissive: lightColor,
            emissiveIntensity: 1.3,
          })
        );
        mesh.position.set(px, y, pz);
        turntableGroup.add(mesh);
        lightMeshes.push(mesh);
      } else if (i % 9 === 1) {
        // Christmas Bell
        const bell = new THREE.Mesh(
          new THREE.ConeGeometry(0.065, 0.1, 14),
          goldMat
        );
        bell.position.set(px, y, pz);
        turntableGroup.add(bell);
      } else if (i % 9 === 3) {
        // Candy Cane
        const cane = new THREE.Group();
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8),
          redMat
        );
        const hook = new THREE.Mesh(
          new THREE.TorusGeometry(0.032, 0.016, 8, 12, Math.PI),
          whiteMat
        );
        hook.position.set(0.032, 0.08, 0);
        cane.add(stick, hook);
        cane.position.set(px, y, pz);
        cane.rotation.y = -angle;
        turntableGroup.add(cane);
      } else if (i % 9 === 5) {
        // Snowflake Accent
        const flake = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.055, 0),
          whiteMat
        );
        flake.position.set(px, y, pz);
        turntableGroup.add(flake);
      } else if (i % 9 === 7) {
        // Decorative Bow
        const bow = new THREE.Mesh(
          new THREE.TorusGeometry(0.055, 0.02, 8, 16),
          redMat
        );
        bow.position.set(px, y, pz);
        bow.rotation.y = -angle;
        turntableGroup.add(bow);
      } else {
        // Classic Ornament
        const color = ornamentColors[i % ornamentColors.length];
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 14, 14),
          new THREE.MeshStandardMaterial({
            color,
            metalness: 0.82,
            roughness: 0.2,
          })
        );
        mesh.position.set(px, y, pz);
        turntableGroup.add(mesh);
      }
    }

    // 7. Varied 3D Gift Boxes on the Motorized Stand
    const giftMeshes: THREE.Object3D[] = [];
    const giftMap = new Map<THREE.Object3D, AnyGift>();

    gifts.forEach((gift, idx) => {
      const palette = getGiftColorConfig(gift.box_color);
      const baseScale = SIZE_SCALE[gift.box_size] ?? 0.36;
      const matConfig =
        GIFT_MATERIALS.find((m) => m.value === gift.box_material) ??
        GIFT_MATERIALS[0];
      const shape = gift.box_shape ?? "square";

      // Deterministic variation per gift so no two boxes look identical
      const variant = idx % 3;
      const w = baseScale * (variant === 1 ? 1.15 : variant === 2 ? 0.9 : 1.0);
      const h =
        shape === "tall"
          ? baseScale * 1.35
          : shape === "flat"
          ? baseScale * 0.42
          : baseScale * (variant === 1 ? 0.78 : variant === 2 ? 1.08 : 0.86);
      const d = baseScale * (variant === 1 ? 0.92 : variant === 2 ? 1.1 : 1.0);

      const giftGroup = new THREE.Group();
      const boxMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(palette.boxPrimary),
        roughness: matConfig.roughness,
        metalness: matConfig.metalness,
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(palette.ribbon),
        roughness: 0.25,
        metalness: 0.55,
      });

      const baseGeo =
        shape === "round" || shape === "circular"
          ? new THREE.CylinderGeometry(w * 0.55, w * 0.55, h, 24)
          : shape === "heart"
          ? new THREE.CylinderGeometry(w * 0.58, w * 0.35, h, 6)
          : new THREE.BoxGeometry(w, h, d);
      const base = new THREE.Mesh(baseGeo, boxMat);
      giftGroup.add(base);

      if (gift.box_material === "snowflakes") {
        const flakeMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xffffff,
          emissiveIntensity: 0.35,
        });
        for (let f = 0; f < 4; f++) {
          const flake = new THREE.Mesh(
            new THREE.OctahedronGeometry(baseScale * 0.06, 0),
            flakeMat
          );
          const fa = (f / 4) * Math.PI * 2;
          flake.position.set(
            Math.cos(fa) * w * 0.52,
            0,
            Math.sin(fa) * d * 0.52
          );
          giftGroup.add(flake);
        }
      }

      // Ribbon style variation
      if (variant === 0) {
        const rib1 = new THREE.Mesh(
          new THREE.BoxGeometry(w * 1.03, h * 1.01, d * 0.18),
          ribbonMat
        );
        const rib2 = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.18, h * 1.01, d * 1.03),
          ribbonMat
        );
        giftGroup.add(rib1, rib2);
      } else if (variant === 1) {
        // Wide single band
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(w * 1.03, h * 1.01, d * 0.28),
          ribbonMat
        );
        giftGroup.add(rib);
      } else {
        // Double thin stripes
        const ribA = new THREE.Mesh(
          new THREE.BoxGeometry(w * 1.03, h * 1.01, d * 0.1),
          ribbonMat
        );
        ribA.position.z = d * 0.18;
        const ribB = ribA.clone();
        ribB.position.z = -d * 0.18;
        giftGroup.add(ribA, ribB);
      }

      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(w * 1.08, h * 0.2, d * 1.08),
        boxMat
      );
      lid.position.y = h * 0.52;
      giftGroup.add(lid);

      // Bow shape variation
      if (variant === 0) {
        const bow = new THREE.Mesh(
          new THREE.SphereGeometry(baseScale * 0.14, 12, 12),
          ribbonMat
        );
        bow.position.y = h * 0.66;
        giftGroup.add(bow);
      } else if (variant === 1) {
        const loop1 = new THREE.Mesh(
          new THREE.TorusGeometry(baseScale * 0.1, 0.025, 8, 16),
          ribbonMat
        );
        loop1.position.set(-baseScale * 0.08, h * 0.68, 0);
        loop1.rotation.y = Math.PI / 4;
        const loop2 = loop1.clone();
        loop2.position.x = baseScale * 0.08;
        loop2.rotation.y = -Math.PI / 4;
        giftGroup.add(loop1, loop2);
      } else {
        const knot = new THREE.Mesh(
          new THREE.OctahedronGeometry(baseScale * 0.13, 0),
          ribbonMat
        );
        knot.position.y = h * 0.67;
        giftGroup.add(knot);
      }

      const perRing = 10;
      const stackLevel = Math.floor(idx / perRing);
      const slot = idx % perRing;
      const angle = (slot / perRing) * Math.PI * 2 + stackLevel * 0.32;
      const ringRadius = stackLevel % 2 === 0 ? 1.95 : 2.22;

      giftGroup.position.set(
        Math.cos(angle) * ringRadius,
        0.16 + h * 0.5 + stackLevel * 0.36,
        Math.sin(angle) * ringRadius
      );
      giftGroup.rotation.y = -angle;

      giftGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          giftMeshes.push(child);
          giftMap.set(child, gift);
        }
      });

      turntableGroup.add(giftGroup);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerDown = (e: PointerEvent) => {
      if (!onGiftClickRef.current || giftMeshes.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(giftMeshes, false);
      if (hits.length > 0) {
        const hitGift = giftMap.get(hits[0].object);
        if (hitGift) {
          onGiftClickRef.current(hitGift);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        turntableGroup.rotation.y = elapsed * 0.38;
        star.rotation.y = elapsed * 1.1;
        lightMeshes.forEach((m, idx) => {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 0.75 + Math.sin(elapsed * 3.2 + idx) * 0.55;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [gifts]);

  return (
    <div
      ref={containerRef}
      className={`h-[390px] w-full cursor-pointer sm:h-[450px] ${className}`}
      aria-label="Motorized 3D Rotating Christmas Tree and Gift Stand"
    />
  );
}
