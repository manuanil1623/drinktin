"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { BEERS } from "@/data/beers";
import { CAN_HEIGHT, CAN_RADIUS } from "@/lib/canGeometry";
import { clamp01, damp, lerp, RIG, smoothstep } from "@/lib/rig";
import { useStore } from "@/store/useStore";

const GLASS_VERT = `
varying vec3 vNormalW;
varying vec3 vViewPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mv.xyz;
  vNormalW = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`;

const GLASS_FRAG = `
uniform float uOpacity;
uniform float uPour;
varying vec3 vNormalW;
varying vec3 vViewPos;
varying vec2 vUv;

void main() {
  if (uOpacity <= 0.01) discard;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(vViewPos);
  float fresnel = pow(1.0 - abs(dot(N, V)), 3.0);
  float rimSpec = pow(max(0.0, dot(reflect(-V, N), normalize(vec3(0.5, 0.8, 0.6)))), 24.0);
  float spec2 = pow(max(0.0, dot(reflect(-V, N), normalize(vec3(-0.7, 0.3, 0.5)))), 12.0) * 0.45;
  float alpha = clamp(0.025 + fresnel * 0.58 + (rimSpec + spec2) * 0.45, 0.0, 0.92) * uOpacity;
  vec3 col = vec3(1.0, 0.97, 0.92) * (fresnel * 0.65 + rimSpec + spec2);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const STREAM_VERT = `
uniform vec3 uLip;
uniform vec3 uHit;
uniform float uTime;
uniform float uFlow;
uniform float uFront;
uniform float uTail;
varying float vU;
varying float vDiscard;

void main() {
  // CylinderGeometry y goes -0.5..+0.5; map u=0 at lip, u=1 at hit
  float u = clamp(0.5 - position.y, 0.0, 1.0);
  vU = u;
  vDiscard = (u < uTail || u > uFront || uFlow <= 0.01) ? 1.0 : 0.0;

  vec3 d = uHit - uLip;
  vec3 posCenter = uLip + vec3(d.x * u, d.y * (u * u * 0.72 + u * 0.28), d.z * u);

  float fall = max(0.0, -d.y * u);
  float neck = pow(1.0 + fall / 0.14, -0.25);
  float ripple = 1.0 + (0.07 * sin(u * 26.0 - uTime * 14.0) + 0.03 * sin(u * 42.0 - uTime * 21.0)) * smoothstep(0.0, 0.4, u);
  float r = neck * ripple * (0.55 + 0.45 * uFlow);

  vec3 radial = vec3(position.x * r, 0.0, position.z * r);
  vec3 worldPos = posCenter + radial;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
}
`;

const STREAM_FRAG = `
uniform vec3 uColor;
uniform float uFlow;
varying float vU;
varying float vDiscard;

