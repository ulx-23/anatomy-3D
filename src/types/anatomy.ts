export type AnatomyModelId = 'male' | 'female';

export type ModelCategory = 'Male' | 'Female' | 'Shared Anatomy';

export type SystemId =
  | 'skeletal'
  | 'muscular'
  | 'respiratory'
  | 'digestive'
  | 'circulatory'
  | 'nervous'
  | 'urinary'
  | 'reproductive'
  | 'mammary'
  | 'lymphatic'
  | 'endocrine'
  | 'integumentary'
  | 'sensory';

export type ExplorerModeId = 'full-body' | SystemId;

export type CameraViewPreset =
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'reset';

export type LearningModeId =
  | 'normal'
  | 'detailed'
  | 'internal'
  | 'isolated'
  | 'system'
  | 'comparative';

export type Laterality = 'right' | 'left' | 'bilateral' | 'midline' | 'unpaired';

export type LateralityFilter = 'all' | 'right' | 'left' | 'both' | 'midline-unpaired';

export type AnatomyViewModeId =
  | 'full-body'
  | 'right-side'
  | 'left-side'
  | 'bilateral'
  | 'individual-organ'
  | 'nervous-system'
  | 'muscular-system'
  | 'skeletal-system'
  | 'reproductive-system'
  | 'mammary-system'
  | 'integumentary-system'
  | 'internal-anatomy'
  | 'comparative';

export type MammaryExplorationModeId =
  | 'external'
  | 'cross-section'
  | 'glandular'
  | 'lactiferous-ducts'
  | 'adipose'
  | 'pectoral-relation';

export type ReproductiveExplorationModeId =
  | 'complete'
  | 'internal-tract'
  | 'uterine-layers'
  | 'external-vulva'
  | 'clitoris-glands-deep'
  | 'support-pelvic-floor'
  | 'male-complete'
  | 'male-gonad-ducts'
  | 'male-accessory-glands'
  | 'male-erectile-vascular';

export type AuditCompletenessStatus =
  | 'Complete'
  | 'Incomplete'
  | 'Missing Mesh'
  | 'Missing Metadata'
  | 'Requires Verification';

export type ClipAxis = 'none' | 'x' | 'y' | 'z';

export type ModelValidationStatus =
  | 'tersedia-sumber-ilmiah'
  | 'belum-divalidasi'
  | 'sedang-dikembangkan'
  | 'belum-tersedia';

export interface AnatomyQualityChecklist {
  status: ModelValidationStatus;
  statusLabel: string;
  sourceDataset: string;
  sourceLicense: string;
  sourceUrl?: string;
  proportionVerified: boolean;
  positionVerified: boolean;
  internalStructureCount: number;
  rightSubMeshCount?: number;
  leftSubMeshCount?: number;
  midlineSubMeshCount?: number;
  anatomicalSymmetricAndLogical: boolean;
  hasRealisticMaterial: boolean;
  terminologyVerified: boolean;
  educationalDisclaimer: string;
}

export interface AnatomyHierarchyNode {
  id: string;
  name: string;
  latinName?: string;
  englishName?: string;
  laterality?: Laterality;
  category?: string;
  description?: string;
  meshKeywords?: string[];
  status: 'modeled-3d' | 'microscopic-note';
  children?: AnatomyHierarchyNode[];
}

export interface AnatomyLabel3D {
  id: string;
  title: string;
  latinTitle?: string;
  meshKeyword: string;
  description?: string;
}

export interface NervePathwayInfo {
  origin: string;
  branches: string[];
  innervationTarget: string;
  clinicalOrAsymmetryNote?: string;
}

export interface ComparativePair {
  id: string;
  title: string;
  category: string;
  leftOrganId: string;
  rightOrganId: string;
  differences: Array<{
    aspect: string;
    leftNote: string;
    rightNote: string;
  }>;
  summary: string;
}

export interface AnatomyReferenceDiagram {
  sourceTitle: string;
  terminologyStandard: string;
  coordinateFrame: string;
}

export interface MuscleAnatomicalDetails {
  origin: string;
  insertion: string;
  innervation: string;
  action: string;
  medicalNote: string;
}

