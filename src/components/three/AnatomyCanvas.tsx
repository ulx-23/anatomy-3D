import {
  Suspense,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Loader2 } from 'lucide-react';
import { getOrganById, resolveOrganFromNodeName } from '../../data/anatomyRepository';
import type {
  AnatomyLabel3D,
  AnatomyOrgan,
  CameraViewPreset,
  ClipAxis,
  LateralityFilter,
  SystemId,
} from '../../types/anatomy';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import {
  createCalibratedPhysicalMaterial,
  ensureSeamlessAnatomicalUVs,
} from './anatomicalMaterials';

export interface PickedMeshMetadata {
  nodeName: string;
  substructureLabel: string | null;
  rawSubKey?: string | null;
  subMeshSide?: 'right' | 'left' | 'midline';
}

export interface AnatomyCanvasHandle {
  setCameraView: (preset: CameraViewPreset) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  focusOrgan: (organId: string) => void;
  focusSubstructure: (keyword: string) => void;
}

export interface AnatomyCanvasProps {
  modelPath: string;
  expectedFileName?: string;
  license?: string;
  cameraDistance?: number;
  verticalOffset?: number;
  selectedOrganId?: string | null;
  hiddenOrganIds?: Set<string>;
  enabledSystems?: Set<SystemId>;
  lateralityFilter?: LateralityFilter;
  isolatedOrganId?: string | null;
  xrayOuterLayer?: boolean;
  skinOpacity?: number;
  opacityLevel?: number;
  explodeFactor?: number;
  clipAxis?: ClipAxis;
  clipOffset?: number;
  showLabels?: boolean;
  customLabels?: AnatomyLabel3D[];
  highlightedSubKeywords?: string[];
  hiddenSubKeywords?: Set<string>;
  autoRotate?: boolean;
  interactivePicking?: boolean;
  onSelectOrgan?: (organ: AnatomyOrgan | null, meta?: PickedMeshMetadata | null) => void;
  onSelectSubstructure?: (keyword: string, title?: string) => void;
  onSceneOrgansDetected?: (organIds: string[]) => void;
}

const OUTER_SHELL_ORGANS = new Set<string>([
  'tengkorak',
  'tulang-rusuk',
  'tulang-dada',
  'gelang-bahu',
  'otot-kepala-leher',
  'otot-dada',
  'otot-perut',
  'otot-punggung',
  'otot-bahu-lengan',
  'otot-pinggul-paha',
  // Female outer shell structures
  'f-kulit-tubuh-perempuan',
  'f-tengkorak',
  'f-tulang-rusuk',
  'f-sternum',
  'f-gelang-bahu',
  'f-otot-wajah-kepala-kanan',
  'f-otot-wajah-kepala-kiri',
  'f-otot-leher-kanan',
  'f-otot-leher-kiri',
  'f-otot-pektoralis-serratus-kanan',
  'f-otot-pektoralis-serratus-kiri',
  'f-otot-abdomen-kanan',
  'f-otot-abdomen-kiri',
  'f-otot-trapezius-latissimus-kanan',
  'f-otot-trapezius-latissimus-kiri',
  'f-otot-deltoid-lengan-atas-kanan',
  'f-otot-deltoid-lengan-atas-kiri',
  'f-otot-gluteal-iliopsoas-kanan',
  'f-otot-gluteal-iliopsoas-kiri',
  'f-otot-paha-kanan',
  'f-otot-paha-kiri',
]);

interface StoredMaterialBase {
  color: THREE.Color;
  emissive: THREE.Color;
  opacity: number;
  transparent: boolean;
  roughness: number;
  metalness: number;
}

interface MeshEntry {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  base: StoredMaterialBase;
  basePosition: THREE.Vector3;
  centroid: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  organ: AnatomyOrgan | undefined;
  organId: string | null;
  nodeName: string;
  rawSubKey: string | null;
  subMeshSide: 'right' | 'left' | 'midline';
  substructureLabel: string | null;
}

interface CameraGoal {
  position: THREE.Vector3;
  target: THREE.Vector3;
  active: boolean;
}

interface ComputedPin3D {
  id: string;
  title: string;
  subtitle?: string;
  position: [number, number, number];
  accentColor: string;
  organ?: AnatomyOrgan;
  meshKeyword?: string;
}

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;

  const pct = Math.min(100, Math.max(8, Math.round(progress)));
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B1522]/85 backdrop-blur-xs text-white">
      <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-[#101C2C]/95 px-6 py-5 shadow-2xl">
        <Loader2 className="h-7 w-7 animate-spin text-[#60A5FA]" />
        <p className="mt-3 text-xs font-semibold tracking-wide text-white">
          Memuat Model Anatomi 3D...
        </p>
        <div className="mt-2.5 h-1.5 w-44 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#1976D2] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="mt-1.5 text-[11px] text-slate-400">{pct}%</span>
      </div>
    </div>
  );
}

interface SceneContentProps {
  modelPath: string;
  cameraDistance: number;
  verticalOffset: number;
  selectedOrganId: string | null;
  hiddenOrganIds: Set<string>;
  enabledSystems?: Set<SystemId>;
  lateralityFilter: LateralityFilter;
  isolatedOrganId: string | null;
  xrayOuterLayer: boolean;
  skinOpacity?: number;
  opacityLevel: number;
  explodeFactor: number;
  clipAxis: ClipAxis;
  clipOffset: number;
  showLabels: boolean;
  customLabels?: AnatomyLabel3D[];
  highlightedSubKeywords: string[];
  hiddenSubKeywords: Set<string>;
  autoRotate: boolean;
  interactivePicking: boolean;
  onSelectOrgan?: (organ: AnatomyOrgan | null, meta?: PickedMeshMetadata | null) => void;
  onSelectSubstructure?: (keyword: string, title?: string) => void;
  onHoverChange: (info: { organ: AnatomyOrgan; subLabel: string | null } | null) => void;
  onSceneOrgansDetected?: (organIds: string[]) => void;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  cameraGoalRef: React.MutableRefObject<CameraGoal>;
  calibratedDistanceRef: React.MutableRefObject<number>;
  calibratedCenterRef: React.MutableRefObject<THREE.Vector3>;
  organBoxesRef: React.MutableRefObject<Map<string, THREE.Box3>>;
  meshEntriesRef: React.MutableRefObject<MeshEntry[]>;
}

