import systemsData from './systems.json';
import organsData from './organs.json';
import modelsConfigData from './modelsConfig.json';
import quizData from './quiz.json';
import { COMPARATIVE_PAIRS } from './comparativePairs';
import {
  runAutomatedAnatomyAudit,
  type BilateralAuditReport,
} from '../utils/anatomyAuditEngine';
import type {
  AnatomyHierarchyNode,
  AnatomyOrgan,
  AnatomySystem,
  ComparativePair,
  ExplorerModeId,
  Laterality,
  LateralityFilter,
  ModelAssetConfig,
  QuizQuestion,
  QuizSessionResult,
  SystemId,
} from '../types/anatomy';

export const ANATOMY_SYSTEMS = systemsData as AnatomySystem[];
export const ANATOMY_ORGANS = organsData as AnatomyOrgan[];
export const MODEL_CONFIGS = modelsConfigData as ModelAssetConfig[];
export const QUIZ_QUESTIONS = quizData as QuizQuestion[];
export { COMPARATIVE_PAIRS };

export const AUTOMATED_ANATOMY_AUDIT: BilateralAuditReport =
  runAutomatedAnatomyAudit(ANATOMY_ORGANS);

const SUBSTRUCTURE_TRANSLATIONS: Record<string, string> = {
  FMA7338: 'Segmen Apikal Paru Kanan (Lobus Superior)',
  FMA7339: 'Segmen Posterior Paru Kanan (Lobus Superior)',
  FMA7359: 'Segmen Anterior Paru Kanan (Lobus Superior)',
  FMA7361: 'Segmen Lateral Paru Kanan (Lobus Medius)',
  FMA7360: 'Segmen Medial Paru Kanan (Lobus Medius)',
  FMA7366: 'Segmen Superior Paru Kanan (Lobus Inferior)',
  FMA7364: 'Segmen Basal Anterior Paru Kanan (Lobus Inferior)',
  FMA7363: 'Segmen Basal Lateral Paru Kanan (Lobus Inferior)',
  FMA7362: 'Segmen Basal Posterior Paru Kanan (Lobus Inferior)',
  FMA7372: 'Segmen Apikoposterior Paru Kiri (Lobus Superior)',
  FMA7373: 'Segmen Anterior Paru Kiri (Lobus Superior)',
  FMA7374: 'Segmen Lingula Superior Paru Kiri',
  FMA7375: 'Segmen Lingula Inferior Paru Kiri',
  FMA7376: 'Segmen Superior Paru Kiri (Lobus Inferior)',
  FMA7378: 'Segmen Basal Anterior Paru Kiri (Lobus Inferior)',
  FMA7379: 'Segmen Basal Lateral Paru Kiri (Lobus Inferior)',
  FMA7380: 'Segmen Basal Posterior Paru Kiri (Lobus Inferior)',
  FMA7394: 'Trakea Utama (Midline)',
  'right-bronchial-tree': 'Pohon Bronkus Kanan (Right Bronchial Tree)',
  'left-bronchial-tree': 'Pohon Bronkus Kiri (Left Bronchial Tree)',
  'right-atrium': 'Atrium Kanan Jantung',
  'left-atrium': 'Atrium Kiri Jantung',
  'right-ventricle': 'Ventrikel Kanan Jantung',
  'left-ventricle': 'Ventrikel Kiri Jantung',
  'ventricular-wall': 'Miokardium & Septum Interventrikularis',
  'ascending-aorta': 'Aorta Asendens',
  'aortic-arch': 'Arkus Aorta',
  'pulmonary-trunk': 'Trunkus Pulmonalis',
  'superior-vena-cava': 'Vena Kava Superior',
  'left-coronary': 'Arteri Koronaria Kiri',
  'right-coronary': 'Arteri Koronaria Kanan',
  'kidney-capsule': 'Kapsul Fibrosa Ginjal',
  'outer-cortex-of-kidney': 'Korteks Renalis Luar',
  'renal-column': 'Kolumna Renalis Bertin',
  'renal-pelvis': 'Pelvis Renalis & Kaliks Mayor-Minor',
  'hilum-of-kidney': 'Hilum Renalis',
  'optic-chiasm': 'Kiasma Optikum (Persilangan Jalur Visual)',
  'cauda-equina': 'Cauda Equina (Akar Lumbosakral)',
};

const organByIdMap = new Map<string, AnatomyOrgan>();
const organByMeshNameMap = new Map<string, AnatomyOrgan>();
const systemByIdMap = new Map<SystemId, AnatomySystem>();
const systemBySlugMap = new Map<string, AnatomySystem>();
const modelByModeMap = new Map<ExplorerModeId, ModelAssetConfig>();

for (const sys of ANATOMY_SYSTEMS) {
  systemByIdMap.set(sys.id, sys);
  systemBySlugMap.set(sys.slug, sys);
}

for (const cfg of MODEL_CONFIGS) {
  modelByModeMap.set(cfg.id, cfg);
}

