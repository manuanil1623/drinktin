import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const CAN_HEIGHT = 2.65;
export const CAN_RADIUS = 0.525;

export interface CanMeshesGeo {
  label: THREE.BufferGeometry;
  shoulder: THREE.BufferGeometry;
  metal: THREE.BufferGeometry;
}

let cachedGeo: CanMeshesGeo | null = null;
let cachedBrushTex: THREE.DataTexture | null = null;

export function getCanGeometries(): CanMeshesGeo {
  if (cachedGeo) return cachedGeo;

  const segs = 64;
  const h = CAN_HEIGHT;
  const r = CAN_RADIUS;

  // 1. Full-wrap label lathe: follows bottom taper, straight wall, and chamfered top shoulder cleanly up to the rim
  const labelPts = [
    new THREE.Vector2(r * 0.82, -h * 0.5 + 0.04),
    new THREE.Vector2(r * 0.96, -h * 0.36 - 0.14),
    new THREE.Vector2(r, -h * 0.36),
    new THREE.Vector2(r, h * 0.36),
    new THREE.Vector2(r * 0.985, h * 0.36 + 0.06),
    new THREE.Vector2(r * 0.86, h * 0.36 + 0.24),
    new THREE.Vector2(r * 0.82, h * 0.5 - 0.04),
  ];
  const labelCyl = new THREE.LatheGeometry(labelPts, segs, Math.PI, Math.PI * 2);

  // Empty shoulder (merged into full-wrap label)
  const shoulderGeo = new THREE.BufferGeometry();

  // 3. Metal (rolled top rim, recessed countersink lid, bottom rim, pull tab)
  const lidPts = [
    new THREE.Vector2(r * 0.82, h * 0.5 - 0.04),
    new THREE.Vector2(r * 0.84, h * 0.5),
    new THREE.Vector2(r * 0.8, h * 0.5 + 0.018),
    new THREE.Vector2(r * 0.76, h * 0.5 - 0.045),
    new THREE.Vector2(0, h * 0.5 - 0.05),
  ];
  const topLid = new THREE.LatheGeometry(lidPts, segs);

  const botLidPts = [
    new THREE.Vector2(0, -h * 0.5 + 0.08),
    new THREE.Vector2(r * 0.72, -h * 0.5 + 0.02),
    new THREE.Vector2(r * 0.8, -h * 0.5),
    new THREE.Vector2(r * 0.82, -h * 0.5 + 0.04),
  ];
  const botLid = new THREE.LatheGeometry(botLidPts, segs);

  // Pull tab
  const tab = new THREE.BoxGeometry(0.16, 0.018, 0.34);
  tab.translate(0, h * 0.5 - 0.025, 0.07);

  const rivet = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16);
  rivet.translate(0, h * 0.5 - 0.025, 0.0);

  const metalGeo = mergeGeometries([topLid, botLid, tab, rivet], false)!;
  topLid.dispose();
  botLid.dispose();
  tab.dispose();
  rivet.dispose();

  cachedGeo = {
    label: labelCyl,
    shoulder: shoulderGeo,
    metal: metalGeo,
  };
  return cachedGeo;
}

let uploadedPromise: Promise<CanMeshesGeo> | null = null;

function buildSubGeo(
  positions: number[],
  normals: number[],
  uvs: number[]
): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return g;
}

