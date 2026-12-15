import systemsData from './systems.json';
import organsData from './organs.json';
import modelsConfigData from './modelsConfig.json';
import quizData from './quiz.json';
import femaleSystemsData from './femaleSystems.json';
import femaleOrgansData from './femaleOrgans.json';
import femaleModelsConfigData from './femaleModelsConfig.json';
import femaleQuizData from './femaleQuiz.json';
import { COMPARATIVE_PAIRS } from './comparativePairs';
import { FEMALE_COMPARATIVE_PAIRS } from './femaleComparativePairs';
import {
  runAutomatedAnatomyAudit,
  type BilateralAuditReport,
} from '../utils/anatomyAuditEngine';
import type {
  AnatomyHierarchyNode,
  AnatomyModelId,
  AnatomyOrgan,
  AnatomySystem,
  ComparativePair,
  ExplorerModeId,
  Laterality,
  LateralityFilter,
  ModelAssetConfig,
  ModelCategory,
  QuizQuestion,
  QuizSessionResult,
  SystemId,
} from '../types/anatomy';

function slugifyId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeMaleOrgan(raw: AnatomyOrgan): AnatomyOrgan {
  const isMaleSpecific =
    raw.system === 'reproductive' ||
    raw.id === 'panggul' ||
    raw.id === 'uretra-sfingter';
  const modelCategory: ModelCategory = raw.model_type || (isMaleSpecific ? 'Male' : 'Shared Anatomy');
  const isBilateral =
    raw.laterality === 'right' ||
    raw.laterality === 'left' ||
    raw.laterality === 'bilateral';

  return {
    ...raw,
    model_type: modelCategory,
    system_id: raw.system_id || raw.system,
    structure_name: raw.structure_name || raw.name,
    latin_name: raw.latin_name || raw.scientificName,
    anatomical_side: raw.anatomical_side || raw.laterality,
    parent_structure_id: raw.parent_structure_id || slugifyId(raw.parentStructure || raw.system),
    anatomical_position: raw.anatomical_position || raw.location,
    mesh_reference: raw.mesh_reference || {
      glbPath: raw.modelPath,
      detailGlbPath: raw.detailModelPath,
      meshNodeNames: raw.meshNames,
      verifiedMeshCount: raw.meshNames.length,
    },
    visibility: raw.visibility ?? true,
    is_bilateral: raw.is_bilateral ?? isBilateral,
    anatomical_metadata: raw.anatomical_metadata || {
      tissueComposition: raw.structure,
      vascularSupply: raw.systemRelation,
      innervation: raw.nervePathway
        ? `${raw.nervePathway.origin} -> ${raw.nervePathway.innervationTarget}`
        : undefined,
      medicalEducationInfo: raw.description,
    },
  };
}

// Strict Section 13 separation: exclude female 'uterus-ovarium' from active Male Anatomy dataset
const rawMaleOrgans = (organsData as AnatomyOrgan[]).filter((o) => o.id !== 'uterus-ovarium');

export const MALE_SYSTEMS = systemsData as AnatomySystem[];
export const MALE_ORGANS: AnatomyOrgan[] = rawMaleOrgans.map(normalizeMaleOrgan);
export const MALE_MODEL_CONFIGS = modelsConfigData as ModelAssetConfig[];
export const MALE_QUIZ_QUESTIONS = quizData as QuizQuestion[];

export const FEMALE_SYSTEMS = femaleSystemsData as AnatomySystem[];
export const FEMALE_ORGANS = femaleOrgansData as AnatomyOrgan[];
export const FEMALE_MODEL_CONFIGS = femaleModelsConfigData as ModelAssetConfig[];
export const FEMALE_QUIZ_QUESTIONS = femaleQuizData as QuizQuestion[];

