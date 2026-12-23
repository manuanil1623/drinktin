"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { BEERS } from "@/data/beers";
import { RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";

const VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = `
uniform float uDive;
uniform float uDeep;
uniform float uTime;
uniform vec3 uBeer;
uniform vec3 uDark;
uniform float uIsFront;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  if (uDive <= 0.002) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float x = p.x;
  float y = p.y;

  float level = -1.08 + 2.36 * uDive;
  float surface = level
    + 0.022 * sin(6.0 * x + uTime * 1.6)
    + 0.011 * sin(15.0 * x - uTime * 2.1)
    + 0.005 * sin(33.0 * x + uTime * 3.1);

  float foamNoise = noise(vec2(x * 16.0 + uTime * 0.4, y * 12.0));
  float foamThick = 0.055 + 0.03 * foamNoise;

  if (y > surface + foamThick) discard;

  float distSurf = surface - y;
  if (abs(distSurf) < foamThick) {
    float cell = noise(vec2(x * 42.0, (y - surface) * 65.0 + uTime * 0.5));
    vec3 foamCol = mix(vec3(1.0, 0.96, 0.9), uBeer * 0.35 + 0.65, 0.25);
    foamCol *= 0.92 + 0.14 * cell;
    float alpha = mix(0.96, 0.88, uIsFront);
    gl_FragColor = vec4(foamCol, alpha * smoothstep(foamThick, 0.0, abs(distSurf) * 0.55));
    return;
  }

  float depth = clamp((surface - y) * 0.55, 0.0, 1.0);
  vec3 glow = mix(uBeer, vec3(1.0, 0.88, 0.65), 0.32);
  vec3 col = mix(glow, uBeer, smoothstep(0.0, 0.32, depth));
  col = mix(col, uBeer * 0.42, smoothstep(0.25, 1.0, depth));

  // Slanted light shafts
  float shaft = sin(x * 7.5 + y * 3.2 - uTime * 0.55) * 0.5 + 0.5;
  shaft = pow(shaft, 3.0) * (1.0 - depth) * 0.26;
  col += shaft * glow;

  // Caustics near surface
  float caust = noise(vec2(x * 18.0 + uTime * 0.7, y * 10.0 - uTime * 0.4));
  col += pow(caust, 4.0) * (1.0 - smoothstep(0.0, 0.35, depth)) * 0.22;

  // Darken at bottom
  col = mix(col, uDark * 0.32, uDeep * 0.75);

  float baseAlpha = uIsFront > 0.5 ? 0.26 + shaft * 0.6 : 0.94;
  gl_FragColor = vec4(col, baseAlpha * smoothstep(0.0, 0.08, uDive));
}
`;

export function DiveSheet({ isFront }: { isFront: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];

  const uniforms = useMemo(
    () => ({
      uDive: { value: 0 },
      uDeep: { value: 0 },
      uTime: { value: 0 },
      uBeer: { value: new THREE.Color(beer.colors.liquid) },
      uDark: { value: new THREE.Color(beer.colors.deep) },
      uIsFront: { value: isFront ? 1 : 0 },
    }),
    [isFront]
  );

  useFrame((state) => {
    const mat = matRef.current;
    if (!mat) return;
    const activeDive = RIG.dive * Math.max(0, 1 - RIG.spot * 1.35);
    mat.uniforms.uDive.value = activeDive;
    mat.uniforms.uDeep.value = RIG.deep;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uBeer.value.set(beer.colors.liquid);
    mat.uniforms.uDark.value.set(beer.colors.deep);
  });

  const z = isFront ? 2.4 : -6.0;
  const scale = isFront ? 1.1 : 2.1;

  return (
    <mesh position={[0, 0, z]} renderOrder={isFront ? 12 : 1}>
      <planeGeometry args={[viewport.width * scale, viewport.height * scale]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

export function DiveBubbles({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 160 : 300;
  const pointsRef = useRef<THREE.Points>(null);
  const { viewport } = useThree();

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      spd[i] = 0.6 + Math.random() * 1.4;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: ph };
  }, [count]);

  const mat = useMemo(() => {
    return new THREE.PointsMaterial({
      color: "#fff8e8",
      size: 0.085,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
  }, []);

  useFrame((state, dt) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const vis = Math.max(RIG.dive * (1 - RIG.spot), RIG.bubbles);
    mat.opacity = vis * 0.68;
    if (vis <= 0.01) return;

    const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const boost = 0.9 + Math.min(4, Math.abs(RIG.vel) / 500);
    const halfH = viewport.height * 0.65;

    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * boost * dt;
      arr[i * 3] += Math.sin(state.clock.elapsedTime * 2 + phases[i]) * 0.004;
      if (arr[i * 3 + 1] > halfH) {
        arr[i * 3 + 1] = -halfH;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} material={mat}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
    </points>
  );
}