void main() {
  if (vDiscard > 0.5 || uFlow <= 0.01) discard;
  vec3 col = mix(uColor * 1.15, uColor * 0.85, vU);
  gl_FragColor = vec4(col, 0.88 * uFlow);
}
`;

export function PourSystem() {
  const groupRef = useRef<THREE.Group>(null);
  const glassMatRef = useRef<THREE.ShaderMaterial>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const streamMatRef = useRef<THREE.ShaderMaterial>(null);
  const poolRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];

  const { glassGeo, liquidGeo, headGeo, streamGeo } = useMemo(() => {
    // Pint glass profile (height = 1.0 unit, scaled by glassH)
    const gPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.25, 0.06),
      new THREE.Vector2(0.26, 0.28),
      new THREE.Vector2(0.32, 0.72),
      new THREE.Vector2(0.335, 0.92),
      new THREE.Vector2(0.34, 0.985),
      new THREE.Vector2(0.33, 1.0),
      new THREE.Vector2(0.315, 0.98),
      new THREE.Vector2(0.305, 0.72),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.225, 0.07),
      new THREE.Vector2(0, 0.07),
    ];
    const gGeo = new THREE.LatheGeometry(gPts, 48);

    // Liquid cylinder/lathe (unit height 0..1 inside glass)
    const lPts = [
      new THREE.Vector2(0, 0.075),
      new THREE.Vector2(0.222, 0.075),
      new THREE.Vector2(0.238, 0.28),
      new THREE.Vector2(0.302, 0.72),
      new THREE.Vector2(0.312, 0.96),
      new THREE.Vector2(0, 0.96),
    ];
    const lGeo = new THREE.LatheGeometry(lPts, 40);

    const hGeo = new THREE.CylinderGeometry(0.308, 0.3, 1, 36);
    const sGeo = new THREE.CylinderGeometry(0.072, 0.052, 1, 20, 64, false);

    return { glassGeo: gGeo, liquidGeo: lGeo, headGeo: hGeo, streamGeo: sGeo };
  }, []);

  const glassUniforms = useMemo(
    () => ({
      uOpacity: { value: 0 },
      uPour: { value: 0 },
    }),
    []
  );

  const streamUniforms = useMemo(
    () => ({
      uLip: { value: new THREE.Vector3(0, 1, 0) },
      uHit: { value: new THREE.Vector3(0, 0, 0) },
      uTime: { value: 0 },
      uFlow: { value: 0 },
      uFront: { value: 0 },
      uTail: { value: 0 },
      uColor: { value: new THREE.Color(beer.colors.liquid) },
    }),
    []
  );

  const smoothGlass = useRef(0);

  useFrame((state, dt) => {
    const grp = groupRef.current;
    if (!grp) return;

    const vis = RIG.glass * (1 - RIG.range);
    smoothGlass.current = damp(smoothGlass.current, vis, 8, dt);

    if (smoothGlass.current < 0.01) {
      grp.visible = false;
      return;
    }
    grp.visible = true;

    const worldW = viewport.width;
    const worldH = viewport.height;
    const gx = RIG.gx * worldW;
    const gy = (RIG.gy - (1 - smoothGlass.current) * 0.45) * worldH;
    const glassScale = RIG.gs * worldH;

    grp.position.set(gx, gy - glassScale * 0.5, 0);
    grp.scale.setScalar(glassScale);

    if (glassMatRef.current) {
      glassMatRef.current.uniforms.uOpacity.value = smoothGlass.current;
      glassMatRef.current.uniforms.uPour.value = RIG.pour;
    }

    const fill = smoothstep(0.12, 0.8, RIG.pour);
    const head = smoothstep(0.32, 0.96, RIG.pour) * 0.13;
    const liquidY = 0.08 + 0.77 * fill;

    if (liquidRef.current) {
      liquidRef.current.visible = fill > 0.005;
      liquidRef.current.scale.set(1, Math.max(0.01, fill), 1);
      (liquidRef.current.material as THREE.MeshStandardMaterial).color.set(
        beer.colors.liquid
      );
    }

    if (headRef.current) {
      headRef.current.visible = head > 0.004;
      headRef.current.position.set(0, liquidY + head * 0.5, 0);
      headRef.current.scale.set(
        0.78 + fill * 0.22,
        Math.max(0.005, head),
        0.78 + fill * 0.22
      );
      (headRef.current.material as THREE.MeshStandardMaterial).color.set(
        beer.colors.foam
      );
    }

    if (poolRef.current) {
      poolRef.current.scale.setScalar(0.55 + fill * 0.7);
      (poolRef.current.material as THREE.MeshBasicMaterial).color.set(
        beer.colors.liquid
      );
      (poolRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.32 * fill * smoothGlass.current;
    }

    // Stream
    if (streamMatRef.current) {
      const p = RIG.pour;
      const flowIn = smoothstep(0.06, 0.12, p);
      const flowOut = 1 - smoothstep(0.81, 0.88, p);
      const flow = clamp01(flowIn * flowOut) * RIG.lock;
      const front = smoothstep(0.075, 0.15, p);
      const tail = smoothstep(0.8, 0.86, p);

      // Compute exact can lip in world space from the active 3D can's transform
      const lipVec = new THREE.Vector3(CAN_RADIUS * 0.45, CAN_HEIGHT * 0.48, 0);
      const euler = new THREE.Euler(
        RIG.activeCanWorldRot.x,
        RIG.activeCanWorldRot.y,
        RIG.activeCanWorldRot.z
      );
      lipVec.applyEuler(euler).multiplyScalar(RIG.activeCanScale);
      lipVec.x += RIG.activeCanWorldPos.x;
      lipVec.y += RIG.activeCanWorldPos.y;
      lipVec.z += RIG.activeCanWorldPos.z;

      streamMatRef.current.uniforms.uLip.value.copy(lipVec);
      streamMatRef.current.uniforms.uHit.value.set(
        gx - 0.02 * glassScale,
        gy - glassScale * 0.5 + liquidY * glassScale,
        0
      );
      streamMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      streamMatRef.current.uniforms.uFlow.value = flow;
      streamMatRef.current.uniforms.uFront.value = front;
      streamMatRef.current.uniforms.uTail.value = tail;
      streamMatRef.current.uniforms.uColor.value.set(beer.colors.liquid);
    }
  });

  return (
    <>
      <group ref={groupRef} visible={false}>
        {/* Liquid */}
        <mesh ref={liquidRef} geometry={liquidGeo} renderOrder={4}>
          <meshStandardMaterial
            color={beer.colors.liquid}
            roughness={0.18}
            metalness={0.05}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Foam head */}
        <mesh ref={headRef} geometry={headGeo} renderOrder={5}>
          <meshStandardMaterial
            color={beer.colors.foam}
            roughness={0.85}
            metalness={0.0}
          />
        </mesh>

        {/* Glass */}
        <mesh geometry={glassGeo} renderOrder={8}>
          <shaderMaterial
            ref={glassMatRef}
            vertexShader={GLASS_VERT}
            fragmentShader={GLASS_FRAG}
            uniforms={glassUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Counter light pool */}
        <mesh
          ref={poolRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.005, 0]}
          renderOrder={2}
        >
          <circleGeometry args={[0.55, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Pour stream in world space */}
      <mesh geometry={streamGeo} frustumCulled={false} renderOrder={6}>
        <shaderMaterial
          ref={streamMatRef}
          vertexShader={STREAM_VERT}
          fragmentShader={STREAM_FRAG}
          uniforms={streamUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
