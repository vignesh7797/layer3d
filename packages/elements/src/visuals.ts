import { Color, ExtrudeGeometry, MeshStandardMaterial, Shape } from 'three';

export type Layer3DVariant = 'solid' | 'glass' | 'metallic';

const geometryCache = new Map<string, ExtrudeGeometry>();

function roundedRectShape(width: number, height: number, radius: number): Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

/**
 * Returns a cached, centered beveled rounded-rectangle ExtrudeGeometry.
 * Reusing geometry across matching components keeps GPU memory low.
 */
export function getRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.03
): ExtrudeGeometry {
  const key = `${width.toFixed(2)}_${height.toFixed(2)}_${depth.toFixed(2)}_${radius.toFixed(2)}_${bevelSize.toFixed(2)}`;
  const cached = geometryCache.get(key);
  if (cached) return cached;

  const shape = roundedRectShape(width, height, radius);
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
    curveSegments: 10,
  });
  geometry.center();
  geometryCache.set(key, geometry);
  return geometry;
}

/** Applies a lightweight material preset ("solid" | "glass" | "metallic"). */
export function applySurfaceVariant(
  material: MeshStandardMaterial,
  variant: string | null | undefined,
  colorHex?: string | null
): void {
  if (colorHex) {
    material.color.set(colorHex);
  }

  const normalized = (variant ?? 'solid').toLowerCase();
  if (normalized === 'glass') {
    material.transparent = true;
    material.opacity = 0.62;
    material.roughness = 0.14;
    material.metalness = 0.12;
  } else if (normalized === 'metallic') {
    material.transparent = false;
    material.opacity = 1;
    material.roughness = 0.22;
    material.metalness = 0.78;
  } else {
    material.transparent = false;
    material.opacity = 1;
    material.roughness = 0.34;
    material.metalness = 0.22;
  }
  material.needsUpdate = true;
}

export function createSurfaceMaterial(
  colorHex: string,
  variant?: string | null
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: new Color(colorHex),
  });
  applySurfaceVariant(material, variant);
  return material;
}