export function loadUploadedCanGeometries(): Promise<CanMeshesGeo> {
  if (uploadedPromise) return uploadedPromise;
  uploadedPromise = new Promise((resolve) => {
    const loader = new FBXLoader();
    loader.load(
      "/models/raw-can/Can.fbx",
      (group) => {
        try {
          group.updateMatrixWorld(true);
          const geos: THREE.BufferGeometry[] = [];
          group.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const m = obj as THREE.Mesh;
              const g = m.geometry.clone();
              g.applyMatrix4(m.matrixWorld);
              const nonIdx = g.index ? g.toNonIndexed() : g;
              geos.push(nonIdx);
            }
          });
          if (geos.length === 0) {
            resolve(getCanGeometries());
            return;
          }
          const merged = mergeGeometries(geos, false);
          geos.forEach((g) => g.dispose());
          if (!merged) {
            resolve(getCanGeometries());
            return;
          }
          merged.computeBoundingBox();
          const bb = merged.boundingBox!;
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          bb.getSize(size);
          bb.getCenter(center);

          const scale = CAN_HEIGHT / Math.max(0.0001, size.y);
          merged.translate(-center.x, -center.y, -center.z);
          merged.scale(scale, scale, scale);

          const posAttr = merged.getAttribute("position") as THREE.BufferAttribute;
          const normAttr = merged.getAttribute("normal") as THREE.BufferAttribute;
          const uvAttr = merged.getAttribute("uv") as THREE.BufferAttribute | undefined;

          const labelMinY = -CAN_HEIGHT * 0.44;
          const labelMaxY = CAN_HEIGHT * 0.44;
          const shoulderMaxY = CAN_HEIGHT * 0.44;

          const lPos: number[] = [], lNorm: number[] = [], lUv: number[] = [];
          const sPos: number[] = [], sNorm: number[] = [], sUv: number[] = [];
          const mPos: number[] = [], mNorm: number[] = [], mUv: number[] = [];

          const pushTri = (
            i0: number,
            dstPos: number[],
            dstNorm: number[],
            dstUv: number[],
            cylUv: boolean
          ) => {
            const triU: number[] = [];
            if (cylUv) {
              for (let k = 0; k < 3; k++) {
                const idx = i0 + k;
                const x = posAttr.getX(idx);
                const z = posAttr.getZ(idx);
                triU.push(Math.atan2(x, z) / (Math.PI * 2) + 0.5);
              }
              const minU = Math.min(...triU);
              const maxU = Math.max(...triU);
              if (maxU - minU > 0.5) {
                for (let k = 0; k < 3; k++) {
                  if (triU[k] < 0.5) triU[k] += 1.0;
                }
              }
            }

            for (let k = 0; k < 3; k++) {
              const idx = i0 + k;
              const x = posAttr.getX(idx);
              const y = posAttr.getY(idx);
              const z = posAttr.getZ(idx);
              dstPos.push(x, y, z);
              if (cylUv) {
                const len = Math.hypot(x, z) || 1;
                dstNorm.push(x / len, 0, z / len);
                const v = (y - labelMinY) / (labelMaxY - labelMinY);
                dstUv.push(triU[k], Math.max(0, Math.min(1, v)));
              } else {
                dstNorm.push(normAttr.getX(idx), normAttr.getY(idx), normAttr.getZ(idx));
                if (uvAttr) {
                  dstUv.push(uvAttr.getX(idx), uvAttr.getY(idx));
                } else {
                  dstUv.push(0, 0);
                }
              }
            }
          };

          for (let i = 0; i < posAttr.count; i += 3) {
            const cy =
              (posAttr.getY(i) + posAttr.getY(i + 1) + posAttr.getY(i + 2)) / 3;
            if (cy >= labelMinY && cy <= labelMaxY) {
              pushTri(i, lPos, lNorm, lUv, true);
            } else if (Math.abs(cy) < shoulderMaxY) {
              pushTri(i, sPos, sNorm, sUv, false);
            } else {
              pushTri(i, mPos, mNorm, mUv, false);
            }
          }

          merged.dispose();

          if (lPos.length === 0 || mPos.length === 0) {
            resolve(getCanGeometries());
            return;
          }

          const rawMetal = buildSubGeo(mPos, mNorm, mUv);
          const smoothMetal = mergeVertices(rawMetal, 1e-4);
          smoothMetal.computeVertexNormals();
          rawMetal.dispose();

          resolve({
            label: buildSubGeo(lPos, lNorm, lUv),
            shoulder: sPos.length > 0 ? buildSubGeo(sPos, sNorm, sUv) : getCanGeometries().shoulder,
            metal: smoothMetal,
          });
        } catch {
          resolve(getCanGeometries());
        }
      },
      undefined,
      () => resolve(getCanGeometries())
    );
  });
  return uploadedPromise;
}

export function getBrushedRoughnessTexture(): THREE.DataTexture {
  if (cachedBrushTex) return cachedBrushTex;
  const w = 256;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const streak = Math.sin(y * 1.9 + x * 0.08) * 14 + ((x * 37 + y * 13) % 18);
      const val = Math.max(140, Math.min(255, Math.round(205 + streak)));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  cachedBrushTex = tex;
  return tex;
}
