import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import type {
  AnatomyModelId,
  AnatomyViewModeId,
  ClipAxis,
  ExplorerModeId,
  LateralityFilter,
  SystemId,
} from '../types/anatomy';

export interface SavedModelExplorerSession {
  mode: ExplorerModeId;
  viewMode: AnatomyViewModeId;
  selectedOrganId: string | null;
  organStudioMode: boolean;
  lateralityFilter: LateralityFilter;
  enabledSystems: SystemId[];
  hiddenOrganIds: string[];
  xrayOuterLayer: boolean;
  skinOpacityPct: number;
  opacityPct: number;
  explodePct: number;
  clipAxis: ClipAxis;
  clipPos: number;
}

interface AnatomyModelContextValue {
  activeModel: AnatomyModelId;
  setActiveModel: (next: AnatomyModelId) => void;
  modelPickerOpen: boolean;
  setModelPickerOpen: (open: boolean) => void;
  saveModelSession: (model: AnatomyModelId, session: SavedModelExplorerSession) => void;
  getModelSession: (model: AnatomyModelId) => SavedModelExplorerSession | undefined;
}

const STORAGE_KEY = 'anatomy3d_selected_human_model_v1';

const AnatomyModelContext = createContext<AnatomyModelContextValue | null>(null);

function readInitialModel(): AnatomyModelId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const urlModel = params.get('model');
    if (urlModel === 'female' || urlModel === 'male') {
      return urlModel;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'female' || saved === 'male') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return 'male';
}

export function AnatomyModelProvider({ children }: { children: ReactNode }) {
  const [activeModel, setActiveModelState] = useState<AnatomyModelId>(readInitialModel);
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const sessionsRef = useRef<Partial<Record<AnatomyModelId, SavedModelExplorerSession>>>({});
  const location = useLocation();

  // Sync if URL explicitly passes ?model=male or ?model=female
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const m = params.get('model');
    if ((m === 'male' || m === 'female') && m !== activeModel) {
      setActiveModelState(m);
      try {
        window.localStorage.setItem(STORAGE_KEY, m);
      } catch {
        // Ignore
      }
    }
  }, [location.search, activeModel]);

  const setActiveModel = useCallback((next: AnatomyModelId) => {
    setActiveModelState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const saveModelSession = useCallback(
    (model: AnatomyModelId, session: SavedModelExplorerSession) => {
      sessionsRef.current[model] = session;
    },
    []
  );

  const getModelSession = useCallback((model: AnatomyModelId) => {
    return sessionsRef.current[model];
  }, []);

  const value = useMemo<AnatomyModelContextValue>(
    () => ({
      activeModel,
      setActiveModel,
      modelPickerOpen,
      setModelPickerOpen,
      saveModelSession,
      getModelSession,
    }),
    [activeModel, setActiveModel, modelPickerOpen, saveModelSession, getModelSession]
  );

  return <AnatomyModelContext.Provider value={value}>{children}</AnatomyModelContext.Provider>;
}

/* eslint-disable react-refresh/only-export-components */
export function useAnatomyModel(): AnatomyModelContextValue {
  const ctx = useContext(AnatomyModelContext);
  if (!ctx) {
    throw new Error('useAnatomyModel must be used inside AnatomyModelProvider');
  }
  return ctx;
}