// Backward-compatible default exports pointing to Male Anatomy
export const ANATOMY_SYSTEMS = MALE_SYSTEMS;
export const ANATOMY_ORGANS = MALE_ORGANS;
export const MODEL_CONFIGS = MALE_MODEL_CONFIGS;
export const QUIZ_QUESTIONS = MALE_QUIZ_QUESTIONS;
export { COMPARATIVE_PAIRS, FEMALE_COMPARATIVE_PAIRS };

export const MALE_ANATOMY_AUDIT: BilateralAuditReport = runAutomatedAnatomyAudit(
  MALE_ORGANS,
  MALE_SYSTEMS,
  'male'
);
export const FEMALE_ANATOMY_AUDIT: BilateralAuditReport = runAutomatedAnatomyAudit(
  FEMALE_ORGANS,
  FEMALE_SYSTEMS,
  'female'
);
export const AUTOMATED_ANATOMY_AUDIT: BilateralAuditReport = MALE_ANATOMY_AUDIT;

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
  // Female reproductive, vulvar, mammary & integumentary sub-mesh translations
  endometrium: 'Endometrium (Lapisan Mukosa Dalam Rahim)',
  myometrium: 'Myometrium (Lapisan Otot Polos Rahim)',
  perimetrium: 'Perimetrium (Lapisan Serosa Luar Rahim)',
  'fundus-of-uterus': 'Fundus Uteri (Kubah Atas Rahim)',
  'body-of-uterus': 'Corpus Uteri (Badan Rahim)',
  'anterior-wall-of-uterus': 'Dinding Anterior Uterus (Facies Vesicalis)',
  'posterior-wall-of-uterus': 'Dinding Posterior Uterus (Facies Intestinalis)',
  'lower-uterine-segment': 'Isthmus Uteri (Segmen Bawah Rahim)',
  cornua: 'Cornua Uteri (Tanduk Rahim Tempat Masuk Tuba)',
  'abdominal-ostium-of-uterine-tube': 'Ostium Uterinum Tubae (Muara Tuba ke Rahim)',
  cervix: 'Cervix Uteri (Leher Rahim)',
  'cervical-canal': 'Kanalis Servikalis (Plicae Palmatae)',
  'internal-cervical-os': 'Ostium Uteri Internum (Bukaan Dalam Serviks)',
  'external-cervical-os': 'Ostium Uteri Externum (Bukaan Luar Serviks)',
  'cervicovaginal-junction': 'Taut Servikovaginal (Porsio Vaginalis Cervicis)',
  'uterine-arteries': 'Arteri Uterina (Suplai Darah Arteri Rahim)',
  'uterine-veins': 'Pleksus Vena Uterina (Drainase Vena Rahim)',
  'vaginal-canal': 'Kanalis Vagina (Rugae Vaginales)',
  'posterior-fornix': 'Forniks Vagina Posterior (Terdekat Kavum Douglasi)',
  'anterior-fornix': 'Forniks Vagina Anterior',
  'lateral-fornix': 'Forniks Vagina Lateral',
  'ovarian-follicles': 'Folikel Ovarium (Tahap Perkembangan Korteks)',
  'graafian-follicle': 'Folikel Matang De Graaf (Siap Ovulasi)',
  'corpus-luteum': 'Corpus Luteum (Kelenjar Endokrin Progesteron)',
  'ovary-stroma': 'Korteks & Stroma Medula Ovarium',
  fimbriae: 'Fimbriae Tuba Fallopi',
  'fimbriae-of-uterine-tube': 'Fimbriae Tuba Fallopi (Rumbai Penangkap Oosit)',
  infundibulum: 'Infundibulum Tuba Fallopi',
  'uterine-tube-infundibulum': 'Infundibulum Tuba Fallopi (Corong Tuba)',
  ampulla: 'Ampulla Tuba Fallopi',
  'ampulla-of-uterine-tube': 'Ampulla Tuba Fallopi (Lokasi Utama Fertilisasi)',
  isthmus: 'Isthmus Tuba Fallopi',
  'isthmus-of-fallopian-tube': 'Isthmus Tuba Fallopi (Segmen Medial Berotot)',
  'mons-pubis': 'Mons Pubis (Bantalan Adiposa Anterior Simfisis)',
  'labium-majus': 'Labia Majora (Lipatan Pudenda Luar)',
  'labium-minus': 'Labia Minora (Lipatan Mukosa Dalam / Nympha)',
  'glans-clitoridis': 'Glans Clitoridis (Puncak Neurovaskular Klitoris)',
  'prepuce-clitoridis': 'Prepuce Clitoridis (Tudung Preputium Klitoris)',
  'corpus-clitoridis': 'Corpus Clitoridis (Batang Kavernosum Klitoris)',
  'crus-clitoridis': 'Crus Clitoridis (Kaki Akar Klitoris pada Ramus Pubis)',
  'vestibular-bulb': 'Bulbus Vestibuli (Jaringan Erektil Samping Vestibulum)',
  'vestibulum-vaginae': 'Vestibulum Vaginae (Celah Mukosa Urogenital)',
  'external-urethral-orifice': 'External Urethral Orifice (Muara Uretra Perempuan)',
  'vaginal-orifice': 'Vaginal Orifice (Ostium Vaginae / Introitus)',
  'bartholin-vestibular-gland': 'Kelenjar Vestibularis Mayor & Duktus (Bartholin)',
  'vestibular-gland-bartholin': 'Kelenjar Vestibularis Mayor & Duktus (Bartholin)',
  'skene-paraurethral-gland': 'Kelenjar Parauretra & Duktus (Skene)',
  'paraurethral-gland-skene': 'Kelenjar Parauretra & Duktus (Skene)',
  'broad-ligament': 'Broad Ligament (Ligamentum Latum Uteri)',
  'round-ligament': 'Round Ligament (Ligamentum Teres Uteri)',
  'ovarian-ligament': 'Ovarian Ligament (Ligamentum Ovarii Proprium)',
  'suspensory-ligament': 'Suspensory Ligament of Ovary (Lig. Infundibulopelvikum)',
  'suspensory-ligament-of-ovary': 'Suspensory Ligament of Ovary',
  'uterosacral-ligament': 'Uterosacral Ligament (Ligamentum Uterosakral)',
  'cardinal-ligament': 'Cardinal Ligament (Ligamentum Transversum Cervicis / Mackenrodt)',
  'levator-ani': 'Musculus Levator Ani (Diafragma Pelvis)',
  coccygeus: 'Musculus Coccygeus',
  'perineal-membrane': 'Membrana Perinei',
  'perineal-body': 'Corpus Perineale (Simpul Perineum)',
  'breast-tissue-envelope': 'Breast Tissue (Jaringan Luar Payudara)',
  'nipple-papilla': 'Nipple (Puting Susu / Papilla Mammaria)',
  areola: 'Areola Mammae',
  'areolar-tubercles': 'Kelenjar Montgomery Areola',
  'mammary-lobes': 'Lobes of Mammary Gland (15–20 Lobus)',
  'mammary-lobules-alveoli': 'Lobules & Alveoli Kelenjar Susu',
  'lactiferous-ducts': 'Lactiferous Ducts (Saluran ASI)',
  'lactiferous-sinuses': 'Lactiferous Sinuses (Sinus Laktiferus)',
  'coopers-suspensory-ligaments': "Cooper's Suspensory Ligaments",
  'adipose-tissue': 'Adipose Tissue (Jaringan Lemak Payudara)',
  'retromammary-space': 'Retromammary Space (Ruang Retromamaria)',
  'pectoralis-major-bed': 'Pectoralis Major (Landasan Otot Dada)',
  'female-urethral-canal': 'Kanalis Uretra Perempuan (~4 cm)',
  epidermis: 'Epidermis Kulit',
  dermis: 'Dermis Kulit',
  hypodermis: 'Hypodermis (Subkutis)',
};

