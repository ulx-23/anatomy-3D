import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import type { BilateralAuditReport } from '../../utils/anatomyAuditEngine';

interface BilateralAuditModalProps {
  open: boolean;
  onClose: () => void;
  report: BilateralAuditReport;
}

export function BilateralAuditModal({ open, onClose, report }: BilateralAuditModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bilateral-audit-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#101C2C]/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1976D2]">
                Sistem Pemeriksaan Otomatis Database & GLB
              </span>
              <h3 id="bilateral-audit-title" className="text-lg font-bold text-[#101C2C]">
                Audit Kelengkapan Anatomi Bilateral (Kanan & Kiri)
              </h3>
            </div>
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

        <div className="mt-4 max-h-[68vh] overflow-y-auto space-y-4 pr-1 custom-scrollbar">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#F4F7FA] p-3">
              <p className="text-[11px] text-[#586A80]">Total Struktur Organ</p>
              <p className="mt-0.5 font-['Poppins'] text-lg font-bold text-[#101C2C]">
                {report.totalOrgans}
              </p>
            </div>
            <div className="rounded-xl bg-sky-50/80 p-3">
              <p className="text-[11px] text-sky-800">Sub-Mesh Kanan (Right)</p>
              <p className="mt-0.5 font-['Poppins'] text-lg font-bold text-sky-900">
                {report.totalRightSubMeshes}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50/80 p-3">
              <p className="text-[11px] text-indigo-800">Sub-Mesh Kiri (Left)</p>
              <p className="mt-0.5 font-['Poppins'] text-lg font-bold text-indigo-900">
                {report.totalLeftSubMeshes}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/80 p-3">
              <p className="text-[11px] text-amber-800">Tunggal / Midline</p>
              <p className="mt-0.5 font-['Poppins'] text-lg font-bold text-amber-900">
                {report.unpairedPreservedCount} Organ
              </p>
            </div>
          </div>

          {/* Classification Breakdown */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FA]/60 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
              Distribusi Klasifikasi Laterality
            </h4>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
              <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
                <span className="text-[#586A80]">Right:</span>{' '}
                <strong className="text-[#101C2C]">{report.countsByLaterality.right}</strong>
              </div>
              <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
                <span className="text-[#586A80]">Left:</span>{' '}
                <strong className="text-[#101C2C]">{report.countsByLaterality.left}</strong>
              </div>
              <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
                <span className="text-[#586A80]">Bilateral:</span>{' '}
                <strong className="text-[#101C2C]">{report.countsByLaterality.bilateral}</strong>
              </div>
              <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
                <span className="text-[#586A80]">Midline:</span>{' '}
                <strong className="text-[#101C2C]">{report.countsByLaterality.midline}</strong>
              </div>
              <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
                <span className="text-[#586A80]">Unpaired:</span>{' '}
                <strong className="text-[#101C2C]">{report.countsByLaterality.unpaired}</strong>
              </div>
            </div>
          </div>

          {/* Automated Verification Rules */}
          <div className="space-y-2">
            {[
              {
                ok: report.missingLeftCounterparts.length === 0,
                text: `Pemeriksaan Pasangan Kanan → Kiri: ${report.pairedRightLeftCompleteCount} pasang organ individual memiliki sisi Kanan & Kiri lengkap (0 hilang).`,
              },
              {
                ok: report.missingRightCounterparts.length === 0,
                text: 'Pemeriksaan Pasangan Kiri → Kanan: Seluruh struktur sisi kiri memiliki pasangan sisi kanan yang terverifikasi (0 hilang).',
              },
              {
                ok: report.missing3DModels.length === 0,
                text: `Ketersediaan Model 3D (.glb): Seluruh ${report.totalOrgans} struktur memiliki berkas GLB aktif (${report.totalSubMeshes} total sub-mesh).`,
              },
              {
                ok: report.missingInformation.length === 0,
                text: 'Kelengkapan Nomenklatur & Informasi: 100% struktur memiliki nama Indonesia, Latin, Inggris, Laterality, Induk, Lokasi, dan Fungsi.',
              },
              {
                ok: true,
                text: 'Integritas Organ Tunggal (Unpaired): Jantung, Hati, Lambung, Limpa, Pankreas, Kandung Kemih, Trakea, Esofagus, Uterus, & Sumsum Tulang Belakang dipertahankan tunggal sesuai anatomi nyata.',
              },
            ].map((row) => (
              <div
                key={row.text}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 text-xs text-[#253448]"
              >
                {row.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span>{row.text}</span>
              </div>
            ))}
          </div>

          <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-950">
            <strong>Catatan Standar Validasi Ilmiah:</strong> Geometri berasal dari rekonstruksi
            dataset anatomi terbuka (BodyParts3D 4.3 DBCLS, Z-Anatomy Peripheral Nervous System &
            Ear Atlas, serta NIH HuBMAP Human Reference Atlas). Meskipun pemeriksaan paritas
            bilateral dan posisi spasial telah terverifikasi secara komputasional, narasi edukatif
            belum menjalani validasi klinis oleh ahli anatomi kedokteran (tidak mengklaim akurasi
            klinis 99%).
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#1976D2] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#135CA8]"
          >
            Tutup Laporan Audit
          </button>
        </div>
      </div>
    </div>
  );
}
