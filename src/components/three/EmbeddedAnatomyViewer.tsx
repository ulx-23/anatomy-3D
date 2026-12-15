import { useEffect, useRef, useState } from 'react';
import { Expand, Eye, RotateCcw, Scissors, Tag, ZoomIn, ZoomOut } from 'lucide-react';
import {
  AnatomyCanvas,
  type AnatomyCanvasHandle,
  type PickedMeshMetadata,
} from './AnatomyCanvas';
import type {
  AnatomyLabel3D,
  AnatomyOrgan,
  CameraViewPreset,
  ClipAxis,
} from '../../types/anatomy';

interface EmbeddedAnatomyViewerProps {
  modelPath: string;
  expectedFileName?: string;
  cameraDistance?: number;
  verticalOffset?: number;
  autoRotate?: boolean;
  defaultXray?: boolean;
  skinOpacity?: number;
  externalClipAxis?: ClipAxis;
  externalClipPos?: number;
  externalViewPreset?: CameraViewPreset;
  externalShowLabels?: boolean;
  hiddenOrganIds?: Set<string>;
  showXrayToggle?: boolean;
  enableStudioControls?: boolean;
  customLabels?: AnatomyLabel3D[];
  highlightedSubKeywords?: string[];
  hiddenSubKeywords?: Set<string>;
  onSelectSubstructure?: (keyword: string, title?: string) => void;
  selectedOrganId?: string | null;
  onSelectOrgan?: (organ: AnatomyOrgan | null, meta?: PickedMeshMetadata | null) => void;
  heightClassName?: string;
  caption?: string;
}