interface ModelIndexMaps {
  organById: Map<string, AnatomyOrgan>;
  organByMeshName: Map<string, AnatomyOrgan>;
  systemById: Map<SystemId, AnatomySystem>;
  systemBySlug: Map<string, AnatomySystem>;
  modelByMode: Map<ExplorerModeId, ModelAssetConfig>;
}

function buildModelIndex(
  systems: AnatomySystem[],
  organs: AnatomyOrgan[],
  configs: ModelAssetConfig[]
): ModelIndexMaps {
  const organById = new Map<string, AnatomyOrgan>();
  const organByMeshName = new Map<string, AnatomyOrgan>();
  const systemById = new Map<SystemId, AnatomySystem>();
  const systemBySlug = new Map<string, AnatomySystem>();
  const modelByMode = new Map<ExplorerModeId, ModelAssetConfig>();

  for (const sys of systems) {
    systemById.set(sys.id, sys);
    systemBySlug.set(sys.slug, sys);
  }
  for (const cfg of configs) {
    modelByMode.set(cfg.id, cfg);
  }
  for (const organ of organs) {
    organById.set(organ.id, organ);
    if (organ.legacyAliases) {
      for (const alias of organ.legacyAliases) {
        if (!organById.has(alias)) {
          organById.set(alias, organ);
        }
      }
    }
    organByMeshName.set(organ.modelNodeName, organ);
    for (const meshName of organ.meshNames) {
      organByMeshName.set(meshName, organ);
    }
    if (organ.detailMeshNames) {
      for (const dName of organ.detailMeshNames) {
        organByMeshName.set(dName, organ);
      }
    }
  }
  return { organById, organByMeshName, systemById, systemBySlug, modelByMode };
}

