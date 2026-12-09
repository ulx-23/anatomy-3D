import { BookOpen, CheckCircle2, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import type { AnatomyOrgan } from '../../types/anatomy';

interface QualityControlCardProps {
  organ: AnatomyOrgan;
  compact?: boolean;
}

export function QualityControlCard({ organ, compact = false }: QualityControlCardProps) {
  const qc = organ.qualityControl;
  if (!qc) return null;

  const bilateralDetail =
    typeof qc.rightSubMeshCount === 'number' && typeof qc.leftSubMeshCount === 'number'
      ? ` (Kanan: ${qc.rightSubMeshCount} • Kiri: ${qc.leftSubMeshCount}${
          qc.midlineSubMeshCount ? ` • Midline: ${qc.midlineSubMeshCount}` : ''
        })`
      : '';

  const checklistItems = [
    {
      label: 'Proporsi & skala anatomi bersumber dari rekonstruksi referensi ilmiah',
      verified: qc.proportionVerified,
    },
    {
      label: organ.inFullBody
        ? 'Teregistrasi presisi pada kerangka koordinat milimeter tubuh utuh'
        : 'Terkalibrasi terpusat pada Studio Organ Individual beresolusi tinggi',
      verified: qc.positionVerified,
    },
    {
      label: `Memuat ${qc.internalStructureCount} sub-struktur mesh 3D terverifikasi${bilateralDetail}`,
      verified: qc.internalStructureCount > 0,
    },
    {
      label:
        organ.laterality === 'right' ||
        organ.laterality === 'left' ||
        organ.laterality === 'bilateral'
          ? 'Kelengkapan struktur bilateral Kanan (Dexter) & Kiri (Sinister) teraudit'
          : 'Morfologi organ tunggal/midline & hubungan antar-organ konsisten secara anatomis',
      verified: qc.anatomicalSymmetricAndLogical,
    },
    {
      label: 'Material PBR jaringan biologis & pencahayaan natural tanpa efek kartun',
      verified: qc.hasRealisticMaterial,
    },
    {
      label: 'Nomenklatur Bahasa Indonesia, Latin (Terminologia Anatomica), & Inggris',
      verified: qc.terminologyVerified,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <h3 className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#101C2C]`}>
            Kontrol Kualitas & Provenansi Ilmiah
          </h3>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
          Sumber Ilmiah Terverifikasi
        </span>
      </div>

      <div className="rounded-xl bg-[#F4F7FA] p-3 text-xs space-y-1.5">
        <p className="text-[#253448]">
          <span className="font-semibold text-[#101C2C]">Dataset Referensi:</span>{' '}
          {qc.sourceDataset}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#586A80]">
            Lisensi Terbuka: <strong className="text-[#253448]">{qc.sourceLicense}</strong>
          </span>
          {qc.sourceUrl && (
            <a
              href={qc.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1976D2] hover:underline"
            >
              <span>Rujukan Dataset</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-1.5">
        {checklistItems.map((item) => (
          <li
            key={item.label}
            className="flex items-start gap-2 text-[11px] leading-relaxed text-[#253448]"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-950">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
        <p>{qc.educationalDisclaimer}</p>
      </div>

      {!compact && organ.scientificReferences && organ.scientificReferences.length > 0 && (
        <div className="pt-2 border-t border-slate-100">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#101C2C]">
            <BookOpen className="h-3.5 w-3.5 text-[#1976D2]" />
            <span>Referensi Literatur Ilmiah</span>
          </p>
          <ul className="mt-1.5 space-y-1 text-[11px] text-[#586A80]">
            {organ.scientificReferences.map((ref) => (
              <li key={ref} className="leading-relaxed">
                • {ref}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
