import * as THREE from "three";
import { IngredientKind } from "@/data/beers";

const geoCache = new Map<string, THREE.BufferGeometry>();
const matCache = new Map<string, THREE.Material>();

function getOrMakeGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
}

function getOrMakeMat(key: string, make: () => THREE.Material): THREE.Material {
  let m = matCache.get(key);
  if (!m) {
    m = make();
    matCache.set(key, m);
  }
  return m;
}

export function createIngredientGroup(
  kind: IngredientKind | "leaf",
  overrideColor?: string
): THREE.Group {
  const group = new THREE.Group();

  switch (kind) {
    case "hop": {
      const geo = getOrMakeGeo("hop", () => {
        const g = new THREE.ConeGeometry(0.24, 0.56, 7, 3);
        g.scale(1, 1, 0.88);
        return g;
      });
      const mat = getOrMakeMat(`hop_${overrideColor ?? "d"}`, () =>
        new THREE.MeshStandardMaterial({
          color: overrideColor || "#78a642",
          roughness: 0.65,
          metalness: 0.05,
        })
      );
      const cone = new THREE.Mesh(geo, mat);
      const bractGeo = getOrMakeGeo("hop_bract", () => new THREE.SphereGeometry(0.16, 10, 8));
      const b1 = new THREE.Mesh(bractGeo, mat);
      b1.position.set(0.08, -0.08, 0.06);
      const b2 = new THREE.Mesh(bractGeo, mat);
      b2.position.set(-0.08, -0.08, -0.06);
      group.add(cone, b1, b2);
      break;
    }
    case "grapefruit":
    case "lime":
    case "lemon": {
      const rindColor =
        kind === "grapefruit" ? "#f4976c" : kind === "lime" ? "#65ad32" : "#f5d433";
      const fleshColor =
        kind === "grapefruit" ? "#e54e3d" : kind === "lime" ? "#99db53" : "#ffea6e";
      const geo = getOrMakeGeo("citrus_slice", () => new THREE.CylinderGeometry(0.28, 0.28, 0.09, 20));
      const rindMat = getOrMakeMat(`rind_${kind}`, () =>
        new THREE.MeshStandardMaterial({ color: rindColor, roughness: 0.5 })
      );
      const fleshMat = getOrMakeMat(`flesh_${kind}`, () =>
        new THREE.MeshStandardMaterial({ color: fleshColor, roughness: 0.35 })
      );
      const slice = new THREE.Mesh(geo, rindMat);
      slice.rotation.x = Math.PI * 0.5;
      const innerGeo = getOrMakeGeo("citrus_inner", () => new THREE.CylinderGeometry(0.24, 0.24, 0.095, 20));
      const inner = new THREE.Mesh(innerGeo, fleshMat);
      inner.rotation.x = Math.PI * 0.5;
      group.add(slice, inner);
      break;
    }
    case "bean": {
      const geo = getOrMakeGeo("bean", () => {
        const g = new THREE.SphereGeometry(0.2, 16, 12);
        g.scale(0.75, 1.15, 0.58);
        return g;
      });
      const mat = getOrMakeMat("bean_mat", () =>
        new THREE.MeshStandardMaterial({ color: "#3d2213", roughness: 0.42, metalness: 0.06 })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "nib": {
      const geo = getOrMakeGeo("nib", () => new THREE.DodecahedronGeometry(0.18, 0));
      const mat = getOrMakeMat("nib_mat", () =>
        new THREE.MeshStandardMaterial({ color: "#2d180e", roughness: 0.55 })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "grain":
    case "oat": {
      const geo = getOrMakeGeo("grain", () => {
        const g = new THREE.SphereGeometry(0.14, 12, 10);
        g.scale(0.6, 1.6, 0.5);
        return g;
      });
      const mat = getOrMakeMat(`grain_${kind}`, () =>
        new THREE.MeshStandardMaterial({
          color: kind === "oat" ? "#ebd8b3" : "#dfa84d",
          roughness: 0.72,
        })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "mango": {
      const geo = getOrMakeGeo("mango", () => {
        const g = new THREE.SphereGeometry(0.26, 18, 14);
        g.scale(0.84, 1.18, 0.8);
        return g;
      });
      const mat = getOrMakeMat("mango_mat", () =>
        new THREE.MeshStandardMaterial({ color: "#ff8c24", roughness: 0.38 })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "kokum":
    case "berry": {
      const geo = getOrMakeGeo("kokum", () => new THREE.SphereGeometry(0.24, 18, 14));
      const mat = getOrMakeMat(`kokum_${kind}`, () =>
        new THREE.MeshStandardMaterial({
          color: kind === "kokum" ? "#541436" : "#2f0e25",
          roughness: 0.35,
        })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "salt": {
      const geo = getOrMakeGeo("salt", () => new THREE.OctahedronGeometry(0.19, 0));
      const mat = getOrMakeMat(`salt_${overrideColor ?? "d"}`, () =>
        new THREE.MeshStandardMaterial({
          color: overrideColor || "#f5b8ca",
          roughness: 0.2,
          metalness: 0.1,
        })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
    case "leaf":
    default: {
      const geo = getOrMakeGeo("leaf", () => {
        const g = new THREE.SphereGeometry(0.22, 12, 8);
        g.scale(0.55, 1.45, 0.12);
        return g;
      });
      const mat = getOrMakeMat("leaf_mat", () =>
        new THREE.MeshStandardMaterial({ color: "#589e36", roughness: 0.52 })
      );
      group.add(new THREE.Mesh(geo, mat));
      break;
    }
  }

  return group;
}

export function getIngredientSingleGeoAndMat(kind: IngredientKind): {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
} {
  const g = createIngredientGroup(kind);
  const first = g.children[0] as THREE.Mesh;
  return {
    geometry: first.geometry,
    material: first.material as THREE.Material,
  };
}