const maleIndex = buildModelIndex(MALE_SYSTEMS, MALE_ORGANS, MALE_MODEL_CONFIGS);
const femaleIndex = buildModelIndex(FEMALE_SYSTEMS, FEMALE_ORGANS, FEMALE_MODEL_CONFIGS);
// Legacy alias redirect for bookmarked '/organ/uterus-ovarium' -> Female 'f-uterus'
const fUterus = femaleIndex.organById.get('f-uterus');
if (fUterus) {
  femaleIndex.organById.set('uterus-ovarium', fUterus);
}

function getIndex(model: AnatomyModelId = 'male'): ModelIndexMaps {
  return model === 'female' ? femaleIndex : maleIndex;
}

export function getSystemsForModel(model: AnatomyModelId = 'male'): AnatomySystem[] {
  return model === 'female' ? FEMALE_SYSTEMS : MALE_SYSTEMS;
}

export function getOrgansForModel(model: AnatomyModelId = 'male'): AnatomyOrgan[] {
  return model === 'female' ? FEMALE_ORGANS : MALE_ORGANS;
}

export function getModelConfigsForModel(model: AnatomyModelId = 'male'): ModelAssetConfig[] {
  return model === 'female' ? FEMALE_MODEL_CONFIGS : MALE_MODEL_CONFIGS;
}

export function getAnatomyAuditForModel(model: AnatomyModelId = 'male'): BilateralAuditReport {
  return model === 'female' ? FEMALE_ANATOMY_AUDIT : MALE_ANATOMY_AUDIT;
}

export function inferModelForOrganId(id: string | null | undefined): AnatomyModelId | null {
  if (!id) return null;
  if (id === 'uterus-ovarium' || femaleIndex.organById.has(id)) return 'female';
  if (maleIndex.organById.has(id)) return 'male';
  return null;
}

