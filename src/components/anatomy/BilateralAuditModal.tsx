import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  FileWarning,
  Layers,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { FEMALE_ANATOMY_AUDIT, MALE_ANATOMY_AUDIT } from '../../data/anatomyRepository';
import type { AnatomyModelId, AuditCompletenessStatus } from '../../types/anatomy';
import type { BilateralAuditReport } from '../../utils/anatomyAuditEngine';

interface BilateralAuditModalProps {
  open: boolean;
  onClose: () => void;
  report: BilateralAuditReport;
}

const STATUS_BADGE_STYLES: Record<
  AuditCompletenessStatus,
  { bg: string; text: string; border: string; icon: typeof CheckCircle2 }
> = {
  Complete: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    icon: CheckCircle2,
  },
  'Requires Verification': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: Clock,
  },
  Incomplete: {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
    icon: AlertTriangle,
  },
  'Missing Mesh': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    icon: XCircle,
  },
  'Missing Metadata': {
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    border: 'border-purple-200',
    icon: FileWarning,
  },
};

export function AuditStatusBadge({ status }: { status: AuditCompletenessStatus }) {
  const style = STATUS_BADGE_STYLES[status];
  const Icon = style.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${style.bg} ${style.text} ${style.border}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function BilateralAuditModal({ open, onClose, report }: BilateralAuditModalProps) {
  const [inspectedModel, setInspectedModel] = useState<AnatomyModelId>(report.modelId);
  const [activeTab, setActiveTab] = useState<'overview' | 'systems' | 'structures'>('overview');
  const [statusFilter, setStatusFilter] = useState<AuditCompletenessStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setInspectedModel(report.modelId);
  }, [report.modelId, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activeReport =
    inspectedModel === report.modelId
      ? report
      : inspectedModel === 'female'
        ? FEMALE_ANATOMY_AUDIT
        : MALE_ANATOMY_AUDIT;

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeReport.structureRecords.filter((rec) => {
      if (statusFilter !== 'ALL' && rec.status !== statusFilter) return false;
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.latinName.toLowerCase().includes(q) ||
        rec.systemName.toLowerCase().includes(q) ||
        rec.organId.toLowerCase().includes(q)
      );
    });
  }, [activeReport.structureRecords, statusFilter, searchQuery]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="anatomy-completeness-audit-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#101C2C]/78 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2FC] text-[#1976D2]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1976D2]">
                  Anatomy Completeness Audit • Geometri GLB & Metadata
                </span>
                <AuditStatusBadge status={activeReport.overallStatus} />
              </div>
              <h3
                id="anatomy-completeness-audit-title"
                className="mt-0.5 text-base sm:text-lg font-bold text-[#101C2C]"
              >
                Audit Kelengkapan Anatomi 3D (
                {inspectedModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'})
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Model Inside Audit */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-[#F4F7FA] p-1">
              <button
                type="button"
                onClick={() => setInspectedModel('male')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  inspectedModel === 'male'
                    ? 'bg-[#1976D2] text-white shadow-xs'
                    : 'text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                Male ({MALE_ANATOMY_AUDIT.totalOrgans})
              </button>
              <button
                type="button"
                onClick={() => setInspectedModel('female')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  inspectedModel === 'female'
                    ? 'bg-[#DB2777] text-white shadow-xs'
                    : 'text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                Female ({FEMALE_ANATOMY_AUDIT.totalOrgans})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup laporan audit"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                ['overview', 'Ringkasan & Domain Anatomi'],
                ['systems', `Kelengkapan Sistem (${activeReport.totalSystemsPresent}/${activeReport.totalSystemsExpected})`],
                ['structures', `Verifikasi Mesh & Metadata (${activeReport.totalOrgans})`],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === tabId
                    ? 'bg-[#101C2C] text-white'
                    : 'bg-[#F4F7FA] text-[#586A80] hover:text-[#101C2C]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-lg bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 border border-emerald-200/80">
              Complete: {activeReport.countsByStatus.Complete}
            </span>
            <span className="rounded-lg bg-amber-50 px-2 py-1 font-semibold text-amber-800 border border-amber-200/80">
              Requires Verification: {activeReport.countsByStatus['Requires Verification']}
            </span>
            <span className="rounded-lg bg-rose-50 px-2 py-1 font-semibold text-rose-800 border border-rose-200/80">
              Missing Mesh: {activeReport.countsByStatus['Missing Mesh']}
            </span>
            <span className="rounded-lg bg-purple-50 px-2 py-1 font-semibold text-purple-800 border border-purple-200/80">
              Missing Metadata: {activeReport.countsByStatus['Missing Metadata']}
            </span>
          </div>
        </div>

        {/* Scrollable Audit Body */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
          {activeTab === 'overview' && (
            <>
              {/* Key Geometry & Laterality Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FA] p-3">
                  <p className="text-[11px] text-[#586A80]">Sistem & Struktur 3D</p>
                  <p className="mt-0.5 font-['Poppins'] text-base sm:text-lg font-bold text-[#101C2C]">
                    {activeReport.totalSystemsPresent} Sistem • {activeReport.totalOrgans} Organ
                  </p>
                  <p className="text-[10px] text-[#1976D2] font-semibold">
                    {activeReport.geometryCoveragePct}% Memiliki Mesh GLB Valid
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-200/70 bg-sky-50/60 p-3">
                  <p className="text-[11px] text-sky-900">Geometri Sub-Mesh & Verteks</p>
                  <p className="mt-0.5 font-['Poppins'] text-base sm:text-lg font-bold text-sky-950">
                    {activeReport.totalSubMeshes.toLocaleString('id-ID')} Sub-Mesh
                  </p>
                  <p className="text-[10px] text-sky-800 font-semibold">
                    {activeReport.totalVerifiedVertices.toLocaleString('id-ID')} Verteks Terverifikasi
                  </p>
                </div>

                <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-3">
                  <p className="text-[11px] text-indigo-900">Paritas Kanan & Kiri</p>
                  <p className="mt-0.5 font-['Poppins'] text-base sm:text-lg font-bold text-indigo-950">
                    R: {activeReport.totalRightSubMeshes} • L: {activeReport.totalLeftSubMeshes}
                  </p>
                  <p className="text-[10px] text-indigo-800 font-semibold">
                    {activeReport.pairedRightLeftCompleteCount} Pasang Organ R/L Lengkap
                  </p>
                </div>

                <div className="rounded-2xl border border-pink-200/70 bg-pink-50/60 p-3">
                  <p className="text-[11px] text-pink-900">
                    {inspectedModel === 'female'
                      ? 'Struktur Khusus Perempuan'
                      : 'Kategori Dataset'}
                  </p>
                  <p className="mt-0.5 font-['Poppins'] text-base sm:text-lg font-bold text-pink-950">
                    {inspectedModel === 'female'
                      ? `${activeReport.femaleSpecificCount} Struktur Khusus`
                      : `${activeReport.countsByModelCategory.Male} Male • ${activeReport.countsByModelCategory['Shared Anatomy']} Shared`}
                  </p>
                  <p className="text-[10px] text-pink-800 font-semibold">
                    {inspectedModel === 'female'
                      ? `Reproduksi: ${activeReport.internalReproductiveSubMeshCount + activeReport.externalReproductiveSubMeshCount} Mesh • Payudara: ${activeReport.mammarySubMeshCount} Mesh`
                      : `Midline/Tunggal: ${activeReport.unpairedPreservedCount} Struktur`}
                  </p>
                </div>
              </div>

              {/* Distribution Breakdown: Laterality & Model Category */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FA]/65 p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                    Distribusi Klasifikasi Sisi (Laterality)
                  </h4>
                  <div className="mt-2 grid grid-cols-5 gap-1.5 text-center text-xs">
                    {(
                      [
                        ['Right', activeReport.countsByLaterality.right],
                        ['Left', activeReport.countsByLaterality.left],
                        ['Bilateral', activeReport.countsByLaterality.bilateral],
                        ['Midline', activeReport.countsByLaterality.midline],
                        ['Tunggal', activeReport.countsByLaterality.unpaired],
                      ] as const
                    ).map(([lbl, val]) => (
                      <div key={lbl} className="rounded-xl border border-slate-200/80 bg-white p-2">
                        <p className="text-[10px] text-[#586A80]">{lbl}</p>
                        <p className="font-bold text-[#101C2C]">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FA]/65 p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                    Pemisahan Kategori Database & Status Validasi
                  </h4>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-xs">
                    <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                      <p className="text-[10px] text-[#586A80]">Male Specific</p>
                      <p className="font-bold text-[#1976D2]">
                        {activeReport.countsByModelCategory.Male}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                      <p className="text-[10px] text-[#586A80]">Female Specific</p>
                      <p className="font-bold text-[#DB2777]">
                        {activeReport.countsByModelCategory.Female}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                      <p className="text-[10px] text-[#586A80]">Shared Anatomy</p>
                      <p className="font-bold text-[#101C2C]">
                        {activeReport.countsByModelCategory['Shared Anatomy']}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 14 Domain Checklists */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                  Pemeriksaan Domain Anatomi & Geometri 3D
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeReport.domainChecks.map((chk) => (
                    <div
                      key={chk.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-3.5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1976D2]">
                            {chk.category}
                          </span>
                          <AuditStatusBadge status={chk.status} />
                        </div>
                        <h5 className="mt-1 text-xs font-bold text-[#101C2C]">{chk.title}</h5>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#586A80]">
                          {chk.details}
                        </p>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-semibold text-[#253448]">
                        <span>
                          Terverifikasi: {chk.verifiedItems} / {chk.expectedItems}
                        </span>
                        <span>{chk.subMeshTotal} Sub-Mesh 3D</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Honest Scientific Provenance Disclaimer */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-3.5 text-[11px] leading-relaxed text-amber-950">
                <strong>Prinsip Kejujuran Audit Medis (Tanpa Klaim Semu 100% Klinis):</strong>{' '}
                Mesin audit ini memeriksa keberadaan berkas geometri <code>.glb</code>, jumlah
                sub-mesh/verteks nyata, paritas bilateral kanan–kiri, serta kelengkapan metadata
                anatomis. Struktur yang bersumber langsung dari segmentasi kadaver primer (
                <em>NIH HuBMAP Visible Human Female CC BY 4.0</em> &{' '}
                <em>BodyParts3D CC BY-SA 2.1 JP</em>: {activeReport.primaryReferencePct}% dataset)
                berstatus <strong>Complete</strong>, sedangkan struktur rekonstruksi ko-registrasi
                landmark anatomis ditandai secara jujur sebagai{' '}
                <strong>Requires Verification</strong> hingga ditinjau secara klinis oleh dokter
                spesialis anatomi.
              </div>
            </>
          )}

          {activeTab === 'systems' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F7FA] text-[#101C2C]">
                    <th className="px-3.5 py-2.5 font-bold">Sistem Organ</th>
                    <th className="px-3 py-2.5 font-bold text-center">Struktur</th>
                    <th className="px-3 py-2.5 font-bold text-center">Sub-Mesh</th>
                    <th className="px-3 py-2.5 font-bold text-center">Verteks 3D</th>
                    <th className="px-3 py-2.5 font-bold text-center">R / L / Bi / Mid</th>
                    <th className="px-3.5 py-2.5 font-bold text-right">Status Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeReport.systemAudits.map((sys) => (
                    <tr key={sys.systemId} className="hover:bg-[#F4F7FA]/60">
                      <td className="px-3.5 py-2.5 font-semibold text-[#101C2C]">
                        <div className="flex items-center gap-2">
                          <Layers className="h-3.5 w-3.5 text-[#1976D2]" />
                          <span>{sys.systemName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center font-semibold">{sys.organCount}</td>
                      <td className="px-3 py-2.5 text-center">{sys.subMeshCount}</td>
                      <td className="px-3 py-2.5 text-center font-mono text-[11px]">
                        {sys.verifiedVertexCount.toLocaleString('id-ID')}
                      </td>
                      <td className="px-3 py-2.5 text-center text-[11px] text-[#586A80]">
                        {sys.rightCount} / {sys.leftCount} / {sys.bilateralCount} /{' '}
                        {sys.midlineOrUnpairedCount}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <AuditStatusBadge status={sys.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'structures' && (
            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama organ, istilah Latin, atau sistem..."
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] pr-3 pl-9 text-xs text-[#101C2C] focus:border-[#1976D2] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      'ALL',
                      'Complete',
                      'Requires Verification',
                      'Incomplete',
                      'Missing Mesh',
                      'Missing Metadata',
                    ] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition-colors ${
                        statusFilter === st
                          ? 'bg-[#1976D2] text-white'
                          : 'bg-[#F4F7FA] text-[#586A80] hover:text-[#101C2C]'
                      }`}
                    >
                      {st === 'ALL' ? 'Semua Status' : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F4F7FA] text-[#101C2C]">
                      <th className="px-3 py-2 font-bold">Struktur & Nama Latin</th>
                      <th className="px-2.5 py-2 font-bold">Sistem & Kategori</th>
                      <th className="px-2.5 py-2 font-bold text-center">Mesh & Verteks</th>
                      <th className="px-3 py-2 font-bold text-right">Status Validasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRecords.map((rec) => (
                      <tr key={rec.organId} className="hover:bg-[#F4F7FA]/60">
                        <td className="px-3 py-2">
                          <p className="font-semibold text-[#101C2C]">{rec.name}</p>
                          <p className="text-[11px] italic text-[#586A80]">{rec.latinName}</p>
                        </td>
                        <td className="px-2.5 py-2">
                          <p className="font-medium text-[#253448]">{rec.systemName}</p>
                          <span className="text-[10px] text-[#586A80]">
                            {rec.modelCategory} • {rec.laterality.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 text-center">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#101C2C]">
                            <Box className="h-3 w-3 text-[#1976D2]" />
                            {rec.subMeshCount} Mesh
                          </span>
                          <p className="font-mono text-[10px] text-[#586A80]">
                            {rec.vertexCount.toLocaleString('id-ID')} vtx
                          </p>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <AuditStatusBadge status={rec.status} />
                          <p className="mt-0.5 text-[10px] text-[#586A80] max-w-56 ml-auto">
                            {rec.statusNote}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <span className="text-[11px] text-[#586A80]">
            Geometri: <strong>{activeReport.geometryCoveragePct}%</strong> • Metadata:{' '}
            <strong>{activeReport.metadataCoveragePct}%</strong> • Dataset Primer:{' '}
            <strong>{activeReport.primaryReferencePct}%</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#1976D2] px-5 py-2 text-xs font-semibold text-white hover:bg-[#135CA8]"
          >
            Tutup Audit Kelengkapan
          </button>
        </div>
      </div>
    </div>
  );
}

export { BilateralAuditModal as AnatomyCompletenessAuditModal };