function SceneContent({
  modelPath,
  cameraDistance,
  verticalOffset,
  selectedOrganId,
  hiddenOrganIds,
  enabledSystems,
  lateralityFilter,
  isolatedOrganId,
  xrayOuterLayer,
  skinOpacity,
  opacityLevel,
  explodeFactor,
  clipAxis,
  clipOffset,
  showLabels,
  customLabels,
  highlightedSubKeywords,
  hiddenSubKeywords,
  autoRotate,
  interactivePicking,
  onSelectOrgan,
  onSelectSubstructure,
  onHoverChange,
  onSceneOrgansDetected,
  controlsRef,
  cameraGoalRef,
  calibratedDistanceRef,
  calibratedCenterRef,
  organBoxesRef,
  meshEntriesRef,
}: SceneContentProps) {
  const gltf = useLoader(GLTFLoader, modelPath, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });
  const { camera, gl, scene, events } = useThree();
  const [hoveredOrganId, setHoveredOrganId] = useState<string | null>(null);

  const pickableMeshesRef = useRef<THREE.Mesh[]>([]);
  const meshEntryByUuidRef = useRef<Map<string, MeshEntry>>(new Map());
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const activeClipPlaneRef = useRef<THREE.Plane | null>(null);

  // Subtle biological studio PBR environment reflection + enable WebGL local clipping planes
  useEffect(() => {
    gl.localClippingEnabled = true;
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.28;

    return () => {
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Clone scene graph and bind explicit organ & sub-mesh spatial metadata (pure useMemo, StrictMode-safe)
  const { clonedScene, meshEntries, byUuid, organBoxes, sceneBox, detectedOrgans } = useMemo(() => {
    const root = gltf.scene.clone(true);
    const entries: MeshEntry[] = [];
    const uuidMap = new Map<string, MeshEntry>();
    const boxes = new Map<string, THREE.Box3>();
    const totalBox = new THREE.Box3();
    const organSet = new Set<string>();

    root.updateMatrixWorld(true);

    const tempMeshes: Array<{
      mesh: THREE.Mesh;
      stdMat: THREE.MeshStandardMaterial;
      base: StoredMaterialBase;
      centroid: THREE.Vector3;
      organ: AnatomyOrgan | undefined;
      organId: string | null;
      candidateName: string;
      rawSubKey: string | null;
      subMeshSide: 'right' | 'left' | 'midline';
      substructureLabel: string | null;
    }> = [];

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;

      let candidateName = mesh.name || '';
      let cursor: THREE.Object3D | null = mesh.parent;
      while (!candidateName && cursor) {
        if (cursor.name) candidateName = cursor.name;
        cursor = cursor.parent;
      }

      const { organ, substructureLabel, rawSubKey, subMeshSide } =
        resolveOrganFromNodeName(candidateName);
      const organId =
        organ?.id || (candidateName.includes('__') ? candidateName.split('__')[0] : null);

      ensureSeamlessAnatomicalUVs(mesh.geometry);
      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const stdMat = createCalibratedPhysicalMaterial(origMat, organ, rawSubKey);
      mesh.material = stdMat;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      mesh.userData.organId = organId;
      mesh.userData.nodeName = candidateName;
      mesh.userData.rawSubKey = rawSubKey;
      mesh.userData.substructureLabel = substructureLabel;

      const base: StoredMaterialBase = {
        color: stdMat.color.clone(),
        emissive: stdMat.emissive ? stdMat.emissive.clone() : new THREE.Color(0x000000),
        opacity: stdMat.opacity ?? 1,
        transparent: stdMat.transparent ?? false,
        roughness: stdMat.roughness ?? 0.48,
        metalness: stdMat.metalness ?? 0.05,
      };

      const meshBox = new THREE.Box3().setFromObject(mesh);
      const centroid = meshBox.isEmpty()
        ? new THREE.Vector3()
        : meshBox.getCenter(new THREE.Vector3());

      if (!meshBox.isEmpty()) {
        totalBox.union(meshBox);
      }

      if (organId) {
        organSet.add(organId);
        if (!meshBox.isEmpty()) {
          const prev = boxes.get(organId);
          if (prev) {
            prev.union(meshBox);
          } else {
            boxes.set(organId, meshBox.clone());
          }
        }
      }

      tempMeshes.push({
        mesh,
        stdMat,
        base,
        centroid,
        organ,
        organId,
        candidateName,
        rawSubKey,
        subMeshSide,
        substructureLabel,
      });
    });

    const modelCenter = totalBox.isEmpty()
      ? new THREE.Vector3(0, 0, 0)
      : totalBox.getCenter(new THREE.Vector3());

    tempMeshes.forEach((item, idx) => {
      const radial = item.centroid.clone().sub(modelCenter);
      if (radial.lengthSq() < 0.0004) {
        const angle = (idx / Math.max(1, tempMeshes.length)) * Math.PI * 2;
        radial.set(Math.cos(angle) * 0.25, Math.sin(angle * 0.5) * 0.15, Math.sin(angle) * 0.25);
      }
      // Scale radial separation cleanly so exploded parts reveal internal geometry while staying framed
      const explodeOffset = radial.multiplyScalar(0.95);

      const entry: MeshEntry = {
        mesh: item.mesh,
        material: item.stdMat,
        base: item.base,
        basePosition: item.mesh.position.clone(),
        centroid: item.centroid,
        explodeOffset,
        organ: item.organ,
        organId: item.organId,
        nodeName: item.candidateName,
        rawSubKey: item.rawSubKey,
        subMeshSide: item.subMeshSide,
        substructureLabel: item.substructureLabel,
      };
      entries.push(entry);
      uuidMap.set(item.mesh.uuid, entry);
    });

    return {
      clonedScene: root,
      meshEntries: entries,
      byUuid: uuidMap,
      organBoxes: boxes,
      sceneBox: totalBox,
      detectedOrgans: Array.from(organSet),
    };
  }, [gltf]);

  useEffect(() => {
    organBoxesRef.current = organBoxes;
    meshEntryByUuidRef.current = byUuid;
    meshEntriesRef.current = meshEntries;
  }, [organBoxes, byUuid, meshEntries, organBoxesRef, meshEntriesRef]);

  useEffect(() => {
    return () => {
      for (const entry of meshEntries) {
        entry.material.dispose();
      }
    };
  }, [meshEntries]);

  useEffect(() => {
    onSceneOrgansDetected?.(detectedOrgans);
  }, [detectedOrgans, onSceneOrgansDetected]);

  useEffect(() => {
    camera.up.set(0, 1, 0);
    let dist = cameraDistance;
    const target = new THREE.Vector3(0, verticalOffset, 0);

    if (!sceneBox.isEmpty()) {
      const sz = sceneBox.getSize(new THREE.Vector3());
      const ctr = sceneBox.getCenter(new THREE.Vector3());
      const halfFovRad = (40 * Math.PI) / 360;
      const neededForHeight = (sz.y * 0.5) / Math.tan(halfFovRad);
      const neededForWidth = (Math.max(sz.x, sz.z) * 0.52) / Math.tan(halfFovRad);
      const maxSpan = Math.max(sz.x, sz.y, sz.z);
      const fitDist = Math.max(neededForHeight, neededForWidth) * 1.30;
      dist = maxSpan < 2.2 ? Math.max(0.85, fitDist) : Math.max(cameraDistance * 0.85, fitDist);
      const scaledVOffset = verticalOffset * 0.5 * Math.min(1, maxSpan / 3.0);
      target.set(ctr.x, ctr.y + scaledVOffset, ctr.z);
    }

    calibratedDistanceRef.current = dist;
    calibratedCenterRef.current.copy(target);

    const elev = 0.08 * Math.min(1, dist / 4.5);
    cameraGoalRef.current = {
      position: new THREE.Vector3(target.x, target.y + elev, target.z + dist),
      target,
      active: true,
    };
    setHoveredOrganId(null);
    onHoverChange(null);
  }, [
    modelPath,
    cameraDistance,
    verticalOffset,
    sceneBox,
    camera,
    cameraGoalRef,
    calibratedDistanceRef,
    calibratedCenterRef,
    onHoverChange,
  ]);

  // Apply Exploded Anatomy radial displacement smoothly & update matrices for accurate Raycaster picking
  useEffect(() => {
    for (const entry of meshEntries) {
      entry.mesh.position
        .copy(entry.basePosition)
        .addScaledVector(entry.explodeOffset, explodeFactor);
    }
    clonedScene.updateMatrixWorld(true);
  }, [meshEntries, clonedScene, explodeFactor]);

  // Compute active Cross-Section THREE.Plane from clipAxis & clipOffset (-1..1)
  const activeClipPlane = useMemo(() => {
    if (clipAxis === 'none') return null;
    const min = sceneBox.isEmpty() ? new THREE.Vector3(-1.5, -1.8, -1.5) : sceneBox.min;
    const max = sceneBox.isEmpty() ? new THREE.Vector3(1.5, 1.8, 1.5) : sceneBox.max;
    const t = (clipOffset + 1) * 0.5; // map -1..1 -> 0..1

    if (clipAxis === 'x') {
      const cutX = THREE.MathUtils.lerp(min.x - 0.05, max.x + 0.05, t);
      return new THREE.Plane(new THREE.Vector3(-1, 0, 0), cutX);
    }
    if (clipAxis === 'y') {
      const cutY = THREE.MathUtils.lerp(min.y - 0.05, max.y + 0.05, t);
      return new THREE.Plane(new THREE.Vector3(0, -1, 0), cutY);
    }
    const cutZ = THREE.MathUtils.lerp(min.z - 0.05, max.z + 0.05, t);
    return new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ);
  }, [clipAxis, clipOffset, sceneBox]);

  useEffect(() => {
    activeClipPlaneRef.current = activeClipPlane;
  }, [activeClipPlane]);

  // Update mesh visibility, multi-system filter, sub-mesh filter, clipping plane, transparency, and highlights
  useEffect(() => {
    const highlightEmissive = new THREE.Color('#0EA5E9');
    const subHighlightEmissive = new THREE.Color('#38BDF8');
    const hoverEmissive = new THREE.Color('#38BDF8');
    const nextPickables: THREE.Mesh[] = [];
    const clipPlanes = activeClipPlane ? [activeClipPlane] : null;
    const hasSubHighlight = highlightedSubKeywords.length > 0;

    for (const entry of meshEntries) {
      const { mesh, material, base, organ, organId, rawSubKey, subMeshSide, nodeName } = entry;
      const isSystemOff = enabledSystems && organ ? !enabledSystems.has(organ.system) : false;
      const isHidden = organId ? hiddenOrganIds.has(organId) : false;
      const isSideFilteredOut =
        lateralityFilter === 'all'
          ? false
          : lateralityFilter === 'right'
            ? subMeshSide !== 'right'
            : lateralityFilter === 'left'
              ? subMeshSide !== 'left'
              : lateralityFilter === 'both'
                ? subMeshSide === 'midline'
                : subMeshSide !== 'midline';
      const isHiddenSub =
        hiddenSubKeywords.size > 0 &&
        Array.from(hiddenSubKeywords).some(
          (kw) => (rawSubKey && rawSubKey.includes(kw)) || nodeName.includes(kw)
        );
      const isIsolatedOut = isolatedOrganId !== null && organId !== isolatedOrganId;
      const isFemaleSkinEnvelope =
        organId === 'f-kulit-tubuh-perempuan' &&
        !(rawSubKey && rawSubKey.includes('nail')) &&
        detectedOrgans.length > 1;
      const effectiveSkinOpacity =
        isFemaleSkinEnvelope && skinOpacity !== undefined ? skinOpacity : undefined;

      const visible =
        !isSystemOff &&
        !isHidden &&
        !isSideFilteredOut &&
        !isHiddenSub &&
        !isIsolatedOut &&
        !(effectiveSkinOpacity !== undefined && effectiveSkinOpacity <= 0.01);

      mesh.visible = visible;
      if (!visible) continue;

      material.clippingPlanes = clipPlanes;
      material.clipShadows = Boolean(clipPlanes);

      const isSubMatched =
        hasSubHighlight &&
        highlightedSubKeywords.some(
          (kw) => (rawSubKey && rawSubKey.includes(kw)) || nodeName.includes(kw)
        );
      const isSelected = selectedOrganId !== null && organId === selectedOrganId;
      const isHovered = hoveredOrganId !== null && organId === hoveredOrganId;
      const isOuterGhost =
        xrayOuterLayer &&
        isolatedOrganId === null &&
        !isSelected &&
        !isSubMatched &&
        organId !== null &&
        OUTER_SHELL_ORGANS.has(organId);

      const globalFade = opacityLevel < 0.99;

      // Allow raycasting right through semi-transparent female skin envelope in multi-system full-body view
      const skinBlocksPicking =
        !isFemaleSkinEnvelope ||
        detectedOrgans.length <= 2 ||
        (effectiveSkinOpacity !== undefined ? effectiveSkinOpacity >= 0.78 : base.opacity >= 0.78);

      if (!isOuterGhost && skinBlocksPicking && organ) {
        nextPickables.push(mesh);
      }

      if (effectiveSkinOpacity !== undefined && !isSelected && !isSubMatched) {
        const finalSkinOp = isOuterGhost ? Math.min(0.14, effectiveSkinOpacity) : effectiveSkinOpacity;
        mesh.castShadow = finalSkinOp > 0.72;
        mesh.receiveShadow = finalSkinOp > 0.45;
        material.color.copy(base.color);
        material.emissive.copy(base.emissive);
        material.emissiveIntensity = 0;
        material.opacity = finalSkinOp;
        material.transparent = finalSkinOp < 0.99;
        material.depthWrite = finalSkinOp > 0.75;
        material.needsUpdate = true;
        continue;
      }

      mesh.castShadow = !isOuterGhost && opacityLevel > 0.45;
      mesh.receiveShadow = !isOuterGhost;

      if (isSubMatched) {
        material.color.copy(base.color).lerp(new THREE.Color('#E0F2FE'), 0.3);
        material.emissive.copy(subHighlightEmissive);
        material.emissiveIntensity = 0.62;
        material.opacity = 1;
        material.transparent = false;
        material.depthWrite = true;
      } else if (hasSubHighlight) {
        // Gently fade sibling sub-meshes so the selected internal sub-structure shines clearly
        const targetOp = Math.min(base.opacity, opacityLevel * 0.42);
        material.color.copy(base.color);
        material.emissive.copy(base.emissive);
        material.emissiveIntensity = 0;
        material.opacity = targetOp;
        material.transparent = true;
        material.depthWrite = targetOp > 0.75;
      } else if (isSelected && detectedOrgans.length > 1) {
        material.color.copy(base.color).lerp(new THREE.Color('#E0F2FE'), 0.24);
        material.emissive.copy(highlightEmissive);
        material.emissiveIntensity = 0.5;
        material.opacity = 1;
        material.transparent = false;
        material.depthWrite = true;
      } else if (isOuterGhost) {
        material.color.copy(base.color);
        material.emissive.copy(base.emissive);
        material.emissiveIntensity = 0;
        material.opacity = 0.13;
        material.transparent = true;
        material.depthWrite = false;
      } else if (isHovered && interactivePicking && detectedOrgans.length > 1) {
        material.color.copy(base.color);
        material.emissive.copy(hoverEmissive);
        material.emissiveIntensity = 0.28;
        material.opacity = Math.min(base.opacity, opacityLevel);
        material.transparent = base.transparent || globalFade;
        material.depthWrite = !material.transparent;
      } else if (selectedOrganId !== null && detectedOrgans.length > 1) {
        const targetOp = Math.min(base.opacity, opacityLevel * 0.82);
        material.color.copy(base.color);
        material.emissive.copy(base.emissive);
        material.emissiveIntensity = 0;
        material.opacity = targetOp;
        material.transparent = targetOp < 0.99;
        material.depthWrite = targetOp > 0.5;
      } else {
        const targetOp = Math.min(base.opacity, opacityLevel);
        material.color.copy(base.color);
        material.emissive.copy(base.emissive);
        material.emissiveIntensity = 0;
        material.opacity = targetOp;
        material.transparent = base.transparent || targetOp < 0.99;
        material.depthWrite = !material.transparent || targetOp > 0.65;
      }
      material.needsUpdate = true;
    }

    pickableMeshesRef.current = nextPickables;
  }, [
    meshEntries,
    detectedOrgans.length,
    selectedOrganId,
    hoveredOrganId,
    hiddenOrganIds,
    enabledSystems,
    lateralityFilter,
    isolatedOrganId,
    xrayOuterLayer,
    skinOpacity,
    opacityLevel,
    activeClipPlane,
    highlightedSubKeywords,
    hiddenSubKeywords,
    interactivePicking,
  ]);

  // Compute non-intrusive 3D Spatial Anatomy Pins (accounting for current Exploded View displacement!)
  const computedPins = useMemo<ComputedPin3D[]>(() => {
    if (!showLabels) return [];

    if (customLabels && customLabels.length > 0) {
      const modelCenter = sceneBox.isEmpty()
        ? new THREE.Vector3()
        : sceneBox.getCenter(new THREE.Vector3());
      const sceneSize = sceneBox.isEmpty()
        ? new THREE.Vector3(2, 2, 2)
        : sceneBox.getSize(new THREE.Vector3());
      const pinScale = Math.min(1, Math.max(0.14, (sceneSize.length() * 0.5) / 1.8));
      const pins: ComputedPin3D[] = [];

      customLabels.forEach((lbl, idx) => {
        const matched = meshEntries.filter((e) => {
          if (hiddenOrganIds.has(e.organId || '')) return false;
          if (
            hiddenSubKeywords.size > 0 &&
            Array.from(hiddenSubKeywords).some(
              (kw) => (e.rawSubKey && e.rawSubKey.includes(kw)) || e.nodeName.includes(kw)
            )
          ) {
            return false;
          }
          return (
            (e.rawSubKey && e.rawSubKey.includes(lbl.meshKeyword)) ||
            e.nodeName.includes(lbl.meshKeyword)
          );
        });
        if (matched.length === 0) return;

        // Alternate left/right hemisphere mesh when multiple matched sub-meshes exist so pins fan out symmetrically
        const chosenMesh =
          matched.length > 1 ? matched[idx % matched.length] : matched[0];
        const pos = chosenMesh.centroid
          .clone()
          .addScaledVector(chosenMesh.explodeOffset, explodeFactor);

        // Gently push pin outward toward organ surface so labels don't pile up on the midline
        const outward = pos.clone().sub(modelCenter);
        if (outward.lengthSq() > 0.0001) {
          outward.normalize();
          pos.addScaledVector(outward, 0.22 * pinScale);
        }
        // Subtle alternating X spread if pin sits near midline
        if (Math.abs(pos.x - modelCenter.x) < 0.28 * pinScale) {
          pos.x += (idx % 2 === 0 ? 1 : -1) * 0.34 * pinScale;
        }

        const org = chosenMesh.organ;
        pins.push({
          id: lbl.id,
          title: lbl.title,
          subtitle: lbl.latinTitle,
          position: [pos.x, pos.y, pos.z],
          accentColor: org?.accentColor || '#38BDF8',
          organ: org,
          meshKeyword: lbl.meshKeyword,
        });
      });
      return pins;
    }

    // In Full Body / System view: pick up to 8 visible organs and pin their centroids
    const visibleOrgans: AnatomyOrgan[] = [];
    for (const oid of detectedOrgans) {
      if (hiddenOrganIds.has(oid)) continue;
      if (isolatedOrganId && isolatedOrganId !== oid) continue;
      const org = getOrganById(oid);
      if (!org) continue;
      if (enabledSystems && !enabledSystems.has(org.system)) continue;
      visibleOrgans.push(org);
    }

    // Prioritize selected organ + popular organs so full-body view stays clean & readable
    visibleOrgans.sort((a, b) => {
      if (a.id === selectedOrganId) return -1;
      if (b.id === selectedOrganId) return 1;
      if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
      return 0;
    });

    return visibleOrgans.slice(0, 8).flatMap((org) => {
      const orgMeshes = meshEntries.filter((e) => e.organId === org.id);
      if (orgMeshes.length === 0) return [];
      const acc = new THREE.Vector3();
      for (const m of orgMeshes) {
        acc.add(m.centroid.clone().addScaledVector(m.explodeOffset, explodeFactor));
      }
      acc.divideScalar(orgMeshes.length);
      return [
        {
          id: `pin-${org.id}`,
          title: org.name,
          subtitle: org.scientificName,
          position: [acc.x, acc.y, acc.z] as [number, number, number],
          accentColor: org.accentColor,
          organ: org,
        },
      ];
    });
  }, [
    showLabels,
    customLabels,
    sceneBox,
    meshEntries,
    detectedOrgans,
    hiddenOrganIds,
    hiddenSubKeywords,
    isolatedOrganId,
    enabledSystems,
    selectedOrganId,
    explodeFactor,
  ]);

  // Deterministic Three.js Raycaster intersection (clipping-plane aware!)
  const raycastAtClientPoint = useCallback(
    (clientX: number, clientY: number): MeshEntry | null => {
      const dom = gl.domElement;
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );

      camera.updateMatrixWorld();
      const raycaster = raycasterRef.current;
      raycaster.setFromCamera(ndc, camera);

      const hits = raycaster.intersectObjects(pickableMeshesRef.current, false);
      const clipPlane = activeClipPlaneRef.current;

      let sheerFallback: MeshEntry | null = null;
      for (const hit of hits) {
        // Skip geometry sliced away by the active cross-section plane so internal structures can be clicked!
        if (clipPlane && clipPlane.distanceToPoint(hit.point) < -0.0005) {
          continue;
        }
        const entry = meshEntryByUuidRef.current.get(hit.object.uuid);
        if (entry && entry.organ) {
          // Allow clicking through ultra-sheer serous membranes (e.g. perimetrium, broad ligament veil) onto solid organs beneath,
          // while still selecting the membrane itself if nothing solid lies behind it!
          if (entry.base.opacity < 0.35) {
            if (!sheerFallback) sheerFallback = entry;
            continue;
          }
          return entry;
        }
      }
      return sheerFallback;
    },
    [camera, gl]
  );

  const onSelectOrganRef = useRef(onSelectOrgan);
  onSelectOrganRef.current = onSelectOrgan;
  const onHoverChangeRef = useRef(onHoverChange);
  onHoverChangeRef.current = onHoverChange;
  const raycastAtClientPointRef = useRef(raycastAtClientPoint);
  raycastAtClientPointRef.current = raycastAtClientPoint;

  // Unified Mouse + Touch Pointer Listener on R3F's active event surface
  useEffect(() => {
    if (!interactivePicking) return;
    const dom = (events.connected as HTMLElement | undefined) || gl.domElement;

    let downX = 0;
    let downY = 0;
    let maxDragDist = 0;
    let activePointerId: number | null = null;
    let multiTouchGesture = false;
    const activePointers = new Set<number>();

    const onPointerDown = (ev: PointerEvent) => {
      // Ignore clicks originating on HTML 3D Label overlay buttons
      if ((ev.target as HTMLElement | null)?.closest?.('[data-anatomy-pin="true"]')) {
        return;
      }
      activePointers.add(ev.pointerId);
      if (activePointers.size > 1) {
        multiTouchGesture = true;
        return;
      }
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      multiTouchGesture = false;
      activePointerId = ev.pointerId;
      downX = ev.clientX;
      downY = ev.clientY;
      maxDragDist = 0;
    };

    const onPointerUp = (ev: PointerEvent) => {
      activePointers.delete(ev.pointerId);
      if (multiTouchGesture) {
        if (activePointers.size === 0) multiTouchGesture = false;
        return;
      }
      if (ev.pointerId !== activePointerId) return;
      activePointerId = null;

      if ((ev.target as HTMLElement | null)?.closest?.('[data-anatomy-pin="true"]')) {
        return;
      }

      const finalDist = Math.max(
        maxDragDist,
        Math.hypot(ev.clientX - downX, ev.clientY - downY)
      );

      const maxTapDist = ev.pointerType === 'touch' ? 14 : 7;
      if (finalDist > maxTapDist) return;

      const hitEntry = raycastAtClientPointRef.current(ev.clientX, ev.clientY);
      if (hitEntry && hitEntry.organ) {
        onSelectOrganRef.current?.(hitEntry.organ, {
          nodeName: hitEntry.nodeName,
          substructureLabel: hitEntry.substructureLabel,
          rawSubKey: hitEntry.rawSubKey,
          subMeshSide: hitEntry.subMeshSide,
        });
      } else {
        onSelectOrganRef.current?.(null, null);
      }
    };

    const onPointerCancel = (ev: PointerEvent) => {
      activePointers.delete(ev.pointerId);
      if (activePointers.size === 0) {
        multiTouchGesture = false;
        activePointerId = null;
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId === activePointerId) {
        const d = Math.hypot(ev.clientX - downX, ev.clientY - downY);
        if (d > maxDragDist) maxDragDist = d;
      }
      if (ev.pointerType !== 'mouse') return;
      if (ev.buttons !== 0) {
        dom.style.cursor = 'grabbing';
        return;
      }
      const now = performance.now();
      if (now - lastHoverCheck < 28) return;
      lastHoverCheck = now;

      const hitEntry = raycastAtClientPointRef.current(ev.clientX, ev.clientY);
      if (hitEntry && hitEntry.organ) {
        setHoveredOrganId((prev) => (prev === hitEntry.organ!.id ? prev : hitEntry.organ!.id));
        onHoverChangeRef.current({
          organ: hitEntry.organ,
          subLabel: hitEntry.substructureLabel,
        });
        dom.style.cursor = 'pointer';
      } else {
        setHoveredOrganId((prev) => (prev === null ? prev : null));
        onHoverChangeRef.current(null);
        dom.style.cursor = 'grab';
      }
    };

    const onPointerLeave = () => {
      setHoveredOrganId(null);
      onHoverChangeRef.current(null);
      dom.style.cursor = 'auto';
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerCancel);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerCancel);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.style.cursor = 'auto';
    };
  }, [gl, events.connected, interactivePicking]);

  // Smooth camera transition frame loop
  useFrame((_, delta) => {
    const goal = cameraGoalRef.current;
    const controls = controlsRef.current;
    if (!goal.active || !controls) return;

    const factor = 1 - Math.exp(-9 * delta);
    camera.position.lerp(goal.position, factor);
    controls.target.lerp(goal.target, factor);
    controls.update();

    if (
      camera.position.distanceTo(goal.position) < 0.012 &&
      controls.target.distanceTo(goal.target) < 0.008
    ) {
      camera.position.copy(goal.position);
      controls.target.copy(goal.target);
      controls.update();
      goal.active = false;
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableRotate
        enableZoom
        enablePan
        rotateSpeed={0.85}
        zoomSpeed={0.95}
        panSpeed={0.75}
        minDistance={0.16}
        maxDistance={12.5}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
        autoRotate={autoRotate && !selectedOrganId && !hoveredOrganId && !showLabels}
        autoRotateSpeed={0.85}
        onStart={() => {
          cameraGoalRef.current.active = false;
        }}
      />

      {/* Professional Medical 3D Studio 3-Point Soft Shadow Lighting */}
      <hemisphereLight args={['#FFF8F0', '#182436', 0.48]} />
      <ambientLight intensity={0.18} color="#F8FAFC" />
      <directionalLight
        castShadow
        position={[3.8, 5.4, 5.2]}
        intensity={1.52}
        color="#FFF9F2"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
        shadow-bias={-0.00035}
        shadow-normalBias={0.012}
      />
      <directionalLight position={[-4.8, 2.2, 3.4]} intensity={0.56} color="#D8EAFE" />
      <directionalLight position={[0.6, 3.8, -5.4]} intensity={0.66} color="#E2E8F0" />
      <directionalLight position={[0, -4.6, 2.4]} intensity={0.26} color="#CBD5E1" />

      <primitive object={clonedScene} />

      <ContactShadows
        position={[0, sceneBox.isEmpty() ? -1.82 : sceneBox.min.y - 0.025, 0]}
        opacity={0.44}
        scale={4.2}
        blur={2.4}
        far={2.5}
        resolution={256}
        frames={1}
        color="#040A12"
      />

      {/* 3D Spatial Anatomy Callout Pins */}
      {computedPins.map((pin) => {
        const isActivePin =
          (pin.meshKeyword && highlightedSubKeywords.includes(pin.meshKeyword)) ||
          (!pin.meshKeyword && pin.organ?.id === selectedOrganId);

        return (
          <Html
            key={pin.id}
            position={pin.position}
            center
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              data-anatomy-pin="true"
              onClick={(e) => {
                e.stopPropagation();
                if (pin.meshKeyword && onSelectSubstructure) {
                  onSelectSubstructure(pin.meshKeyword, pin.title);
                } else if (pin.organ) {
                  onSelectOrgan?.(pin.organ, {
                    nodeName: pin.organ.modelNodeName,
                    substructureLabel: pin.title,
                    rawSubKey: pin.meshKeyword || null,
                  });
                }
              }}
              className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left shadow-lg backdrop-blur-md transition-all whitespace-nowrap ${
                isActivePin
                  ? 'border-[#38BDF8] bg-[#1976D2] text-white scale-105'
                  : 'border-white/25 bg-[#101C2C]/88 text-slate-100 hover:border-[#60A5FA] hover:bg-[#101C2C]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0 ring-2 ring-white/30"
                style={{ backgroundColor: isActivePin ? '#FFFFFF' : pin.accentColor }}
              />
              <span className="text-[11px] font-semibold leading-none">{pin.title}</span>
            </button>
          </Html>
        );
      })}
    </>
  );
}

export const AnatomyCanvas = forwardRef<AnatomyCanvasHandle, AnatomyCanvasProps>(
  function AnatomyCanvas(
    {
      modelPath,
      expectedFileName,
      license,
      cameraDistance = 5.65,
      verticalOffset = -0.06,
      selectedOrganId = null,
      hiddenOrganIds,
      enabledSystems,
      lateralityFilter = 'all',
      isolatedOrganId = null,
      xrayOuterLayer = false,
      skinOpacity,
      opacityLevel = 1,
      explodeFactor = 0,
      clipAxis = 'none',
      clipOffset = 1,
      showLabels = false,
      customLabels,
      highlightedSubKeywords,
      hiddenSubKeywords,
      autoRotate = false,
      interactivePicking = true,
      onSelectOrgan,
      onSelectSubstructure,
      onSceneOrgansDetected,
    },
    ref
  ) {
    const emptyHidden = useMemo(() => new Set<string>(), []);
    const emptyHiddenSubs = useMemo(() => new Set<string>(), []);
    const emptyHighlightedSubs = useMemo<string[]>(() => [], []);

    const activeHidden = hiddenOrganIds || emptyHidden;
    const activeHiddenSubs = hiddenSubKeywords || emptyHiddenSubs;
    const activeHighlightedSubs = highlightedSubKeywords || emptyHighlightedSubs;

    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const organBoxesRef = useRef<Map<string, THREE.Box3>>(new Map());
    const meshEntriesRef = useRef<MeshEntry[]>([]);
    const calibratedDistanceRef = useRef<number>(cameraDistance);
    const calibratedCenterRef = useRef<THREE.Vector3>(new THREE.Vector3(0, verticalOffset, 0));
    const cameraGoalRef = useRef<CameraGoal>({
      position: new THREE.Vector3(0, verticalOffset + 0.1, cameraDistance),
      target: new THREE.Vector3(0, verticalOffset, 0),
      active: false,
    });

    const [retryNonce, setRetryNonce] = useState(0);
    const [hoverInfo, setHoverInfo] = useState<{
      organ: AnatomyOrgan;
      subLabel: string | null;
    } | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        setCameraView(preset: CameraViewPreset) {
          const controls = controlsRef.current;
          if (controls) {
            controls.object.up.set(0, 1, 0);
          }

          let target = calibratedCenterRef.current.clone();
          let dist = calibratedDistanceRef.current || cameraDistance;

          if (preset !== 'reset' && isolatedOrganId) {
            const isoBox = organBoxesRef.current.get(isolatedOrganId);
            if (isoBox && !isoBox.isEmpty()) {
              target = isoBox.getCenter(new THREE.Vector3());
              const sz = isoBox.getSize(new THREE.Vector3());
              const maxDim = Math.max(sz.x, sz.y, sz.z);
              dist = Math.min(dist, Math.max(0.28, maxDim * 2.45));
            }
          } else if (activeHidden.size > 0) {
            // Frame currently visible organs snugly when a guided learning mode hides other organs!
            const visBox = new THREE.Box3();
            for (const [oid, box] of organBoxesRef.current.entries()) {
              if (!activeHidden.has(oid) && !box.isEmpty()) {
                visBox.union(box);
              }
            }
            if (!visBox.isEmpty()) {
              target = visBox.getCenter(new THREE.Vector3());
              const sz = visBox.getSize(new THREE.Vector3());
              const halfFovRad = (40 * Math.PI) / 360;
              const needH = (sz.y * 0.5) / Math.tan(halfFovRad);
              const needW = (Math.max(sz.x, sz.z) * 0.54) / Math.tan(halfFovRad);
              const maxSpan = Math.max(sz.x, sz.y, sz.z);
              dist = Math.max(0.32, Math.max(needH, needW, maxSpan * 1.15) * 1.32);
            }
          }

          const elev = 0.08 * Math.min(1, dist / 4.5);
          let pos: THREE.Vector3;
          if (preset === 'front') {
            pos = new THREE.Vector3(target.x, target.y + elev, target.z + dist);
          } else if (preset === 'back') {
            pos = new THREE.Vector3(target.x, target.y + elev, target.z - dist);
          } else if (preset === 'left') {
            pos = new THREE.Vector3(target.x - dist, target.y + elev, target.z);
          } else if (preset === 'right') {
            pos = new THREE.Vector3(target.x + dist, target.y + elev, target.z);
          } else if (preset === 'top') {
            // Slight Z epsilon avoids OrbitControls polar singularity at straight-down angle
            pos = new THREE.Vector3(target.x, target.y + dist, target.z + 0.015 * Math.min(1, dist));
          } else if (preset === 'bottom') {
            pos = new THREE.Vector3(target.x, target.y - dist, target.z + 0.015 * Math.min(1, dist));
          } else {
            target = calibratedCenterRef.current.clone();
            pos = new THREE.Vector3(target.x, target.y + elev, target.z + dist);
          }

          cameraGoalRef.current = { position: pos, target, active: true };
        },
        zoomIn() {
          const controls = controlsRef.current;
          if (!controls) return;
          const baseTarget = cameraGoalRef.current.active
            ? cameraGoalRef.current.target.clone()
            : controls.target.clone();
          const basePos = cameraGoalRef.current.active
            ? cameraGoalRef.current.position.clone()
            : controls.object.position.clone();

          const offset = basePos.sub(baseTarget);
          if (offset.lengthSq() < 0.0001) offset.set(0, 0.1, cameraDistance);
          const nextLen = Math.max(0.18, offset.length() * 0.76);
          offset.setLength(nextLen);

          cameraGoalRef.current = {
            position: baseTarget.clone().add(offset),
            target: baseTarget,
            active: true,
          };
        },
        zoomOut() {
          const controls = controlsRef.current;
          if (!controls) return;
          const baseTarget = cameraGoalRef.current.active
            ? cameraGoalRef.current.target.clone()
            : controls.target.clone();
          const basePos = cameraGoalRef.current.active
            ? cameraGoalRef.current.position.clone()
            : controls.object.position.clone();

          const offset = basePos.sub(baseTarget);
          if (offset.lengthSq() < 0.0001) offset.set(0, 0.1, cameraDistance);
          const nextLen = Math.min(12, offset.length() * 1.26);
          offset.setLength(nextLen);

          cameraGoalRef.current = {
            position: baseTarget.clone().add(offset),
            target: baseTarget,
            active: true,
          };
        },
        focusOrgan(organId: string) {
          const box = organBoxesRef.current.get(organId);
          const controls = controlsRef.current;
          if (!box || box.isEmpty() || !controls) return;

          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const maxCap = calibratedDistanceRef.current || cameraDistance;
          const desiredDist = Math.min(maxCap, Math.max(0.26, maxDim * 2.35));

          const cam = controls.object;
          const dir = cam.position.clone().sub(controls.target);
          if (dir.lengthSq() < 0.001) dir.set(0, 0.1, 1);
          dir.normalize();

          cameraGoalRef.current = {
            position: center.clone().addScaledVector(dir, desiredDist),
            target: center,
            active: true,
          };
        },
        focusSubstructure(keyword: string) {
          const controls = controlsRef.current;
          if (!controls) return;
          const matched = meshEntriesRef.current.filter(
            (e) => (e.rawSubKey && e.rawSubKey.includes(keyword)) || e.nodeName.includes(keyword)
          );
          if (matched.length === 0) return;

          const subBox = new THREE.Box3();
          for (const m of matched) {
            subBox.union(new THREE.Box3().setFromObject(m.mesh));
          }
          if (subBox.isEmpty()) return;

          const center = subBox.getCenter(new THREE.Vector3());
          const size = subBox.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const maxCap = calibratedDistanceRef.current || cameraDistance;
          const desiredDist = Math.min(maxCap, Math.max(0.22, maxDim * 2.65));

          const cam = controls.object;
          const dir = cam.position.clone().sub(controls.target);
          if (dir.lengthSq() < 0.001) dir.set(0, 0.1, 1);
          dir.normalize();

          cameraGoalRef.current = {
            position: center.clone().addScaledVector(dir, desiredDist),
            target: center,
            active: true,
          };
        },
      }),
      [cameraDistance, isolatedOrganId, activeHidden]
    );

    return (
      <div className="relative h-full w-full select-none overflow-hidden touch-none bg-radial from-[#162942] via-[#101C2C] to-[#0A121D]">
        {/* Subtle Medical Tech Grid & Center Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-medical-grid opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, rgba(25, 118, 210, 0.20) 0%, transparent 62%)',
          }}
        />

        {/* Precision Medical Viewport Corner Reticles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t border-l border-[#60A5FA]/30 rounded-tl-xs"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t border-r border-[#60A5FA]/30 rounded-tr-xs"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-[#60A5FA]/30 rounded-bl-xs"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b border-r border-[#60A5FA]/30 rounded-br-xs"
        />

        {/* Hover Tooltip Pill */}
        {interactivePicking && hoverInfo && (
          <div className="pointer-events-none absolute top-14 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#60A5FA]/40 bg-[#101C2C]/92 px-3.5 py-1.5 text-center shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: hoverInfo.organ.accentColor }}
              />
              <span>{hoverInfo.organ.name}</span>
              <span className="text-slate-300 italic hidden sm:inline">
                ({hoverInfo.subLabel || hoverInfo.organ.scientificName})
              </span>
            </div>
          </div>
        )}

        <ModelErrorBoundary
          key={`${modelPath}-${retryNonce}`}
          modelPath={modelPath}
          expectedFileName={expectedFileName}
          license={license}
          onRetry={() => setRetryNonce((n) => n + 1)}
        >
          <LoadingOverlay />
          <Canvas
            shadows
            dpr={[1, 2]}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.98,
            }}
            camera={{
              position: [0, verticalOffset + 0.1, cameraDistance],
              fov: 40,
              near: 0.015,
              far: 60,
            }}
          >
            <Suspense fallback={null}>
              <SceneContent
                modelPath={modelPath}
                cameraDistance={cameraDistance}
                verticalOffset={verticalOffset}
                selectedOrganId={selectedOrganId}
                hiddenOrganIds={activeHidden}
                enabledSystems={enabledSystems}
                lateralityFilter={lateralityFilter}
                isolatedOrganId={isolatedOrganId}
                xrayOuterLayer={xrayOuterLayer}
                skinOpacity={skinOpacity}
                opacityLevel={opacityLevel}
                explodeFactor={explodeFactor}
                clipAxis={clipAxis}
                clipOffset={clipOffset}
                showLabels={showLabels}
                customLabels={customLabels}
                highlightedSubKeywords={activeHighlightedSubs}
                hiddenSubKeywords={activeHiddenSubs}
                autoRotate={autoRotate}
                interactivePicking={interactivePicking}
                onSelectOrgan={onSelectOrgan}
                onSelectSubstructure={onSelectSubstructure}
                onHoverChange={setHoverInfo}
                onSceneOrgansDetected={onSceneOrgansDetected}
                controlsRef={controlsRef}
                cameraGoalRef={cameraGoalRef}
                calibratedDistanceRef={calibratedDistanceRef}
                calibratedCenterRef={calibratedCenterRef}
                organBoxesRef={organBoxesRef}
                meshEntriesRef={meshEntriesRef}
              />
            </Suspense>
          </Canvas>
        </ModelErrorBoundary>
      </div>
    );
  }
);
