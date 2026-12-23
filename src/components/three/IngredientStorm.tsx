"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { BEERS, Beer } from "@/data/beers";
import { createIngredientGroup, getIngredientSingleGeoAndMat } from "@/lib/ingredients";
import { clamp01, damp, easeOutBack, lerp, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";

interface GarnishSlot {
  x: number;
  y: number;
  z: number;
  size: number;
  delay: number;
  phase: number;
  isCharacter?: boolean;
  kindIdx: number; // 0 = primary, 1 = secondary, 2 = leaf
}

const DESKTOP_SLOTS: GarnishSlot[] = [
  // 2 large fruit slots (left-high, right-low character)
  { x: -1.15, y: 0.45, z: 0.35, size: 0.85, delay: 0.05, phase: 0.2, kindIdx: 0 },
  { x: 1.15, y: -0.35, z: 0.55, size: 0.92, delay: 0.14, phase: 1.7, isCharacter: true, kindIdx: 0 },
  // 3 small secondary slots
  { x: -1.55, y: -0.25, z: -0.4, size: 0.45, delay: 0.22, phase: 2.5, kindIdx: 1 },
  { x: 0.72, y: 0.78, z: -0.3, size: 0.42, delay: 0.28, phase: 3.8, kindIdx: 1 },
  { x: 1.62, y: 0.22, z: -0.5, size: 0.4, delay: 0.34, phase: 4.9, kindIdx: 1 },
  // 4 leaves
  { x: -0.78, y: -0.72, z: 0.4, size: 0.62, delay: 0.18, phase: 1.1, kindIdx: 2 },
  { x: 0.62, y: -0.78, z: 0.3, size: 0.78, delay: 0.26, phase: 2.9, kindIdx: 2 },
  { x: -1.4, y: 0.85, z: -0.2, size: 0.5, delay: 0.36, phase: 4.2, kindIdx: 2 },
  { x: 1.45, y: -0.82, z: -0.3, size: 0.55, delay: 0.42, phase: 5.4, kindIdx: 2 },
];

const MOBILE_SLOTS = DESKTOP_SLOTS.slice(0, 6).map((s) => ({
  ...s,
  x: s.x * 0.68,
  y: s.y * 0.68,
  size: s.size * 0.75,
}));

function buildCharacterFace(): THREE.Group {
  const face = new THREE.Group();
  const whiteMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const blackMat = new THREE.MeshBasicMaterial({ color: "#16120e" });
  const pinkMat = new THREE.MeshBasicMaterial({ color: "#ff728a" });
  const blushMat = new THREE.MeshBasicMaterial({
    color: "#ff5c7c",
    transparent: true,
    opacity: 0.55,
  });

  const eyeGeo = new THREE.CircleGeometry(0.085, 20);
  const pupilGeo = new THREE.CircleGeometry(0.042, 16);
  const glintGeo = new THREE.CircleGeometry(0.016, 12);

  // Left eye
  const lEye = new THREE.Mesh(eyeGeo, whiteMat);
  lEye.position.set(-0.095, 0.05, 0.28);
  const lPupil = new THREE.Mesh(pupilGeo, blackMat);
  lPupil.position.set(-0.095, 0.05, 0.285);
  lPupil.name = "lPupil";
  const lGlint = new THREE.Mesh(glintGeo, whiteMat);
  lGlint.position.set(-0.08, 0.068, 0.29);

  // Right eye
  const rEye = new THREE.Mesh(eyeGeo, whiteMat);
  rEye.position.set(0.095, 0.05, 0.28);
  const rPupil = new THREE.Mesh(pupilGeo, blackMat);
  rPupil.position.set(0.095, 0.05, 0.285);
  rPupil.name = "rPupil";
  const rGlint = new THREE.Mesh(glintGeo, whiteMat);
  rGlint.position.set(0.11, 0.068, 0.29);

  // Cheeks
  const cheekGeo = new THREE.CircleGeometry(0.048, 16);
  const lCheek = new THREE.Mesh(cheekGeo, blushMat);
  lCheek.position.set(-0.15, -0.04, 0.28);
  const rCheek = new THREE.Mesh(cheekGeo, blushMat);
  rCheek.position.set(0.15, -0.04, 0.28);

  // Smile + tongue
  const mouthGeo = new THREE.CircleGeometry(0.075, 18, Math.PI, Math.PI);
  const mouth = new THREE.Mesh(mouthGeo, blackMat);
  mouth.position.set(0, -0.03, 0.282);
  mouth.name = "mouth";

  const tongueGeo = new THREE.CircleGeometry(0.04, 14, Math.PI, Math.PI);
  const tongue = new THREE.Mesh(tongueGeo, pinkMat);
  tongue.position.set(0, -0.055, 0.286);

  face.add(lEye, lPupil, lGlint, rEye, rPupil, rGlint, lCheek, rCheek, mouth, tongue);
  return face;
}

function HeroBeerGarnish({
  beer,
  index,
  isMobile,
}: {
  beer: Beer;
  index: number;
  isMobile: boolean;
}) {
  const active = useStore((s) => s.active);
  const dir = useStore((s) => s.dir);
  const entered = useStore((s) => s.entered);
  const { viewport } = useThree();

  const slots = isMobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const rootRef = useRef<THREE.Group>(null);
  const pieceRefs = useRef<Array<THREE.Group | null>>([]);
  const faceRef = useRef<THREE.Group | null>(null);
  const breathRef = useRef<THREE.Points>(null);

  const stateRef = useRef({
    wasActive: index === 0,
    arriveTime: 0,
    leaveTime: -1,
    leaveDir: 1,
    arriveDir: 1,
    nextBlink: 2.5,
    lastBreath: 1.6,
  });

  const pieces = useMemo(() => {
    return slots.map((slot) => {
      const kind =
        slot.kindIdx === 0
          ? beer.ingredients[0].kind
          : slot.kindIdx === 1
          ? beer.ingredients[1].kind
          : "leaf";
      const color =
        slot.kindIdx === 0
          ? beer.ingredients[0].color
          : slot.kindIdx === 1
          ? beer.ingredients[1].color
          : undefined;
      return createIngredientGroup(kind, color);
    });
  }, [beer, slots]);

  const face = useMemo(() => buildCharacterFace(), []);

  // Breath particles
  const breathData = useMemo(() => {
    const count = 26;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -0.15 - Math.random() * 1.4;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.35;
      pos[i * 3 + 2] = 0.25 + Math.random() * 0.25;
    }
    const color =
      beer.breath === "fire"
        ? "#ff6d1f"
        : beer.breath === "frost"
        ? "#9ee7ff"
        : beer.breath === "steam"
        ? "#f5d48a"
        : beer.breath === "sparkle"
        ? "#ffe652"
        : beer.breath === "juice"
        ? "#ff9b38"
        : "#ff5ca8";
    return { count, pos, color };
  }, [beer.breath]);

  useEffect(() => {
    const isNow = active === index;
    const s = stateRef.current;
    if (isNow && !s.wasActive) {
      s.arriveTime = performance.now() / 1000;
      s.arriveDir = dir;
      s.leaveTime = -1;
      s.wasActive = true;
    } else if (!isNow && s.wasActive) {
      s.leaveTime = performance.now() / 1000;
      s.leaveDir = -dir;
      s.wasActive = false;
    }
  }, [active, index, dir]);

  useFrame((clockState) => {
    const grp = rootRef.current;
    if (!grp) return;

    const now = performance.now() / 1000;
    const t = clockState.clock.elapsedTime;
    const s = stateRef.current;

    const heroPresence = clamp01(1 - RIG.story * 1.6) * clamp01(RIG.intro * 1.4);
    const isVisible =
      entered &&
      heroPresence > 0.01 &&
      (active === index || (s.leaveTime > 0 && now - s.leaveTime < 1.3));

    grp.visible = isVisible;
    if (!isVisible) return;

    const canScale = (RIG.pose.s * viewport.height) / 2.65;
    const spread = 1 + 1.4 * RIG.story;

    slots.forEach((slot, i) => {
      const mesh = pieceRefs.current[i];
      if (!mesh) return;

      let ox = slot.x * canScale * spread;
      let oy = slot.y * canScale * spread;
      let oz = slot.z * canScale;
      let sc = slot.size * canScale * 0.72 * heroPresence;
      let spin = 0;

      if (active === index) {
        const age = Math.max(0, now - s.arriveTime);
        const p = s.arriveTime > 0 ? clamp01((age - 0.15 - slot.delay * 0.7) / 0.85) : 1;
        sc *= easeOutBack(p);
        ox += s.arriveDir * lerp(2.0 * canScale, 0, 1 - Math.pow(1 - p, 3));
        spin += 4 * (1 - p);
      } else if (s.leaveTime > 0) {
        const q = clamp01((now - s.leaveTime) / 0.75);
        const q2 = q * q;
        ox += s.leaveDir * 2.5 * canScale * q2;
        oy += 1.2 * canScale * q2;
        spin += q * 6;
        sc *= Math.max(0, 1 - 0.75 * q);
      }

      oy += Math.sin(t * 1.5 + slot.phase) * 0.05;
      ox += RIG.pointerX * 0.15 * (slot.z + 0.6);
      oy += RIG.pointerY * 0.12 * (slot.z + 0.6);

      mesh.position.set(ox, oy, oz);
      mesh.scale.setScalar(Math.max(0.001, sc));
      mesh.rotation.set(
        Math.sin(t * 0.5 + slot.phase) * 0.25,
        t * 0.35 + slot.phase + spin,
        Math.cos(t * 0.4 + slot.phase) * 0.2
      );

      if (slot.isCharacter && faceRef.current) {
        faceRef.current.position.set(ox, oy, oz + sc * 0.05);
        faceRef.current.scale.setScalar(Math.max(0.001, sc * 1.15));
        const lPupil = faceRef.current.getObjectByName("lPupil");
        const rPupil = faceRef.current.getObjectByName("rPupil");
        if (lPupil && rPupil) {
          lPupil.position.x = -0.095 + RIG.pointerX * 0.022;
          lPupil.position.y = 0.05 + RIG.pointerY * 0.022;
          rPupil.position.x = 0.095 + RIG.pointerX * 0.022;
          rPupil.position.y = 0.05 + RIG.pointerY * 0.022;
        }
        // Blink
        if (t > s.nextBlink && t < s.nextBlink + 0.14) {
          faceRef.current.scale.y = Math.max(0.001, sc * 0.18);
        } else if (t >= s.nextBlink + 0.14) {
          s.nextBlink = t + 2.2 + Math.random() * 2.6;
        }

        // Breath burst
        if (breathRef.current) {
          const cycle = (t - 1.6) % 9.0;
          const breathing = cycle > 0 && cycle < 1.2 && active === index;
          breathRef.current.visible = breathing;
          if (breathing) {
            breathRef.current.position.set(ox, oy, oz + 0.35);
            const bp = cycle / 1.2;
            breathRef.current.scale.setScalar(0.4 + bp * 1.4);
            (breathRef.current.material as THREE.PointsMaterial).opacity =
              Math.sin(bp * Math.PI) * 0.88;
          }
        }
      }
    });
  });

  return (
    <group ref={rootRef} visible={false}>
      {pieces.map((obj, idx) => (
        <primitive
          key={idx}
          object={obj}
          ref={(el: THREE.Group | null) => {
            pieceRefs.current[idx] = el;
          }}
        />
      ))}
      <primitive object={face} ref={faceRef} />
      <points ref={breathRef} visible={false} renderOrder={15}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[breathData.pos, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={breathData.color}
          size={0.14}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function BeerStormGroup({
  beer,
  isActive,
  isMobile,
}: {
  beer: Beer;
  isActive: boolean;
  isMobile: boolean;
}) {
  const orbitCount = isMobile ? 4 : 5;
  const stormCount = isMobile ? 5 : 10;
  const total = orbitCount + stormCount;

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const windRef = useRef(1);
  const phaseRef = useRef(0);

  const { geometry, material } = useMemo(
    () => getIngredientSingleGeoAndMat(beer.ingredients[0].kind),
    [beer]
  );

  const seeds = useMemo(() => {
    return Array.from({ length: total }, (_, i) => ({
      angle0: (i / total) * Math.PI * 2,
      speed: 0.7 + ((i * 37) % 10) * 0.08,
      r: 0.45 + ((i * 53) % 10) * 0.06,
      h: ((i * 19) % 10) * 0.14 - 0.7,
      y0: ((i * 41) % 20) * 0.1 - 1.0,
      rise: 0.35 + ((i * 23) % 10) * 0.06,
      delay: (i % orbitCount) * 0.09,
      scaleVar: 0.75 + ((i * 29) % 10) * 0.05,
    }));
  }, [total, orbitCount]);

  useFrame((state, dt) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const show = isActive && RIG.burst > 0.01;
    mesh.visible = show;
    if (!show) return;

    const targetWind = 1 + Math.min(2.6, Math.abs(RIG.vel) / 650);
    windRef.current = damp(
      windRef.current,
      targetWind,
      targetWind > windRef.current ? 5 : 1.4,
      dt
    );
    phaseRef.current += windRef.current * dt;

    const canScale = (RIG.pose.s * viewport.height) / 2.65;
    const cx = RIG.pose.x * viewport.width;
    const cy = RIG.pose.y * viewport.height;
    const halfW = viewport.width * 0.5;
    const halfH = viewport.height * 0.5;

    for (let i = 0; i < total; i++) {
      const sd = seeds[i];
      if (i < orbitCount) {
        const appear = easeOutBack(clamp01(RIG.burst * 1.5 - sd.delay));
        const ang = sd.angle0 + RIG.orbit * sd.speed * 1.4 * Math.PI + phaseRef.current;
        const rad = (0.55 + sd.r * 0.5) * canScale * (0.3 + 0.7 * appear);
        dummy.position.set(
          cx + Math.cos(ang) * rad,
          cy + sd.h * canScale,
          Math.sin(ang) * rad
        );
        dummy.scale.setScalar(0.55 * sd.scaleVar * appear * canScale);
      } else {
        const rad = 0.55 + halfW * 1.05 * sd.r;
        const ang = sd.angle0 + phaseRef.current * 0.6;
        const span = halfH * 2.3;
        const rawY = (sd.y0 + phaseRef.current * sd.rise) % 2.3;
        const wrappedY = ((rawY + 2.3) % 2.3) - 1.15;
        const edgeShrink = 1 - Math.pow(Math.abs(wrappedY) / 1.15, 4);
        dummy.position.set(
          Math.cos(ang) * rad,
          wrappedY * (span * 0.5),
          Math.max(-4.2, Math.min(2.8, Math.sin(ang) * rad * 0.5))
        );
        dummy.scale.setScalar(0.65 * sd.scaleVar * RIG.burst * Math.max(0.01, edgeShrink));
      }

      dummy.rotation.set(
        state.clock.elapsedTime * sd.speed + sd.angle0,
        state.clock.elapsedTime * 0.9 * sd.speed,
        sd.h
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, total]}
      visible={false}
      frustumCulled={false}
    />
  );
}

export function IngredientStorm({ isMobile }: { isMobile: boolean }) {
  const active = useStore((s) => s.active);

  return (
    <>
      {BEERS.map((beer, i) => (
        <React.Fragment key={beer.id}>
          <HeroBeerGarnish beer={beer} index={i} isMobile={isMobile} />
          <BeerStormGroup
            beer={beer}
            isActive={active === i}
            isMobile={isMobile}
          />
        </React.Fragment>
      ))}
    </>
  );
}
