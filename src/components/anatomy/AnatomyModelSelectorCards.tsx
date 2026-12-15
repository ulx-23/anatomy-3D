import { useEffect } from 'react';
import { CheckCircle2, Layers, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAnatomyModel } from '../../context/AnatomyModelContext';
import { useToast } from '../ui/ToastContext';
import type { AnatomyModelId } from '../../types/anatomy';

interface ModelIllustrationProps {
  type: AnatomyModelId;
  active: boolean;
  compact?: boolean;
}

/**
 * Medical 3D Wireframe-Holographic Anatomical Silhouette SVG Illustration
 * Accurately depicts anatomical proportions:
 * - Male: broader acromial shoulder girdle, narrower android pelvis, thoracic ribcage & cardiac contour.
 * - Female: realistic female shoulder-to-hip ratio, mammary contours with internal lobular hints,
 *   gynecoid pelvis flare with wider subpubic arch, and internal uterus-ovary pelvic landmark.
 */
function Anatomical3DIllustration({ type, active, compact = false }: ModelIllustrationProps) {
  const isFemale = type === 'female';
  const strokePrimary = isFemale
    ? active
      ? '#F472B6'
      : '#38BDF8'
    : active
      ? '#60A5FA'
      : '#94A3B8';
  const glowColor = isFemale ? 'rgba(236, 72, 153, 0.28)' : 'rgba(25, 118, 210, 0.28)';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border transition-all ${
        compact ? 'h-24 w-full' : 'h-40 w-full'
      } ${
        active
          ? 'border-[#60A5FA]/50 bg-radial from-[#193354] via-[#101C2C] to-[#0A121E]'
          : 'border-slate-700/60 bg-radial from-[#15253B] via-[#0E1826] to-[#09101A]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-medical-grid opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${glowColor} 0%, transparent 68%)`,
        }}
      />

      {/* 3D Axis gizmo badge */}
      <span className="absolute top-1.5 left-2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-300">
        3D GLB
      </span>

      {isFemale ? (
        <svg
          viewBox="0 0 140 190"
          fill="none"
          className={compact ? 'h-22 w-auto' : 'h-36 w-auto'}
          aria-hidden="true"
        >
          {/* Orbital 3D Base Ring */}
          <ellipse
            cx="70"
            cy="176"
            rx="38"
            ry="6"
            stroke={strokePrimary}
            strokeOpacity="0.45"
            strokeDasharray="3 3"
          />
          {/* Head & Neck */}
          <ellipse
            cx="70"
            cy="22"
            rx="11"
            ry="13.5"
            stroke={strokePrimary}
            strokeWidth="1.6"
            fill={strokePrimary}
            fillOpacity="0.12"
          />
          <path d="M66 35L65 44M74 35L75 44" stroke={strokePrimary} strokeWidth="1.4" />
          {/* Female Body Contour: Narrower Shoulders, Waist Taper, Wider Gynecoid Hips, A-Pose Arms & Legs */}
          <path
            d="M65 44 C54 45, 48 49, 44 57 L28 96 L33 99 L47 66 C49 74, 52 81, 50 90 C46 100, 44 108, 47 120 L53 171 L61 171 L67 122 L73 122 L79 171 L87 171 L93 120 C96 108, 94 100, 90 90 C88 81, 91 74, 93 66 L107 99 L112 96 L96 57 C92 49, 86 45, 75 44 Z"
            stroke={strokePrimary}
            strokeWidth="1.6"
            fill={strokePrimary}
            fillOpacity="0.14"
          />
          {/* Axial Spine & Ribcage Wireframe */}
          <line
            x1="70"
            y1="36"
            x2="70"
            y2="104"
            stroke="#BAE6FD"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <ellipse cx="70" cy="63" rx="15" ry="12" stroke="#BAE6FD" strokeOpacity="0.4" />
          {/* Bilateral Mammary Glands + Internal Lobular Radials */}
          <circle
            cx="61"
            cy="66"
            r="6.8"
            stroke="#F472B6"
            strokeWidth="1.4"
            fill="#EC4899"
            fillOpacity="0.22"
          />
          <circle
            cx="79"
            cy="66"
            r="6.8"
            stroke="#F472B6"
            strokeWidth="1.4"
            fill="#EC4899"
            fillOpacity="0.22"
          />
          <circle cx="60" cy="66.5" r="1.4" fill="#F9A8D4" />
          <circle cx="80" cy="66.5" r="1.4" fill="#F9A8D4" />
          {/* Gynecoid Female Pelvis (Wide Iliac Wings & Broad Subpubic Arch >85 deg) */}
          <path
            d="M50 96 C48 89, 56 87, 63 92 L70 94 L77 92 C84 87, 92 89, 90 96 C88 104, 82 109, 76 109 C73 105, 67 105, 64 109 C58 109, 52 104, 50 96 Z"
            stroke="#93C5FD"
            strokeWidth="1.3"
            fill="#38BDF8"
            fillOpacity="0.14"
          />
          {/* Uterus, Fallopian Tubes & Ovaries Landmark inside Gynecoid Pelvis */}
          <path
            d="M67 99 L70 107 L73 99 Q70 96 67 99 Z"
            fill="#F472B6"
            stroke="#F9A8D4"
            strokeWidth="1"
          />
          <path
            d="M67 99 C63 97, 60 98, 59 101 M73 99 C77 97, 80 98, 81 101"
            stroke="#F9A8D4"
            strokeWidth="1.1"
          />
          <circle cx="59" cy="101.5" r="1.7" fill="#FDE047" />
          <circle cx="81" cy="101.5" r="1.7" fill="#FDE047" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 140 190"
          fill="none"
          className={compact ? 'h-22 w-auto' : 'h-36 w-auto'}
          aria-hidden="true"
        >
          {/* Orbital 3D Base Ring */}
          <ellipse
            cx="70"
            cy="176"
            rx="38"
            ry="6"
            stroke={strokePrimary}
            strokeOpacity="0.45"
            strokeDasharray="3 3"
          />
          {/* Head & Neck */}
          <ellipse
            cx="70"
            cy="21"
            rx="11.5"
            ry="14"
            stroke={strokePrimary}
            strokeWidth="1.6"
            fill={strokePrimary}
            fillOpacity="0.12"
          />
          <path d="M65 35L64 43M75 35L76 43" stroke={strokePrimary} strokeWidth="1.5" />
          {/* Male Body Contour: Broader Shoulders, Straighter Torso, Narrower Android Pelvis */}
          <path
            d="M64 43 C50 44, 42 48, 39 57 L29 98 L35 100 L45 64 L51 94 L53 120 L55 171 L63 171 L68 120 L72 120 L77 171 L85 171 L87 120 L89 94 L95 64 L105 100 L111 98 L101 57 C98 48, 90 44, 76 43 Z"
            stroke={strokePrimary}
            strokeWidth="1.6"
            fill={strokePrimary}
            fillOpacity="0.14"
          />
          {/* Axial Spine, Broad Ribcage & Pectoral Contour */}
          <line
            x1="70"
            y1="35"
            x2="70"
            y2="106"
            stroke="#BAE6FD"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <ellipse cx="70" cy="64" rx="18.5" ry="14" stroke="#60A5FA" strokeOpacity="0.5" />
          <path
            d="M51 64 Q60 69 69 64 M71 64 Q80 69 89 64"
            stroke="#93C5FD"
            strokeWidth="1.3"
          />
          {/* Heart Landmark */}
          <circle cx="73" cy="63" r="4.2" fill="#EF4444" fillOpacity="0.7" />
          {/* Android Male Pelvis (Narrower Subpubic Angle <70 deg) */}
          <path
            d="M53 96 C52 90, 58 89, 64 93 L70 95 L76 93 C82 89, 88 90, 87 96 C86 104, 81 109, 75 110 L70 103 L65 110 C59 109, 54 104, 53 96 Z"
            stroke="#93C5FD"
            strokeWidth="1.3"
            fill="#38BDF8"
            fillOpacity="0.14"
          />
        </svg>
      )}
    </div>
  );
}

