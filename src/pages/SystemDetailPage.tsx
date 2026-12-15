import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookMarked,
  Box,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  Layers,
  Lightbulb,
  MapPin,
} from 'lucide-react';
import {
  ReproductiveExplorationWidget,
  ReproductiveHomologyComparisonCard,
  type ReproductivePresetAction,
} from '../components/anatomy/OrganClinicalMetadataSection';
import { MainLayout } from '../components/layout/MainLayout';
import { EmbeddedAnatomyViewer } from '../components/three/EmbeddedAnatomyViewer';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { ScrollablePillStrip } from '../components/ui/ScrollablePillStrip';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_SYSTEMS,
  MALE_SYSTEMS,
  getModelConfig,
  getOrgansBySystem,
  getSystemBySlugOrId,
  getSystemsForModel,
} from '../data/anatomyRepository';
import type {
  AnatomyOrgan,
  CameraViewPreset,
  ClipAxis,
  ReproductiveExplorationModeId,
} from '../types/anatomy';

export function SystemDetailPage() {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const navigate = useNavigate();
  const { activeModel, setActiveModel } = useAnatomyModel();
  const system = systemSlug ? getSystemBySlugOrId(systemSlug, activeModel) : undefined;
  const [highlightedOrgan, setHighlightedOrgan] = useState<AnatomyOrgan | null>(null);
  const [reproMode, setReproMode] = useState<ReproductiveExplorationModeId>(() =>
    activeModel === 'female' ? 'complete' : 'male-complete'
  );
  const [presetHiddenOrganIds, setPresetHiddenOrganIds] = useState<Set<string>>(() => new Set());
  const [presetHighlightedKeywords, setPresetHighlightedKeywords] = useState<string[]>([]);
  const [presetHiddenKeywords, setPresetHiddenKeywords] = useState<Set<string>>(() => new Set());
  const [presetClipAxis, setPresetClipAxis] = useState<ClipAxis | undefined>(undefined);
  const [presetClipPos, setPresetClipPos] = useState<number | undefined>(undefined);
  const [presetCameraView, setPresetCameraView] = useState<CameraViewPreset | undefined>(undefined);
  const [presetShowLabels, setPresetShowLabels] = useState<boolean | undefined>(undefined);

  // If user visits a female-only system slug (e.g. sistem-payudara / sistem-integumen) while Male is active, sync to Female
  const isFemaleOnlySystem = Boolean(
    system &&
      !MALE_SYSTEMS.some((s) => s.id === system.id) &&
      FEMALE_SYSTEMS.some((s) => s.id === system.id)
  );
  const effectiveModel = isFemaleOnlySystem ? 'female' : activeModel;

  useEffect(() => {
    setHighlightedOrgan(null);
    setReproMode(effectiveModel === 'female' ? 'complete' : 'male-complete');
    setPresetHiddenOrganIds(new Set());
    setPresetHighlightedKeywords([]);
    setPresetHiddenKeywords(new Set());
    setPresetClipAxis(undefined);
    setPresetClipPos(undefined);
    setPresetCameraView(undefined);
    setPresetShowLabels(undefined);
    if (isFemaleOnlySystem && activeModel !== 'female') {
      setActiveModel('female');
    }
  }, [systemSlug, isFemaleOnlySystem, activeModel, effectiveModel, setActiveModel]);

  const handleApplyReproductivePreset = (action: ReproductivePresetAction) => {
    setHighlightedOrgan(null);
    setReproMode(action.mode);
    setPresetHiddenOrganIds(new Set(action.hiddenOrganIds));
    setPresetHighlightedKeywords(action.highlightedKeywords);
    setPresetHiddenKeywords(new Set(action.hiddenKeywords));
    setPresetClipAxis(action.clipAxis);
    setPresetClipPos(action.clipPos);
    setPresetCameraView(action.cameraPreset);
    setPresetShowLabels(action.showLabels);
  };

  const systemsList = getSystemsForModel(effectiveModel);

  if (!system) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-[#101C2C]">Sistem Organ Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-[#586A80]">
            Halaman kategori sistem organ yang Anda tuju tidak tersedia.
          </p>
          <Link
            to="/materi"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Materi Anatomi</span>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const organs = getOrgansBySystem(system.id, effectiveModel);
  const modelConfig = getModelConfig(system.id, effectiveModel);

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: 'Materi Anatomi', to: '/materi' },
              { label: system.name },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            {!isFemaleOnlySystem && (
              <button
                type="button"
                onClick={() => setActiveModel(effectiveModel === 'female' ? 'male' : 'female')}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#1976D2]/30 bg-[#E8F2FC] px-3.5 text-xs font-semibold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>
                  Beralih ke {effectiveModel === 'female' ? 'Anatomi Laki-Laki' : 'Anatomi Perempuan'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/materi')}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Materi</span>
            </button>
          </div>
        </div>

        {/* Switcher Tabs across all 11 Organ Systems — Auto-centers active/clicked tab */}
        <ScrollablePillStrip
          activeKey={system.id}
          showArrows
          ariaLabel="Navigasi sistem anatomi"
          className="flex items-center gap-2 pb-1 px-0.5"
        >
          {systemsList.map((s) => {
            const active = s.id === system.id;
            return (
              <Link
                key={s.id}
                to={`/sistem/${s.slug}`}
                data-pill-active={active ? 'true' : undefined}
                onClick={() => setHighlightedOrgan(null)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1976D2] bg-[#1976D2] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2]'
                }`}
              >
                <SystemIcon iconName={s.iconName} className="h-3.5 w-3.5" />
                <span>{s.name}</span>
              </Link>
            );
          })}
        </ScrollablePillStrip>

        {/* ==================== BALANCED HERO / 3D VISUALIZATION & OVERVIEW ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left: System Description & Functions */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="medical-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2FC] text-[#1976D2]">
                  <SystemIcon iconName={system.iconName} className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#586A80]">
                    {system.englishName} • <span className="italic">{system.latinName}</span>
                  </p>
                  <h1 className="text-2xl font-bold text-[#101C2C] sm:text-3xl">{system.name}</h1>
                </div>
              </div>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#253448]">
                {system.fullDescription}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/explorer?system=${system.id}${
                    highlightedOrgan ? `&organ=${highlightedOrgan.id}` : ''
                  }`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
                >
                  <Box className="h-4 w-4" />
                  <span>Eksplorasi Penuh di 3D Explorer</span>
                </Link>
                <Link
                  to={`/kuis?system=${system.id}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FA] px-5 text-xs sm:text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2] transition-colors"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Latihan Kuis {system.name}</span>
                </Link>
              </div>
            </div>

            {/* Functions Card */}
            <div className="medical-card flex-1 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#101C2C]">Fungsi Utama {system.name}</h2>
              <ul className="mt-4 space-y-3">
                {system.functions.map((fn) => (
                  <li key={fn} className="flex items-start gap-3 text-sm leading-relaxed text-[#253448]">
                    <CheckCircle2 className="h-4 w-4 text-[#1976D2] shrink-0 mt-1" />
                    <span>{fn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Live Interactive 3D System Visualization + Quick Organ Highlighter Panel */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <EmbeddedAnatomyViewer
              modelPath={
                highlightedOrgan?.inFullBody === false && highlightedOrgan.detailModelPath
                  ? highlightedOrgan.detailModelPath
                  : system.modelPath
              }
              expectedFileName={
                highlightedOrgan?.inFullBody === false && highlightedOrgan.detailModelPath
                  ? highlightedOrgan.detailModelPath.split('/').pop()
                  : modelConfig.expectedFileName
              }
              cameraDistance={
                highlightedOrgan?.inFullBody === false ? 5.25 : modelConfig.cameraDistance
              }
              verticalOffset={highlightedOrgan?.inFullBody === false ? 0 : -0.05}
              autoRotate={!highlightedOrgan && presetHiddenOrganIds.size === 0 && presetHighlightedKeywords.length === 0}
              enableStudioControls={system.id === 'reproductive' || system.id === 'mammary'}
              hiddenOrganIds={presetHiddenOrganIds}
              highlightedSubKeywords={presetHighlightedKeywords}
              hiddenSubKeywords={presetHiddenKeywords}
              externalClipAxis={presetClipAxis}
              externalClipPos={presetClipPos}
              externalViewPreset={presetCameraView}
              externalShowLabels={presetShowLabels}
              selectedOrganId={highlightedOrgan?.id ?? null}
              onSelectOrgan={setHighlightedOrgan}
              heightClassName="h-[440px] sm:h-[500px]"
              caption={`Visualisasi 3D ${
                highlightedOrgan?.inFullBody === false ? highlightedOrgan.name : system.name
              } • Klik organ pada model atau panel di bawah`}
            />

            {system.id === 'reproductive' && (
              <ReproductiveExplorationWidget
                modelId={effectiveModel}
                activePreset={reproMode}
                onApplyPreset={handleApplyReproductivePreset}
                onSwitchCounterpartModel={(target) => setActiveModel(target)}
              />
            )}

            {/* Quick Organ Highlighter & Selected Organ Telemetry Card (Balances Right Column Height!) */}
            <div className="medical-card flex-1 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1976D2]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Inspeksi Cepat Struktur 3D ({organs.length} Organ)</span>
                  </span>
                  {highlightedOrgan && (
                    <button
                      type="button"
                      onClick={() => setHighlightedOrgan(null)}
                      className="text-xs font-semibold text-[#586A80] hover:text-[#101C2C]"
                    >
                      Bersihkan Sorotan
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {organs.map((org) => {
                    const active = highlightedOrgan?.id === org.id;
                    return (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => setHighlightedOrgan(active ? null : org)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1976D2] bg-[#1976D2] text-white'
                            : 'border-slate-200 bg-[#F4F7FA] text-[#253448] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2]'
                        }`}
                      >
                        {org.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {highlightedOrgan ? (
                <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-[#1976D2]/25 bg-[#E8F2FC]/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#101C2C]">
                      {highlightedOrgan.name}{' '}
                      <span className="text-xs font-normal italic text-[#586A80]">
                        ({highlightedOrgan.scientificName})
                      </span>
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#586A80]">
                      {highlightedOrgan.location}
                    </p>
                  </div>
                  <Link
                    to={`/organ/${highlightedOrgan.id}`}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#1976D2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                  >
                    <span>Detail Organ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-[#F4F7FA] px-3.5 py-2.5 text-xs text-[#586A80]">
                  Pilih salah satu tombol struktur di atas atau klik langsung pada model 3D untuk
                  menyalakan efek highlight organ.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ==================== MALE vs FEMALE REPRODUCTIVE HOMOLOGY COMPARISON ==================== */}
        {system.id === 'reproductive' && (
          <ReproductiveHomologyComparisonCard
            activeModel={effectiveModel}
            onSwitchModel={(target) => setActiveModel(target)}
          />
        )}

        {/* ==================== ORGAN LIST OF THIS SYSTEM ==================== */}
        <section>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Struktur Penyusun
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#101C2C] sm:text-2xl">
                Daftar Organ pada {system.name} ({organs.length})
              </h2>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {organs.map((organ, idx) => {
              const isHighlighted = highlightedOrgan?.id === organ.id;
              return (
                <article
                  key={organ.id}
                  className={`medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-5 ${
                    isHighlighted ? 'ring-2 ring-[#1976D2] border-[#1976D2]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F2FC] font-['Poppins'] text-xs font-bold text-[#1976D2]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#101C2C] leading-snug">
                            {organ.name}
                          </h3>
                          <p className="text-xs italic text-[#586A80] truncate">
                            {organ.scientificName} • {organ.englishName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setHighlightedOrgan(organ);
                          window.scrollTo({ top: 140, behavior: 'smooth' });
                        }}
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          isHighlighted
                            ? 'bg-[#1976D2] text-white'
                            : 'bg-[#E8F2FC] text-[#1976D2] hover:bg-[#1976D2] hover:text-white'
                        }`}
                      >
                        Sorot 3D
                      </button>
                    </div>

                    <div className="mt-3.5 rounded-xl bg-[#F4F7FA] p-3 text-xs text-[#586A80]">
                      <div className="flex items-center gap-1.5 font-semibold text-[#101C2C]">
                        <MapPin className="h-3.5 w-3.5 text-[#1976D2]" />
                        <span>Letak Anatomis</span>
                      </div>
                      <p className="mt-1 line-clamp-2 leading-relaxed">{organ.location}</p>
                    </div>

                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#586A80]">
                      <strong className="text-[#253448]">Fungsi:</strong> {organ.function}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 pt-3.5 border-t border-slate-100">
                    <Link
                      to={`/organ/${organ.id}`}
                      className="flex-1 inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                    >
                      Detail & Model 3D
                    </Link>
                    <Link
                      to={
                        organ.inFullBody === false
                          ? `/explorer?organ=${organ.id}&view=isolated`
                          : `/explorer?system=${system.id}&organ=${organ.id}`
                      }
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1976D2] px-3.5 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Explorer</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ==================== INTER-ORGAN RELATIONSHIPS & KEY FACTS ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Hubungan Antarorgan */}
          <div className="medical-card lg:col-span-7 rounded-2xl p-6">
            <div className="flex items-center gap-2.5">
              <GitBranch className="h-5 w-5 text-[#1976D2]" />
              <h2 className="text-lg font-bold text-[#101C2C]">
                Hubungan Kerja Sama Antarorgan
              </h2>
            </div>
            <div className="mt-4 space-y-3.5">
              {system.organInteractions.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200/70 bg-[#F4F7FA] p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#1976D2]/15 px-2 py-0.5 text-[11px] font-bold text-[#1976D2]">
                      0{idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-[#101C2C]">{item.title}</h3>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#586A80]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Fakta Anatomi & Referensi Ilmiah */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="medical-card rounded-2xl p-6">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="h-5 w-5 text-[#1976D2]" />
                <h2 className="text-lg font-bold text-[#101C2C]">Fakta Anatomi Penting</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {system.keyFacts.map((fact) => (
                  <li
                    key={fact}
                    className="rounded-xl border border-slate-200/70 bg-[#F4F7FA] p-3.5 text-xs leading-relaxed text-[#253448]"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
            </div>

            <div className="medical-card flex-1 rounded-2xl p-6">
              <div className="flex items-center gap-2.5">
                <BookMarked className="h-5 w-5 text-[#1976D2]" />
                <h2 className="text-base font-bold text-[#101C2C]">Referensi Materi</h2>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#586A80]">
                {system.references.map((ref) => (
                  <li key={ref}>• {ref}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
