export interface CanPose {
  x: number;
  y: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;
}

export const VIEW = {
  y: 0,
  height: 900,
  width: 1440,
};

export const RIG = {
  pose: { x: 0, y: 0.02, s: 0.56, rx: 0.05, ry: 0.0, rz: -0.18 } as CanPose,
  intro: 0,
  story: 0,
  range: 0,
  bubbles: 0,
  dive: 0,
  deep: 0,
  spot: 0,
  read: 0,
  burst: 0,
  pop: 0,
  orbit: 0,
  frost: 0,
  fizz: 0,
  glass: 0,
  lock: 0,
  pour: 0,
  gx: 0.14,
  gy: -0.07,
  gs: 0.44,
  readY: 0.02,
  vel: 0,
  rangeTop: 0,
  rangeEnd: 999999,
  pointerX: 0,
  pointerY: 0,
  litRow: 0.5,
  cardBoxes: [] as Array<{ x: number; y: number; s: number } | null>,
  activeCanWorldPos: { x: 0, y: 0, z: 0 },
  activeCanWorldRot: { x: 0, y: 0, z: 0 },
  activeCanScale: 1,
};

export interface PoseSet {
  hero: CanPose;
  dive: { from: CanPose; to: CanPose };
  read: { from: CanPose; to: CanPose };
  tasting: { from: CanPose; to: CanPose };
  chill: { from: CanPose; to: CanPose };
  pour: { from: CanPose; to: CanPose; gx: number; gy: number; gs: number };
}

export const DESKTOP_POSES: PoseSet = {
  hero: { x: 0, y: 0.02, s: 0.56, rx: 0.05, ry: 0.0, rz: -0.16 },
  dive: {
    from: { x: 0, y: 0.02, s: 0.56, rx: 0.05, ry: 0.0, rz: -0.16 },
    to: { x: 0.22, y: -0.03, s: 0.58, rx: 0.18, ry: 0.55, rz: 0.22 },
  },
  read: {
    from: { x: 0.22, y: 0.0, s: 1.05, rx: 0.0, ry: Math.PI, rz: 0.0 },
    to: { x: 0.22, y: 0.0, s: 1.05, rx: 0.0, ry: Math.PI, rz: 0.0 },
  },
  tasting: {
    from: { x: 0, y: 0.01, s: 0.56, rx: 0.04, ry: 0.0, rz: -0.04 },
    to: { x: 0, y: 0.01, s: 0.58, rx: -0.06, ry: 0.35, rz: 0.05 },
  },
  chill: {
    from: { x: 0, y: 0.0, s: 0.62, rx: 0.03, ry: 0.0, rz: 0.0 },
    to: { x: 0, y: 0.0, s: 0.65, rx: 0.04, ry: 0.25, rz: -0.03 },
  },
  pour: {
    from: { x: 0.08, y: 0.24, s: 0.44, rx: 0.05, ry: 0.0, rz: -0.35 },
    to: { x: 0.08, y: 0.24, s: 0.44, rx: 0.05, ry: 0.0, rz: -1.78 },
    gx: 0.18,
    gy: -0.12,
    gs: 0.43,
  },
};

export const MOBILE_POSES: PoseSet = {
  hero: { x: 0, y: 0.04, s: 0.38, rx: 0.05, ry: 0.0, rz: -0.14 },
  dive: {
    from: { x: 0, y: 0.04, s: 0.38, rx: 0.05, ry: 0.0, rz: -0.14 },
    to: { x: 0.12, y: 0.08, s: 0.4, rx: 0.18, ry: 0.55, rz: 0.22 },
  },
  read: {
    from: { x: 0.1, y: 0.14, s: 0.72, rx: 0.0, ry: Math.PI, rz: 0.0 },
    to: { x: 0.1, y: 0.14, s: 0.72, rx: 0.0, ry: Math.PI, rz: 0.0 },
  },
  tasting: {
    from: { x: 0, y: 0.03, s: 0.42, rx: 0.04, ry: 0.0, rz: -0.04 },
    to: { x: 0, y: 0.03, s: 0.44, rx: -0.06, ry: 0.35, rz: 0.05 },
  },
  chill: {
    from: { x: 0, y: 0.02, s: 0.46, rx: 0.03, ry: 0.0, rz: 0.0 },
    to: { x: 0, y: 0.02, s: 0.48, rx: 0.04, ry: 0.25, rz: -0.03 },
  },
  pour: {
    from: { x: 0.04, y: 0.22, s: 0.33, rx: 0.05, ry: 0.0, rz: -0.35 },
    to: { x: 0.04, y: 0.22, s: 0.33, rx: 0.05, ry: 0.0, rz: -1.78 },
    gx: 0.06,
    gy: -0.08,
    gs: 0.34,
  },
};

export const MOBILE_SHORT_POSES: PoseSet = {
  ...MOBILE_POSES,
  hero: { x: 0, y: 0.03, s: 0.34, rx: 0.05, ry: 0.0, rz: -0.14 },
  pour: {
    ...MOBILE_POSES.pour,
    from: { x: 0.04, y: 0.2, s: 0.3, rx: 0.05, ry: 0.0, rz: -0.35 },
    to: { x: 0.04, y: 0.2, s: 0.3, rx: 0.05, ry: 0.0, rz: -1.78 },
    gs: 0.31,
  },
};

export function isMobileViewport(): boolean {
  return VIEW.width < 768 || VIEW.width / Math.max(1, VIEW.height) < 0.8;
}

export function choosePoseSet(): PoseSet {
  if (!isMobileViewport()) return DESKTOP_POSES;
  if (VIEW.height / Math.max(1, VIEW.width) < 1.95) return MOBILE_SHORT_POSES;
  return MOBILE_POSES;
}

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function clamp(x: number, min: number, max: number): number {
  return x < min ? min : x > max ? max : x;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function damp(cur: number, target: number, rate: number, dt: number): number {
  return lerp(cur, target, 1 - Math.exp(-rate * dt));
}

export function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = clamp01(x) - 1;
  return 1 + c3 * t * t * t + c1 * t * t;
}

export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

export function packPrice(sum: number): number {
  return Math.ceil((sum * 0.88 + 1) / 10) * 10 - 1;
}