interface AnatomyModelSelectorCardsProps {
  compact?: boolean;
  darkSurface?: boolean;
  onAfterSelect?: (selected: AnatomyModelId) => void;
  maleCount?: number;
  femaleCount?: number;
}

export function AnatomyModelSelectorCards({
  compact = false,
  darkSurface = false,
  onAfterSelect,
  maleCount = 72,
  femaleCount = 109,
}: AnatomyModelSelectorCardsProps) {
  const { activeModel, setActiveModel } = useAnatomyModel();
  const { notify } = useToast();

  const handleChoose = (next: AnatomyModelId) => {
    if (next !== activeModel) {
      setActiveModel(next);
      notify(
        next === 'female'
          ? 'Beralih ke Female Anatomy 3D (14 Mode Visualisasi • Anatomi Perempuan Lengkap)'
          : 'Beralih ke Male Anatomy 3D (11 Sistem • Anatomi Laki-Laki Lengkap)',
        'success'
      );
    }
    onAfterSelect?.(next);
  };

  const cards: Array<{
    id: AnatomyModelId;
    title: string;
    subtitle: string;
    stats: string;
    dataset: string;
    highlights: string[];
    accentBadge: string;
  }> = [
    {
      id: 'male',
      title: 'Male Anatomy',
      subtitle: 'Model Anatomi Laki-Laki',
      stats: `11 Sistem • ${maleCount} Struktur 3D`,
      dataset: 'BodyParts3D & Z-Anatomy',
      highlights: [
        'Rangka & panggul android laki-laki',
        '1.067 sub-mesh bilateral kanan-kiri',
        'Sistem reproduksi & visera laki-laki utuh',
      ],
      accentBadge: 'bg-[#1976D2] text-white',
    },
    {
      id: 'female',
      title: 'Female Anatomy',
      subtitle: 'Model Anatomi Perempuan',
      stats: `14 Mode • ${femaleCount} Struktur 3D`,
      dataset: 'NIH HuBMAP Visible Human Female',
      highlights: [
        'Pelvis ginekoid, rangka & otot perempuan',
        'Reproduksi internal, vulva & dasar panggul',
        'Payudara & kelenjar susu internal lengkap',
      ],
      accentBadge: 'bg-[#DB2777] text-white',
    },
  ];

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Pilih Model Anatomi Manusia">
        {cards.map((card) => {
          const isActive = activeModel === card.id;
          return (
            <button
              key={card.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => handleChoose(card.id)}
              className={`group relative flex flex-col rounded-xl border p-2 text-left transition-all ${
                isActive
                  ? darkSurface
                    ? 'border-[#60A5FA] bg-[#162942] ring-2 ring-[#60A5FA]/30 shadow-md'
                    : 'border-[#1976D2] bg-[#E8F2FC]/85 ring-2 ring-[#1976D2]/20 shadow-xs'
                  : darkSurface
                    ? 'border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/10'
                    : 'border-slate-200 bg-white hover:border-[#1976D2]/50 hover:bg-[#F4F7FA]'
              }`}
            >
              <Anatomical3DIllustration type={card.id} active={isActive} compact />

              <div className="mt-2 flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-bold leading-tight ${
                    darkSurface ? 'text-white' : 'text-[#101C2C]'
                  }`}
                >
                  {card.title}
                </span>
                {isActive && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Aktif
                  </span>
                )}
              </div>
              <span
                className={`mt-0.5 truncate text-[10px] ${
                  darkSurface ? 'text-slate-300' : 'text-[#586A80]'
                }`}
              >
                {card.subtitle}
              </span>
              <span
                className={`mt-1 rounded-md px-1.5 py-0.5 text-[9px] font-semibold ${
                  isActive
                    ? 'bg-[#1976D2] text-white'
                    : darkSurface
                      ? 'bg-white/10 text-slate-300'
                      : 'bg-[#F4F7FA] text-[#253448]'
                }`}
              >
                {card.stats}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      role="radiogroup"
      aria-label="Pilih Model Anatomi Manusia"
    >
      {cards.map((card) => {
        const isActive = activeModel === card.id;
        return (
          <button
            key={card.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => handleChoose(card.id)}
            className={`group relative flex flex-col justify-between rounded-2xl border p-4 sm:p-5 text-left transition-all ${
              isActive
                ? darkSurface
                  ? 'border-[#60A5FA] bg-[#152842] ring-2 ring-[#60A5FA]/35 shadow-xl'
                  : 'border-[#1976D2] bg-white ring-2 ring-[#1976D2]/25 shadow-lg'
                : darkSurface
                  ? 'border-white/15 bg-white/5 hover:border-[#60A5FA]/50 hover:bg-white/10'
                  : 'border-slate-200/90 bg-white hover:border-[#1976D2]/50 hover:shadow-md'
            }`}
          >
            <div>
              <div className="relative">
                <Anatomical3DIllustration type={card.id} active={isActive} />
                {isActive ? (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Model Aktif</span>
                  </span>
                ) : (
                  <span className="absolute top-2.5 right-2.5 rounded-full border border-white/20 bg-[#101C2C]/80 px-2.5 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur-xs group-hover:bg-[#1976D2] group-hover:text-white transition-colors">
                    Pilih Model →
                  </span>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3
                    className={`text-base sm:text-lg font-bold ${
                      darkSurface ? 'text-white' : 'text-[#101C2C]'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`text-xs font-medium ${
                      darkSurface ? 'text-[#93C5FD]' : 'text-[#1976D2]'
                    }`}
                  >
                    {card.subtitle}
                  </p>
                </div>
                <span
                  className={`rounded-xl px-2.5 py-1 text-[11px] font-bold ${
                    isActive
                      ? card.accentBadge
                      : darkSurface
                        ? 'bg-white/10 text-slate-200'
                        : 'bg-[#F4F7FA] text-[#253448]'
                  }`}
                >
                  {card.stats}
                </span>
              </div>

              <ul className="mt-3 space-y-1.5">
                {card.highlights.map((item) => (
                  <li
                    key={item}
                    className={`flex items-start gap-2 text-xs ${
                      darkSurface ? 'text-slate-300' : 'text-[#586A80]'
                    }`}
                  >
                    <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1976D2]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`mt-4 flex items-center justify-between border-t pt-3 text-[11px] ${
                darkSurface
                  ? 'border-white/10 text-slate-400'
                  : 'border-slate-100 text-[#586A80]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>{card.dataset}</span>
              </span>
              <span
                className={`font-bold ${
                  isActive
                    ? 'text-emerald-500'
                    : darkSurface
                      ? 'text-[#60A5FA]'
                      : 'text-[#1976D2]'
                }`}
              >
                {isActive ? 'Sedang Digunakan' : 'Aktifkan 3D'}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function AnatomyModelPickerModal({
  maleCount = 72,
  femaleCount = 109,
}: {
  maleCount?: number;
  femaleCount?: number;
}) {
  const { modelPickerOpen, setModelPickerOpen } = useAnatomyModel();

  useEffect(() => {
    if (!modelPickerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModelPickerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modelPickerOpen, setModelPickerOpen]);

  if (!modelPickerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="model-picker-modal-title"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#101C2C]/78 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-[#F4F7FA] p-5 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1976D2]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Pemilihan Spesimen Anatomi Manusia 3D</span>
            </span>
            <h2 id="model-picker-modal-title" className="mt-1 text-lg sm:text-xl font-bold text-[#101C2C]">
              Pilih Model Anatomi: Male Anatomy atau Female Anatomy
            </h2>
            <p className="mt-1 text-xs text-[#586A80]">
              Kedua model memiliki basis data, kerangka geometri 3D, sistem reproduksi, dan audit
              kelengkapan terpisah. Data sesi sebelumnya tetap tersimpan saat Anda berpindah model.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModelPickerOpen(false)}
            aria-label="Tutup pemilih model"
            className="rounded-xl bg-white p-2 text-slate-500 hover:bg-slate-200/70 hover:text-[#101C2C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <AnatomyModelSelectorCards
            maleCount={maleCount}
            femaleCount={femaleCount}
            onAfterSelect={() => setModelPickerOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