for (const organ of ANATOMY_ORGANS) {
  organByIdMap.set(organ.id, organ);
  if (organ.legacyAliases) {
    for (const alias of organ.legacyAliases) {
      if (!organByIdMap.has(alias)) {
        organByIdMap.set(alias, organ);
      }
    }
  }
  organByMeshNameMap.set(organ.modelNodeName, organ);
  for (const meshName of organ.meshNames) {
    organByMeshNameMap.set(meshName, organ);
  }
  if (organ.detailMeshNames) {
    for (const dName of organ.detailMeshNames) {
      organByMeshNameMap.set(dName, organ);
    }
  }
}

export function getSystemById(id: SystemId): AnatomySystem | undefined {
  return systemByIdMap.get(id);
}

export function getSystemBySlugOrId(slugOrId: string): AnatomySystem | undefined {
  return systemBySlugMap.get(slugOrId) || systemByIdMap.get(slugOrId as SystemId);
}

export function getOrganById(id: string): AnatomyOrgan | undefined {
  return organByIdMap.get(id);
}

export function getOrgansBySystem(systemId: SystemId): AnatomyOrgan[] {
  return ANATOMY_ORGANS.filter((o) => o.system === systemId);
}

export function getPopularOrgans(): AnatomyOrgan[] {
  return ANATOMY_ORGANS.filter((o) => o.isPopular);
}

export function getModelConfig(mode: ExplorerModeId): ModelAssetConfig {
  return modelByModeMap.get(mode) || MODEL_CONFIGS[0];
}

export function getDefaultEnabledSystems(): SystemId[] {
  return ANATOMY_SYSTEMS.filter((s) => s.defaultEnabledInFullBody !== false).map((s) => s.id);
}

export function getComparativePairsForOrgan(organId?: string | null): ComparativePair[] {
  if (!organId) return COMPARATIVE_PAIRS;
  const direct = COMPARATIVE_PAIRS.filter(
    (p) => p.leftOrganId === organId || p.rightOrganId === organId
  );
  return direct.length > 0 ? direct : COMPARATIVE_PAIRS;
}

export function matchesLateralityFilter(
  laterality: Laterality,
  filter: LateralityFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'right') return laterality === 'right' || laterality === 'bilateral';
  if (filter === 'left') return laterality === 'left' || laterality === 'bilateral';
  if (filter === 'both') {
    return laterality === 'right' || laterality === 'left' || laterality === 'bilateral';
  }
  return laterality === 'midline' || laterality === 'unpaired';
}

export function inferSubMeshSide(
  rawSubKey: string | null | undefined,
  organLaterality?: Laterality
): 'right' | 'left' | 'midline' {
  if (organLaterality === 'right') return 'right';
  if (organLaterality === 'left') return 'left';
  if (organLaterality === 'unpaired' || organLaterality === 'midline') return 'midline';
  if (!rawSubKey) return 'midline';
  const s = rawSubKey.toLowerCase();
  if (s.startsWith('right-') || s.includes('-right-')) return 'right';
  if (s.startsWith('left-') || s.includes('-left-')) return 'left';
  return 'midline';
}

export function formatSubstructureName(rawSub: string | null): string | null {
  if (!rawSub) return null;
  const trimmed = rawSub.trim();
  if (!trimmed) return null;
  if (SUBSTRUCTURE_TRANSLATIONS[trimmed]) {
    return SUBSTRUCTURE_TRANSLATIONS[trimmed];
  }

  let sidePrefix = '';
  let core = trimmed;
  if (core.startsWith('right-')) {
    sidePrefix = 'Kanan (Right): ';
    core = core.slice('right-'.length);
  } else if (core.startsWith('left-')) {
    sidePrefix = 'Kiri (Left): ';
    core = core.slice('left-'.length);
  }

  if (SUBSTRUCTURE_TRANSLATIONS[core]) {
    return `${sidePrefix}${SUBSTRUCTURE_TRANSLATIONS[core]}`;
  }
  if (core.startsWith('renal-pyramid-')) {
    const seg = core.replace('renal-pyramid-', '').toUpperCase();
    return `${sidePrefix}Piramida Medula Renalis (Segmen ${seg})`;
  }
  if (core.startsWith('renal-papilla-')) {
    const seg = core.replace('renal-papilla-', '').toUpperCase();
    return `${sidePrefix}Papila Renalis (Segmen ${seg})`;
  }

  const pretty = core
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  return `${sidePrefix}${pretty}`;
}