const MALE_TO_FEMALE_ORGAN_COUNTERPARTS: Record<string, string> = {
  tengkorak: 'f-tengkorak',
  'tulang-belakang': 'f-vertebra-lumbal-sakrum',
  'tulang-dada': 'f-sternum',
  'tulang-rusuk': 'f-tulang-rusuk',
  panggul: 'f-panggul-perempuan',
  jantung: 'f-jantung',
  'paru-paru-kanan': 'f-paru-kanan',
  'paru-paru-kiri': 'f-paru-kiri',
  trakea: 'f-laring-trakea-bronkus',
  diafragma: 'f-diafragma',
  lambung: 'f-lambung',
  hati: 'f-hati-empedu',
  pankreas: 'f-pankreas-duodenum',
  'usus-halus': 'f-usus-halus',
  'usus-besar': 'f-kolon-rektum-anus',
  'ginjal-kanan': 'f-ginjal-kanan',
  'ginjal-kiri': 'f-ginjal-kiri',
  'ureter-kanan': 'f-ureter-kanan',
  'ureter-kiri': 'f-ureter-kiri',
  'kandung-kemih': 'f-kandung-kemih-perempuan',
  'uretra-sfingter': 'f-uretra-perempuan',
  otak: 'f-serebrum',
  'sumsum-tulang-belakang': 'f-medula-spinalis-meninges',
  limpa: 'f-limpa',
  timus: 'f-timus',
  'kelenjar-tiroid': 'f-tiroid-paratiroid',
  'mata-kanan': 'f-mata-kanan',
  'mata-kiri': 'f-mata-kiri',
  'telinga-kanan': 'f-telinga-kanan',
  'telinga-kiri': 'f-telinga-kiri',
  'prostat-vesikula': 'f-uterus',
  'testis-epididimis-kanan': 'f-ovarium-kanan',
  'testis-epididimis-kiri': 'f-ovarium-kiri',
};

const FEMALE_TO_MALE_ORGAN_COUNTERPARTS: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(MALE_TO_FEMALE_ORGAN_COUNTERPARTS).map(([m, f]) => [f, m])
  ),
  'f-tuba-falopi-kanan': 'testis-epididimis-kanan',
  'f-tuba-falopi-kiri': 'testis-epididimis-kiri',
  'f-vagina-forniks': 'prostat-vesikula',
  'f-klitoris': 'prostat-vesikula',
  'f-vestibulum-orifisium-kelenjar': 'prostat-vesikula',
  'f-labia-mayora-kanan': 'testis-epididimis-kanan',
  'f-labia-mayora-kiri': 'testis-epididimis-kiri',
  'f-labia-minora-kanan': 'prostat-vesikula',
  'f-labia-minora-kiri': 'prostat-vesikula',
  'f-mons-pubis': 'prostat-vesikula',
  'f-ligamen-reproduksi': 'prostat-vesikula',
  'f-otot-dasar-panggul': 'panggul',
};

export function mapOrganAcrossModels(
  organId: string | null | undefined,
  targetModel: AnatomyModelId
): string | null {
  if (!organId) return null;
  if (targetModel === 'female') {
    if (femaleIndex.organById.has(organId)) return organId;
    return MALE_TO_FEMALE_ORGAN_COUNTERPARTS[organId] || null;
  }
  if (maleIndex.organById.has(organId)) return organId;
  return FEMALE_TO_MALE_ORGAN_COUNTERPARTS[organId] || null;
}

export function getSystemById(
  id: SystemId,
  model: AnatomyModelId = 'male'
): AnatomySystem | undefined {
  return getIndex(model).systemById.get(id) || femaleIndex.systemById.get(id);
}

export function getSystemBySlugOrId(
  slugOrId: string,
  model: AnatomyModelId = 'male'
): AnatomySystem | undefined {
  const idx = getIndex(model);
  return (
    idx.systemBySlug.get(slugOrId) ||
    idx.systemById.get(slugOrId as SystemId) ||
    femaleIndex.systemBySlug.get(slugOrId) ||
    femaleIndex.systemById.get(slugOrId as SystemId)
  );
}

export function getOrganById(
  id: string,
  model?: AnatomyModelId
): AnatomyOrgan | undefined {
  if (model) {
    return (
      getIndex(model).organById.get(id) ||
      maleIndex.organById.get(id) ||
      femaleIndex.organById.get(id)
    );
  }
  return maleIndex.organById.get(id) || femaleIndex.organById.get(id);
}

