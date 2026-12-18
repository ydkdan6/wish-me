"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GiftColor, GiftSize } from "@/lib/types";
import { getGiftColorConfig } from "@/lib/constants";

interface Rotating3DGiftBoxProps {
  size?: GiftSize;
  color?: GiftColor;
  isLocked?: boolean;
  isOpened?: boolean;
  className?: string;
}

const SIZE_PX: Record<GiftSize, number> = {
  small: 76,
  medium: 96,
  large: 118,
};

export function Rotating3DGiftBox({
  size = "medium",
  color = "red",
  isOpened = false,
  className = "",
}: Rotating3DGiftBoxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const px = SIZE_PX[size];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = getGiftColorConfig(color);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(1.9, 1.65, 2.3);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(px, px);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff2d6, 2.0);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9ae59, 0.65);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    const boxMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.boxPrimary),
      roughness: 0.35,
      metalness: 0.15,
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.ribbon),
      roughness: 0.25,
      metalness: 0.55,
    });

    // Main 3D Box
    const baseGeo = new THREE.BoxGeometry(1, 0.82, 1);
    const baseMesh = new THREE.Mesh(baseGeo, boxMat);
    giftGroup.add(baseMesh);

    // 3D Ribbons on Base
    const ribbon1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.03, 0.83, 0.18),
      ribbonMat
    );
    const ribbon2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.83, 1.03),
      ribbonMat
    );
    giftGroup.add(ribbon1, ribbon2);

    // 3D Lid Group
    const lidGroup = new THREE.Group();
    lidGroup.position.y = isOpened ? 0.58 : 0.45;
    if (isOpened) {
      lidGroup.rotation.z = -0.25;
      lidGroup.position.x = -0.15;
    }

    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 1.1),
      boxMat
    );
    const lidRibbon1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.21, 0.19),
      ribbonMat
    );
    const lidRibbon2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.21, 1.12),
      ribbonMat
    );
    lidGroup.add(lidMesh, lidRibbon1, lidRibbon2);

    // 3D Bow Loops on top of lid
    const bowGeo = new THREE.TorusGeometry(0.16, 0.055, 12, 24);
    const bow1 = new THREE.Mesh(bowGeo, ribbonMat);
    bow1.position.set(-0.14, 0.18, 0);
    bow1.rotation.y = Math.PI / 4;
    bow1.rotation.x = Math.PI / 3;

    const bow2 = new THREE.Mesh(bowGeo, ribbonMat);
    bow2.position.set(0.14, 0.18, 0);
    bow2.rotation.y = -Math.PI / 4;
    bow2.rotation.x = Math.PI / 3;

    const bowCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      ribbonMat
    );
    bowCenter.position.set(0, 0.16, 0);

    lidGroup.add(bow1, bow2, bowCenter);
    giftGroup.add(lidGroup);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        giftGroup.rotation.y = elapsed * 0.7;
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [color, isOpened, px]);

  return (
    <div
      ref={containerRef}
      style={{ width: px, height: px }}
      className={`inline-flex items-center justify-center ${className}`}
      aria-label={`3D ${color} ${size} gift box`}
    />
  );
}