export function resolveOrganFromNodeName(nodeName: string | null | undefined): {
  organ: AnatomyOrgan | undefined;
  substructureLabel: string | null;
  rawSubKey: string | null;
  subMeshSide: 'right' | 'left' | 'midline';
  rawNodeName: string;
} {
  if (!nodeName) {
    return {
      organ: undefined,
      substructureLabel: null,
      rawSubKey: null,
      subMeshSide: 'midline',
      rawNodeName: '',
    };
  }

  const cleanName = nodeName.replace(/_\d+$/, '');
  const direct = organByMeshNameMap.get(nodeName) || organByMeshNameMap.get(cleanName);
  const parts = cleanName.split('__');
  const rawSubKey = parts.length > 1 ? parts.slice(1).join('__') : null;
  const formattedSub = formatSubstructureName(rawSubKey);

  if (direct) {
    return {
      organ: direct,
      substructureLabel: formattedSub,
      rawSubKey,
      subMeshSide: inferSubMeshSide(rawSubKey, direct.laterality),
      rawNodeName: nodeName,
    };
  }

  if (parts.length > 0) {
    const byPrefix = organByIdMap.get(parts[0]);
    if (byPrefix) {
      return {
        organ: byPrefix,
        substructureLabel: formattedSub,
        rawSubKey,
        subMeshSide: inferSubMeshSide(rawSubKey, byPrefix.laterality),
        rawNodeName: nodeName,
      };
    }
  }

  return {
    organ: undefined,
    substructureLabel: null,
    rawSubKey: null,
    subMeshSide: 'midline',
    rawNodeName: nodeName,
  };
}

function flattenHierarchyText(nodes?: AnatomyHierarchyNode[]): string {
  if (!nodes || nodes.length === 0) return '';
  const chunks: string[] = [];
  const walk = (list: AnatomyHierarchyNode[]) => {
    for (const n of list) {
      chunks.push(n.name);
      if (n.latinName) chunks.push(n.latinName);
      if (n.description) chunks.push(n.description);
      if (n.meshKeywords) chunks.push(...n.meshKeywords);
      if (n.children) walk(n.children);
    }
  };
  walk(nodes);
  return chunks.join(' ');
}

export interface SubstructureSearchMatch {
  organ: AnatomyOrgan;
  matchedSubstructure: {
    id: string;
    name: string;
    latinName?: string;
    meshKeyword?: string;
    status: AnatomyHierarchyNode['status'];
  } | null;
}

export function searchAnatomyStructures(
  query: string,
  systemFilter: SystemId | 'all' = 'all',
  lateralityFilter: LateralityFilter = 'all'
): SubstructureSearchMatch[] {
  const normalized = query.trim().toLowerCase();
  const results: SubstructureSearchMatch[] = [];

  for (const organ of ANATOMY_ORGANS) {
    if (systemFilter !== 'all' && organ.system !== systemFilter) {
      continue;
    }
    if (!matchesLateralityFilter(organ.laterality, lateralityFilter)) {
      continue;
    }

    if (!normalized) {
      results.push({ organ, matchedSubstructure: null });
      continue;
    }

    let matchedSub: SubstructureSearchMatch['matchedSubstructure'] = null;
    const findSub = (nodes?: AnatomyHierarchyNode[]) => {
      if (!nodes) return;
      for (const node of nodes) {
        if (node.children && node.children.length > 0) {
          findSub(node.children);
        }
        if (!matchedSub) {
          const nodeText = [
            node.name,
            node.latinName || '',
            ...(node.meshKeywords || []),
          ]
            .join(' ')
            .toLowerCase();
          if (nodeText.includes(normalized)) {
            matchedSub = {
              id: node.id,
              name: node.name,
              latinName: node.latinName,
              meshKeyword: node.meshKeywords?.[0],
              status: node.status,
            };
          }
        }
      }
    };
    findSub(organ.hierarchy);

    const organHaystack = [
      organ.name,
      organ.englishName,
      organ.scientificName,
      organ.systemName,
      organ.laterality,
      organ.parentStructure,
      organ.location,
      organ.structure,
      organ.function,
      ...(organ.nervePathway?.branches || []),
      ...organ.keySubstructures,
      flattenHierarchyText(organ.hierarchy),
    ]
      .join(' ')
      .toLowerCase();

    if (organHaystack.includes(normalized) || matchedSub) {
      results.push({ organ, matchedSubstructure: matchedSub });
    }
  }

  return results;
}

export function searchOrgans(query: string, systemFilter: SystemId | 'all' = 'all'): AnatomyOrgan[] {
  return searchAnatomyStructures(query, systemFilter).map((r) => r.organ);
}

export function getQuizQuestions(systemFilter: SystemId | 'all' = 'all'): QuizQuestion[] {
  if (systemFilter === 'all') return QUIZ_QUESTIONS;
  return QUIZ_QUESTIONS.filter((q) => q.system === systemFilter);
}

const QUIZ_RESULT_STORAGE_KEY = 'anatomy3d_latest_quiz_result_v1';

export function saveLatestQuizResult(result: QuizSessionResult): void {
  try {
    sessionStorage.setItem(QUIZ_RESULT_STORAGE_KEY, JSON.stringify(result));
    localStorage.setItem(QUIZ_RESULT_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors in restricted privacy modes
  }
}

export function loadLatestQuizResult(): QuizSessionResult | null {
  try {
    const raw =
      sessionStorage.getItem(QUIZ_RESULT_STORAGE_KEY) ||
      localStorage.getItem(QUIZ_RESULT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as QuizSessionResult;
  } catch {
    return null;
  }
}
