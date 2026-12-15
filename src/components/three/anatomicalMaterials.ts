import * as THREE from 'three';
import type { AnatomyOrgan } from '../../types/anatomy';

interface BiologicalMicroTextures {
  muscle: THREE.CanvasTexture;
  bone: THREE.CanvasTexture;
  skin: THREE.CanvasTexture;
  viscera: THREE.CanvasTexture;
}

let cachedTextures: BiologicalMicroTextures | null = null;

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function makeBumpCanvasTexture(
  size: number,
  sampleFn: (u: number, v: number) => number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const val = Math.max(0, Math.min(255, Math.round(sampleFn(u, v) * 255)));
        const idx = (y * size + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.MirroredRepeatWrapping;
  tex.wrapT = THREE.MirroredRepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function getBiologicalMicroTextures(): BiologicalMicroTextures | null {
  if (typeof document === 'undefined') return null;
  if (cachedTextures) return cachedTextures;

  // 1. Anisotropic striated skeletal muscle fascicle texture
  const muscle = makeBumpCanvasTexture(
    128,
    (u, v) => {
      const wave = Math.sin(u * Math.PI * 28 + valueNoise(u * 8, v * 5) * 2.2) * 0.5 + 0.5;
      const fine = Math.sin(u * Math.PI * 64 + valueNoise(u * 16, v * 10) * 1.6) * 0.25 + 0.25;
      const grain = valueNoise(u * 24, v * 12) * 0.25;
      return wave * 0.55 + fine * 0.25 + grain;
    },
    3.5,
    2.2
  );

  // 2. Periosteal / trabecular bone micro-grain texture
  const bone = makeBumpCanvasTexture(
    128,
    (u, v) => {
      const n1 = valueNoise(u * 18, v * 18) * 0.55;
      const n2 = valueNoise(u * 42, v * 42) * 0.30;
      const striae = (Math.sin(v * Math.PI * 16 + n1 * 2) * 0.5 + 0.5) * 0.15;
      return n1 + n2 + striae;
    },
    3.0,
    3.0
  );

  // 3. Fine dermal pore & skin micro-relief texture
  const skin = makeBumpCanvasTexture(
    128,
    (u, v) => {
      const pores = valueNoise(u * 38, v * 38);
      const microLines = valueNoise(u * 20 + 4.1, v * 20 + 1.7);
      return pores * 0.62 + microLines * 0.38;
    },
    4.5,
    4.5
  );

  // 4. Organic parenchymal & serous visceral surface micro-relief
  const viscera = makeBumpCanvasTexture(
    128,
    (u, v) => {
      const lobule = valueNoise(u * 14, v * 14) * 0.6;
      const fine = valueNoise(u * 32, v * 32) * 0.4;
      return lobule + fine;
    },
    2.8,
    2.8
  );

  cachedTextures = { muscle, bone, skin, viscera };
  return cachedTextures;
}

/**
 * Generates seamless, C-infinity continuous planar-projected UVs (used with MirroredRepeatWrapping)
 * on geometries that do not ship with UV attributes so bumpMap micro-textures render with zero seams.
 */
export function ensureSeamlessAnatomicalUVs(geometry: THREE.BufferGeometry): void {
  if (geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  if (!pos || pos.count === 0) return;

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    uvs[i * 2] = x * 2.1 + z * 1.7;
    uvs[i * 2 + 1] = y * 2.4;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Upgrades & calibrates any loaded GLTF material into a realistic medical-grade THREE.MeshPhysicalMaterial:
 * - Prevents chalky white or overly pale washed-out colors on bones, skin, muscles, and organs.
 * - Adds realistic tissue micro-bump relief (muscle fibers, bone periosteum, skin pores, visceral parenchyma).
 * - Adds biological serous wet-membrane clearcoat on internal viscera and dermal subsurface sheen on skin.
 */
export function createCalibratedPhysicalMaterial(
  origMat: THREE.Material | undefined,
  organ: AnatomyOrgan | undefined,
  rawSubKey: string | null
): THREE.MeshPhysicalMaterial {
  const src =
    origMat && (origMat as THREE.MeshStandardMaterial).isMeshStandardMaterial
      ? (origMat as THREE.MeshStandardMaterial)
      : undefined;

  const mat = new THREE.MeshPhysicalMaterial({
    color: src ? src.color.clone() : new THREE.Color('#CBBBA8'),
    emissive: src?.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
    roughness: src?.roughness ?? 0.44,
    metalness: 0.02,
    opacity: src?.opacity ?? 1,
    transparent: src?.transparent ?? false,
    side: THREE.DoubleSide,
  });

  const textures = getBiologicalMicroTextures();
  const sub = (rawSubKey || '').toLowerCase();
  const sys = organ?.system;
  const hsl = { h: 0, s: 0, l: 0 };
  mat.color.getHSL(hsl);

  // 1. Ocular Cornea & Lens
  if (sub.includes('cornea') || sub === 'lens') {
    mat.roughness = 0.08;
    mat.metalness = 0.01;
    mat.clearcoat = 0.92;
    mat.clearcoatRoughness = 0.06;
    if (sub.includes('cornea')) {
      mat.opacity = Math.min(mat.opacity, 0.34);
      mat.transparent = true;
    }
    return mat;
  }

  // 2. Skeletal System: Warm natural anatomical bone ivory (never stark white!)
  if (sys === 'skeletal') {
    const isCartilage =
      sub.includes('cartilage') || sub.includes('disc') || sub.includes('meniscus');
    if (isCartilage) {
      if (hsl.l > 0.72) {
        mat.color.setHSL(0.55, Math.max(0.22, hsl.s), 0.68);
      }
      mat.roughness = 0.34;
      mat.clearcoat = 0.22;
      mat.clearcoatRoughness = 0.30;
    } else {
      // Shift overly white/pale bone toward warm anatomical ivory-ochre
      if (hsl.l > 0.74 || hsl.s < 0.14) {
        mat.color.setHSL(0.102, Math.max(0.24, Math.min(0.34, hsl.s + 0.14)), Math.min(0.73, hsl.l * 0.88));
      }
      mat.roughness = 0.50;
      mat.metalness = 0.02;
      mat.sheen = 0.14;
      mat.sheenRoughness = 0.65;
      mat.sheenColor = new THREE.Color('#F2E3CA');
      if (textures) {
        mat.bumpMap = textures.bone;
        mat.bumpScale = 0.0038;
      }
    }
    return mat;
  }

  // 3. Muscular System: Fibrous striated myoglobin crimson-terracotta + fascial epimysium sheen
  if (sys === 'muscular' || sub.includes('pectoralis-major-bed') || organ?.id?.includes('diafragma')) {
    const isTendon = sub.includes('tendon') || sub.includes('aponeuro') || sub.includes('membrane');
    if (isTendon) {
      if (hsl.l > 0.78) mat.color.setHSL(0.09, 0.16, 0.75);
      mat.roughness = 0.38;
      mat.clearcoat = 0.18;
      mat.clearcoatRoughness = 0.35;
    } else {
      if (hsl.l > 0.52) {
        mat.color.setHSL(hsl.h || 0.01, Math.min(0.62, Math.max(0.46, hsl.s)), Math.min(0.42, hsl.l * 0.78));
      }
      mat.roughness = 0.42;
      mat.metalness = 0.02;
      mat.clearcoat = 0.16;
      mat.clearcoatRoughness = 0.38;
      mat.sheen = 0.24;
      mat.sheenRoughness = 0.48;
      mat.sheenColor = new THREE.Color('#E59A8E');
      if (textures) {
        mat.bumpMap = textures.muscle;
        mat.bumpScale = 0.0062;
      }
    }
    return mat;
  }

  // 4. Integumentary / Skin: Lifelike warm human dermis + soft peach subsurface sheen
  if (sys === 'integumentary' || organ?.id === 'kulit-integumen' || sub.includes('breast-tissue')) {
    if (!sub.includes('nail')) {
      if (hsl.l > 0.70) {
        mat.color.setHSL(0.058, Math.max(0.36, Math.min(0.48, hsl.s + 0.08)), 0.63);
      }
      mat.roughness = 0.48;
      mat.metalness = 0.01;
      mat.sheen = 0.36;
      mat.sheenRoughness = 0.52;
      mat.sheenColor = new THREE.Color('#F3C1AA');
      if (textures) {
        mat.bumpMap = textures.skin;
        mat.bumpScale = 0.0028;
      }
    } else {
      mat.roughness = 0.24;
      mat.clearcoat = 0.45;
      mat.clearcoatRoughness = 0.18;
    }
    return mat;
  }

  // 5. Internal Visceral, Vascular, Reproductive, Mammary, Respiratory & Neural Tissues
  const isNaturalLightTissue =
    sub.includes('sclera') ||
    sub.includes('eyeball') ||
    sub.includes('tooth') ||
    sub.includes('molar') ||
    sub.includes('incisor') ||
    sub.includes('valve') ||
    sub.includes('cooper');

  if (!isNaturalLightTissue) {
    // Prevent washed-out pastel or overly neon colors on internal organs
    const clampedS = Math.min(0.72, hsl.s < 0.18 ? hsl.s + 0.08 : hsl.s);
    const clampedL = hsl.l > 0.70 ? 0.64 + (hsl.l - 0.70) * 0.25 : hsl.l;
    mat.color.setHSL(hsl.h, clampedS, clampedL);
  }

  if (
    sys === 'circulatory' ||
    sys === 'digestive' ||
    sys === 'urinary' ||
    sys === 'reproductive' ||
    sys === 'mammary' ||
    sys === 'endocrine' ||
    sys === 'lymphatic' ||
    sys === 'respiratory'
  ) {
    mat.roughness = 0.35;
    mat.metalness = 0.02;
    mat.clearcoat = 0.34;
    mat.clearcoatRoughness = 0.24;
    if (textures) {
      mat.bumpMap = textures.viscera;
      mat.bumpScale = 0.0034;
    }
  } else {
    // Nervous & Sensory
    mat.roughness = 0.38;
    mat.metalness = 0.02;
    mat.clearcoat = 0.24;
    mat.clearcoatRoughness = 0.28;
    if (textures) {
      mat.bumpMap = textures.viscera;
      mat.bumpScale = 0.0028;
    }
  }

  return mat;
}
