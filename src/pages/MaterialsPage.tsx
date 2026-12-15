import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Box, CheckCircle2, Eye, Layers } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { AnatomyModelSelectorCards } from '../components/anatomy/AnatomyModelSelectorCards';
import { EmbeddedAnatomyViewer } from '../components/three/EmbeddedAnatomyViewer';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { ScrollablePillStrip } from '../components/ui/ScrollablePillStrip';
import { SystemBadge } from '../components/ui/SystemBadge';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_ORGANS,
  MALE_ORGANS,
  getModelConfig,
  getOrgansBySystem,
  getOrgansForModel,
  getSystemById,
  getSystemsForModel,
} from '../data/anatomyRepository';
import type { AnatomyOrgan, SystemId } from '../types/anatomy';

export function MaterialsPage() {
  const { activeModel } = useAnatomyModel();
  const systems = getSystemsForModel(activeModel);
  const allOrgans = getOrgansForModel(activeModel);

  const [previewSystemId, setPreviewSystemId] = useState<SystemId>('skeletal');
  const [previewOrgan, setPreviewOrgan] = useState<AnatomyOrgan | null>(null);

  useEffect(() => {
    setPreviewOrgan(null);
    if (!systems.some((s) => s.id === previewSystemId)) {
      setPreviewSystemId('skeletal');
    }
  }, [activeModel, systems, previewSystemId]);

  const activePreviewSystem = getSystemById(previewSystemId, activeModel) || systems[0];
  const activePreviewConfig = getModelConfig(activePreviewSystem.id, activeModel);
  const activePreviewOrgans = getOrgansBySystem(activePreviewSystem.id, activeModel);

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Breadcrumb items={[{ label: 'Materi Anatomi' }]} />

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
              Kurikulum Pembelajaran
            </span>
            <h1 className="mt-1.5 text-2xl font-bold text-[#101C2C] sm:text-3xl">
              Materi Anatomi Tubuh Manusia ({activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'})
            </h1>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#586A80]">
              Pelajari {systems.length} sistem anatomi tubuh manusia secara sistematis. Setiap kategori memuat
              pratinjau model 3D langsung, deskripsi ilmiah, daftar organ beserta sub-struktur
              internalnya, serta fungsi fisiologis utamanya.
            </p>
          </div>

          <Link
            to="/explorer"
            className="inline-flex h-11 items-center gap-2 self-start rounded-xl bg-[#101C2C] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1976D2] transition-colors shrink-0"
          >
            <Box className="h-4 w-4 text-[#60A5FA]" />
            <span>Buka Full 3D Explorer</span>
          </Link>
        </div>

        <div className="mt-6">
          <AnatomyModelSelectorCards
            maleCount={MALE_ORGANS.length}
            femaleCount={FEMALE_ORGANS.length}
          />
        </div>

        {/* ==================== BALANCED INTERACTIVE 3D SPECIMEN CONSOLE ==================== */}
        <section
          aria-label="Pratinjau 3D Sistem Organ"
          className="medical-card mt-8 rounded-3xl p-4 sm:p-6"
        >
          <div className="flex flex-col gap-3.5 pb-4 mb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F2FC] text-[#1976D2]">
                <SystemIcon iconName={activePreviewSystem.iconName} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1976D2]">
                  Konsol Pratinjau Spesimen 3D
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#101C2C]">
                  {activePreviewSystem.name}{' '}
                  <span className="font-normal text-xs sm:text-sm text-[#586A80]">
                    ({activePreviewSystem.englishName})
                  </span>
                </h2>
              </div>
            </div>

            {/* Quick System Selector Pills — Auto-centers clicked/active pill smoothly */}
            <ScrollablePillStrip
              activeKey={previewSystemId}
              showArrows
              ariaLabel="Pilih sistem organ untuk pratinjau 3D"
              className="flex items-center gap-1.5 py-0.5 px-0.5"
            >
              {systems.map((sys) => {
                const isSelected = sys.id === activePreviewSystem.id;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    data-pill-active={isSelected ? 'true' : undefined}
                    onClick={() => {
                      setPreviewSystemId(sys.id);
                      setPreviewOrgan(null);
                    }}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#1976D2] text-white shadow-xs'
                        : 'bg-[#F4F7FA] text-[#253448] hover:bg-slate-200/70'
                    }`}
                  >
                    <SystemIcon iconName={sys.iconName} className="h-3.5 w-3.5" />
                    <span>{sys.name.replace('Sistem ', '')}</span>
                  </button>
                );
              })}
            </ScrollablePillStrip>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7">
              <EmbeddedAnatomyViewer
                modelPath={
                  previewOrgan?.inFullBody === false && previewOrgan.detailModelPath
                    ? previewOrgan.detailModelPath
                    : activePreviewSystem.modelPath
                }
                expectedFileName={
                  previewOrgan?.inFullBody === false && previewOrgan.detailModelPath
                    ? previewOrgan.detailModelPath.split('/').pop()
                    : activePreviewConfig.expectedFileName
                }
                cameraDistance={
                  previewOrgan?.inFullBody === false ? 5.25 : activePreviewConfig.cameraDistance
                }
                verticalOffset={previewOrgan?.inFullBody === false ? 0 : -0.05}
                autoRotate={!previewOrgan}
                selectedOrganId={previewOrgan?.id ?? null}
                onSelectOrgan={setPreviewOrgan}
                heightClassName="h-[380px] sm:h-[440px]"
                caption={`Model 3D ${
                  previewOrgan?.inFullBody === false ? previewOrgan.name : activePreviewSystem.name
                } • Klik organ untuk menyorot`}
              />
            </div>

            {/* Right Column: Balanced Full-Height Specimen Inspector */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F4F7FA] p-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <SystemBadge
                    systemId={activePreviewSystem.id}
                    label={activePreviewSystem.latinName}
                    showIcon
                  />
                  {previewOrgan && (
                    <button
                      type="button"
                      onClick={() => setPreviewOrgan(null)}
                      className="text-xs font-semibold text-[#1976D2] hover:underline"
                    >
                      Reset Sorotan
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#101C2C]">
                    {previewOrgan ? previewOrgan.name : activePreviewSystem.name}
                  </h3>
                  {previewOrgan && (
                    <p className="text-xs italic text-[#586A80]">
                      {previewOrgan.scientificName} • {previewOrgan.englishName}
                    </p>
                  )}
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#586A80]">
                    {previewOrgan ? previewOrgan.function : activePreviewSystem.shortDescription}
                  </p>
                </div>

                {/* Interactive Organ Highlight Selector Chips */}
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#101C2C]">
                      Klik Struktur untuk Menyorot 3D ({activePreviewOrgans.length})
                    </span>
                    <Layers className="h-3.5 w-3.5 text-[#1976D2]" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activePreviewOrgans.map((org) => {
                      const active = previewOrgan?.id === org.id;
                      return (
                        <button
                          key={org.id}
                          type="button"
                          onClick={() => setPreviewOrgan(active ? null : org)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#1976D2] bg-[#1976D2] text-white'
                              : 'border-slate-200 bg-white text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2]'
                          }`}
                        >
                          {org.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/80 space-y-2">
                {previewOrgan && (
                  <Link
                    to={`/organ/${previewOrgan.id}`}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#1976D2]/30 bg-[#E8F2FC] px-4 text-xs font-semibold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
                  >
                    <span>Buka Detail Organ: {previewOrgan.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to={`/sistem/${activePreviewSystem.slug}`}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>Pelajari Materi</span>
                  </Link>
                  <Link
                    to={
                      previewOrgan?.inFullBody === false
                        ? `/explorer?organ=${previewOrgan.id}&view=isolated`
                        : `/explorer?system=${activePreviewSystem.id}${
                            previewOrgan ? `&organ=${previewOrgan.id}` : ''
                          }`
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
                  >
                    <Box className="h-4 w-4 shrink-0" />
                    <span>Eksplorasi 3D</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 6 SYSTEM CATEGORY CARDS ==================== */}
        <section className="mt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#101C2C] sm:text-2xl">
              Daftar Lengkap {systems.length} Sistem Anatomi ({activeModel === 'female' ? 'Female' : 'Male'})
            </h2>
            <span className="hidden sm:inline-block text-xs font-medium text-[#586A80]">
              {systems.length} Sistem • {allOrgans.length} Struktur Organ 3D Bilateral
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {systems.map((sys, idx) => {
              const organs = getOrgansBySystem(sys.id, activeModel);
              const isCurrentlyPreviewed = activePreviewSystem.id === sys.id;

              return (
                <article
                  key={sys.id}
                  className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2FC] text-[#1976D2]">
                          <SystemIcon iconName={sys.iconName} className="h-6 w-6" />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#586A80]">
                            Kategori {String(idx + 1).padStart(2, '0')} • {sys.englishName}
                          </span>
                          <h3 className="text-lg font-bold text-[#101C2C]">{sys.name}</h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPreviewSystemId(sys.id);
                          setPreviewOrgan(null);
                          window.scrollTo({ top: 120, behavior: 'smooth' });
                        }}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isCurrentlyPreviewed
                            ? 'bg-[#1976D2] text-white'
                            : 'bg-[#F4F7FA] text-[#253448] hover:bg-[#E8F2FC] hover:text-[#1976D2]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{isCurrentlyPreviewed ? 'Aktif di Atas' : 'Preview 3D'}</span>
                      </button>
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-sm leading-relaxed text-[#586A80]">
                      {sys.fullDescription}
                    </p>

                    {/* System Functions */}
                    <div className="mt-4 rounded-xl bg-[#F4F7FA]/80 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                        Fungsi Utama Sistem
                      </h4>
                      <ul className="mt-2.5 space-y-1.5">
                        {sys.functions.slice(0, 3).map((fn) => (
                          <li
                            key={fn}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#253448]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#1976D2] shrink-0 mt-0.5" />
                            <span>{fn}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* List of Organs */}
                    <div className="mt-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                        Daftar Organ Penyusun ({organs.length})
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {organs.map((org) => (
                          <Link
                            key={org.id}
                            to={`/organ/${org.id}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#253448] hover:border-[#1976D2] hover:bg-[#E8F2FC] hover:text-[#1976D2] transition-colors"
                          >
                            {org.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Uniform Single-Line Action Buttons */}
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-slate-100">
                    <Link
                      to={`/sistem/${sys.slug}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs sm:text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>Pelajari Materi</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                    <Link
                      to={`/explorer?system=${sys.id}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors whitespace-nowrap"
                    >
                      <Box className="h-4 w-4 shrink-0" />
                      <span>Eksplorasi 3D</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
