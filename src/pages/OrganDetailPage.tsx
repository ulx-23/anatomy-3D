import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Box,
  Compass,
  GitBranch,
  Layers,
  Lightbulb,
  MapPin,
  Microscope,
} from 'lucide-react';
import { OrganHierarchyTree } from '../components/anatomy/OrganHierarchyTree';
import {
  MammaryExplorationWidget,
  OrganClinicalMetadataSection,
  ReproductiveHomologyComparisonCard,
  type MammaryPresetAction,
} from '../components/anatomy/OrganClinicalMetadataSection';
import { QualityControlCard } from '../components/anatomy/QualityControlCard';
import { MainLayout } from '../components/layout/MainLayout';
import { EmbeddedAnatomyViewer } from '../components/three/EmbeddedAnatomyViewer';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { LateralityBadge } from '../components/ui/LateralityBadge';
import { SystemBadge } from '../components/ui/SystemBadge';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  getOrganById,
  getOrgansBySystem,
  getSystemById,
  inferModelForOrganId,
  mapOrganAcrossModels,
} from '../data/anatomyRepository';
import type { ClipAxis, MammaryExplorationModeId } from '../types/anatomy';

export function OrganDetailPage() {
  const { organId } = useParams<{ organId: string }>();
  const { activeModel, setActiveModel } = useAnatomyModel();

  const inferredModel = inferModelForOrganId(organId);
  const organModel = inferredModel || activeModel;
  const organ = organId ? getOrganById(organId, organModel) : undefined;
  const system = organ ? getSystemById(organ.system, organModel) : undefined;

  const [highlightedKeywords, setHighlightedKeywords] = useState<string[]>([]);
  const [hiddenKeywords, setHiddenKeywords] = useState<Set<string>>(() => new Set());
  const [mammaryMode, setMammaryMode] = useState<MammaryExplorationModeId>('external');
  const [studioClipAxis, setStudioClipAxis] = useState<ClipAxis | undefined>(undefined);
  const [studioClipPos, setStudioClipPos] = useState<number | undefined>(undefined);

  useEffect(() => {
    setHighlightedKeywords([]);
    setHiddenKeywords(new Set());
    setMammaryMode('external');
    setStudioClipAxis(undefined);
    setStudioClipPos(undefined);
    if (inferredModel && inferredModel !== activeModel) {
      setActiveModel(inferredModel);
    }
  }, [organId, inferredModel, activeModel, setActiveModel]);

  if (!organ || !system) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-[#101C2C]">Organ Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-[#586A80]">
            Data organ anatomi yang Anda cari tidak tersedia atau alamat tautan tidak valid.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/explorer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke 3D Explorer</span>
            </Link>
            <Link
              to="/pencarian"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#101C2C]"
            >
              <span>Cari Organ Lain</span>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const relatedOrgans = getOrgansBySystem(organ.system, organModel).filter(
    (o) => o.id !== organ.id
  );
  const pairedCounterpart = organ.pairedCounterpartId
    ? getOrganById(organ.pairedCounterpartId, organModel)
    : undefined;
  const crossModelCounterpartId = mapOrganAcrossModels(
    organ.id,
    organModel === 'female' ? 'male' : 'female'
  );
  const crossModelCounterpart = crossModelCounterpartId
    ? getOrganById(crossModelCounterpartId, organModel === 'female' ? 'male' : 'female')
    : undefined;
  const handleApplyMammaryPreset = (action: MammaryPresetAction) => {
    setMammaryMode(action.mode);
    setHighlightedKeywords(action.highlightedKeywords);
    setHiddenKeywords(new Set(action.hiddenKeywords));
    setStudioClipAxis(action.clipAxis);
    setStudioClipPos(action.clipPos);
  };
  const modelToRender = organ.detailModelPath || organ.modelPath;
  const expectedFile = modelToRender.split('/').pop();
  const detailSubMeshCount = organ.detailMeshNames?.length || organ.meshNames.length;
  const shortSource =
    organ.qualityControl?.sourceDataset.includes('HuBMAP')
      ? 'NIH HuBMAP HRA'
      : organ.qualityControl?.sourceDataset.includes('Z-Anatomy')
        ? 'Z-Anatomy'
        : 'BodyParts3D';

  const handleToggleHideKeywords = (keywords: string[]) => {
    setHiddenKeywords((prev) => {
      const next = new Set(prev);
      const allHidden = keywords.every((k) => next.has(k));
      for (const k of keywords) {
        if (allHidden) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-10">
        {/* Breadcrumb & Back to Explorer Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: 'Materi Anatomi', to: '/materi' },
              { label: system.name, to: `/sistem/${system.slug}` },
              { label: organ.name },
            ]}
          />

          <Link
            to={`/explorer?organ=${organ.id}&view=isolated`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#101C2C] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1976D2] transition-colors"
          >
            <ArrowLeft className="h-4 w-4 text-[#60A5FA]" />
            <span>Buka di Studio 3D Explorer</span>
          </Link>
        </div>

        {/* ==================== BALANCED MAIN 3D ORGAN STUDIO & IDENTITY HEADER ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Dedicated Interactive 3D Organ Studio (6 Views + Labels + Exploded + Cross-Section) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <EmbeddedAnatomyViewer
              modelPath={modelToRender}
              expectedFileName={expectedFile}
              cameraDistance={5.25}
              verticalOffset={0}
              autoRotate
              enableStudioControls
              externalClipAxis={studioClipAxis}
              externalClipPos={studioClipPos}
              customLabels={organ.labels3d}
              highlightedSubKeywords={highlightedKeywords}
              hiddenSubKeywords={hiddenKeywords}
              onSelectSubstructure={(kw) =>
                setHighlightedKeywords((prev) => (prev.includes(kw) ? [] : [kw]))
              }
              onSelectOrgan={(_, meta) => {
                if (meta?.rawSubKey) {
                  setHighlightedKeywords([meta.rawSubKey]);
                } else {
                  setHighlightedKeywords([]);
                }
              }}
              heightClassName="h-[430px] sm:h-[490px]"
              caption={`Studio Organ Individual: ${organ.name} (${organ.scientificName})`}
            />

            <div className="medical-card flex-1 rounded-2xl p-4 sm:p-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                <p className="text-[11px] font-medium text-[#586A80]">Struktur Internal</p>
                <p className="mt-0.5 font-['Poppins'] text-base font-bold text-[#101C2C]">
                  {detailSubMeshCount} Mesh
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                <p className="text-[11px] font-medium text-[#586A80]">Fitur Bedah 3D</p>
                <p className="mt-0.5 font-['Poppins'] text-sm sm:text-base font-bold text-[#1976D2] truncate">
                  Irisan & Urai
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                <p className="text-[11px] font-medium text-[#586A80]">Sumber Ilmiah</p>
                <p className="mt-0.5 font-['Poppins'] text-sm sm:text-base font-bold text-[#101C2C] truncate">
                  {shortSource}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Organ Identity, Location, Function */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="medical-card rounded-2xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/sistem/${system.slug}`} className="hover:opacity-85 transition-opacity">
                  <SystemBadge systemId={system.id} label={system.name} showIcon />
                </Link>
                <LateralityBadge laterality={organ.laterality} verbose />
                <span className="rounded-full border border-slate-200 bg-[#F4F7FA] px-3 py-1 text-[11px] font-semibold text-[#586A80]">
                  {organ.englishName}
                </span>
              </div>

              <h1 className="mt-3.5 text-2xl font-bold text-[#101C2C] sm:text-3xl">{organ.name}</h1>
              <p className="mt-1 text-sm font-medium italic text-[#586A80]">
                Nomenklatur Latin: {organ.scientificName} • Induk: {organ.parentStructure}
              </p>

              {organ.system === 'mammary' && (
                <div className="mt-4">
                  <MammaryExplorationWidget
                    activePreset={mammaryMode}
                    onApplyPreset={handleApplyMammaryPreset}
                  />
                </div>
              )}

              {organ.id === 'f-uterus' && (
                <div className="mt-4 flex flex-wrap gap-2 rounded-2xl border border-pink-200/90 bg-pink-50/55 p-3">
                  <button
                    type="button"
                    onClick={() => {
                      setHiddenKeywords(new Set());
                      setHighlightedKeywords([]);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      hiddenKeywords.size === 0
                        ? 'border-pink-600 bg-pink-600 text-white'
                        : 'border-pink-200 bg-white text-[#101C2C] hover:border-pink-400'
                    }`}
                  >
                    Tampilan Utuh Rahim & Pembuluh Uterina
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHiddenKeywords(new Set(['anterior-wall-of-uterus', 'perimetrium']));
                      setHighlightedKeywords(['endometrium', 'myometrium', 'cervical-canal']);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      hiddenKeywords.has('anterior-wall-of-uterus')
                        ? 'border-pink-600 bg-pink-600 text-white'
                        : 'border-pink-200 bg-white text-[#101C2C] hover:border-pink-400'
                    }`}
                  >
                    Bedah 3 Lapisan Rahim (Miometrium, Endometrium & Kanalis Servikalis)
                  </button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {pairedCounterpart && (
                  <Link
                    to={`/organ/${pairedCounterpart.id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1976D2]/25 bg-[#E8F2FC]/80 px-3.5 py-2 text-xs font-semibold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Pasangan Bilateral: {pairedCounterpart.name}</span>
                  </Link>
                )}
                {crossModelCounterpart && (
                  <Link
                    to={`/organ/${crossModelCounterpart.id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FA] px-3.5 py-2 text-xs font-semibold text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[#1976D2]" />
                    <span>
                      Bandingkan pada {organModel === 'female' ? 'Male Anatomy' : 'Female Anatomy'}
                    </span>
                  </Link>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#253448]">{organ.description}</p>

              <div className="mt-5 flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
                <Link
                  to={`/explorer?organ=${organ.id}&view=isolated`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
                >
                  <Microscope className="h-4 w-4" />
                  <span>Studio Organ Individual (Layar Penuh)</span>
                </Link>
                {organ.inFullBody !== false && (
                  <Link
                    to={`/explorer?organ=${organ.id}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FA] px-4 text-xs sm:text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2] transition-colors"
                  >
                    <Compass className="h-4 w-4" />
                    <span>Lihat Posisi pada Tubuh Utuh</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="medical-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
                <MapPin className="h-4 w-4 text-[#1976D2]" />
                <h2>Letak Topografi Anatomis</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#586A80]">{organ.location}</p>
            </div>

            <div className="medical-card flex-1 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
                <Layers className="h-4 w-4 text-[#1976D2]" />
                <h2>Fungsi Fisiologis Utama</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#586A80]">{organ.function}</p>
            </div>
          </div>
        </section>

        {/* ==================== PARENT-CHILD HIERARCHY & QUALITY CONTROL ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <OrganHierarchyTree
              organName={organ.name}
              scientificName={organ.scientificName}
              hierarchy={organ.hierarchy}
              highlightedKeywords={highlightedKeywords}
              hiddenKeywords={hiddenKeywords}
              onSelectNodeKeywords={(kws) => setHighlightedKeywords(kws)}
              onToggleHideKeywords={handleToggleHideKeywords}
            />

            {organ.nervePathway && (
              <div className="medical-card rounded-2xl p-6 border-violet-200/80 bg-violet-50/30">
                <div className="flex items-center gap-2 text-base font-bold text-[#101C2C]">
                  <Activity className="h-5 w-5 text-violet-700" />
                  <h2>Jalur Saraf, Percabangan & Daerah Persarafan</h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#253448]">
                  <strong className="text-[#101C2C]">Asal Anatomis:</strong>{' '}
                  {organ.nervePathway.origin}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {organ.nervePathway.branches.map((br) => (
                    <span
                      key={br}
                      className="rounded-xl border border-violet-200 bg-white px-3 py-1 text-xs font-semibold text-violet-900"
                    >
                      {br}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#253448]">
                  <strong className="text-[#101C2C]">Target Persarafan:</strong>{' '}
                  {organ.nervePathway.innervationTarget}
                </p>
                {organ.nervePathway.clinicalOrAsymmetryNote && (
                  <p className="mt-2 text-xs italic text-violet-900">
                    Catatan Asimetri Kanan–Kiri: {organ.nervePathway.clinicalOrAsymmetryNote}
                  </p>
                )}
              </div>
            )}

            <OrganClinicalMetadataSection organ={organ} />

            <div className="medical-card rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#101C2C]">Arsitektur & Struktur Anatomi</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#586A80]">{organ.structure}</p>

              {organ.keySubstructures.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                    Ringkasan Komponen Kunci
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {organ.keySubstructures.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 py-1.5 text-xs font-semibold text-[#253448]"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <QualityControlCard organ={organ} />

            <div className="medical-card rounded-2xl p-6">
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-[#1976D2]" />
                <h2 className="text-base font-bold text-[#101C2C]">
                  Hubungan Antar-Organ & Sistem
                </h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#586A80]">
                {organ.systemRelation}
              </p>
              <div className="mt-4">
                <Link
                  to={`/sistem/${system.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1976D2] hover:underline"
                >
                  <span>Pelajari Selengkapnya tentang {system.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="medical-card rounded-2xl p-6">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="h-5 w-5 text-[#1976D2]" />
                <h2 className="text-base font-bold text-[#101C2C]">Fakta Ilmiah {organ.name}</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {organ.facts.map((fact, idx) => (
                  <li
                    key={fact}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-[#F4F7FA] p-3.5 text-xs sm:text-sm leading-relaxed text-[#253448]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#1976D2] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {organ.system === 'reproductive' && (
          <ReproductiveHomologyComparisonCard
            activeModel={organModel}
            onSwitchModel={(target) => {
              setActiveModel(target);
              if (crossModelCounterpartId) {
                window.location.assign(`/organ/${crossModelCounterpartId}`);
              } else {
                window.location.assign('/sistem/sistem-reproduksi');
              }
            }}
          />
        )}

        {/* ==================== OTHER ORGANS IN SAME SYSTEM ==================== */}
        {relatedOrgans.length > 0 && (
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#101C2C] sm:text-xl">
                Organ Lain dalam {system.name}
              </h2>
              <Link
                to={`/sistem/${system.slug}`}
                className="text-xs sm:text-sm font-semibold text-[#1976D2] hover:underline"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedOrgans.slice(0, 4).map((rel) => (
                <div
                  key={rel.id}
                  className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <SystemBadge systemId={rel.system} label={rel.systemName} />
                    <h3 className="mt-3 text-sm sm:text-base font-bold text-[#101C2C] leading-snug">
                      {rel.name}
                    </h3>
                    <p className="mt-0.5 text-xs italic text-[#586A80] truncate">
                      {rel.scientificName}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#586A80]">
                      {rel.function}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                    <Link
                      to={`/organ/${rel.id}`}
                      className="flex-1 inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                    >
                      Detail
                    </Link>
                    <Link
                      to={`/explorer?organ=${rel.id}&view=isolated`}
                      className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#1976D2] px-3 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>3D</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
