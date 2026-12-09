import type { Laterality } from '../../types/anatomy';

const LATERALITY_CONFIG: Record<
  Laterality,
  { short: string; full: string; className: string }
> = {
  right: {
    short: 'Right (Kanan)',
    full: 'Sisi Kanan (Dexter / Right)',
    className: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  left: {
    short: 'Left (Kiri)',
    full: 'Sisi Kiri (Sinister / Left)',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  bilateral: {
    short: 'Bilateral',
    full: 'Berpasangan Kanan & Kiri (Bilateral)',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  midline: {
    short: 'Midline',
    full: 'Garis Tengah Sumbu Tubuh (Midline)',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  unpaired: {
    short: 'Unpaired (Tunggal)',
    full: 'Organ Tunggal Asimetris (Unpaired)',
    className: 'border-rose-200 bg-rose-50 text-rose-800',
  },
};

interface LateralityBadgeProps {
  laterality: Laterality;
  verbose?: boolean;
  compact?: boolean;
}

export function LateralityBadge({
  laterality,
  verbose = false,
  compact = false,
}: LateralityBadgeProps) {
  const cfg = LATERALITY_CONFIG[laterality] || LATERALITY_CONFIG.bilateral;
  return (
    <span
      title={cfg.full}
      className={`inline-flex items-center rounded-full border font-semibold ${
        compact ? 'px-1.5 py-0.2 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
      } ${cfg.className}`}
    >
      {verbose ? cfg.full : cfg.short}
    </span>
  );
}
