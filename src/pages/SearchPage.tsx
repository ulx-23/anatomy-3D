import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, FileText, GitMerge, MapPin, Microscope, RotateCcw, Search, SearchX } from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { AnatomyModelSelectorCards } from '../components/anatomy/AnatomyModelSelectorCards';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { LateralityBadge } from '../components/ui/LateralityBadge';
import { ScrollablePillStrip } from '../components/ui/ScrollablePillStrip';
import { SystemBadge } from '../components/ui/SystemBadge';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_ORGANS,
  MALE_ORGANS,
  getOrgansBySystem,
  getOrgansForModel,
  getSystemsForModel,
  searchAnatomyStructures,
} from '../data/anatomyRepository';
import type { LateralityFilter, SystemId } from '../types/anatomy';

export function SearchPage() {
  const { activeModel } = useAnatomyModel();
  const systems = getSystemsForModel(activeModel);
  const organs = getOrgansForModel(activeModel);

  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialSys = (searchParams.get('system') as SystemId | 'all') || 'all';

  const [query, setQuery] = useState(initialQ);
  const [systemFilter, setSystemFilter] = useState<SystemId | 'all'>(initialSys);
  const [sideFilter, setSideFilter] = useState<LateralityFilter>('all');

  useEffect(() => {
    if (systemFilter !== 'all' && !systems.some((s) => s.id === systemFilter)) {
      setSystemFilter('all');
    }
  }, [activeModel, systems, systemFilter]);

  const results = useMemo(
    () => searchAnatomyStructures(query, systemFilter, sideFilter, activeModel),
    [query, systemFilter, sideFilter, activeModel]
  );

  const syncUrl = (nextQuery: string, nextSys: SystemId | 'all') => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set('q', nextQuery.trim());
    if (nextSys !== 'all') params.set('system', nextSys);
    setSearchParams(params, { replace: true });
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    syncUrl(val, systemFilter);
  };

  const handleSystemChange = (sys: SystemId | 'all') => {
    setSystemFilter(sys);
    syncUrl(query, sys);
  };

  const sampleKeywords =
    activeModel === 'female'
      ? [
          'Uterus',
          'Endometrium',
          'Ovarium',
          'Tuba Fallopi',
          'Clitoris',
          'Payudara',
          'Lactiferous Ducts',
          'Pelvis Ginekoid',
          'Uretra Perempuan',
          'Levator Ani',
        ]
      : [
          'Right Eye',
          'Left Eye',
          'Saraf Kranial',
          'Skiatik',
          'Pleksus Brakialis',
          'Piramida Renalis',
          'Telinga Kiri',
          'Right Hand',
          'Trunkus Simpatikus',
        ];

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Breadcrumb items={[{ label: 'Pencarian Organ & Struktur Internal' }]} />

        {/* Search Console Card */}
        <section className="medical-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Indeks Multi-Bahasa & Hierarki Sub-Struktur
              </span>
              <h1 className="mt-1.5 text-2xl font-bold text-[#101C2C] sm:text-3xl">
                Pencarian Organ & Struktur Internal Tubuh Manusia
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#586A80]">
                Cari berdasarkan <strong>nama Indonesia</strong>,{' '}
                <strong>istilah ilmiah Latin</strong>, <strong>bahasa Inggris</strong>,{' '}
                <strong>sistem tubuh</strong>, maupun <strong>sub-struktur internal</strong> (seperti
                ventrikel, lobus otak, piramida medula ginjal, atau koklea).
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-[#F4F7FA] border border-slate-200/80 px-3.5 py-2 text-xs font-semibold text-[#101C2C] self-start">
              {activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'}: {organs.length} Organ • {systems.length} Sistem
            </div>
          </div>

          <div className="mt-5">
            <AnatomyModelSelectorCards
              compact
              maleCount={MALE_ORGANS.length}
              femaleCount={FEMALE_ORGANS.length}
            />
          </div>

          {/* Search Input */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Ketik organ atau sub-struktur (misal: Ginjal, Piramida Renalis, Atrium, Cochlea, Uterus)..."
                aria-label="Kata kunci pencarian organ"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-[#F4F7FA] pr-4 pl-12 text-sm text-[#101C2C] placeholder:text-slate-400 focus:border-[#1976D2] focus:bg-white focus:outline-none"
              />
            </div>

            {(query || systemFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSystemFilter('all');
                  setSearchParams(new URLSearchParams(), { replace: true });
                }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-xs sm:text-sm font-semibold text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          {/* Quick Keyword Suggestions */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs text-[#586A80]">
            <span className="font-medium">Pintasan kata kunci & sub-struktur:</span>
            {sampleKeywords.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => handleQueryChange(kw)}
                className="rounded-lg border border-slate-200/80 bg-[#F4F7FA] px-2.5 py-1 font-medium text-[#253448] hover:border-[#1976D2] hover:bg-[#E8F2FC] hover:text-[#1976D2] transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>

          {/* Laterality / Side Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#586A80]">Filter Sisi (Laterality):</span>
            {(
              [
                ['all', 'Semua Sisi'],
                ['right', 'Right (Kanan)'],
                ['left', 'Left (Kiri)'],
                ['both', 'Bilateral (Berpasangan)'],
                ['midline-unpaired', 'Midline / Organ Tunggal'],
              ] as Array<[LateralityFilter, string]>
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSideFilter(id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sideFilter === id
                    ? 'bg-[#1976D2] text-white'
                    : 'bg-[#F4F7FA] text-[#253448] hover:bg-slate-200/70'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* 11 System Filter Pills — Auto-centers clicked/active pill on mobile & tablet */}
          <ScrollablePillStrip
            activeKey={systemFilter}
            className="mt-5 flex items-center gap-2 lg:flex-wrap pt-4 border-t border-slate-100"
          >
            <button
              type="button"
              data-pill-active={systemFilter === 'all' ? 'true' : undefined}
              onClick={() => handleSystemChange('all')}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                systemFilter === 'all'
                  ? 'bg-[#101C2C] text-white'
                  : 'bg-[#F4F7FA] text-[#253448] hover:bg-slate-200/70'
              }`}
            >
              Semua Sistem ({organs.length})
            </button>

            {systems.map((sys) => {
              const active = systemFilter === sys.id;
              const sysCount = getOrgansBySystem(sys.id, activeModel).length;
              return (
                <button
                  key={sys.id}
                  type="button"
                  data-pill-active={active ? 'true' : undefined}
                  onClick={() => handleSystemChange(sys.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#1976D2] text-white'
                      : 'bg-[#F4F7FA] text-[#253448] hover:bg-slate-200/70'
                  }`}
                >
                  <SystemIcon iconName={sys.iconName} className="h-3.5 w-3.5" />
                  <span>
                    {sys.name} ({sysCount})
                  </span>
                </button>
              );
            })}
          </ScrollablePillStrip>
        </section>

        {/* Results Count */}
        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm font-medium text-[#586A80]">
            Menampilkan <strong className="text-[#101C2C]">{results.length}</strong> struktur organ
            {query.trim() ? (
              <>
                {' '}
                untuk kata kunci <strong className="text-[#1976D2]">"{query.trim()}"</strong>
              </>
            ) : null}
          </p>
        </div>

        {/* Results Grid or Empty State */}
        {results.length === 0 ? (
          <div className="medical-card mt-6 rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F2FC] text-[#1976D2]">
              <SearchX className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#101C2C]">Struktur Tidak Ditemukan</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#586A80]">
              Tidak ditemukan organ atau sub-struktur yang cocok dengan pencarian Anda. Coba gunakan
              kata kunci Indonesia, Latin, Inggris, atau pilih kategori "Semua Sistem".
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSystemFilter('all');
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
            >
              <span>Tampilkan Seluruh Organ</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {results.map(({ organ, matchedSubstructure }) => {
              const explorerUrl = matchedSubstructure?.meshKeyword
                ? `/explorer?organ=${organ.id}&view=isolated&sub=${encodeURIComponent(
                    matchedSubstructure.meshKeyword
                  )}`
                : organ.inFullBody === false
                  ? `/explorer?organ=${organ.id}&view=isolated`
                  : `/explorer?system=${organ.system}&organ=${organ.id}`;

              return (
                <article
                  key={organ.id}
                  className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <SystemBadge systemId={organ.system} label={organ.systemName} />
                      <LateralityBadge laterality={organ.laterality} />
                    </div>

                    <h2 className="mt-3 text-lg font-bold text-[#101C2C] leading-snug">
                      {organ.name}
                    </h2>
                    <p className="text-xs italic text-[#586A80] truncate">{organ.scientificName}</p>

                    {matchedSubstructure && (
                      <div className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-[#1976D2]/25 bg-[#E8F2FC]/80 px-2.5 py-2 text-xs text-[#101C2C]">
                        {matchedSubstructure.status === 'microscopic-note' ? (
                          <Microscope className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <GitMerge className="h-3.5 w-3.5 text-[#1976D2] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-[#1976D2] truncate">
                            Sub-Struktur: {matchedSubstructure.name}
                          </p>
                          {matchedSubstructure.latinName && (
                            <p className="text-[11px] italic text-[#586A80] truncate">
                              {matchedSubstructure.latinName}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-[#F4F7FA] p-2.5 text-xs text-[#586A80]">
                      <MapPin className="h-3.5 w-3.5 text-[#1976D2] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{organ.location}</span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#586A80]">
                      <strong className="text-[#253448]">Fungsi:</strong> {organ.function}
                    </p>

                    {organ.keySubstructures.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {organ.keySubstructures.slice(0, 2).map((sub) => (
                          <span
                            key={sub}
                            className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[11px] text-[#586A80]"
                          >
                            {sub}
                          </span>
                        ))}
                        {organ.keySubstructures.length > 2 && (
                          <span className="rounded-md bg-[#E8F2FC] px-2 py-0.5 text-[11px] font-semibold text-[#1976D2]">
                            +{organ.keySubstructures.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2 pt-3.5 border-t border-slate-100">
                    <Link
                      to={explorerUrl}
                      className="flex-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1976D2] px-3.5 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>
                        {matchedSubstructure?.meshKeyword ? 'Sorot Sub-Struktur 3D' : 'Lihat dalam 3D'}
                      </span>
                    </Link>
                    <Link
                      to={`/organ/${organ.id}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Detail</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