export interface EndocrineHormoneInfo {
  hormone: string;
  chemicalClass?: string;
  targetTissue: string;
  physiologicalEffect: string;
}

export interface FemaleReproductivePhysiologyInfo {
  category:
    | 'internal-reproductive'
    | 'external-vulva'
    | 'reproductive-support'
    | 'mammary-lactation';
  physiologicalFunction: string;
  hormonalCycleRole?: string;
  pelvicOrThoracicRelation: string;
  lymphaticDrainage?: string;
}

export interface AnatomicalMetadata {
  tissueComposition?: string;
  vascularSupply?: string;
  innervation?: string;
  medicalEducationInfo?: string;
  muscleDetails?: MuscleAnatomicalDetails;
  hormones?: EndocrineHormoneInfo[];
  reproductivePhysiology?: FemaleReproductivePhysiologyInfo;
}

export interface MeshReferenceInfo {
  glbPath: string;
  detailGlbPath?: string;
  meshNodeNames: string[];
  verifiedMeshCount?: number;
  verifiedVertexCount?: number;
}

export interface AnatomyOrgan {
  id: string;
  // Canonical Section 13 fields (auto-normalized for both Male & Female datasets)
  model_type?: ModelCategory;
  system_id?: SystemId;
  structure_name?: string;
  latin_name?: string;
  anatomical_side?: Laterality;
  parent_structure_id?: string;
  anatomical_position?: string;
  mesh_reference?: MeshReferenceInfo;
  visibility?: boolean;
  is_bilateral?: boolean;
  anatomical_metadata?: AnatomicalMetadata;

  // Existing platform fields (preserved for 100% Male Anatomy compatibility)
  name: string;
  latinName?: string;
  englishName: string;
  scientificName: string;
  system: SystemId;
  systemName: string;
  laterality: Laterality;
  pairedCounterpartId?: string;
  parentStructure: string;
  legacyAliases?: string[];
  location: string;
  structure: string;
  function: string;
  systemRelation: string;
  description: string;
  facts: string[];
  keySubstructures: string[];
  nervePathway?: NervePathwayInfo;
  modelNodeName: string;
  meshNames: string[];
  detailMeshNames?: string[];
  modelPath: string;
  detailModelPath?: string;
  inFullBody?: boolean;
  isPopular?: boolean;
  accentColor: string;
  hierarchy?: AnatomyHierarchyNode[];
  labels3d?: AnatomyLabel3D[];
  scientificReferences?: string[];
  referenceDiagram?: AnatomyReferenceDiagram;
  qualityControl?: AnatomyQualityChecklist;
}

export interface OrganInteractionItem {
  title: string;
  description: string;
}

export type SystemIconName =
  | 'Bone'
  | 'Dumbbell'
  | 'Wind'
  | 'Utensils'
  | 'HeartPulse'
  | 'Brain'
  | 'Droplets'
  | 'Users'
  | 'ShieldPlus'
  | 'Sparkles'
  | 'Eye'
  | 'Flower2'
  | 'Fingerprint';

export interface AnatomySystem {
  id: SystemId;
  slug: string;
  name: string;
  englishName: string;
  latinName: string;
  shortDescription: string;
  fullDescription: string;
  functions: string[];
  organInteractions: OrganInteractionItem[];
  modelPath: string;
  globalLayerPath?: string;
  iconName: SystemIconName;
  color: string;
  badgeBg: string;
  defaultEnabledInFullBody?: boolean;
  keyFacts: string[];
  references: string[];
}

export interface ModelAssetConfig {
  id: ExplorerModeId;
  label: string;
  englishLabel: string;
  path: string;
  globalLayerPath?: string;
  expectedFileName: string;
  license: string;
  licenseUrl: string;
  source: string;
  cameraDistance: number;
  description: string;
}

export interface QuizQuestion {
  id: string;
  number: number;
  system: SystemId;
  systemName: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  relatedOrganId?: string;
}

export interface QuizAttemptAnswer {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
}

export interface QuizSessionResult {
  completedAt: string;
  systemFilter: SystemId | 'all';
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercentage: number;
  answers: Record<string, number>;
  questionIds: string[];
}