export function EmbeddedAnatomyViewer({
  modelPath,
  expectedFileName,
  cameraDistance = 5.65,
  verticalOffset = -0.05,
  autoRotate = true,
  defaultXray = false,
  skinOpacity,
  externalClipAxis,
  externalClipPos,
  externalViewPreset,
  externalShowLabels,
  hiddenOrganIds,
  showXrayToggle = false,
  enableStudioControls = false,
  customLabels,
  highlightedSubKeywords,
  hiddenSubKeywords,
  onSelectSubstructure,
  selectedOrganId = null,
  onSelectOrgan,
  heightClassName = 'h-[440px] sm:h-[500px]',
  caption,
}: EmbeddedAnatomyViewerProps) {
  const canvasRef = useRef<AnatomyCanvasHandle>(null);
  const [xray, setXray] = useState(defaultXray);
  const [internalSelected, setInternalSelected] = useState<AnatomyOrgan | null>(null);
  const [pickedSubLabel, setPickedSubLabel] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<CameraViewPreset>('front');

  // Optional Scientific Organ Studio controls (for /organ/:organId detail page)
  const [showLabels, setShowLabels] = useState(false);
  const [explodePct, setExplodePct] = useState(0);
  const [opacityPct, setOpacityPct] = useState(100);
  const [clipAxis, setClipAxis] = useState<ClipAxis>('none');
  const [clipPos, setClipPos] = useState(20); // -100..100 -> -1..1
  const [studioOpen, setStudioOpen] = useState(false);

  // Focus camera onto highlighted sub-structure when user clicks a node in the Organ Detail hierarchy tree
  useEffect(() => {
    if (highlightedSubKeywords && highlightedSubKeywords.length > 0) {
      canvasRef.current?.focusSubstructure(highlightedSubKeywords[0]);
    }
  }, [highlightedSubKeywords]);

  useEffect(() => {
    if (externalClipAxis !== undefined) {
      setClipAxis(externalClipAxis);
    }
  }, [externalClipAxis]);

  useEffect(() => {
    if (externalClipPos !== undefined) {
      setClipPos(externalClipPos);
    }
  }, [externalClipPos]);

  useEffect(() => {
    if (externalViewPreset) {
      setActivePreset(externalViewPreset === 'reset' ? 'front' : externalViewPreset);
      canvasRef.current?.setCameraView(externalViewPreset);
    }
  }, [externalViewPreset]);

  useEffect(() => {
    if (externalShowLabels !== undefined) {
      setShowLabels(externalShowLabels);
    }
  }, [externalShowLabels]);

  const activeSelectedId =
    selectedOrganId !== undefined && onSelectOrgan
      ? selectedOrganId
      : internalSelected?.id ?? null;

  const handleSelect = (organ: AnatomyOrgan | null, meta?: PickedMeshMetadata | null) => {
    setInternalSelected(organ);
    setPickedSubLabel(meta?.substructureLabel || null);
    onSelectOrgan?.(organ, meta);
  };

  const setView = (preset: CameraViewPreset) => {
    setActivePreset(preset === 'reset' ? 'front' : preset);
    canvasRef.current?.setCameraView(preset);
  };

  const resetAll = () => {
    handleSelect(null, null);
    setExplodePct(0);
    setOpacityPct(100);
    setClipAxis('none');
    setClipPos(20);
    setView('reset');
  };

  const cameraButtons: Array<[CameraViewPreset, string]> = enableStudioControls
    ? [
        ['front', 'Depan'],
        ['back', 'Belakang'],
        ['left', 'Kiri'],
        ['right', 'Kanan'],
        ['top', 'Atas'],
        ['bottom', 'Bawah'],
      ]
    : [
        ['front', 'Depan'],
        ['back', 'Belakang'],
        ['left', 'Kiri'],
        ['right', 'Kanan'],
      ];

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-700/60 bg-[#101C2C] shadow-xl ${heightClassName}`}
    >
      <AnatomyCanvas
        ref={canvasRef}
        modelPath={modelPath}
        expectedFileName={expectedFileName}
        cameraDistance={cameraDistance}
        verticalOffset={verticalOffset}
        autoRotate={autoRotate && explodePct === 0 && clipAxis === 'none'}
        xrayOuterLayer={xray}
        skinOpacity={skinOpacity}
        opacityLevel={opacityPct / 100}
        explodeFactor={explodePct / 100}
        clipAxis={clipAxis}
        clipOffset={clipPos / 100}
        showLabels={showLabels}
        customLabels={customLabels}
        hiddenOrganIds={hiddenOrganIds}
        highlightedSubKeywords={highlightedSubKeywords}
        hiddenSubKeywords={hiddenSubKeywords}
        onSelectSubstructure={onSelectSubstructure}
        selectedOrganId={activeSelectedId}
        onSelectOrgan={handleSelect}
      />

      {/* Top HUD Bar: Camera Angle Presets + Studio Toggles */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-0.5 overflow-x-auto no-scrollbar rounded-xl border border-white/15 bg-[#101C2C]/88 p-1 backdrop-blur-md shadow-md">
          {cameraButtons.map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              onClick={() => setView(preset)}
              title={`Lihat dari sudut ${label.toLowerCase()}`}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                activePreset === preset
                  ? 'bg-[#1976D2] text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {enableStudioControls && (
            <>
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                title="Tampilkan atau sembunyikan label penunjuk anatomi 3D"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors ${
                  showLabels
                    ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                    : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                <span>Label 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioOpen((v) => !v)}
                title="Buka kontrol Exploded View, Cross-Section, dan Transparansi"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors ${
                  studioOpen || explodePct > 0 || clipAxis !== 'none' || opacityPct < 100
                    ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                    : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>Bedah & Lapisan</span>
              </button>
            </>
          )}

          {showXrayToggle && (
            <button
              type="button"
              onClick={() => setXray((v) => !v)}
              title="Mode lapisan luar transparan untuk melihat & mengklik organ dalam"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors ${
                xray
                  ? 'border-[#60A5FA]/50 bg-[#1976D2] text-white'
                  : 'border-white/15 bg-[#101C2C]/88 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Organ Dalam</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Interactive Dissection Popover (Exploded View, Cross-Section, Transparency) */}
      {enableStudioControls && studioOpen && (
        <div className="pointer-events-auto absolute top-14 right-3 z-20 w-72 rounded-2xl border border-white/15 bg-[#101C2C]/94 p-3.5 text-white shadow-2xl backdrop-blur-md space-y-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Expand className="h-3.5 w-3.5 text-[#60A5FA]" />
                Exploded Anatomy
              </span>
              <span className="text-[#93C5FD]">{explodePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={explodePct}
              aria-label="Exploded anatomy"
              onChange={(e) => setExplodePct(Number(e.target.value))}
              className="mt-1.5 h-1.5 w-full accent-[#1976D2]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-[#60A5FA]" />
                Opasitas Jaringan
              </span>
              <span className="text-[#93C5FD]">{opacityPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={opacityPct}
              aria-label="Opasitas jaringan"
              onChange={(e) => setOpacityPct(Number(e.target.value))}
              className="mt-1.5 h-1.5 w-full accent-[#1976D2]"
            />
          </div>

          <div>
            <p className="text-[11px] font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Scissors className="h-3.5 w-3.5 text-[#60A5FA]" />
              Potongan Penampang (Cross-Section)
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
                  className={`rounded-lg py-1 text-[10px] font-semibold transition-colors ${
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
              <input
                type="range"
                min={-80}
                max={80}
                value={clipPos}
                aria-label="Kedalaman irisan penampang"
                onChange={(e) => setClipPos(Number(e.target.value))}
                className="mt-2 h-1.5 w-full accent-[#1976D2]"
              />
            )}
          </div>
        </div>
      )}

      {/* Bottom HUD Bar */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          {pickedSubLabel ? (
            <div className="inline-block max-w-full rounded-xl border border-[#60A5FA]/40 bg-[#101C2C]/92 px-3 py-1.5 text-xs text-white backdrop-blur-md shadow-md">
              <p className="truncate font-semibold text-[#93C5FD]">{pickedSubLabel}</p>
              {internalSelected && (
                <p className="truncate text-[11px] text-slate-300">
                  {internalSelected.name} • {internalSelected.scientificName}
                </p>
              )}
            </div>
          ) : internalSelected && !onSelectOrgan ? (
            <div className="inline-block max-w-full rounded-xl border border-[#60A5FA]/35 bg-[#101C2C]/90 px-3 py-1.5 text-xs text-white backdrop-blur-md shadow-md">
              <p className="truncate font-semibold text-[#93C5FD]">{internalSelected.name}</p>
              <p className="truncate text-[11px] text-slate-300">{internalSelected.systemName}</p>
            </div>
          ) : (
            caption && (
              <div className="inline-block max-w-full rounded-xl border border-white/10 bg-[#101C2C]/82 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
                <p className="truncate">{caption}</p>
              </div>
            )
          )}
        </div>

        <div className="pointer-events-auto shrink-0 flex items-center gap-1 rounded-xl border border-white/15 bg-[#101C2C]/88 p-1 backdrop-blur-md shadow-md">
          <button
            type="button"
            onClick={() => canvasRef.current?.zoomIn()}
            title="Perbesar tampilan (Zoom In)"
            aria-label="Perbesar tampilan"
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current?.zoomOut()}
            title="Perkecil tampilan (Zoom Out)"
            aria-label="Perkecil tampilan"
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetAll}
            title="Reset kamera dan kontrol bedah"
            aria-label="Reset posisi kamera"
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
