import * as THREE from "three";

export interface CondensationMaps {
  normalMap: THREE.DataTexture;
  dataMap: THREE.DataTexture;
  mistMap: THREE.DataTexture;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCondensationMaps(isMobile: boolean): Promise<CondensationMaps> {
  return new Promise((resolve) => {
    const scale = isMobile ? 0.5 : 1;
    const w = Math.round(1024 * scale);
    const h = Math.round(658 * scale);

    const run = () => {
      const rand = mulberry32(20261223);
      const n = w * h;
      const height = new Float32Array(n);
      const coverage = new Float32Array(n);
      const mist = new Float32Array(n);

      // Coarse wrapping value noise for mist
      const gw = 14;
      const gh = 9;
      const grid = new Float32Array(gw * gh);
      for (let i = 0; i < grid.length; i++) grid[i] = rand();

      for (let y = 0; y < h; y++) {
        const gy = (y / h) * gh;
        const y0 = Math.floor(gy) % gh;
        const y1 = (y0 + 1) % gh;
        const ty = gy - Math.floor(gy);
        for (let x = 0; x < w; x++) {
          const gx = (x / w) * gw;
          const x0 = Math.floor(gx) % gw;
          const x1 = (x0 + 1) % gw;
          const tx = gx - Math.floor(gx);
          const v00 = grid[y0 * gw + x0];
          const v10 = grid[y0 * gw + x1];
          const v01 = grid[y1 * gw + x0];
          const v11 = grid[y1 * gw + x1];
          const vx0 = v00 + (v10 - v00) * tx;
          const vx1 = v01 + (v11 - v01) * tx;
          const val = vx0 + (vx1 - vx0) * ty;
          mist[y * w + x] = Math.min(1, val * (0.55 + rand() * 0.45));
        }
      }

      const stampBead = (cx: number, cy: number, rad: number, sag: number, halo: number) => {
        const rPx = rad * scale;
        const ir = Math.ceil(rPx * halo);
        const r2 = rPx * rPx;
        const h2 = (rPx * halo) * (rPx * halo);
        for (let dy = -ir; dy <= ir; dy++) {
          const py = cy + dy;
          if (py < 0 || py >= h) continue;
          for (let dx = -ir; dx <= ir; dx++) {
            const px = (cx + dx + w) % w;
            const d2 = dx * dx + dy * dy * (1 - sag * 0.28);
            const idx = py * w + px;
            if (d2 < r2) {
              const b = Math.sqrt(Math.max(0, 1 - d2 / r2));
              if (b > height[idx]) height[idx] = b;
              coverage[idx] = Math.max(coverage[idx], Math.min(1, b * 2.5));
              mist[idx] = 0;
            } else if (d2 < h2) {
              mist[idx] *= 0.15;
            }
          }
        }
      };

      const passes: Array<[number, number, number, number, number]> = [
        [Math.round(90 * scale), 9, 17, 0.4, 1.55],
        [Math.round(700 * scale), 4, 9, 0.15, 1.45],
        [Math.round(3200 * scale), 1.4, 4, 0, 1.3],
        [Math.round(5200 * scale), 0.7, 1.6, 0, 1.15],
      ];

      for (const [tries, minR, maxR, sag, halo] of passes) {
        for (let i = 0; i < tries; i++) {
          const cx = Math.floor(rand() * w);
          const cy = Math.floor(rand() * h);
          if (coverage[cy * w + cx] > 0.25) continue;
          const rad = minR + rand() * (maxR - minR);
          stampBead(cx, cy, rad, sag, halo);
        }
      }

      // 9 runners
      for (let r = 0; r < 9; r++) {
        const cx = Math.floor(rand() * w);
        let cy = Math.floor(rand() * h * 0.45);
        const len = Math.floor((90 + rand() * 230) * scale);
        for (let s = 0; s < len && cy < h; s++) {
          if (s % Math.round(14 * scale) === 0) {
            stampBead(cx + Math.round((rand() - 0.5) * 4), cy, 2.5 + rand() * 3, 0.2, 1.4);
          }
          cy += 1;
        }
        stampBead(cx, Math.min(h - 1, cy), 8 + rand() * 5, 0.45, 1.6);
      }

      const normBytes = new Uint8Array(n * 4);
      const dataBytes = new Uint8Array(n * 4);
      const mistBytes = new Uint8Array(n * 4);

      for (let y = 0; y < h; y++) {
        const ym = Math.max(0, y - 1);
        const yp = Math.min(h - 1, y + 1);
        for (let x = 0; x < w; x++) {
          const xm = (x - 1 + w) % w;
          const xp = (x + 1) % w;
          const idx = y * w + x;
          const dx = (height[y * w + xp] - height[y * w + xm]) * 2.4;
          const dy = (height[yp * w + x] - height[ym * w + x]) * 2.4;
          const len = Math.sqrt(dx * dx + dy * dy + 1);
          const nx = (-dx / len) * 0.5 + 0.5;
          const ny = (-dy / len) * 0.5 + 0.5;
          const nz = (1 / len) * 0.5 + 0.5;

          const p4 = idx * 4;
          normBytes[p4] = Math.round(nx * 255);
          normBytes[p4 + 1] = Math.round(ny * 255);
          normBytes[p4 + 2] = Math.round(nz * 255);
          normBytes[p4 + 3] = 255;

          const hVal = height[idx];
          dataBytes[p4] = Math.round(Math.max(0, Math.min(255, (0.5 + dx * hVal * 0.38) * 255)));
          dataBytes[p4 + 1] = Math.round(Math.max(0, Math.min(255, (0.5 + dy * hVal * 0.38) * 255)));
          dataBytes[p4 + 2] = Math.round(coverage[idx] * 255);
          dataBytes[p4 + 3] = 255;

          const mv = Math.round(mist[idx] * 255);
          mistBytes[p4] = mv;
          mistBytes[p4 + 1] = mv;
          mistBytes[p4 + 2] = mv;
          mistBytes[p4 + 3] = 255;
        }
      }

      const normalMap = new THREE.DataTexture(normBytes, w, h, THREE.RGBAFormat);
      normalMap.wrapS = THREE.RepeatWrapping;
      normalMap.needsUpdate = true;

      const dataMap = new THREE.DataTexture(dataBytes, w, h, THREE.RGBAFormat);
      dataMap.wrapS = THREE.RepeatWrapping;
      dataMap.needsUpdate = true;

      const mistMap = new THREE.DataTexture(mistBytes, w, h, THREE.RGBAFormat);
      mistMap.wrapS = THREE.RepeatWrapping;
      mistMap.needsUpdate = true;

      resolve({ normalMap, dataMap, mistMap });
    };

    if (typeof requestIdleCallback !== "undefined") {
      requestIdleCallback(() => run());
    } else {
      setTimeout(run, 16);
    }
  });
}