export function getOrgansBySystem(
  systemId: SystemId,
  model: AnatomyModelId = 'male'
): AnatomyOrgan[] {
  return getOrgansForModel(model).filter((o) => o.system === systemId);
}

export function getPopularOrgans(model: AnatomyModelId = 'male'): AnatomyOrgan[] {
  return getOrgansForModel(model).filter((o) => o.isPopular);
}

export function getModelConfig(
  mode: ExplorerModeId,
  model: AnatomyModelId = 'male'
): ModelAssetConfig {
  const idx = getIndex(model);
  const configs = getModelConfigsForModel(model);
  return idx.modelByMode.get(mode) || configs[0];
}

export function getDefaultEnabledSystems(model: AnatomyModelId = 'male'): SystemId[] {
  return getSystemsForModel(model)
    .filter((s) => s.defaultEnabledInFullBody !== false)
    .map((s) => s.id);
}

export function getComparativePairsForOrgan(
  organId?: string | null,
  model: AnatomyModelId = 'male'
): ComparativePair[] {
  const pairs = model === 'female' ? FEMALE_COMPARATIVE_PAIRS : COMPARATIVE_PAIRS;
  if (!organId) return pairs;
  const direct = pairs.filter((p) => p.leftOrganId === organId || p.rightOrganId === organId);
  return direct.length > 0 ? direct : pairs;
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
  if (s.startsWith('right-') || s.includes('-right-') || s.endsWith('-right')) return 'right';
  if (s.startsWith('left-') || s.includes('-left-') || s.endsWith('-left')) return 'left';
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

export function resolveOrganFromNodeName(
  nodeName: string | null | undefined,
  model?: AnatomyModelId
): {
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
  const primaryIdx =
    model === 'female'
      ? femaleIndex
      : model === 'male'
        ? maleIndex
        : cleanName.startsWith('f-')
          ? femaleIndex
          : maleIndex;
  const fallbackIdx = primaryIdx === femaleIndex ? maleIndex : femaleIndex;

  const direct =
    primaryIdx.organByMeshName.get(nodeName) ||
    primaryIdx.organByMeshName.get(cleanName) ||
    fallbackIdx.organByMeshName.get(nodeName) ||
    fallbackIdx.organByMeshName.get(cleanName);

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
    const byPrefix =
      primaryIdx.organById.get(parts[0]) || fallbackIdx.organById.get(parts[0]);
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
  lateralityFilter: LateralityFilter = 'all',
  model: AnatomyModelId = 'male'
): SubstructureSearchMatch[] {
  const normalized = query.trim().toLowerCase();
  const results: SubstructureSearchMatch[] = [];
  const dataset = getOrgansForModel(model);

  for (const organ of dataset) {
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

    const meta = organ.anatomical_metadata;
    const hormoneText = meta?.hormones
      ? meta.hormones.map((h) => `${h.hormone} ${h.physiologicalEffect}`).join(' ')
      : '';
    const muscleText = meta?.muscleDetails
      ? `${meta.muscleDetails.origin} ${meta.muscleDetails.insertion} ${meta.muscleDetails.innervation} ${meta.muscleDetails.action}`
      : '';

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
      meta?.tissueComposition || '',
      meta?.vascularSupply || '',
      meta?.innervation || '',
      hormoneText,
      muscleText,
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

export function searchOrgans(
  query: string,
  systemFilter: SystemId | 'all' = 'all',
  model: AnatomyModelId = 'male'
): AnatomyOrgan[] {
  return searchAnatomyStructures(query, systemFilter, 'all', model).map((r) => r.organ);
}

export function getQuizQuestions(
  systemFilter: SystemId | 'all' = 'all',
  model: AnatomyModelId = 'male'
): QuizQuestion[] {
  const pool = model === 'female' ? FEMALE_QUIZ_QUESTIONS : MALE_QUIZ_QUESTIONS;
  if (systemFilter === 'all') return pool;
  return pool.filter((q) => q.system === systemFilter);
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
