"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { BEERS, Beer } from "@/data/beers";
import {
  CAN_HEIGHT,
  CanMeshesGeo,
  getBrushedRoughnessTexture,
  getCanGeometries,
  loadUploadedCanGeometries,
} from "@/lib/canGeometry";
import { CondensationMaps, generateCondensationMaps } from "@/lib/condensation";
import { paintBeerLabel, PaintedLabel } from "@/lib/labelPainter";
import {
  CanPose,
  clamp,
  clamp01,
  damp,
  easeOutBack,
  isMobileViewport,
  lerp,
  RIG,
  VIEW,
} from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { DiveBubbles, DiveSheet } from "./DiveSheet";
import { IngredientStorm } from "./IngredientStorm";
import { PourSystem } from "./PourSystem";

interface CanSliderState {
  off: number;
  side: number;
  targetOff: number;
  delay: number;
  speed: number;
  openSpin: number;
}

function makeRadialShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(22,18,14,0.34)");
  g.addColorStop(0.55, "rgba(22,18,14,0.12)");
  g.addColorStop(1, "rgba(22,18,14,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

function CanUnit({
  beer,
  index,
  geos,
  painted,
  condensation,
  sliderState,
}: {
  beer: Beer;
  index: number;
  geos: CanMeshesGeo;
  painted: PaintedLabel | null;
  condensation: CondensationMaps | null;
  sliderState: React.MutableRefObject<CanSliderState[]>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const labelMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const { viewport } = useThree();

  const active = useStore((s) => s.active);
  const hoveredCard = useStore((s) => s.hoveredCard);
  const openCard = useStore((s) => s.openCard);

  const brushTex = useMemo(() => getBrushedRoughnessTexture(), []);
  const shadowTex = useMemo(() => makeRadialShadowTexture(), []);

  const poseRef = useRef<CanPose>({ ...RIG.pose });
  const prevOpenRef = useRef(false);

  const shaderUniforms = useMemo(
    () => ({
      uSpot: { value: 0 },
      uLitRow: { value: 0.5 },
      uFrost: { value: 0 },
      uCondData: { value: null as THREE.Texture | null },
      uCondMist: { value: null as THREE.Texture | null },
    }),
    []
  );

  useEffect(() => {
    if (painted?.texture && labelMatRef.current) {
      labelMatRef.current.map = painted.texture;
      labelMatRef.current.needsUpdate = true;
    }
  }, [painted]);

  useEffect(() => {
    if (condensation) {
      shaderUniforms.uCondData.value = condensation.dataMap;
      shaderUniforms.uCondMist.value = condensation.mistMap;
    }
  }, [condensation, shaderUniforms]);

  const onBeforeCompileLabel = useMemo(() => {
    return (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uSpot = shaderUniforms.uSpot;
      shader.uniforms.uLitRow = shaderUniforms.uLitRow;
      shader.uniforms.uFrost = shaderUniforms.uFrost;
      shader.uniforms.uCondData = shaderUniforms.uCondData;
      shader.uniforms.uCondMist = shaderUniforms.uCondMist;

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uSpot;
          uniform float uLitRow;
          uniform float uFrost;
          uniform sampler2D uCondData;
          uniform sampler2D uCondMist;`
        )
        .replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
            vec2 sampleUv = vMapUv;
            if (uFrost > 0.01) {
              vec4 cData = texture2D(uCondData, vMapUv);
              vec2 refr = (cData.rg - 0.5) * 0.045 * uFrost;
              sampleUv += refr;
            }
            vec4 sampledDiffuseColor = texture2D( map, sampleUv );
            if (uFrost > 0.01) {
              vec4 cData = texture2D(uCondData, vMapUv);
              float mistV = texture2D(uCondMist, vMapUv).r;
              float beadCov = cData.b;
              // Wet print deepens under beads
              sampledDiffuseColor.rgb *= mix(1.0, 0.78, beadCov * uFrost);
              // Mist pales print
              sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.86, 0.92, 0.98), mistV * 0.42 * uFrost);
            }
            if (uSpot > 0.01) {
              float dRow = abs(vMapUv.y - uLitRow);
              float band = exp(- (dRow * dRow) / (2.0 * 0.028 * 0.028));
              float spill = exp(- (dRow * dRow) / (2.0 * 0.14 * 0.14)) * 0.22;
              float mult = mix(1.0, 0.12 + band * 1.45 + spill, uSpot);
              sampledDiffuseColor.rgb *= mult;
            }
            diffuseColor *= sampledDiffuseColor;
          #endif`
        );
    };
  }, [shaderUniforms]);

  useFrame((state, dt) => {
    const grp = groupRef.current;
    if (!grp) return;

    const t = state.clock.elapsedTime;
    const isAct = active === index;

    // Update slider off state
    const st = sliderState.current[index];
    if (st) {
      if (st.delay > 0) {
        st.delay = Math.max(0, st.delay - dt);
      } else {
        st.off = damp(st.off, st.targetOff, st.speed, dt);
      }
      if (openCard === index && !prevOpenRef.current) {
        st.openSpin = Math.PI * 2;
      }
      prevOpenRef.current = openCard === index;
      st.openSpin = damp(st.openSpin, 0, 3.2, dt);
    }

    const off = st ? st.off : isAct ? 0 : 1;
    const side = st ? st.side : 1;

    // Hero pose
    const baseHero = RIG.pose;
    const heroPose: CanPose = {
      x: (isAct ? baseHero.x : 0) + side * off * 0.22,
      y:
        (isAct ? baseHero.y : 0.02) -
        off * 1.15 +
        Math.sin(0.9 * t + index) * 0.01 +
        (1 - clamp01(RIG.intro)) * 0.95,
      s: isAct ? baseHero.s : 0.52,
      rx: 0.05 + off * 0.35,
      ry: Math.sin(0.6 * t + index) * 0.32 + side * off * 1.3 * Math.PI,
      rz: -0.16 + side * off * 0.85,
    };

    // Story pose
    const storyPose: CanPose = isAct
      ? { ...RIG.pose }
      : {
          ...heroPose,
          y: heroPose.y - RIG.story * 1.4,
        };

    // Range pose
    const box = RIG.cardBoxes[index];
    const rangePose: CanPose = box
      ? {
          x: box.x,
          y: box.y + (VIEW.y - RIG.rangeTop) / Math.max(1, VIEW.height),
          s: box.s,
          rx: 0.04,
          ry:
            (hoveredCard === index ? Math.sin(2.4 * t) * 0.25 : 0) +
            (st ? st.openSpin : 0),
          rz: 0,
        }
      : { ...storyPose };

    if (hoveredCard === index && RIG.range > 0.5) {
      rangePose.y += 0.025;
      rangePose.s *= 1.06;
    }

    const storyEase = clamp01(RIG.story);
    const rangeEase = isAct
      ? clamp01(RIG.range * 1.4)
      : clamp01(RIG.range * 1.8 - 0.1 - 0.06 * index);

    const target: CanPose = {
      x: lerp(heroPose.x, storyPose.x, storyEase),
      y: lerp(heroPose.y, storyPose.y, storyEase),
      s: lerp(heroPose.s, storyPose.s, storyEase),
      rx: lerp(heroPose.rx, storyPose.rx, storyEase),
      ry: lerp(heroPose.ry, storyPose.ry, storyEase),
      rz: lerp(heroPose.rz, storyPose.rz, storyEase),
    };

    if (rangeEase > 0.001 && box) {
      target.x = lerp(target.x, rangePose.x, rangeEase);
      target.y = lerp(target.y, rangePose.y, rangeEase);
      target.s = lerp(target.s, rangePose.s, rangeEase);
      target.rx = lerp(target.rx, rangePose.rx, rangeEase);
      target.ry = lerp(target.ry, rangePose.ry, rangeEase);
      target.rz = lerp(target.rz, rangePose.rz, rangeEase);
    }

    // Read-the-can vertical lock
    if (isAct && RIG.spot > 0.01 && painted) {
      const r = Math.min(1, RIG.read / 0.9);
      const { top, descTop, descBottom, end } = painted.lineRows;
      const litRow =
        r < 0.1
          ? lerp(top, descTop, r / 0.1)
          : r < 0.86
          ? lerp(descTop, descBottom, (r - 0.1) / 0.76)
          : lerp(descBottom, end, (r - 0.86) / 0.14);
      RIG.litRow = litRow;
      const labelSpan = 0.93;
      const labelOffset = (litRow - 0.5) * labelSpan * target.s;
      target.y = lerp(target.y, RIG.readY - labelOffset, RIG.spot);
    }

    // Pour lock: lip over rim with comfortable distance from glass
    if (isAct && RIG.lock > 0.01) {
      const targetX = RIG.gx - 0.25;
      const targetY = RIG.gy + RIG.gs * 0.72;
      target.x = lerp(target.x, targetX, RIG.lock);
      target.y = lerp(target.y, targetY, RIG.lock);
    }

    // Velocity lean & pointer parallax
    const lean =
      clamp(RIG.vel * 0.00032, -0.55, 0.55) *
      (1 - RIG.lock) *
      (1 - 0.8 * RIG.spot) *
      (1 - RIG.range);
    target.ry += lean;
    target.rx += lean * 0.22;
    target.rz -= lean * 0.14;

    const pWeight = (1 - 0.7 * RIG.story) * (1 - RIG.range) * (1 - RIG.lock);
    target.x += RIG.pointerX * 0.02 * pWeight;
    target.y += RIG.pointerY * 0.015 * pWeight;
    target.ry += RIG.pointerX * 0.22 * pWeight;
    target.rx -= RIG.pointerY * 0.08 * pWeight;

    const vis = isAct
      ? clamp01((1 - off) * 25)
      : Math.max(clamp01((1 - off) * 25) * (1 - RIG.story), rangeEase);

    grp.visible = vis > 0.015;
    if (!grp.visible) {
      poseRef.current = { ...target };
      return;
    }

    // Damp toward target
    const cur = poseRef.current;
    if (vis < 0.04) {
      poseRef.current = { ...target };
    } else {
      cur.x = damp(cur.x, target.x, 7, dt);
      cur.y = damp(cur.y, target.y, 7, dt);
      cur.s = damp(cur.s, target.s, 7, dt);
      cur.rx = damp(cur.rx, target.rx, 7, dt);
      cur.ry = damp(cur.ry, target.ry, 7, dt);
      cur.rz = damp(cur.rz, target.rz, 7, dt);
    }

    const worldW = viewport.width;
    const worldH = viewport.height;
    grp.position.set(cur.x * worldW, cur.y * worldH, isAct ? 0 : -0.1);
    const sc = (cur.s * worldH) / CAN_HEIGHT;
    grp.scale.setScalar(Math.max(0.001, sc));
    grp.rotation.set(cur.rx, cur.ry, cur.rz);

    if (isAct) {
      RIG.activeCanWorldPos.x = grp.position.x;
      RIG.activeCanWorldPos.y = grp.position.y;
      RIG.activeCanWorldPos.z = grp.position.z;
      RIG.activeCanWorldRot.x = cur.rx;
      RIG.activeCanWorldRot.y = cur.ry;
      RIG.activeCanWorldRot.z = cur.rz;
      RIG.activeCanScale = sc;
    }

    // Update shader uniforms
    shaderUniforms.uSpot.value = isAct ? RIG.spot : 0;
    shaderUniforms.uLitRow.value = RIG.litRow;
    shaderUniforms.uFrost.value = isAct ? RIG.frost : 0;

    if (shadowRef.current) {
      const shVis = (1 - RIG.story) * (1 - off) * 0.85;
      shadowRef.current.visible = shVis > 0.02;
      shadowRef.current.position.set(
        cur.x * worldW,
        cur.y * worldH - (cur.s * worldH) * 0.56,
        -0.5
      );
      shadowRef.current.scale.set(sc * 1.4, sc * 0.36, 1);
      (shadowRef.current.material as THREE.MeshBasicMaterial).opacity = shVis;
    }
  });

  return (
    <>
      <group ref={groupRef} visible={false}>
        <mesh geometry={geos.label} renderOrder={5}>
          <meshPhysicalMaterial
            ref={labelMatRef}
            map={painted?.texture ?? null}
            roughnessMap={brushTex}
            metalness={0.15}
            roughness={0.26}
            clearcoat={1}
            clearcoatRoughness={0.04}
            onBeforeCompile={onBeforeCompileLabel}
          />
        </mesh>
        {geos.shoulder.attributes.position && (
          <mesh geometry={geos.shoulder} renderOrder={5}>
            <meshStandardMaterial
              color={beer.colors.lid}
              metalness={1}
              roughness={0.2}
            />
          </mesh>
        )}
        <mesh geometry={geos.metal} renderOrder={5}>
          <meshStandardMaterial
            color={beer.colors.lid}
            metalness={0.96}
            roughness={0.16}
          />
        </mesh>
      </group>
      <mesh ref={shadowRef} visible={false} renderOrder={2}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function SceneRigContent({ isMobile }: { isMobile: boolean }) {
  const active = useStore((s) => s.active);
  const dir = useStore((s) => s.dir);
  const setReady = useStore((s) => s.setReady);

  const [labels, setLabels] = useState<Array<PaintedLabel | null>>(() =>
    BEERS.map(() => null)
  );
  const [condensation, setCondensation] = useState<CondensationMaps | null>(null);
  const geos = useMemo(() => getCanGeometries(), []);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimLRef = useRef<THREE.SpotLight>(null);
  const rimRRef = useRef<THREE.SpotLight>(null);
  const { scene } = useThree();

  const sliderState = useRef<CanSliderState[]>(
    BEERS.map((_, i) => ({
      off: i === 0 ? 0 : 1,
      side: 1,
      targetOff: i === 0 ? 0 : 1,
      delay: 0,
      speed: 7,
      openSpin: 0,
    }))
  );
  const prevActiveRef = useRef(0);

  // Paint one label per animation frame
  useEffect(() => {
    let cancelled = false;
    let idx = 0;

    const paintNext = () => {
      if (cancelled || idx >= BEERS.length) return;
      const curIdx = idx++;
      const painted = paintBeerLabel(BEERS[curIdx], isMobile);
      setLabels((prev) => {
        const next = [...prev];
        next[curIdx] = painted;
        return next;
      });
      if (idx < BEERS.length) {
        requestAnimationFrame(paintNext);
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) requestAnimationFrame(paintNext);
      });
    } else {
      requestAnimationFrame(paintNext);
    }

    generateCondensationMaps(isMobile).then((maps) => {
      if (!cancelled) setCondensation(maps);
    });

    const fallbackTimer = setTimeout(() => {
      if (!cancelled) setReady(true);
    }, 2400);

    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
    };
  }, [isMobile, setReady]);

  useEffect(() => {
    if (labels.every(Boolean) && condensation) {
      setReady(true);
    }
  }, [labels, condensation, setReady]);

  // Handle active beer switches
  useEffect(() => {
    const prev = prevActiveRef.current;
    if (prev === active) return;
    prevActiveRef.current = active;

    const oldSt = sliderState.current[prev];
    if (oldSt) {
      oldSt.side = -dir;
      oldSt.targetOff = 1;
      oldSt.delay = 0;
      oldSt.speed = 6.5;
    }
    const newSt = sliderState.current[active];
    if (newSt) {
      newSt.side = dir;
      if (newSt.off > 0.75) newSt.off = 1;
      newSt.targetOff = 0;
      newSt.delay = 0.25;
      newSt.speed = 5.2;
    }
  }, [active, dir]);

  // Dynamic lights for Read-the-Can spotlight section
  useFrame(() => {
    const s = RIG.spot;
    if (ambientRef.current) ambientRef.current.intensity = 0.5 * (1 - 0.85 * s);
    if (keyRef.current) keyRef.current.intensity = 1.6 * (1 - 0.9 * s);
    if (fillRef.current) fillRef.current.intensity = 0.95 * (1 - 0.92 * s);
    if (rimLRef.current) rimLRef.current.intensity = 5.5 * s;
    if (rimRRef.current) rimRRef.current.intensity = 3.6 * s;
    scene.environmentIntensity = 1 - 0.8 * s;
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.5} />
      <directionalLight
        ref={keyRef}
        position={[4, 6, 6]}
        intensity={1.6}
        color="#fff6e8"
      />
      <directionalLight
        ref={fillRef}
        position={[-6, 2, 3]}
        intensity={0.95}
        color="#dce9ff"
      />
      <spotLight
        ref={rimLRef}
        position={[-4.5, 1.5, -2]}
        intensity={0}
        color="#ff7a2f"
        angle={0.8}
        penumbra={0.8}
      />
      <spotLight
        ref={rimRRef}
        position={[4.5, -0.5, -2]}
        intensity={0}
        color="#ff9142"
        angle={0.8}
        penumbra={0.8}
      />

      <Environment resolution={512}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fffaf0"
          scale={[10, 4, 1]}
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffffff"
          scale={[1.5, 12, 1]}
          position={[-6, 0, 2]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#fff2dc"
          scale={[1.5, 12, 1]}
          position={[6, 0, 2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#ffe9cc"
          scale={[8, 6, 1]}
          position={[0, 0, 7]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#ffdfb8"
          scale={[10, 10, 1]}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#ffffff"
          scale={4}
          position={[0, 3, -5]}
        />
      </Environment>

      <DiveSheet isFront={false} />
      {BEERS.map((beer, i) => (
        <CanUnit
          key={beer.id}
          beer={beer}
          index={i}
          geos={geos}
          painted={labels[i]}
          condensation={condensation}
          sliderState={sliderState}
        />
      ))}
      <DiveSheet isFront={true} />
      <DiveBubbles isMobile={isMobile} />
      <IngredientStorm isMobile={isMobile} />
      <PourSystem />
    </>
  );
}

export function SceneCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const [dpr, setDpr] = useState(1.5);
  const [sleeping, setSleeping] = useState(false);
  const entered = useStore((s) => s.entered);
  const flipFlops = useRef(0);

  useEffect(() => {
    const mob = isMobileViewport();
    setIsMobile(mob);
    const maxDpr = Math.min(2, window.devicePixelRatio || 1);
    setDpr(mob ? Math.min(1.6, maxDpr) : maxDpr);

    const onScrollCheck = () => {
      setSleeping(VIEW.y > RIG.rangeEnd + 0.25 * VIEW.height);
    };
    window.addEventListener("scroll", onScrollCheck, { passive: true });
    return () => window.removeEventListener("scroll", onScrollCheck);
  }, []);

  const maxDpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 2;
  const floorDpr = isMobile ? 1.25 : 1;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        pointerEvents: "none",
      }}
    >
      <Canvas
        dpr={dpr}
        frameloop={sleeping ? "never" : "always"}
        camera={{ position: [0, 0, 10], fov: 30, near: 0.1, far: 100 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{ background: "transparent", pointerEvents: "none" }}
      >
        {entered && (
          <PerformanceMonitor
            onChange={({ factor }) => {
              if (flipFlops.current >= 3) return;
              flipFlops.current++;
              const next = Math.round(lerp(floorDpr, maxDpr, factor) * 4) / 4;
              setDpr(next);
            }}
          />
        )}
        <SceneRigContent isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
