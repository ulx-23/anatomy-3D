import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Expand,
  Eye,
  EyeOff,
  Fingerprint,
  Focus,
  HelpCircle,
  Info,
  Layers,
  ListFilter,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Scissors,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnatomyModelSelectorCards } from '../components/anatomy/AnatomyModelSelectorCards';
import { AuditStatusBadge, BilateralAuditModal } from '../components/anatomy/BilateralAuditModal';
import {
  MammaryExplorationWidget,
  OrganClinicalMetadataSection,
  ReproductiveExplorationWidget,
  type MammaryPresetAction,
  type ReproductivePresetAction,
} from '../components/anatomy/OrganClinicalMetadataSection';
import { OrganHierarchyTree } from '../components/anatomy/OrganHierarchyTree';
import { QualityControlCard } from '../components/anatomy/QualityControlCard';
import { MainLayout } from '../components/layout/MainLayout';
import {
  AnatomyCanvas,
  type AnatomyCanvasHandle,
  type PickedMeshMetadata,
} from '../components/three/AnatomyCanvas';
import { ViewerGuideModal } from '../components/three/ViewerGuideModal';
import { LateralityBadge } from '../components/ui/LateralityBadge';
import { ScrollablePillStrip } from '../components/ui/ScrollablePillStrip';
import { SystemBadge } from '../components/ui/SystemBadge';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useToast } from '../components/ui/ToastContext';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  COMPARATIVE_PAIRS,
  FEMALE_COMPARATIVE_PAIRS,
  FEMALE_ORGANS,
  MALE_ORGANS,
  getAnatomyAuditForModel,
  getComparativePairsForOrgan,
  getDefaultEnabledSystems,
  getModelConfig,
  getOrganById,
  getOrgansForModel,
  getSystemById,
  getSystemsForModel,
  inferModelForOrganId,
  mapOrganAcrossModels,
  matchesLateralityFilter,
} from '../data/anatomyRepository';
import type {
  AnatomyModelId,
  AnatomyOrgan,
  AnatomyViewModeId,
  CameraViewPreset,
  ClipAxis,
  ExplorerModeId,
  LateralityFilter,
  MammaryExplorationModeId,
  ReproductiveExplorationModeId,
  SystemId,
} from '../types/anatomy';

const VALID_MODES = new Set<ExplorerModeId>([
  'full-body',
  'skeletal',
  'muscular',
  'respiratory',
  'digestive',
  'circulatory',
  'nervous',
  'urinary',
  'reproductive',
  'mammary',
  'lymphatic',
  'endocrine',
  'integumentary',
  'sensory',
]);

// Section 10: All 14 Required 3D Visualization Modes for Female Anatomy
const FEMALE_14_MODES: Array<{ id: ExplorerModeId; label: string; hint: string }> = [
  { id: 'full-body', label: 'Full Body', hint: 'Seluruh tubuh perempuan utuh (13 sistem + kulit transparan)' },
  { id: 'skeletal', label: 'Skeleton', hint: 'Sistem rangka perempuan lengkap termasuk pelvis ginekoid' },
  { id: 'muscular', label: 'Muscular', hint: 'Seluruh kelompok otot bilateral perempuan kanan dan kiri' },
  { id: 'nervous', label: 'Nervous', hint: 'Otak besar, limbik, medula spinalis, CN I–XII, pleksus & saraf perifer' },
  { id: 'circulatory', label: 'Circulatory', hint: 'Jantung 4 ruang & katup beserta jalur arteri merah dan vena biru' },
  { id: 'respiratory', label: 'Respiratory', hint: 'Saluran napas atas-bawah, paru kanan 3 lobus & paru kiri 2 lobus' },
  { id: 'digestive', label: 'Digestive', hint: 'Rongga mulut, lambung, hati, pankreas, usus hingga rektum-anus' },
  { id: 'urinary', label: 'Urinary', hint: 'Ginjal internal, ureter, kandung kemih & uretra perempuan (~4 cm)' },
  { id: 'endocrine', label: 'Endocrine', hint: 'Hipotalamus-hipofisis, tiroid, timus, adrenal, pankreas & ovarium' },
  { id: 'reproductive', label: 'Reproductive', hint: 'Sistem reproduksi internal, vulva eksternal & penyangga dasar panggul' },
  { id: 'mammary', label: 'Mammary', hint: 'Sistem payudara & kelenjar susu internal kanan-kiri lengkap' },
  { id: 'lymphatic', label: 'Lymphatic', hint: 'Sistem limfatik termasuk drainase aksila payudara & pelvik reproduksi' },
  { id: 'integumentary', label: 'Integumentary', hint: 'Kulit tubuh perempuan, kuku & potongan lapisan kulit 3D' },
  { id: 'sensory', label: 'Sensory', hint: 'Mata kanan-kiri, telinga kanan-kiri, penciuman, pengecap & taktil' },
];

// Preserved Male Anatomy 10 View Modes
const MALE_VIEW_MODES: Array<{ id: AnatomyViewModeId; label: string; hint: string }> = [
  { id: 'full-body', label: 'Full Body', hint: 'Menampilkan seluruh tubuh manusia utuh (Kanan, Kiri & Midline)' },
  { id: 'right-side', label: 'Right Side', hint: 'Menampilkan seluruh struktur anatomi sisi kanan (Dexter)' },
  { id: 'left-side', label: 'Left Side', hint: 'Menampilkan seluruh struktur anatomi sisi kiri (Sinister)' },
  { id: 'bilateral', label: 'Bilateral', hint: 'Menampilkan seluruh struktur berpasangan kanan & kiri secara bersamaan' },
  { id: 'individual-organ', label: 'Individual Organ', hint: 'Studio model 3D satu organ terpisah beresolusi tinggi' },
  { id: 'nervous-system', label: 'Nervous System', hint: 'Menampilkan seluruh jaringan saraf pusat, kranial, spinal, pleksus, perifer & otonom' },
  { id: 'muscular-system', label: 'Muscular System', hint: 'Menampilkan seluruh jaringan otot rangka kanan dan kiri' },
  { id: 'skeletal-system', label: 'Skeletal System', hint: 'Menampilkan seluruh sistem rangka termasuk tangan & kaki kanan-kiri' },
  { id: 'internal-anatomy', label: 'Internal', hint: 'Irisan penampang (Cross-Section) untuk melihat struktur internal' },
  { id: 'comparative', label: 'Comparative', hint: 'Membandingkan anatomi pasangan kanan dan kiri' },
];

const SIDE_FILTER_OPTIONS: Array<{ id: LateralityFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'right', label: 'Right' },
  { id: 'left', label: 'Left' },
  { id: 'both', label: 'Both' },
  { id: 'midline-unpaired', label: 'Midline' },
];

export function ExplorerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();
  const {
    activeModel,
    setActiveModel,
    setModelPickerOpen,
    saveModelSession,
    getModelSession,
  } = useAnatomyModel();

  const workspaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<AnatomyCanvasHandle>(null);
  const systemListRef = useRef<HTMLDivElement>(null);
  const structureListRef = useRef<HTMLDivElement>(null);

  const initialOrganParam = searchParams.get('organ');
  const initialSystemParam = searchParams.get('system') as ExplorerModeId | null;
  const initialViewParam = searchParams.get('view') || searchParams.get('mode');
  const initialSubParam = searchParams.get('sub');
  const initialSideParam = (searchParams.get('side') as LateralityFilter | null) || 'all';

  // Detect if URL explicitly targets a Female or Male organ/system on initial mount
  const urlImpliedModel: AnatomyModelId = useMemo(() => {
    const byOrgan = inferModelForOrganId(initialOrganParam);
    if (byOrgan) return byOrgan;
    if (initialSystemParam === 'mammary' || initialSystemParam === 'integumentary') {
      return 'female';
    }
    return activeModel;
  }, [initialOrganParam, initialSystemParam, activeModel]);

  const systems = useMemo(() => getSystemsForModel(activeModel), [activeModel]);
  const organs = useMemo(() => getOrgansForModel(activeModel), [activeModel]);
  const auditReport = useMemo(() => getAnatomyAuditForModel(activeModel), [activeModel]);
  const comparativePairs = useMemo(
    () => (activeModel === 'female' ? FEMALE_COMPARATIVE_PAIRS : COMPARATIVE_PAIRS),
    [activeModel]
  );

  const initialOrganObj = useMemo(
    () => (initialOrganParam ? getOrganById(initialOrganParam, urlImpliedModel) ?? null : null),
    [initialOrganParam, urlImpliedModel]
  );

  const initialMode: ExplorerModeId = useMemo(() => {
    if (initialSystemParam && VALID_MODES.has(initialSystemParam)) {
      if (
        urlImpliedModel === 'male' &&
        (initialSystemParam === 'mammary' || initialSystemParam === 'integumentary')
      ) {
        return 'full-body';
      }
      return initialSystemParam;
    }
    if (initialOrganObj && !initialViewParam) {
      return initialOrganObj.system;
    }
    return 'full-body';
  }, [initialSystemParam, initialOrganObj, initialViewParam, urlImpliedModel]);

  const [mode, setMode] = useState<ExplorerModeId>(initialMode);
  const [organStudioMode, setOrganStudioMode] = useState<boolean>(() =>
    Boolean(
      initialViewParam === 'isolated' ||
        (initialOrganObj && initialOrganObj.inFullBody === false)
    )
  );
  const [lateralityFilter, setLateralityFilter] = useState<LateralityFilter>(initialSideParam);
  const [onlyPairedFilter, setOnlyPairedFilter] = useState<boolean>(false);

  const [viewMode, setViewMode] = useState<AnatomyViewModeId>(() => {
    if (
      initialViewParam === 'isolated' ||
      (initialOrganObj && initialOrganObj.inFullBody === false)
    ) {
      return 'individual-organ';
    }
    if (initialSideParam === 'right') return 'right-side';
    if (initialSideParam === 'left') return 'left-side';
    if (initialSideParam === 'both') return 'bilateral';
    if (initialMode === 'nervous') return 'nervous-system';
    if (initialMode === 'muscular') return 'muscular-system';
    if (initialMode === 'skeletal') return 'skeletal-system';
    return 'full-body';
  });

  const [enabledSystems, setEnabledSystems] = useState<Set<SystemId>>(
    () => new Set(getDefaultEnabledSystems(urlImpliedModel))
  );

  const [selectedOrgan, setSelectedOrgan] = useState<AnatomyOrgan | null>(initialOrganObj);
  const [pickedMeshMeta, setPickedMeshMeta] = useState<PickedMeshMetadata | null>(null);
  const [hiddenOrganIds, setHiddenOrganIds] = useState<Set<string>>(() => new Set());
  const [isolatedOrganId, setIsolatedOrganId] = useState<string | null>(null);
  const [xrayOuterLayer, setXrayOuterLayer] = useState<boolean>(
    urlImpliedModel === 'male' && initialMode === 'full-body'
  );
  const [skinOpacityPct, setSkinOpacityPct] = useState<number>(38);
  const [mammaryMode, setMammaryMode] = useState<MammaryExplorationModeId>('external');
  const [reproMode, setReproMode] = useState<ReproductiveExplorationModeId>(() =>
    urlImpliedModel === 'female' ? 'complete' : 'male-complete'
  );
  const [organFilterQuery, setOrganFilterQuery] = useState('');
  const [activePreset, setActivePreset] = useState<CameraViewPreset>('front');

  // Interactive 3D Scientific Dissection Controls
  const [showLabels, setShowLabels] = useState<boolean>(Boolean(initialSubParam));
  const [explodePct, setExplodePct] = useState<number>(0);
  const [opacityPct, setOpacityPct] = useState<number>(100);
  const [clipAxis, setClipAxis] = useState<ClipAxis>('none');
  const [clipPos, setClipPos] = useState<number>(15);
  const [highlightedSubKeywords, setHighlightedSubKeywords] = useState<string[]>(() =>
    initialSubParam ? [initialSubParam] : []
  );
  const [hiddenSubKeywords, setHiddenSubKeywords] = useState<Set<string>>(() => new Set());
  const [dissectionPopoverOpen, setDissectionPopoverOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Comparative Anatomy state
  const [activePairId, setActivePairId] = useState<string>(comparativePairs[0].id);

  // Desktop & Mobile open/close panel controls
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [mobileOrganDrawerOpen, setMobileOrganDrawerOpen] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState<boolean>(() => Boolean(initialOrganParam));
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  // Sync activeModel if initial URL explicitly targeted an organ/system of the other model
  useEffect(() => {
    if (urlImpliedModel !== activeModel && (initialOrganParam || initialSystemParam)) {
      setActiveModel(urlImpliedModel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep a ref of current Explorer state so switching Male <-> Female preserves the previous model's session non-destructively
  const prevModelRef = useRef<AnatomyModelId>(activeModel);
  const latestSessionSnapshotRef = useRef({
    mode,
    viewMode,
    selectedOrganId: selectedOrgan?.id ?? null,
    organStudioMode,
    lateralityFilter,
    enabledSystems: Array.from(enabledSystems),
    hiddenOrganIds: Array.from(hiddenOrganIds),
    xrayOuterLayer,
    skinOpacityPct,
    opacityPct,
    explodePct,
    clipAxis,
    clipPos,
  });

  useEffect(() => {
    latestSessionSnapshotRef.current = {
      mode,
      viewMode,
      selectedOrganId: selectedOrgan?.id ?? null,
      organStudioMode,
      lateralityFilter,
      enabledSystems: Array.from(enabledSystems),
      hiddenOrganIds: Array.from(hiddenOrganIds),
      xrayOuterLayer,
      skinOpacityPct,
      opacityPct,
      explodePct,
      clipAxis,
      clipPos,
    };
  });

  // Seamless non-destructive transition when activeModel changes (Male <-> Female)
  useEffect(() => {
    const prevModel = prevModelRef.current;
    if (prevModel === activeModel) return;

    // 1. Save outgoing model's session state
    saveModelSession(prevModel, latestSessionSnapshotRef.current);
    prevModelRef.current = activeModel;

    // 2. Restore saved session for incoming model if available, otherwise adapt smoothly
    const saved = getModelSession(activeModel);
    const nextPairs = activeModel === 'female' ? FEMALE_COMPARATIVE_PAIRS : COMPARATIVE_PAIRS;
    setActivePairId(nextPairs[0].id);
    setPickedMeshMeta(null);
    setHighlightedSubKeywords([]);
    setHiddenSubKeywords(new Set());
    setMammaryMode('external');
    setReproMode(activeModel === 'female' ? 'complete' : 'male-complete');

    if (saved) {
      setMode(saved.mode);
      setViewMode(saved.viewMode);
      const restoredOrg = saved.selectedOrganId
        ? getOrganById(saved.selectedOrganId, activeModel) ?? null
        : null;
      setSelectedOrgan(restoredOrg);
      setOrganStudioMode(saved.organStudioMode && Boolean(restoredOrg));
      setLateralityFilter(saved.lateralityFilter);
      setEnabledSystems(new Set(saved.enabledSystems));
      setHiddenOrganIds(new Set(saved.hiddenOrganIds));
      setXrayOuterLayer(saved.xrayOuterLayer);
      setSkinOpacityPct(saved.skinOpacityPct);
      setOpacityPct(saved.opacityPct);
      setExplodePct(saved.explodePct);
      setClipAxis(saved.clipAxis);
      setClipPos(saved.clipPos);
      const nextParams = new URLSearchParams();
      if (saved.mode !== 'full-body') nextParams.set('system', saved.mode);
      if (restoredOrg) nextParams.set('organ', restoredOrg.id);
      if (saved.organStudioMode && restoredOrg) nextParams.set('view', 'isolated');
      setSearchParams(nextParams, { replace: true });
      return;
    }

    // First-time switch to this model in current session
    const validSystemIds = new Set(getSystemsForModel(activeModel).map((s) => s.id));
    const nextMode: ExplorerModeId =
      mode === 'full-body' || validSystemIds.has(mode as SystemId) ? mode : 'full-body';
    const mappedOrganId = mapOrganAcrossModels(selectedOrgan?.id, activeModel);
    const nextOrgan = mappedOrganId ? getOrganById(mappedOrganId, activeModel) ?? null : null;

    setMode(nextMode);
    setEnabledSystems(new Set(getDefaultEnabledSystems(activeModel)));
    setHiddenOrganIds(new Set());
    setIsolatedOrganId(null);
    setSelectedOrgan(nextOrgan);
    setOrganStudioMode(Boolean(organStudioMode && nextOrgan));
    setViewMode(organStudioMode && nextOrgan ? 'individual-organ' : 'full-body');
    setXrayOuterLayer(activeModel === 'male' && nextMode === 'full-body');
    setSkinOpacityPct(38);
    setExplodePct(0);
    setOpacityPct(100);
    setClipAxis('none');
    setClipPos(15);

    const nextParams = new URLSearchParams();
    if (nextMode !== 'full-body') nextParams.set('system', nextMode);
    if (nextOrgan) nextParams.set('organ', nextOrgan.id);
    if (organStudioMode && nextOrgan) nextParams.set('view', 'isolated');
    setSearchParams(nextParams, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModel]);

  const isOrganStudioActive =
    Boolean(selectedOrgan) &&
    (organStudioMode ||
      viewMode === 'individual-organ' ||
      viewMode === 'comparative' ||
      selectedOrgan?.inFullBody === false);

  const baseModelConfig = useMemo(
    () => getModelConfig(mode, activeModel),
    [mode, activeModel]
  );

  const active3DAsset = useMemo(() => {
    if (isOrganStudioActive && selectedOrgan) {
      const p = selectedOrgan.detailModelPath || selectedOrgan.modelPath;
      return {
        path: p,
        expectedFileName: p.split('/').pop() || `${selectedOrgan.id}.glb`,
        label: `Studio Organ: ${selectedOrgan.name}`,
        license: selectedOrgan.qualityControl?.sourceLicense || baseModelConfig.license,
        cameraDistance: 5.25,
        verticalOffset: 0,
      };
    }
    return {
      path: baseModelConfig.path,
      expectedFileName: baseModelConfig.expectedFileName,
      label: baseModelConfig.label,
      license: baseModelConfig.license,
      cameraDistance: baseModelConfig.cameraDistance,
      verticalOffset: -0.08,
    };
  }, [isOrganStudioActive, selectedOrgan, baseModelConfig]);

  const availableOrgans = useMemo(() => {
    let list =
      mode === 'full-body'
        ? organs
        : organs.filter((o) => o.system === (mode as SystemId));

    list = list.filter((o) => matchesLateralityFilter(o.laterality, lateralityFilter));

    if (onlyPairedFilter) {
      list = list.filter((o) => o.laterality === 'right' || o.laterality === 'left');
    }

    const q = organFilterQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.englishName.toLowerCase().includes(q) ||
        o.scientificName.toLowerCase().includes(q) ||
        o.laterality.toLowerCase().includes(q) ||
        o.keySubstructures.some((s) => s.toLowerCase().includes(q))
    );
  }, [organs, mode, lateralityFilter, onlyPairedFilter, organFilterQuery]);

  // Sync URL query parameters
  useEffect(() => {
    const sysParam = searchParams.get('system') as ExplorerModeId | null;
    const orgParam = searchParams.get('organ');
    const viewParam = searchParams.get('view') || searchParams.get('mode');
    const subParam = searchParams.get('sub');

    if (orgParam) {
      const targetModel = inferModelForOrganId(orgParam);
      if (targetModel && targetModel !== activeModel) {
        setActiveModel(targetModel);
        return;
      }
      const found = getOrganById(orgParam, activeModel);
      if (found) {
        setSelectedOrgan(found);
        setRightPanelOpen(true);
        setMobilePanelOpen(true);
        if (viewParam === 'isolated' || found.inFullBody === false) {
          setOrganStudioMode(true);
          setViewMode('individual-organ');
        }
      }
    }

    if (sysParam && VALID_MODES.has(sysParam) && sysParam !== mode) {
      if (
        (sysParam === 'mammary' || sysParam === 'integumentary') &&
        activeModel !== 'female'
      ) {
        setActiveModel('female');
        return;
      }
      setMode(sysParam);
      setHiddenOrganIds(new Set());
      setIsolatedOrganId(null);
      setActivePreset('front');
      setXrayOuterLayer(activeModel === 'male' && sysParam === 'full-body');
    }

    if (subParam) {
      setHighlightedSubKeywords([subParam]);
      setShowLabels(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const container = systemListRef.current;
    if (!container || mode === 'full-body') return;
    const activeRow = container.querySelector<HTMLElement>('[data-list-active="true"]');
    if (!activeRow) return;
    const cRect = container.getBoundingClientRect();
    const rRect = activeRow.getBoundingClientRect();
    const pad = 6;
    if (rRect.top < cRect.top + pad) {
      container.scrollBy({ top: rRect.top - (cRect.top + pad), behavior: 'smooth' });
    } else if (rRect.bottom > cRect.bottom - pad) {
      container.scrollBy({ top: rRect.bottom - (cRect.bottom - pad), behavior: 'smooth' });
    }
  }, [mode]);

  useEffect(() => {
    const container = structureListRef.current;
    if (!container || !selectedOrgan) return;
    const activeRow = container.querySelector<HTMLElement>('[data-list-active="true"]');
    if (!activeRow) return;
    const cRect = container.getBoundingClientRect();
    const rRect = activeRow.getBoundingClientRect();
    const pad = 8;
    if (rRect.top < cRect.top + pad) {
      container.scrollBy({ top: rRect.top - (cRect.top + pad), behavior: 'smooth' });
    } else if (rRect.bottom > cRect.bottom - pad) {
      container.scrollBy({ top: rRect.bottom - (cRect.bottom - pad), behavior: 'smooth' });
    }
  }, [selectedOrgan]);

  const updateUrlParams = useCallback(
    (nextMode: ExplorerModeId, nextOrganId: string | null, isStudio = false) => {
      const next = new URLSearchParams();
      if (nextMode !== 'full-body') next.set('system', nextMode);
      if (nextOrganId) next.set('organ', nextOrganId);
      if (isStudio && nextOrganId) next.set('view', 'isolated');
      setSearchParams(next, { replace: true });
    },
    [setSearchParams]
  );

  const resetDissectionState = () => {
    setExplodePct(0);
    setOpacityPct(100);
    setClipAxis('none');
    setClipPos(15);
    setHighlightedSubKeywords([]);
    setHiddenSubKeywords(new Set());
    setMammaryMode('external');
    setReproMode(activeModel === 'female' ? 'complete' : 'male-complete');
  };

  const handleApplyReproductivePreset = useCallback(
    (action: ReproductivePresetAction) => {
      setReproMode(action.mode);
      setHighlightedSubKeywords(action.highlightedKeywords);
      setHiddenSubKeywords(new Set(action.hiddenKeywords));
      if (!isOrganStudioActive) {
        setHiddenOrganIds(new Set(action.hiddenOrganIds));
      }
      setClipAxis(action.clipAxis);
      setClipPos(action.clipPos);
      if (action.showLabels !== undefined) {
        setShowLabels(action.showLabels);
      }
      setActivePreset(action.cameraPreset === 'reset' ? 'front' : action.cameraPreset);
      requestAnimationFrame(() => {
        canvasRef.current?.setCameraView(action.cameraPreset);
      });
      notify(`Mode Pembelajaran Reproduksi: ${action.label}`, 'info');
    },
    [isOrganStudioActive, notify]
  );

  const handleApplyMammaryPreset = useCallback(
    (action: MammaryPresetAction) => {
      setMammaryMode(action.mode);
      setHighlightedSubKeywords(action.highlightedKeywords);
      setHiddenSubKeywords(new Set(action.hiddenKeywords));
      setClipAxis(action.clipAxis);
      setClipPos(action.clipPos);
      notify(`Eksplorasi Payudara: ${action.mode.replace('-', ' ')}`, 'info');
    },
    [notify]
  );

  const handleModeChange = (nextMode: ExplorerModeId) => {
    setMode(nextMode);
    setOrganStudioMode(false);
    setHiddenOrganIds(new Set());
    setIsolatedOrganId(null);
    setPickedMeshMeta(null);
    resetDissectionState();
    setActivePreset('front');
    setXrayOuterLayer(activeModel === 'male' && nextMode === 'full-body');

    if (nextMode === 'nervous') setViewMode('nervous-system');
    else if (nextMode === 'muscular') setViewMode('muscular-system');
    else if (nextMode === 'skeletal') setViewMode('skeletal-system');
    else if (nextMode === 'reproductive') setViewMode('reproductive-system');
    else if (nextMode === 'mammary') setViewMode('mammary-system');
    else if (nextMode === 'integumentary') setViewMode('integumentary-system');
    else if (lateralityFilter === 'right') setViewMode('right-side');
    else if (lateralityFilter === 'left') setViewMode('left-side');
    else if (lateralityFilter === 'both') setViewMode('bilateral');
    else setViewMode('full-body');

    let nextSelected = selectedOrgan;
    if (nextMode !== 'full-body' && selectedOrgan && selectedOrgan.system !== nextMode) {
      nextSelected = null;
      setSelectedOrgan(null);
      setMobilePanelOpen(false);
    }
    updateUrlParams(nextMode, nextSelected?.id ?? null, false);
    const cfg = getModelConfig(nextMode, activeModel);
    notify(`Menampilkan model 3D: ${cfg.label}`, 'info');
  };

  const handleSideFilterChange = (nextSide: LateralityFilter) => {
    setLateralityFilter(nextSide);
    if (!isOrganStudioActive) {
      if (nextSide === 'right') setViewMode('right-side');
      else if (nextSide === 'left') setViewMode('left-side');
      else if (nextSide === 'both') setViewMode('bilateral');
      else if (mode === 'nervous') setViewMode('nervous-system');
      else if (mode === 'muscular') setViewMode('muscular-system');
      else if (mode === 'skeletal') setViewMode('skeletal-system');
      else setViewMode('full-body');
    }
  };

  const toggleSystemInFullBody = (sysId: SystemId, sysName: string) => {
    setEnabledSystems((prev) => {
      const next = new Set(prev);
      if (next.has(sysId)) {
        if (next.size <= 1) {
          notify('Minimal satu sistem tubuh harus tetap aktif', 'warning');
          return prev;
        }
        next.delete(sysId);
        notify(`${sysName} dinonaktifkan pada Tubuh Utuh`, 'info');
      } else {
        next.add(sysId);
        notify(`${sysName} diaktifkan pada Tubuh Utuh`, 'info');
      }
      return next;
    });
  };

  const handleViewModeSelect = (nextVm: AnatomyViewModeId) => {
    setViewMode(nextVm);

    if (nextVm === 'full-body') {
      setOrganStudioMode(false);
      setMode('full-body');
      setLateralityFilter('all');
      setXrayOuterLayer(activeModel === 'male');
      resetDissectionState();
      updateUrlParams('full-body', selectedOrgan?.id ?? null, false);
      notify('Full Body Mode: Seluruh tubuh utuh', 'info');
      return;
    }

    if (nextVm === 'right-side') {
      setOrganStudioMode(false);
      setLateralityFilter('right');
      resetDissectionState();
      notify('Right Side Mode: Menampilkan seluruh struktur anatomi sisi kanan (Right)', 'info');
      return;
    }

    if (nextVm === 'left-side') {
      setOrganStudioMode(false);
      setLateralityFilter('left');
      resetDissectionState();
      notify('Left Side Mode: Menampilkan seluruh struktur anatomi sisi kiri (Left)', 'info');
      return;
    }

    if (nextVm === 'bilateral') {
      setOrganStudioMode(false);
      setLateralityFilter('both');
      resetDissectionState();
      notify('Bilateral Mode: Menampilkan pasangan anatomi kanan & kiri bersamaan', 'info');
      return;
    }

    if (nextVm === 'individual-organ') {
      const defaultOrgId = activeModel === 'female' ? 'f-uterus' : 'mata-kanan';
      const targetOrg =
        selectedOrgan || availableOrgans[0] || getOrganById(defaultOrgId, activeModel) || organs[0];
      setSelectedOrgan(targetOrg);
      setOrganStudioMode(true);
      setLateralityFilter('all');
      setRightPanelOpen(true);
      resetDissectionState();
      updateUrlParams(mode, targetOrg.id, true);
      notify(`Individual Organ Mode: ${targetOrg.name}`, 'success');
      return;
    }

    if (nextVm === 'nervous-system') {
      handleModeChange('nervous');
      return;
    }
    if (nextVm === 'muscular-system') {
      handleModeChange('muscular');
      return;
    }
    if (nextVm === 'skeletal-system') {
      handleModeChange('skeletal');
      return;
    }
    if (nextVm === 'reproductive-system') {
      handleModeChange('reproductive');
      return;
    }
    if (nextVm === 'mammary-system' && activeModel === 'female') {
      handleModeChange('mammary');
      return;
    }
    if (nextVm === 'integumentary-system' && activeModel === 'female') {
      handleModeChange('integumentary');
      return;
    }

    if (nextVm === 'internal-anatomy') {
      const defaultInternal = activeModel === 'female' ? 'f-uterus' : 'ginjal-kiri';
      const targetOrg =
        selectedOrgan || getOrganById(defaultInternal, activeModel) || organs[0];
      if (!selectedOrgan && targetOrg) {
        setSelectedOrgan(targetOrg);
      }
      setClipAxis('z');
      setClipPos(10);
      setRightPanelOpen(true);
      notify('Internal Anatomy Mode: Irisan penampang koronal aktif untuk struktur internal', 'info');
      return;
    }

    if (nextVm === 'comparative') {
      const relevantPairs = getComparativePairsForOrgan(selectedOrgan?.id, activeModel);
      const chosenPair = relevantPairs[0] || comparativePairs[0];
      setActivePairId(chosenPair.id);
      setOrganStudioMode(true);
      setLateralityFilter('all');
      const leftOrg = getOrganById(chosenPair.leftOrganId, activeModel);
      if (
        leftOrg &&
        (!selectedOrgan ||
          (selectedOrgan.id !== chosenPair.leftOrganId &&
            selectedOrgan.id !== chosenPair.rightOrganId))
      ) {
        setSelectedOrgan(leftOrg);
      }
      resetDissectionState();
      notify(`Comparative Mode: ${chosenPair.title}`, 'info');
    }
  };

  const handleSelectOrgan = useCallback(
    (
      organ: AnatomyOrgan | null,
      shouldFocusCamera = false,
      meshMeta: PickedMeshMetadata | null = null
    ) => {
      setSelectedOrgan(organ);
      setPickedMeshMeta(
        organ
          ? meshMeta || {
              nodeName: organ.modelNodeName,
              substructureLabel: null,
            }
          : null
      );

      if (organ) {
        setRightPanelOpen(true);
        setMobilePanelOpen(true);
        setHiddenSubKeywords(new Set());
        setMammaryMode('external');

        if (isOrganStudioActive && meshMeta?.rawSubKey) {
          setHighlightedSubKeywords([meshMeta.rawSubKey]);
        } else {
          setHighlightedSubKeywords([]);
        }

        if (mode === 'full-body' && organ.inFullBody !== false) {
          setEnabledSystems((prev) => {
            if (prev.has(organ.system)) return prev;
            const copy = new Set(prev);
            copy.add(organ.system);
            return copy;
          });
        }

        if (!matchesLateralityFilter(organ.laterality, lateralityFilter)) {
          setLateralityFilter('all');
        }

        const autoStudio =
          organ.inFullBody === false || organStudioMode || viewMode === 'individual-organ';
        if (organ.inFullBody === false && !organStudioMode) {
          setOrganStudioMode(true);
          setViewMode('individual-organ');
          notify(`Membuka Studio Organ Individual: ${organ.name}`, 'info');
        }

        setHiddenOrganIds((prev) => {
          if (!prev.has(organ.id)) return prev;
          const copy = new Set(prev);
          copy.delete(organ.id);
          return copy;
        });

        if (isolatedOrganId && isolatedOrganId !== organ.id) {
          setIsolatedOrganId(organ.id);
        }

        if (shouldFocusCamera && !autoStudio) {
          window.setTimeout(() => canvasRef.current?.focusOrgan(organ.id), 60);
        }
        updateUrlParams(mode, organ.id, autoStudio);
      } else {
        setHighlightedSubKeywords([]);
        setMobileSheetExpanded(false);
        setMobilePanelOpen(false);
        updateUrlParams(mode, null, false);
      }
    },
    [
      isOrganStudioActive,
      isolatedOrganId,
      lateralityFilter,
      mode,
      notify,
      organStudioMode,
      updateUrlParams,
      viewMode,
    ]
  );

  const toggleHideOrgan = (organ: AnatomyOrgan) => {
    if (isolatedOrganId === organ.id) {
      setIsolatedOrganId(null);
    }
    setHiddenOrganIds((prev) => {
      const next = new Set(prev);
      if (next.has(organ.id)) {
        next.delete(organ.id);
        notify(`${organ.name} ditampilkan kembali`, 'info');
      } else {
        next.add(organ.id);
        notify(`${organ.name} disembunyikan`, 'info');
      }
      return next;
    });
  };

  const toggleIsolateSelected = () => {
    if (!selectedOrgan) return;
    if (isOrganStudioActive) {
      setOrganStudioMode(false);
      setViewMode(mode === 'full-body' ? 'full-body' : viewMode);
      resetDissectionState();
      updateUrlParams(mode, selectedOrgan.id, false);
      notify('Kembali ke tampilan konteks sistem/tubuh', 'info');
    } else {
      setOrganStudioMode(true);
      setViewMode('individual-organ');
      resetDissectionState();
      updateUrlParams(mode, selectedOrgan.id, true);
      notify(`Membuka Studio Organ Individual: ${selectedOrgan.name}`, 'success');
    }
  };

  const handleSelectSubstructureKeywords = useCallback(
    (keywords: string[], label: string) => {
      setHighlightedSubKeywords(keywords);
      if (keywords.length > 0) {
        if (selectedOrgan && !isOrganStudioActive) {
          const existsInSystem = selectedOrgan.meshNames.some(
            (m) => !m.includes('pyramid') && m.includes(keywords[0])
          );
          if (!existsInSystem) {
            setOrganStudioMode(true);
            setViewMode('individual-organ');
          }
        }
        window.setTimeout(() => canvasRef.current?.focusSubstructure(keywords[0]), 60);
        if (label) notify(`Menyorot sub-struktur: ${label}`, 'info');
      }
    },
    [isOrganStudioActive, notify, selectedOrgan]
  );

  const handleToggleHideSubKeywords = useCallback((keywords: string[]) => {
    setHiddenSubKeywords((prev) => {
      const next = new Set(prev);
      const allHidden = keywords.every((k) => next.has(k));
      for (const k of keywords) {
        if (allHidden) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  }, []);

  const handleResetAll = () => {
    setHiddenOrganIds(new Set());
    setIsolatedOrganId(null);
    setLateralityFilter('all');
    setSkinOpacityPct(38);
    resetDissectionState();
    setShowLabels(false);
    if (isOrganStudioActive) {
      setOrganStudioMode(false);
    }
    setViewMode(mode === 'full-body' ? 'full-body' : viewMode);
    setSelectedOrgan(null);
    setPickedMeshMeta(null);
    setMobileSheetExpanded(false);
    setMobilePanelOpen(false);
    setActivePreset('front');
    canvasRef.current?.setCameraView('reset');
    updateUrlParams(mode, null, false);
    notify('Seluruh tampilan model, filter sisi, irisan bedah, dan kamera telah direset', 'info');
  };

  const handleCameraPreset = (preset: CameraViewPreset, label: string) => {
    setActivePreset(preset === 'reset' ? 'front' : preset);
    canvasRef.current?.setCameraView(preset);
    notify(`Sudut kamera: ${label}`, 'info');
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && workspaceRef.current) {
        await workspaceRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      notify('Mode layar penuh tidak diizinkan oleh peramban ini', 'warning');
    }
  };

  const selectedSystem = selectedOrgan
    ? getSystemById(selectedOrgan.system, activeModel)
    : undefined;
  const pairedCounterpart = selectedOrgan?.pairedCounterpartId
    ? getOrganById(selectedOrgan.pairedCounterpartId, activeModel)
    : undefined;
  const isSelectedHidden = selectedOrgan ? hiddenOrganIds.has(selectedOrgan.id) : false;
  const activeComparativePair =
    comparativePairs.find((p) => p.id === activePairId) || comparativePairs[0];
  const leftCompOrgan = getOrganById(activeComparativePair.leftOrganId, activeModel);
  const rightCompOrgan = getOrganById(activeComparativePair.rightOrganId, activeModel);

  const showSkinTransparencyControl =
    activeModel === 'female' &&
    !isOrganStudioActive &&
    (mode === 'full-body' || mode === 'integumentary');

  const showMammaryWidget =
    activeModel === 'female' &&
    (mode === 'mammary' || selectedOrgan?.system === 'mammary');

  const showReproductiveWidget =
    !isOrganStudioActive &&
    (mode === 'reproductive' || (mode === 'full-body' && selectedOrgan?.system === 'reproductive'));

  const hasActiveDissection =
    explodePct > 0 ||
    opacityPct < 100 ||
    clipAxis !== 'none' ||
    lateralityFilter !== 'all' ||
    highlightedSubKeywords.length > 0 ||
    hiddenSubKeywords.size > 0;

  return (
    <MainLayout fullViewport hideFooter>
      <div
        ref={workspaceRef}
        className="relative flex h-full w-full flex-col lg:flex-row overflow-hidden bg-[#0D1724]"
      >
        {/* ==================== MOBILE / TABLET TOP BAR ==================== */}
        <div className="flex flex-col border-b border-white/10 bg-[#101C2C] px-3 py-2 lg:hidden z-30 gap-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <ScrollablePillStrip
              activeKey={isOrganStudioActive ? 'studio' : mode}
              className="flex items-center gap-1.5 py-0.5"
            >
              <button
                type="button"
                data-pill-active={mode === 'full-body' && !isOrganStudioActive ? 'true' : undefined}
                onClick={() => handleModeChange('full-body')}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'full-body' && !isOrganStudioActive
                    ? 'bg-[#1976D2] text-white'
                    : 'bg-white/6 text-slate-300 hover:bg-white/12'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Full Body</span>
              </button>
              {systems.map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  data-pill-active={mode === sys.id && !isOrganStudioActive ? 'true' : undefined}
                  onClick={() => handleModeChange(sys.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    mode === sys.id && !isOrganStudioActive
                      ? 'bg-[#1976D2] text-white'
                      : 'bg-white/6 text-slate-300 hover:bg-white/12'
                  }`}
                >
                  <SystemIcon iconName={sys.iconName} className="h-3.5 w-3.5" />
                  <span>{sys.name.replace('Sistem ', '')}</span>
                </button>
              ))}
            </ScrollablePillStrip>

            <div className="shrink-0 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileOrganDrawerOpen((v) => !v)}
                aria-label="Daftar organ"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white"
              >
                <ListFilter className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Organ</span>
              </button>

              <button
                type="button"
                onClick={() => setMobilePanelOpen((v) => !v)}
                aria-expanded={mobilePanelOpen}
                aria-label="Toggle panel informasi"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  mobilePanelOpen
                    ? 'border-[#60A5FA] bg-[#1976D2] text-white'
                    : 'border-white/15 bg-white/10 text-white'
                }`}
              >
                <Info className="h-3.5 w-3.5" />
                <span>Info</span>
              </button>
            </div>
          </div>

          {/* Mobile Modes & Tools Strip */}
          {activeModel === 'female' ? (
            <ScrollablePillStrip
              activeKey={isOrganStudioActive ? viewMode : mode}
              className="flex items-center gap-1"
            >
              {FEMALE_14_MODES.map((fm) => {
                const active = !isOrganStudioActive && mode === fm.id;
                return (
                  <button
                    key={fm.id}
                    type="button"
                    data-pill-active={active ? 'true' : undefined}
                    onClick={() => handleModeChange(fm.id)}
                    className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#38BDF8]/25 text-[#93C5FD] border border-[#38BDF8]/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {fm.label}
                  </button>
                );
              })}
              <button
                type="button"
                data-pill-active={viewMode === 'individual-organ' ? 'true' : undefined}
                onClick={() => handleViewModeSelect('individual-organ')}
                className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  viewMode === 'individual-organ'
                    ? 'bg-[#38BDF8]/25 text-[#93C5FD] border border-[#38BDF8]/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Organ Studio
              </button>
              <button
                type="button"
                data-pill-active={viewMode === 'comparative' ? 'true' : undefined}
                onClick={() => handleViewModeSelect('comparative')}
                className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  viewMode === 'comparative'
                    ? 'bg-[#38BDF8]/25 text-[#93C5FD] border border-[#38BDF8]/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Comparative
              </button>
            </ScrollablePillStrip>
          ) : (
            <ScrollablePillStrip activeKey={viewMode} className="flex items-center gap-1">
              {MALE_VIEW_MODES.map((vm) => (
                <button
                  key={vm.id}
                  type="button"
                  data-pill-active={viewMode === vm.id ? 'true' : undefined}
                  onClick={() => handleViewModeSelect(vm.id)}
                  className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    viewMode === vm.id
                      ? 'bg-[#38BDF8]/25 text-[#93C5FD] border border-[#38BDF8]/50'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {vm.label}
                </button>
              ))}
            </ScrollablePillStrip>
          )}
        </div>

        {/* ==================== MOBILE ORGAN DRAWER ==================== */}
        {mobileOrganDrawerOpen && (
          <div className="fixed inset-0 z-50 flex flex-col bg-[#101C2C]/96 p-4 text-white lg:hidden">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#60A5FA] uppercase">
                  Daftar Struktur 3D ({availableOrgans.length})
                </p>
                <h2 className="text-base font-bold">{active3DAsset.label}</h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileOrganDrawerOpen(false)}
                aria-label="Tutup daftar struktur"
                className="rounded-xl bg-white/10 p-2 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Male / Female Cards inside Drawer */}
            <div className="mt-3">
              <AnatomyModelSelectorCards
                compact
                darkSurface
                maleCount={MALE_ORGANS.length}
                femaleCount={FEMALE_ORGANS.length}
              />
            </div>

            <div className="mt-3 grid grid-cols-5 gap-1 rounded-xl bg-white/6 p-1">
              {SIDE_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSideFilterChange(opt.id)}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold ${
                    lateralityFilter === opt.id
                      ? 'bg-[#1976D2] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative mt-2.5">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={organFilterQuery}
                onChange={(e) => setOrganFilterQuery(e.target.value)}
                placeholder="Filter nama organ (Right / Left / Latin)..."
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-slate-400 focus:border-[#60A5FA] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex-1 overflow-y-auto space-y-1.5 custom-scrollbar">
              {availableOrgans.map((organ) => {
                const isHidden = hiddenOrganIds.has(organ.id);
                const isActive = selectedOrgan?.id === organ.id;
                return (
                  <div
                    key={organ.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                      isActive
                        ? 'border-[#60A5FA] bg-[#1976D2]/25'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectOrgan(organ, true, {
                          nodeName: organ.modelNodeName,
                          substructureLabel: null,
                        });
                        setMobileOrganDrawerOpen(false);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-white">{organ.name}</p>
                        <LateralityBadge laterality={organ.laterality} compact />
                      </div>
                      <p className="truncate text-[11px] text-slate-400 italic">
                        {organ.scientificName}
                      </p>
                    </button>
                    {organ.inFullBody !== false && (
                      <button
                        type="button"
                        onClick={() => toggleHideOrgan(organ)}
                        aria-label={
                          isHidden ? `Tampilkan ${organ.name}` : `Sembunyikan ${organ.name}`
                        }
                        className="ml-2 rounded-lg p-2 text-slate-300 hover:bg-white/10"
                      >
                        {isHidden ? (
                          <EyeOff className="h-4 w-4 text-amber-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-slate-300" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== DESKTOP LEFT PANEL (MODEL SELECTOR, SYSTEMS, AUDIT & ORGAN TREE) ==================== */}
        <aside
          aria-label="Kategori Sistem Organ dan Daftar Organ"
          className={`hidden lg:flex flex-col border-r border-slate-200 bg-white text-[#253448] transition-all duration-200 shrink-0 ${
            leftSidebarOpen ? 'w-82' : 'w-0 overflow-hidden border-r-0'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1976D2]">
                {activeModel === 'female'
                  ? 'Female Anatomy • 14 Mode 3D'
                  : 'Male Anatomy • 11 Sistem 3D'}
              </p>
              <h1 className="text-sm font-bold text-[#101C2C]">Atlas Anatomi 3D Ilmiah</h1>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setModelPickerOpen(true)}
                title="Buka kartu detail pemilihan model"
                className="rounded-lg bg-[#E8F2FC] px-2 py-1 text-[10px] font-bold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
              >
                Info Model
              </button>
              <button
                type="button"
                onClick={() => setLeftSidebarOpen(false)}
                title="Ciutkan sidebar kiri"
                aria-label="Ciutkan sidebar kiri"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#101C2C] transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Section 2: Dual 3D-Illustrated Model Selection Cards */}
          <div className="border-b border-slate-100 px-3 py-2.5 bg-[#F4F7FA]/65">
            <AnatomyModelSelectorCards
              compact
              maleCount={MALE_ORGANS.length}
              femaleCount={FEMALE_ORGANS.length}
            />
          </div>

          {/* Section 14: Anatomy Completeness Audit Status Bar */}
          <div className="border-b border-slate-100 px-3 py-1.5 bg-emerald-50/45">
            <button
              type="button"
              onClick={() => setAuditModalOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left text-[11px] hover:border-[#1976D2] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#101C2C] min-w-0">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">
                  Audit: {auditReport.totalOrgans} Organ ({auditReport.totalSubMeshes} Mesh)
                </span>
              </span>
              <span className="shrink-0 font-bold text-[#1976D2]">Detail →</span>
            </button>
          </div>

          {/* Dual Paradigm Switcher: Full Body / Systems vs Individual Organ */}
          <div className="border-b border-slate-100 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F4F7FA] p-1">
              <button
                type="button"
                onClick={() => {
                  if (isOrganStudioActive) {
                    setOrganStudioMode(false);
                    resetDissectionState();
                  }
                  handleModeChange('full-body');
                }}
                className={`rounded-lg py-1.5 px-2 text-[11px] font-bold transition-colors ${
                  !isOrganStudioActive
                    ? 'bg-[#101C2C] text-white shadow-xs'
                    : 'text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                Tubuh & Sistem
              </button>
              <button
                type="button"
                onClick={() => handleViewModeSelect('individual-organ')}
                className={`rounded-lg py-1.5 px-2 text-[11px] font-bold transition-colors ${
                  isOrganStudioActive
                    ? 'bg-[#1976D2] text-white shadow-xs'
                    : 'text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                Organ Individual
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleModeChange('full-body')}
                className={`flex flex-1 items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                  mode === 'full-body' && !isOrganStudioActive
                    ? 'bg-[#101C2C] text-white shadow-xs'
                    : 'bg-[#F4F7FA] text-[#253448] hover:bg-slate-200/70'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Layers
                    className={`h-3.5 w-3.5 ${
                      mode === 'full-body' && !isOrganStudioActive
                        ? 'text-[#60A5FA]'
                        : 'text-[#1976D2]'
                    }`}
                  />
                  <span>
                    {activeModel === 'female' ? 'Full Body Perempuan' : 'Tubuh Manusia Utuh'}
                  </span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    mode === 'full-body' && !isOrganStudioActive
                      ? 'bg-white/15 text-white'
                      : 'bg-white text-slate-600'
                  }`}
                >
                  {enabledSystems.size}/{systems.length}
                </span>
              </button>

              {mode === 'full-body' && !isOrganStudioActive && (
                <button
                  type="button"
                  onClick={() => {
                    const allOn = enabledSystems.size === systems.length;
                    setEnabledSystems(
                      new Set(
                        allOn
                          ? getDefaultEnabledSystems(activeModel)
                          : systems.map((s) => s.id)
                      )
                    );
                    notify(
                      allOn
                        ? 'Preset visibilitas default diaktifkan'
                        : `Seluruh ${systems.length} sistem anatomi diaktifkan bersamaan`,
                      'info'
                    );
                  }}
                  title="Aktifkan seluruh sistem atau kembali ke preset default"
                  className="rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 py-1.5 text-[10px] font-bold text-[#1976D2] hover:bg-[#E8F2FC]"
                >
                  {enabledSystems.size === systems.length ? 'Default' : 'Semua'}
                </button>
              )}
            </div>

            {/* Body Systems List (13 for Female, 11 for Male) */}
            <div
              ref={systemListRef}
              className="max-h-36 overflow-y-auto pr-0.5 space-y-1 custom-scrollbar"
            >
              {systems.map((sys) => {
                const isSingleActive = mode === sys.id && !isOrganStudioActive;
                const isCheckedInFull = enabledSystems.has(sys.id);

                return (
                  <div
                    key={sys.id}
                    data-list-active={isSingleActive ? 'true' : undefined}
                    className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 transition-colors ${
                      isSingleActive
                        ? 'bg-[#1976D2] text-white'
                        : 'bg-[#F4F7FA]/80 text-[#253448] hover:bg-slate-200/60'
                    }`}
                  >
                    {mode === 'full-body' && !isOrganStudioActive && (
                      <button
                        type="button"
                        onClick={() => toggleSystemInFullBody(sys.id, sys.name)}
                        aria-label={`Toggle visibilitas ${sys.name}`}
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          isCheckedInFull
                            ? 'border-[#1976D2] bg-[#1976D2] text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleModeChange(sys.id)}
                      className="flex flex-1 items-center gap-2 text-left text-xs font-semibold min-w-0"
                    >
                      <SystemIcon
                        iconName={sys.iconName}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSingleActive ? 'text-white' : 'text-[#1976D2]'
                        }`}
                      />
                      <span className="truncate">{sys.name}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Search + Right / Left / Both Filter */}
          <div className="px-3 pt-2 pb-2 space-y-1.5 border-b border-slate-100">
            <div className="grid grid-cols-5 gap-1 rounded-xl bg-[#F4F7FA] p-1">
              {SIDE_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSideFilterChange(opt.id)}
                  title={`Filter struktur sisi: ${opt.label}`}
                  className={`rounded-lg py-1 text-[10px] font-bold transition-colors ${
                    lateralityFilter === opt.id
                      ? 'bg-[#1976D2] text-white shadow-xs'
                      : 'text-[#586A80] hover:text-[#101C2C]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={organFilterQuery}
                onChange={(e) => setOrganFilterQuery(e.target.value)}
                placeholder="Cari organ (Indonesia / Latin / Inggris)..."
                className="w-full rounded-xl border border-slate-200 bg-[#F4F7FA] py-1.5 pr-3 pl-8 text-xs text-[#253448] placeholder:text-slate-400 focus:border-[#1976D2] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOnlyPairedFilter((v) => !v)}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                  onlyPairedFilter
                    ? 'bg-[#1976D2] text-white'
                    : 'bg-[#F4F7FA] text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                {onlyPairedFilter ? '✓ Organ R/L Terpisah' : 'Filter Organ R/L'}
              </button>

              <span className="text-[11px] font-bold text-[#101C2C]">
                {availableOrgans.length} Struktur
              </span>
            </div>
          </div>

          {/* Structure List with Laterality Badges & Visibility Controls */}
          <div
            ref={structureListRef}
            className="flex-1 overflow-y-auto px-3 py-2 space-y-1 custom-scrollbar"
          >
            {availableOrgans.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7FA] p-4 text-center text-xs text-[#586A80]">
                Tidak ada struktur yang cocok dengan filter sisi atau kata kunci ini.
              </div>
            ) : (
              availableOrgans.map((organ) => {
                const isSelected = selectedOrgan?.id === organ.id;
                const isHidden = hiddenOrganIds.has(organ.id);
                const isSysOff =
                  mode === 'full-body' &&
                  !isOrganStudioActive &&
                  organ.inFullBody !== false &&
                  !enabledSystems.has(organ.system);

                return (
                  <div
                    key={organ.id}
                    data-list-active={isSelected ? 'true' : undefined}
                    className={`group flex items-center justify-between rounded-xl border px-2.5 py-2 transition-colors ${
                      isSelected
                        ? 'border-[#1976D2] bg-[#E8F2FC]'
                        : 'border-transparent hover:bg-[#F4F7FA]'
                    } ${isHidden || isSysOff ? 'opacity-50' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectOrgan(organ, true, {
                          nodeName: organ.modelNodeName,
                          substructureLabel: null,
                        })
                      }
                      className="flex flex-1 items-center gap-2 text-left min-w-0"
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: organ.accentColor }}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-xs font-semibold ${
                            isSelected ? 'text-[#1976D2]' : 'text-[#101C2C]'
                          }`}
                        >
                          {organ.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <LateralityBadge laterality={organ.laterality} compact />
                          <span className="truncate text-[10px] text-[#586A80] italic">
                            {organ.scientificName}
                          </span>
                        </div>
                      </div>
                    </button>

                    {!isOrganStudioActive && organ.inFullBody !== false && (
                      <button
                        type="button"
                        onClick={() => toggleHideOrgan(organ)}
                        title={isHidden ? `Tampilkan ${organ.name}` : `Sembunyikan ${organ.name}`}
                        aria-label={
                          isHidden ? `Tampilkan ${organ.name}` : `Sembunyikan ${organ.name}`
                        }
                        className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-[#101C2C] transition-colors"
                      >
                        {isHidden ? (
                          <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* ==================== CENTER 3D VIEWPORT ==================== */}
        <section
          aria-label="Area Visualisasi Model Anatomi 3D"
          className="relative flex-1 min-w-0 min-h-0 flex flex-col"
        >
          {/* Floating Top Controls + Visualization Modes Bar */}
          <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                {!leftSidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setLeftSidebarOpen(true)}
                    title="Buka sidebar sistem tubuh"
                    aria-label="Buka sidebar sistem tubuh"
                    className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101C2C]/90 px-3 py-2 text-xs font-semibold text-white shadow-md backdrop-blur-md hover:bg-[#1976D2] transition-colors"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                    <span>Sistem</span>
                  </button>
                )}

                <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/12 bg-[#101C2C]/88 px-3 py-2 text-xs text-white backdrop-blur-md shadow-md">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOrganStudioActive
                        ? 'bg-[#38BDF8]'
                        : activeModel === 'female'
                          ? 'bg-pink-400'
                          : 'bg-emerald-400'
                    }`}
                  />
                  <span className="font-semibold">{active3DAsset.label}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-[11px] text-slate-300">
                    {isOrganStudioActive && selectedOrgan
                      ? `${selectedOrgan.detailMeshNames?.length || selectedOrgan.meshNames.length} Sub-Mesh`
                      : lateralityFilter === 'right'
                        ? 'Filter: Sisi Kanan (Right)'
                        : lateralityFilter === 'left'
                          ? 'Filter: Sisi Kiri (Left)'
                          : lateralityFilter === 'both'
                            ? 'Filter: Bilateral (R & L)'
                            : `${availableOrgans.length} Struktur`}
                  </span>
                </div>

                {isOrganStudioActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrganStudioMode(false);
                      setViewMode(mode === 'full-body' ? 'full-body' : viewMode);
                      resetDissectionState();
                      if (selectedOrgan?.inFullBody === false) {
                        setSelectedOrgan(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#60A5FA]/40 bg-[#1976D2]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-md hover:bg-[#1565C0]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Kembali ke Tubuh/Sistem</span>
                  </button>
                )}

                {selectedOrgan && !mobilePanelOpen && (
                  <button
                    type="button"
                    onClick={() => setMobilePanelOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#60A5FA]/50 bg-[#101C2C]/92 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: selectedOrgan.accentColor }}
                    />
                    <span>Buka Info: {selectedOrgan.name}</span>
                  </button>
                )}
              </div>

              {/* Top-Right Action Tools */}
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  aria-label="Label 3D"
                  title="Tampilkan atau sembunyikan label penunjuk anatomi 3D"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                    showLabels
                      ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                      : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Label 3D</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDissectionPopoverOpen((v) => !v)}
                  aria-label="Bedah 3D"
                  title="Kontrol Bedah 3D: Transparansi Kulit, Exploded View, Cross-Section, dan Opasitas"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                    dissectionPopoverOpen || hasActiveDissection
                      ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                      : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Bedah 3D</span>
                </button>

                {showSkinTransparencyControl && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = skinOpacityPct > 0 ? 0 : 38;
                      setSkinOpacityPct(next);
                      notify(
                        next === 0
                          ? 'Lapisan kulit disembunyikan (0%)'
                          : 'Transparansi kulit aktif (38%)',
                        'info'
                      );
                    }}
                    title="Tampilkan atau sembunyikan transparansi kulit perempuan"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                      skinOpacityPct > 0
                        ? 'border-pink-400/50 bg-pink-600/85 text-white'
                        : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Fingerprint className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">
                      Kulit {skinOpacityPct}%
                    </span>
                  </button>
                )}

                {mode === 'full-body' && !isOrganStudioActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setXrayOuterLayer((v) => {
                        const next = !v;
                        notify(
                          next
                            ? 'Lapisan luar transparan aktif: klik langsung organ dalam'
                            : 'Lapisan luar pekat aktif: klik rangka & otot permukaan',
                          'info'
                        );
                        return next;
                      });
                    }}
                    title="Transparansi lapisan luar untuk melihat & memilih organ dalam"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                      xrayOuterLayer
                        ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                        : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">
                      {xrayOuterLayer ? 'Organ Dalam' : 'Lapisan Luar'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  title="Panduan kontrol 3D"
                  aria-label="Panduan kontrol 3D"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101C2C]/88 px-2.5 py-2 text-xs font-medium text-slate-200 shadow-md backdrop-blur-md hover:bg-[#1976D2] hover:text-white transition-colors"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span className="hidden xl:inline">Panduan</span>
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh (Fullscreen)'}
                  aria-label={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-[#101C2C]/88 p-2 text-slate-200 shadow-md backdrop-blur-md hover:bg-[#1976D2] hover:text-white transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>

                {!rightPanelOpen && (
                  <button
                    type="button"
                    onClick={() => setRightPanelOpen(true)}
                    title="Buka panel informasi organ"
                    aria-label="Buka panel informasi organ"
                    className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101C2C]/90 px-3 py-2 text-xs font-semibold text-white shadow-md backdrop-blur-md hover:bg-[#1976D2] transition-colors"
                  >
                    <span>
                      {selectedOrgan ? `Info: ${selectedOrgan.name}` : 'Buka Panel Info'}
                    </span>
                    <PanelRightOpen className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Desktop Visualization Modes Bar: 14 Modes for Female Anatomy, 10 Modes for Male Anatomy */}
            <div className="hidden lg:flex items-center justify-center">
              {activeModel === 'female' ? (
                <ScrollablePillStrip
                  activeKey={isOrganStudioActive ? viewMode : mode}
                  className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-2xl border border-white/12 bg-[#101C2C]/88 p-1 shadow-lg backdrop-blur-md"
                >
                  {FEMALE_14_MODES.map((fm) => {
                    const active = !isOrganStudioActive && mode === fm.id;
                    return (
                      <button
                        key={fm.id}
                        type="button"
                        data-pill-active={active ? 'true' : undefined}
                        title={fm.hint}
                        onClick={() => handleModeChange(fm.id)}
                        className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#1976D2] text-white shadow-xs'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {fm.label}
                      </button>
                    );
                  })}
                  <span className="mx-1 h-3.5 w-px bg-white/15" aria-hidden="true" />
                  <button
                    type="button"
                    data-pill-active={viewMode === 'individual-organ' ? 'true' : undefined}
                    title="Studio Organ Individual Beresolusi Tinggi"
                    onClick={() => handleViewModeSelect('individual-organ')}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      viewMode === 'individual-organ'
                        ? 'bg-[#DB2777] text-white shadow-xs'
                        : 'text-pink-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    Organ Studio
                  </button>
                  <button
                    type="button"
                    data-pill-active={viewMode === 'comparative' ? 'true' : undefined}
                    title="Perbandingan Anatomi Kanan vs Kiri"
                    onClick={() => handleViewModeSelect('comparative')}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      viewMode === 'comparative'
                        ? 'bg-[#DB2777] text-white shadow-xs'
                        : 'text-pink-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    Comparative
                  </button>
                </ScrollablePillStrip>
              ) : (
                <ScrollablePillStrip
                  activeKey={viewMode}
                  className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-2xl border border-white/12 bg-[#101C2C]/88 p-1 shadow-lg backdrop-blur-md"
                >
                  {MALE_VIEW_MODES.map((vm) => (
                    <button
                      key={vm.id}
                      type="button"
                      data-pill-active={viewMode === vm.id ? 'true' : undefined}
                      title={vm.hint}
                      onClick={() => handleViewModeSelect(vm.id)}
                      className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        viewMode === vm.id
                          ? 'bg-[#1976D2] text-white shadow-xs'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {vm.label}
                    </button>
                  ))}
                </ScrollablePillStrip>
              )}
            </div>
          </div>

          {/* Interactive 3D Dissection Popover */}
          {dissectionPopoverOpen && (
            <div className="pointer-events-auto absolute top-24 right-3 z-30 w-78 rounded-2xl border border-white/15 bg-[#101C2C]/95 p-4 text-white shadow-2xl backdrop-blur-md space-y-3.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold text-white">Laboratorium Bedah 3D</span>
                <button
                  type="button"
                  onClick={() => setDissectionPopoverOpen(false)}
                  aria-label="Tutup kontrol bedah 3D"
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {showSkinTransparencyControl && (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Fingerprint className="h-3.5 w-3.5 text-pink-400" />
                      Transparansi Kulit (Skin Opacity)
                    </span>
                    <span className="text-pink-300">{skinOpacityPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={skinOpacityPct}
                    aria-label="Transparansi Kulit"
                    onChange={(e) => setSkinOpacityPct(Number(e.target.value))}
                    className="mt-1.5 h-1.5 w-full accent-pink-500"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                    <span>0% (Sembunyi)</span>
                    <span>38% (Tembus Organ)</span>
                    <span>100% (Pekat)</span>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Expand className="h-3.5 w-3.5 text-[#60A5FA]" />
                    Exploded View (Urai Bagian)
                  </span>
                  <span className="text-[#93C5FD]">{explodePct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explodePct}
                  aria-label="Exploded Anatomy"
                  onChange={(e) => setExplodePct(Number(e.target.value))}
                  className="mt-1.5 h-1.5 w-full accent-[#1976D2]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-[#60A5FA]" />
                    Transparansi Jaringan Organ
                  </span>
                  <span className="text-[#93C5FD]">{opacityPct}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={opacityPct}
                  aria-label="Transparansi jaringan"
                  onChange={(e) => setOpacityPct(Number(e.target.value))}
                  className="mt-1.5 h-1.5 w-full accent-[#1976D2]"
                />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                  <Scissors className="h-3.5 w-3.5 text-[#60A5FA]" />
                  Cross Section (Potongan Penampang)
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['none', 'Utuh'],
                      ['x', 'Sagital'],
                      ['y', 'Aksial'],
                      ['z', 'Koronal'],
                    ] as Array<[ClipAxis, string]>
                  ).map(([ax, lbl]) => (
                    <button
                      key={ax}
                      type="button"
                      onClick={() => setClipAxis(ax)}
                      className={`rounded-lg py-1.5 text-[10px] font-semibold transition-colors ${
                        clipAxis === ax
                          ? 'bg-[#1976D2] text-white'
                          : 'bg-white/10 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                {clipAxis !== 'none' && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Dalam</span>
                      <span>Kedalaman Irisan</span>
                      <span>Luar</span>
                    </div>
                    <input
                      type="range"
                      min={-80}
                      max={80}
                      value={clipPos}
                      aria-label="Kedalaman irisan penampang"
                      onChange={(e) => setClipPos(Number(e.target.value))}
                      className="mt-1 h-1.5 w-full accent-[#1976D2]"
                    />
                  </div>
                )}
              </div>

              {(hasActiveDissection || skinOpacityPct !== 38) && (
                <button
                  type="button"
                  onClick={() => {
                    resetDissectionState();
                    setSkinOpacityPct(38);
                    setLateralityFilter('all');
                  }}
                  className="w-full rounded-xl bg-white/10 py-1.5 text-xs font-semibold text-[#93C5FD] hover:bg-[#1976D2] hover:text-white transition-colors"
                >
                  Reset Parameter Bedah
                </button>
              )}
            </div>
          )}

          {/* Comparative Anatomy Overlay Card */}
          {viewMode === 'comparative' && (
            <div className="pointer-events-auto absolute bottom-18 left-3 z-20 max-w-md rounded-2xl border border-white/15 bg-[#101C2C]/94 p-3.5 text-white shadow-2xl backdrop-blur-md space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Komparatif Kanan vs Kiri
                </span>
                <select
                  aria-label="Pilih pasangan perbandingan anatomi"
                  value={activeComparativePair.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setActivePairId(nextId);
                    const found = comparativePairs.find((p) => p.id === nextId);
                    const firstOrg = found ? getOrganById(found.leftOrganId, activeModel) : null;
                    if (firstOrg) setSelectedOrgan(firstOrg);
                  }}
                  className="rounded-lg border border-white/15 bg-[#162942] px-2 py-1 text-[11px] font-semibold text-white focus:outline-none max-w-52"
                >
                  {comparativePairs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {leftCompOrgan && (
                  <button
                    type="button"
                    onClick={() => setSelectedOrgan(leftCompOrgan)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      selectedOrgan?.id === leftCompOrgan.id
                        ? 'border-[#60A5FA] bg-[#1976D2] text-white'
                        : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <p className="text-[10px] uppercase text-blue-200">Sisi Kanan / A (3D)</p>
                    <p className="truncate text-xs font-bold">{leftCompOrgan.name}</p>
                  </button>
                )}
                {rightCompOrgan && (
                  <button
                    type="button"
                    onClick={() => setSelectedOrgan(rightCompOrgan)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      selectedOrgan?.id === rightCompOrgan.id
                        ? 'border-[#60A5FA] bg-[#1976D2] text-white'
                        : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <p className="text-[10px] uppercase text-blue-200">Sisi Kiri / B (3D)</p>
                    <p className="truncate text-xs font-bold">{rightCompOrgan.name}</p>
                  </button>
                )}
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                {activeComparativePair.differences.map((diff) => (
                  <div
                    key={diff.aspect}
                    className="rounded-xl bg-white/6 p-2 text-[11px] leading-snug"
                  >
                    <p className="font-bold text-[#93C5FD]">{diff.aspect}</p>
                    <p className="mt-0.5 text-slate-200">
                      <strong>Kanan:</strong> {diff.leftNote}
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      <strong>Kiri:</strong> {diff.rightNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3D WebGL Canvas */}
          <div className="flex-1 min-h-0">
            <AnatomyCanvas
              ref={canvasRef}
              modelPath={active3DAsset.path}
              expectedFileName={active3DAsset.expectedFileName}
              license={active3DAsset.license}
              cameraDistance={active3DAsset.cameraDistance}
              verticalOffset={active3DAsset.verticalOffset}
              selectedOrganId={selectedOrgan?.id ?? null}
              hiddenOrganIds={hiddenOrganIds}
              enabledSystems={
                mode === 'full-body' && !isOrganStudioActive ? enabledSystems : undefined
              }
              lateralityFilter={!isOrganStudioActive ? lateralityFilter : 'all'}
              isolatedOrganId={!isOrganStudioActive ? isolatedOrganId : null}
              xrayOuterLayer={mode === 'full-body' && !isOrganStudioActive && xrayOuterLayer}
              skinOpacity={showSkinTransparencyControl ? skinOpacityPct / 100 : undefined}
              opacityLevel={opacityPct / 100}
              explodeFactor={explodePct / 100}
              clipAxis={clipAxis}
              clipOffset={clipPos / 100}
              showLabels={showLabels}
              customLabels={
                isOrganStudioActive && selectedOrgan ? selectedOrgan.labels3d : undefined
              }
              highlightedSubKeywords={highlightedSubKeywords}
              hiddenSubKeywords={hiddenSubKeywords}
              onSelectSubstructure={(kw, title) =>
                handleSelectSubstructureKeywords([kw], title || kw)
              }
              onSelectOrgan={(org, meta) => handleSelectOrgan(org, false, meta ?? null)}
            />
          </div>

          {/* Floating Bottom 3D Control Toolbar (6 Views + Zoom + Reset) */}
          <div
            className={`pointer-events-none absolute right-2.5 left-2.5 z-20 flex justify-center transition-all ${
              mobilePanelOpen ? 'bottom-[144px] lg:bottom-4' : 'bottom-3 lg:bottom-4'
            }`}
          >
            <ScrollablePillStrip
              activeKey={activePreset}
              className="pointer-events-auto flex max-w-full items-center gap-1 rounded-2xl border border-white/15 bg-[#101C2C]/92 px-2 py-1.5 text-white shadow-2xl backdrop-blur-md"
            >
              {(
                [
                  ['front', 'Depan'],
                  ['back', 'Belakang'],
                  ['left', 'Kiri'],
                  ['right', 'Kanan'],
                  ['top', 'Atas'],
                  ['bottom', 'Bawah'],
                ] as Array<[CameraViewPreset, string]>
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  data-pill-active={activePreset === preset ? 'true' : undefined}
                  onClick={() => handleCameraPreset(preset, label)}
                  title={`Tampilan sudut ${label}`}
                  className={`shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    activePreset === preset
                      ? 'bg-[#1976D2] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}

              <span className="mx-0.5 h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />

              <button
                type="button"
                onClick={() => canvasRef.current?.zoomIn()}
                title="Perbesar model (Zoom In)"
                aria-label="Perbesar model"
                className="shrink-0 rounded-xl p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => canvasRef.current?.zoomOut()}
                title="Perkecil model (Zoom Out)"
                aria-label="Perkecil model"
                className="shrink-0 rounded-xl p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <span className="mx-0.5 h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />

              <button
                type="button"
                onClick={() => handleCameraPreset('reset', 'Reset Kamera')}
                title="Reset sudut kamera ke posisi awal"
                aria-label="Reset Kamera"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset Kamera</span>
              </button>

              {(hiddenOrganIds.size > 0 ||
                isolatedOrganId !== null ||
                selectedOrgan !== null ||
                hasActiveDissection) && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  title="Tampilkan kembali seluruh organ dan reset kamera"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#93C5FD] hover:bg-[#1976D2] hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset Tampilan</span>
                </button>
              )}
            </ScrollablePillStrip>
          </div>
        </section>

        {/* ==================== DESKTOP RIGHT PANEL (COMPLETE ORGAN DETAIL & HIERARCHY) ==================== */}
        <aside
          aria-label="Panel Informasi Organ"
          className={`hidden lg:flex flex-col border-l border-slate-200 bg-white text-[#253448] transition-all duration-200 shrink-0 ${
            rightPanelOpen ? 'w-96' : 'w-0 overflow-hidden border-l-0'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="min-w-0 pr-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1976D2]">
                Detail Anatomi • {activeModel === 'female' ? 'Female' : 'Male'}
              </p>
              <h2 className="truncate text-sm font-bold text-[#101C2C]">
                {selectedOrgan ? selectedOrgan.name : 'Detail Struktur Terpilih'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setRightPanelOpen(false)}
              title="Tutup panel kanan"
              aria-label="Tutup panel kanan"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#101C2C] transition-colors shrink-0"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {showMammaryWidget && (
              <MammaryExplorationWidget
                compact
                activePreset={mammaryMode}
                onApplyPreset={handleApplyMammaryPreset}
              />
            )}

            {showReproductiveWidget && (
              <ReproductiveExplorationWidget
                compact
                modelId={activeModel}
                activePreset={reproMode}
                onApplyPreset={handleApplyReproductivePreset}
                onSwitchCounterpartModel={(target) => {
                  setActiveModel(target);
                  setMode('reproductive');
                }}
              />
            )}

            {selectedOrgan ? (
              <OrganInfoContent
                organ={selectedOrgan}
                pairedCounterpart={pairedCounterpart}
                pickedMeshMeta={pickedMeshMeta}
                isHidden={isSelectedHidden}
                isStudio={isOrganStudioActive}
                highlightedSubKeywords={highlightedSubKeywords}
                hiddenSubKeywords={hiddenSubKeywords}
                onSwitchToCounterpart={(partner) =>
                  handleSelectOrgan(partner, true, {
                    nodeName: partner.modelNodeName,
                    substructureLabel: null,
                  })
                }
                onSelectSubKeywords={handleSelectSubstructureKeywords}
                onToggleHideSubKeywords={handleToggleHideSubKeywords}
                onToggleHide={() => toggleHideOrgan(selectedOrgan)}
                onToggleStudio={toggleIsolateSelected}
                onFocusCamera={() => {
                  if (isOrganStudioActive) {
                    canvasRef.current?.setCameraView('reset');
                  } else {
                    canvasRef.current?.focusOrgan(selectedOrgan.id);
                  }
                }}
                onClearSelection={() => handleSelectOrgan(null)}
              />
            ) : (
              <EmptySelectionGuidance
                activeModel={activeModel}
                auditReport={auditReport}
                modeLabel={active3DAsset.label}
                modeDescription={baseModelConfig.description}
                hiddenCount={hiddenOrganIds.size}
                suggestedOrgans={availableOrgans.filter((o) => o.isPopular).slice(0, 6)}
                onOpenAudit={() => setAuditModalOpen(true)}
                onPickOrgan={(org) =>
                  handleSelectOrgan(org, true, {
                    nodeName: org.modelNodeName,
                    substructureLabel: null,
                  })
                }
              />
            )}
          </div>

          {selectedOrgan && (
            <div className="border-t border-slate-200 bg-[#F4F7FA]/85 p-4 space-y-2">
              <Link
                to={`/organ/${selectedOrgan.id}`}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
              >
                <span>Buka Halaman Atlas Detail Organ</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              {selectedSystem && (
                <Link
                  to={`/sistem/${selectedSystem.slug}`}
                  className="flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                >
                  <span>Pelajari Materi {selectedOrgan.systemName}</span>
                </Link>
              )}
            </div>
          )}
        </aside>

        {/* ==================== MOBILE BOTTOM SHEET ==================== */}
        {mobilePanelOpen && (
          <div
            aria-label="Panel Informasi Anatomi Mobile"
            className={`fixed inset-x-0 bottom-0 z-40 flex flex-col rounded-t-2xl border-t border-slate-200 bg-white text-[#253448] shadow-2xl transition-all duration-200 lg:hidden ${
              mobileSheetExpanded || !selectedOrgan ? 'h-[76dvh]' : 'h-[132px]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              {selectedOrgan ? (
                <button
                  type="button"
                  onClick={() => setMobileSheetExpanded((v) => !v)}
                  className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedOrgan.accentColor }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-[#101C2C]">
                        {selectedOrgan.name}
                      </p>
                      <LateralityBadge laterality={selectedOrgan.laterality} compact />
                    </div>
                    <p className="truncate text-xs text-[#586A80]">
                      <span className="italic">
                        {pickedMeshMeta?.substructureLabel || selectedOrgan.scientificName}
                      </span>{' '}
                      • {selectedOrgan.systemName}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#E8F2FC] px-2.5 py-1 text-xs font-semibold text-[#1976D2]">
                    {mobileSheetExpanded ? (
                      <>
                        <span>Ringkas</span>
                        <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        <span>Detail</span>
                        <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    )}
                  </span>
                </button>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                    Informasi Anatomi
                  </p>
                  <p className="truncate text-sm font-bold text-[#101C2C]">{active3DAsset.label}</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobilePanelOpen(false);
                  setMobileSheetExpanded(false);
                }}
                aria-label="Tutup lembar informasi"
                className="ml-2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#101C2C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedOrgan && !mobileSheetExpanded ? (
              <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleIsolateSelected}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                      isOrganStudioActive
                        ? 'bg-[#1976D2] text-white'
                        : 'bg-[#F4F7FA] text-[#253448]'
                    }`}
                  >
                    <Focus className="h-3.5 w-3.5" />
                    <span>{isOrganStudioActive ? 'Tubuh Utuh' : 'Organ 3D'}</span>
                  </button>
                  {pairedCounterpart && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectOrgan(pairedCounterpart, true, {
                          nodeName: pairedCounterpart.modelNodeName,
                          substructureLabel: null,
                        })
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#E8F2FC] px-2.5 text-xs font-semibold text-[#1976D2]"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span>
                        {pairedCounterpart.laterality === 'left' ? 'Sisi Kiri' : 'Sisi Kanan'}
                      </span>
                    </button>
                  )}
                </div>

                <Link
                  to={`/organ/${selectedOrgan.id}`}
                  className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#1976D2] px-3.5 text-xs font-semibold text-white"
                >
                  <span>Detail Organ</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : selectedOrgan ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
                  {showMammaryWidget && (
                    <MammaryExplorationWidget
                      compact
                      activePreset={mammaryMode}
                      onApplyPreset={handleApplyMammaryPreset}
                    />
                  )}
                  {showReproductiveWidget && (
                    <ReproductiveExplorationWidget
                      compact
                      modelId={activeModel}
                      activePreset={reproMode}
                      onApplyPreset={handleApplyReproductivePreset}
                      onSwitchCounterpartModel={(target) => {
                        setActiveModel(target);
                        setMode('reproductive');
                      }}
                    />
                  )}
                  <OrganInfoContent
                    organ={selectedOrgan}
                    pairedCounterpart={pairedCounterpart}
                    pickedMeshMeta={pickedMeshMeta}
                    isHidden={isSelectedHidden}
                    isStudio={isOrganStudioActive}
                    highlightedSubKeywords={highlightedSubKeywords}
                    hiddenSubKeywords={hiddenSubKeywords}
                    onSwitchToCounterpart={(partner) =>
                      handleSelectOrgan(partner, true, {
                        nodeName: partner.modelNodeName,
                        substructureLabel: null,
                      })
                    }
                    onSelectSubKeywords={(kws, lbl) => {
                      handleSelectSubstructureKeywords(kws, lbl);
                      if (kws.length > 0) setMobileSheetExpanded(false);
                    }}
                    onToggleHideSubKeywords={handleToggleHideSubKeywords}
                    onToggleHide={() => toggleHideOrgan(selectedOrgan)}
                    onToggleStudio={toggleIsolateSelected}
                    onFocusCamera={() => {
                      if (isOrganStudioActive) {
                        canvasRef.current?.setCameraView('reset');
                      } else {
                        canvasRef.current?.focusOrgan(selectedOrgan.id);
                      }
                      setMobileSheetExpanded(false);
                    }}
                    onClearSelection={() => handleSelectOrgan(null)}
                  />
                </div>
                <div className="border-t border-slate-200 bg-[#F4F7FA] p-3 flex gap-2">
                  <Link
                    to={`/organ/${selectedOrgan.id}`}
                    className="flex-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1976D2] px-3 text-xs font-semibold text-white"
                  >
                    <span>Halaman Detail Organ</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  {selectedSystem && (
                    <Link
                      to={`/sistem/${selectedSystem.slug}`}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#101C2C]"
                    >
                      <span>Materi Sistem</span>
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
                {showMammaryWidget && (
                  <MammaryExplorationWidget
                    compact
                    activePreset={mammaryMode}
                    onApplyPreset={handleApplyMammaryPreset}
                  />
                )}
                {showReproductiveWidget && (
                  <ReproductiveExplorationWidget
                    compact
                    modelId={activeModel}
                    activePreset={reproMode}
                    onApplyPreset={handleApplyReproductivePreset}
                    onSwitchCounterpartModel={(target) => {
                      setActiveModel(target);
                      setMode('reproductive');
                    }}
                  />
                )}
                <EmptySelectionGuidance
                  activeModel={activeModel}
                  auditReport={auditReport}
                  modeLabel={active3DAsset.label}
                  modeDescription={baseModelConfig.description}
                  hiddenCount={hiddenOrganIds.size}
                  suggestedOrgans={availableOrgans.slice(0, 6)}
                  onOpenAudit={() => setAuditModalOpen(true)}
                  onPickOrgan={(org) => {
                    handleSelectOrgan(org, true, {
                      nodeName: org.modelNodeName,
                      substructureLabel: null,
                    });
                    setMobileSheetExpanded(false);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <ViewerGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <BilateralAuditModal
        open={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        report={auditReport}
      />
    </MainLayout>
  );
}

interface OrganInfoContentProps {
  organ: AnatomyOrgan;
  pairedCounterpart?: AnatomyOrgan;
  pickedMeshMeta: PickedMeshMetadata | null;
  isHidden: boolean;
  isStudio: boolean;
  highlightedSubKeywords: string[];
  hiddenSubKeywords: Set<string>;
  onSwitchToCounterpart: (partner: AnatomyOrgan) => void;
  onSelectSubKeywords: (keywords: string[], label: string) => void;
  onToggleHideSubKeywords: (keywords: string[], label: string) => void;
  onToggleHide: () => void;
  onToggleStudio: () => void;
  onFocusCamera: () => void;
  onClearSelection: () => void;
}

function OrganInfoContent({
  organ,
  pairedCounterpart,
  pickedMeshMeta,
  isHidden,
  isStudio,
  highlightedSubKeywords,
  hiddenSubKeywords,
  onSwitchToCounterpart,
  onSelectSubKeywords,
  onToggleHideSubKeywords,
  onToggleHide,
  onToggleStudio,
  onFocusCamera,
  onClearSelection,
}: OrganInfoContentProps) {
  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FA] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <SystemBadge systemId={organ.system} label={organ.systemName} />
            <LateralityBadge laterality={organ.laterality} />
          </div>
          <button
            type="button"
            onClick={onClearSelection}
            className="text-xs font-medium text-[#586A80] hover:text-[#101C2C]"
          >
            Bersihkan
          </button>
        </div>

        <h3 className="mt-3 text-lg font-bold text-[#101C2C]">{organ.name}</h3>
        <div className="mt-1 space-y-0.5 text-xs text-[#586A80]">
          <p>
            <span className="font-semibold text-[#253448]">Nama Latin:</span>{' '}
            <span className="italic">{organ.scientificName}</span>
          </p>
          <p>
            <span className="font-semibold text-[#253448]">Nama Inggris:</span>{' '}
            {organ.englishName}
          </p>
          <p>
            <span className="font-semibold text-[#253448]">Induk Anatomi:</span>{' '}
            {organ.parentStructure}
          </p>
        </div>

        {/* 1-Click Paired Bilateral Counterpart Switcher */}
        {pairedCounterpart && (
          <button
            type="button"
            onClick={() => onSwitchToCounterpart(pairedCounterpart)}
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-[#1976D2]/25 bg-[#E8F2FC]/85 px-3 py-2 text-left text-xs font-semibold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Pasangan: {pairedCounterpart.name}</span>
            </span>
            <span className="shrink-0 text-[10px] uppercase">Beralih 3D →</span>
          </button>
        )}

        {/* Verified GLB Mesh Node & Sub-Mesh Side Telemetry */}
        {pickedMeshMeta && (
          <div className="mt-3 rounded-xl border border-[#1976D2]/20 bg-white px-3 py-2 text-[11px] text-[#586A80]">
            <div className="flex items-center justify-between gap-1.5 font-semibold text-[#1976D2]">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Box className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {pickedMeshMeta.substructureLabel
                    ? pickedMeshMeta.substructureLabel
                    : `${organ.detailMeshNames?.length || organ.meshNames.length} Sub-Mesh 3D`}
                </span>
              </span>
              {pickedMeshMeta.subMeshSide && (
                <span className="shrink-0 rounded bg-[#F4F7FA] px-1.5 py-0.5 text-[9px] uppercase text-[#253448]">
                  {pickedMeshMeta.subMeshSide}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
              Mesh: {pickedMeshMeta.nodeName}
            </p>
          </div>
        )}

        <div className="mt-3.5 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onFocusCamera}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Fokus</span>
          </button>
          <button
            type="button"
            onClick={onToggleStudio}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors ${
              isStudio
                ? 'border-[#1976D2] bg-[#1976D2] text-white'
                : 'border-slate-200 bg-white text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2]'
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            <span>{isStudio ? 'Konteks' : 'Isolasi 3D'}</span>
          </button>
          {organ.inFullBody !== false && !isStudio ? (
            <button
              type="button"
              onClick={onToggleHide}
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors ${
                isHidden
                  ? 'border-[#101C2C] bg-[#101C2C] text-white'
                  : 'border-slate-200 bg-white text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2]'
              }`}
            >
              {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{isHidden ? 'Tampil' : 'Sembunyi'}</span>
            </button>
          ) : (
            <Link
              to={`/organ/${organ.id}`}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-[#1976D2] hover:border-[#1976D2]"
            >
              <span>Atlas</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Nerve Pathway & Innervation Card */}
      {organ.nervePathway && (
        <div className="rounded-2xl border border-violet-200/85 bg-violet-50/45 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-950">
            <Activity className="h-3.5 w-3.5 text-violet-700 shrink-0" />
            <h4>Jalur Saraf & Daerah Persarafan</h4>
          </div>
          <p className="text-[11px] leading-relaxed text-[#253448]">
            <strong className="text-[#101C2C]">Asal Saraf:</strong> {organ.nervePathway.origin}
          </p>
          <div className="flex flex-wrap gap-1">
            {organ.nervePathway.branches.map((br) => (
              <span
                key={br}
                className="rounded-md border border-violet-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-violet-900"
              >
                {br}
              </span>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-[#253448]">
            <strong className="text-[#101C2C]">Target Persarafan:</strong>{' '}
            {organ.nervePathway.innervationTarget}
          </p>
          {organ.nervePathway.clinicalOrAsymmetryNote && (
            <p className="text-[11px] italic leading-relaxed text-violet-900">
              Catatan Asimetri: {organ.nervePathway.clinicalOrAsymmetryNote}
            </p>
          )}
        </div>
      )}

      {/* Interactive Parent-Child Internal Structure Hierarchy */}
      <OrganHierarchyTree
        organName={organ.name}
        scientificName={organ.scientificName}
        hierarchy={organ.hierarchy}
        highlightedKeywords={highlightedSubKeywords}
        hiddenKeywords={hiddenSubKeywords}
        onSelectNodeKeywords={onSelectSubKeywords}
        onToggleHideKeywords={onToggleHideSubKeywords}
        compact
      />

      {/* Core Section 11 Organ Details */}
      <div className="space-y-3 text-xs leading-relaxed">
        <InfoSection title="Letak & Posisi Anatomis" content={organ.location} />
        <InfoSection title="Deskripsi Anatomis" content={organ.description} />
        <InfoSection title="Bentuk & Struktur Internal" content={organ.structure} />
        <InfoSection title="Fungsi Fisiologis Organ" content={organ.function} />
        <InfoSection title="Hubungan dengan Organ Lain" content={organ.systemRelation} />
      </div>

      {/* Specialized Clinical Metadata: Tissue, Blood Supply, Innervation, Muscle, Hormones, Reproductive Physiology */}
      <OrganClinicalMetadataSection organ={organ} compact />

      {/* Honest Scientific Quality Control & Provenance Card */}
      <QualityControlCard organ={organ} compact />
    </div>
  );
}

function InfoSection({ title, content }: { title: string; content: string }) {
  return (
    <div className="rounded-xl border border-slate-200/75 bg-white p-3.5">
      <h4 className="text-xs font-bold text-[#101C2C]">{title}</h4>
      <p className="mt-1 text-xs leading-relaxed text-[#586A80]">{content}</p>
    </div>
  );
}

function EmptySelectionGuidance({
  activeModel,
  auditReport,
  modeLabel,
  modeDescription,
  hiddenCount,
  suggestedOrgans,
  onOpenAudit,
  onPickOrgan,
}: {
  activeModel: AnatomyModelId;
  auditReport: ReturnType<typeof getAnatomyAuditForModel>;
  modeLabel: string;
  modeDescription: string;
  hiddenCount: number;
  suggestedOrgans: AnatomyOrgan[];
  onOpenAudit: () => void;
  onPickOrgan: (organ: AnatomyOrgan) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FA] p-4">
        <span className="inline-block rounded-full bg-[#E8F2FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1976D2]">
          {activeModel === 'female' ? 'Female Anatomy Aktif' : 'Male Anatomy Aktif'}
        </span>
        <h3 className="mt-2 text-base font-bold text-[#101C2C]">{modeLabel}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#586A80]">{modeDescription}</p>
        {hiddenCount > 0 && (
          <p className="mt-2 text-[11px] font-semibold text-amber-700">
            {hiddenCount} struktur saat ini disembunyikan dari tampilan.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenAudit}
        className="flex w-full flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-left text-xs hover:border-[#1976D2] transition-colors"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <span className="font-bold text-[#101C2C]">Anatomy Completeness Audit</span>
          <AuditStatusBadge status={auditReport.overallStatus} />
        </div>
        <p className="text-[11px] text-[#586A80]">
          {auditReport.totalSystemsPresent} sistem • {auditReport.totalOrgans} struktur •{' '}
          {auditReport.totalSubMeshes} sub-mesh ({auditReport.geometryCoveragePct}% geometri GLB
          valid)
        </p>
      </button>

      <div>
        <h4 className="text-xs font-bold text-[#101C2C] mb-2">
          Inspeksi Cepat Struktur ({activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'})
        </h4>
        <div className="space-y-1.5">
          {suggestedOrgans.map((org) => (
            <button
              key={org.id}
              type="button"
              onClick={() => onPickOrgan(org)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-left text-xs hover:border-[#1976D2] hover:bg-[#E8F2FC]/40 transition-colors"
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-semibold text-[#101C2C]">{org.name}</p>
                  <LateralityBadge laterality={org.laterality} compact />
                </div>
                <p className="truncate text-[11px] text-[#586A80] italic">{org.scientificName}</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#1976D2] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
