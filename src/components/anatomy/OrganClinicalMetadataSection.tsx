import {
  Activity,
  ArrowLeftRight,
  BookOpenCheck,
  Dumbbell,
  Flower2,
  HeartHandshake,
  HeartPulse,
  Layers,
  Microscope,
  Scissors,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type {
  AnatomyModelId,
  AnatomyOrgan,
  CameraViewPreset,
  ClipAxis,
  MammaryExplorationModeId,
  ReproductiveExplorationModeId,
} from '../../types/anatomy';

export interface MammaryPresetAction {
  mode: MammaryExplorationModeId;
  highlightedKeywords: string[];
  hiddenKeywords: string[];
  clipAxis: ClipAxis;
  clipPos: number;
}

export interface ReproductivePresetAction {
  mode: ReproductiveExplorationModeId;
  label: string;
  highlightedKeywords: string[];
  hiddenKeywords: string[];
  hiddenOrganIds: string[];
  clipAxis: ClipAxis;
  clipPos: number;
  cameraPreset: CameraViewPreset;
  showLabels?: boolean;
}

const MAMMARY_EXPLORATION_PRESETS: Array<{
  id: MammaryExplorationModeId;
  label: string;
  subtitle: string;
  highlightedKeywords: string[];
  hiddenKeywords: string[];
  clipAxis: ClipAxis;
  clipPos: number;
}> = [
  {
    id: 'external',
    label: 'Tampilan Luar Payudara',
    subtitle: 'Kontur jaringan payudara, puting susu (nipple), areola & tuberkel Montgomery',
    highlightedKeywords: [],
    hiddenKeywords: [],
    clipAxis: 'none',
    clipPos: 20,
  },
  {
    id: 'cross-section',
    label: 'Potongan Melintang 3D',
    subtitle: 'Irisan sagital memperlihatkan hubungan kulit, lobus, saluran ASI hingga otot dada',
    highlightedKeywords: [],
    hiddenKeywords: [],
    clipAxis: 'x',
    clipPos: 5,
  },
  {
    id: 'glandular',
    label: 'Jaringan Kelenjar Susu',
    subtitle: 'Isolasi 15–20 Lobes, Lobules & Secretory Alveoli penghasil ASI',
    highlightedKeywords: ['mammary-lobes', 'mammary-lobules-alveoli'],
    hiddenKeywords: ['breast-tissue-envelope', 'adipose-tissue'],
    clipAxis: 'none',
    clipPos: 20,
  },
  {
    id: 'lactiferous-ducts',
    label: 'Saluran ASI (Duktus & Sinus)',
    subtitle: 'Jalur Lactiferous Ducts & Lactiferous Sinuses bermuara ke Nipple',
    highlightedKeywords: ['lactiferous-ducts', 'lactiferous-sinuses', 'nipple-papilla'],
    hiddenKeywords: ['breast-tissue-envelope', 'adipose-tissue'],
    clipAxis: 'none',
    clipPos: 20,
  },
  {
    id: 'adipose',
    label: 'Jaringan Lemak & Ligamen Cooper',
    subtitle: 'Stroma Adipose Tissue interlobar beserta pita penyangga Cooper’s Ligaments',
    highlightedKeywords: ['adipose-tissue', 'coopers-suspensory-ligaments'],
    hiddenKeywords: ['breast-tissue-envelope'],
    clipAxis: 'none',
    clipPos: 20,
  },
  {
    id: 'pectoral-relation',
    label: 'Hubungan dengan Otot Dada',
    subtitle: 'Retromammary Space dan landasan M. Pectoralis Major di bawah payudara',
    highlightedKeywords: ['retromammary-space', 'pectoralis-major-bed'],
    hiddenKeywords: ['breast-tissue-envelope'],
    clipAxis: 'none',
    clipPos: 20,
  },
];

export function MammaryExplorationWidget({
  activePreset,
  onApplyPreset,
  compact = false,
}: {
  activePreset: MammaryExplorationModeId;
  onApplyPreset: (action: MammaryPresetAction) => void;
  compact?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-pink-200/90 bg-pink-50/55 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-900">
          <Flower2 className="h-4 w-4 text-pink-600" />
          <span>Eksplorasi Internal Kelenjar Payudara (6 Mode)</span>
        </span>
        <Scissors className="h-3.5 w-3.5 text-pink-600" />
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-pink-900/80">
        Pilih mode anatomis untuk membedah lapisan luar, irisan penampang, lobus-alveoli, saluran
        ASI, jaringan lemak, dan relasi M. pektoralis mayor:
      </p>
      <div className={`mt-2.5 grid gap-1.5 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {MAMMARY_EXPLORATION_PRESETS.map((preset) => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onApplyPreset({
                  mode: preset.id,
                  highlightedKeywords: preset.highlightedKeywords,
                  hiddenKeywords: preset.hiddenKeywords,
                  clipAxis: preset.clipAxis,
                  clipPos: preset.clipPos,
                })
              }
              title={preset.subtitle}
              className={`flex flex-col rounded-xl border px-2.5 py-2 text-left transition-all ${
                isActive
                  ? 'border-pink-600 bg-pink-600 text-white shadow-xs'
                  : 'border-pink-200 bg-white text-[#101C2C] hover:border-pink-400 hover:bg-pink-50'
              }`}
            >
              <span className="text-[11px] font-bold leading-snug">{preset.label}</span>
              {!compact && (
                <span
                  className={`mt-0.5 line-clamp-2 text-[10px] leading-tight ${
                    isActive ? 'text-pink-100' : 'text-[#586A80]'
                  }`}
                >
                  {preset.subtitle}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OrganClinicalMetadataSection({
  organ,
  compact = false,
}: {
  organ: AnatomyOrgan;
  compact?: boolean;
}) {
  const meta = organ.anatomical_metadata;
  if (!meta) return null;

  const pad = compact ? 'p-3.5' : 'p-5 sm:p-6';
  const textBody = compact ? 'text-xs' : 'text-xs sm:text-sm';

  return (
    <div className="space-y-3.5">
      {/* 1. Section 4B: Complete Muscular Anatomy Details (Origin, Insertion, Innervation, Action, Medical Note) */}
      {meta.muscleDetails && (
        <div className={`rounded-2xl border border-rose-200/80 bg-rose-50/45 ${pad}`}>
          <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
            <Dumbbell className="h-4 w-4 text-rose-600 shrink-0" />
            <h3>Spesifikasi Anatomi Otot (Origo, Insersio, Persarafan & Aksi)</h3>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                Origin (Origo)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#253448]">
                {meta.muscleDetails.origin}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                Insertion (Insersio)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#253448]">
                {meta.muscleDetails.insertion}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                Innervation (Persarafan Motorik)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#253448]">
                {meta.muscleDetails.innervation}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                Aksi Otot (Biomekanika)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#253448]">
                {meta.muscleDetails.action}
              </p>
            </div>
          </div>
          {meta.muscleDetails.medicalNote && (
            <p className="mt-2.5 rounded-xl bg-white/90 px-3 py-2 text-xs leading-relaxed text-rose-950 border border-rose-100">
              <strong>Keterangan Medis:</strong> {meta.muscleDetails.medicalNote}
            </p>
          )}
        </div>
      )}

      {/* 2. Section 4H: Endocrine Hormone Profile */}
      {meta.hormones && meta.hormones.length > 0 && (
        <div className={`rounded-2xl border border-amber-200/85 bg-amber-50/45 ${pad}`}>
          <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
            <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
            <h3>Hormon yang Diproduksi & Efek Fisiologis ({meta.hormones.length} Hormon)</h3>
          </div>
          <div className="mt-2.5 space-y-2">
            {meta.hormones.map((h) => (
              <div
                key={h.hormone}
                className="rounded-xl border border-amber-200/70 bg-white p-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-bold text-[#101C2C]">{h.hormone}</span>
                  {h.chemicalClass && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      {h.chemicalClass}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[#586A80]">
                  <strong className="text-[#253448]">Target Organ:</strong> {h.targetTissue}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#253448]">
                  <strong className="text-[#253448]">Fungsi Hormonal:</strong>{' '}
                  {h.physiologicalEffect}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Section 5 & 6: Female Reproductive & Lactation Physiology Card */}
      {meta.reproductivePhysiology && (
        <div className={`rounded-2xl border border-pink-200/90 bg-pink-50/45 ${pad}`}>
          <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
            <HeartHandshake className="h-4 w-4 text-pink-600 shrink-0" />
            <h3>
              {meta.reproductivePhysiology.category === 'mammary-lactation'
                ? 'Fisiologi Laktasi, Hormonal & Drainase Limfatik Payudara'
                : 'Fisiologi Reproduksi Perempuan & Hubungan Topografi Panggul'}
            </h3>
          </div>
          <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#253448]">
            <div className="rounded-xl border border-pink-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pink-700">
                Fungsi Fisiologis Khusus
              </p>
              <p className="mt-0.5">{meta.reproductivePhysiology.physiologicalFunction}</p>
            </div>
            {meta.reproductivePhysiology.hormonalCycleRole && (
              <div className="rounded-xl border border-pink-100 bg-white p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-pink-700">
                  Regulasi Siklus Hormonal & Kehamilan
                </p>
                <p className="mt-0.5">{meta.reproductivePhysiology.hormonalCycleRole}</p>
              </div>
            )}
            <div className="rounded-xl border border-pink-100 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pink-700">
                Hubungan Spasial Panggul / Toraks
              </p>
              <p className="mt-0.5">{meta.reproductivePhysiology.pelvicOrThoracicRelation}</p>
            </div>
            {meta.reproductivePhysiology.lymphaticDrainage && (
              <div className="rounded-xl border border-pink-100 bg-white p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-pink-700">
                  Jalur Drainase Limfatik
                </p>
                <p className="mt-0.5">{meta.reproductivePhysiology.lymphaticDrainage}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Section 11: Tissue Composition, Vascular Supply, Innervation & Medical Education */}
      <div className={`rounded-2xl border border-slate-200/85 bg-white ${pad} space-y-3`}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#101C2C]">
          <Microscope className="h-4 w-4 text-[#1976D2] shrink-0" />
          <h3>Histologi Jaringan, Vaskularisasi, Persarafan & Edukasi Medis</h3>
        </div>

        <div className={`grid grid-cols-1 gap-2.5 ${compact ? '' : 'sm:grid-cols-2'}`}>
          {meta.tissueComposition && (
            <div className="rounded-xl bg-[#F4F7FA] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#101C2C]">
                <Layers className="h-3.5 w-3.5 text-[#1976D2]" />
                <span>Struktur Jaringan Penyusun</span>
              </div>
              <p className={`mt-1 leading-relaxed text-[#586A80] ${textBody}`}>
                {meta.tissueComposition}
              </p>
            </div>
          )}

          {meta.vascularSupply && (
            <div className="rounded-xl bg-[#F4F7FA] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#101C2C]">
                <HeartPulse className="h-3.5 w-3.5 text-rose-600" />
                <span>Pembuluh Darah Penyuplai</span>
              </div>
              <p className={`mt-1 leading-relaxed text-[#586A80] ${textBody}`}>
                {meta.vascularSupply}
              </p>
            </div>
          )}

          {meta.innervation && (
            <div className="rounded-xl bg-[#F4F7FA] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#101C2C]">
                <Activity className="h-3.5 w-3.5 text-violet-600" />
                <span>Persarafan (Innervation)</span>
              </div>
              <p className={`mt-1 leading-relaxed text-[#586A80] ${textBody}`}>
                {meta.innervation}
              </p>
            </div>
          )}

          {meta.medicalEducationInfo && (
            <div className="rounded-xl border border-[#1976D2]/20 bg-[#E8F2FC]/45 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#101C2C]">
                <Stethoscope className="h-3.5 w-3.5 text-[#1976D2]" />
                <span>Informasi Medis & Edukasi</span>
              </div>
              <p className={`mt-1 leading-relaxed text-[#253448] ${textBody}`}>
                {meta.medicalEducationInfo}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const FEMALE_REPRODUCTIVE_PRESETS: Array<{
  id: ReproductiveExplorationModeId;
  label: string;
  subtitle: string;
  highlightedKeywords: string[];
  hiddenKeywords: string[];
  hiddenOrganIds: string[];
  clipAxis: ClipAxis;
  clipPos: number;
  cameraPreset: CameraViewPreset;
  showLabels?: boolean;
}> = [
  {
    id: 'complete',
    label: '1. Sistem Utuh & Label',
    subtitle: 'Tampilan menyeluruh organ internal, vulva eksternal, ligamen & dasar panggul',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
  {
    id: 'internal-tract',
    label: '2. Organ Internal & Vaskular',
    subtitle: 'Isolasi jelas Ovarium, Folikel, Tuba Fallopi, Fimbriae, Rahim, Vagina & Arteri-Vena Uterina',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [
      'f-mons-pubis',
      'f-labia-mayora-kanan',
      'f-labia-mayora-kiri',
      'f-labia-minora-kanan',
      'f-labia-minora-kiri',
      'f-klitoris',
      'f-vestibulum-orifisium-kelenjar',
      'f-ligamen-reproduksi',
      'f-otot-dasar-panggul',
    ],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: true,
  },
  {
    id: 'uterine-layers',
    label: '3. Bedah 3 Lapisan Rahim',
    subtitle: 'Buka dinding depan rahim untuk melihat Perimetrium, Miometrium, Endometrium & Kanalis Servikalis',
    highlightedKeywords: ['endometrium', 'myometrium', 'cervical-canal'],
    hiddenKeywords: ['anterior-wall-of-uterus', 'perimetrium'],
    hiddenOrganIds: [
      'f-mons-pubis',
      'f-ligamen-reproduksi',
      'f-otot-dasar-panggul',
    ],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
  {
    id: 'external-vulva',
    label: '4. Vulva & Muara (Bawah)',
    subtitle: 'Sudut perineal memperlihatkan Mons Pubis, Labia Mayora-Minora, Klitoris, Muara Uretra & Vagina',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [
      'f-ovarium-kanan',
      'f-ovarium-kiri',
      'f-tuba-falopi-kanan',
      'f-tuba-falopi-kiri',
      'f-uterus',
      'f-ligamen-reproduksi',
      'f-otot-dasar-panggul',
    ],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'bottom',
    showLabels: true,
  },
  {
    id: 'clitoris-glands-deep',
    label: '5. Klitoris & Kelenjar Dalam',
    subtitle: 'Buka lipatan labia untuk melihat Glans, Korpus, Krura Klitoris, Bulbus Vestibuli, Bartholin & Skene',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [
      'f-mons-pubis',
      'f-labia-mayora-kanan',
      'f-labia-mayora-kiri',
      'f-labia-minora-kanan',
      'f-labia-minora-kiri',
      'f-ligamen-reproduksi',
      'f-otot-dasar-panggul',
      'f-ovarium-kanan',
      'f-ovarium-kiri',
      'f-tuba-falopi-kanan',
      'f-tuba-falopi-kiri',
      'f-uterus',
      'f-vagina-forniks',
    ],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: true,
  },
  {
    id: 'support-pelvic-floor',
    label: '6. Ligamen & Dasar Panggul',
    subtitle: '6 pasang ligamen penyangga rahim-ovarium beserta hammock M. Levator Ani, Koksigeus & Perineum',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [
      'f-mons-pubis',
      'f-labia-mayora-kanan',
      'f-labia-mayora-kiri',
      'f-labia-minora-kanan',
      'f-labia-minora-kiri',
    ],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
];

const MALE_REPRODUCTIVE_PRESETS: Array<{
  id: ReproductiveExplorationModeId;
  label: string;
  subtitle: string;
  highlightedKeywords: string[];
  hiddenKeywords: string[];
  hiddenOrganIds: string[];
  clipAxis: ClipAxis;
  clipPos: number;
  cameraPreset: CameraViewPreset;
  showLabels?: boolean;
}> = [
  {
    id: 'male-complete',
    label: '1. Sistem Utuh Pria',
    subtitle: 'Seluruh organ reproduksi internal & eksternal pria beserta pembuluh dorsalis',
    highlightedKeywords: [],
    hiddenKeywords: [],
    hiddenOrganIds: [],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
  {
    id: 'male-gonad-ducts',
    label: '2. Testis, Epididimis & Vas Deferens',
    subtitle: 'Jalur pembentukan spermatozoa (testis), pematangan (epididimis) & penyaluran (duktus deferens)',
    highlightedKeywords: ['testes', 'epididymides', 'deferent-ducts'],
    hiddenKeywords: [],
    hiddenOrganIds: [],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
  {
    id: 'male-accessory-glands',
    label: '3. Prostat & Vesikula Seminalis',
    subtitle: 'Kelenjar aksesori penghasil cairan fruktosa & plasma seminalis di posterior-inferior',
    highlightedKeywords: ['prostate', 'seminal-vesicles'],
    hiddenKeywords: [],
    hiddenOrganIds: [],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'back',
    showLabels: false,
  },
  {
    id: 'male-erectile-vascular',
    label: '4. Jaringan Erektil & Pembuluh',
    subtitle: 'Korpora kavernosa kanan-kiri, korpus spongiosum, glans penis, arteri & vena dorsalis',
    highlightedKeywords: ['corpora-cavernosa', 'corpus-spongiosum', 'glans-penis', 'dorsal-arteries', 'dorsal-veins'],
    hiddenKeywords: [],
    hiddenOrganIds: [],
    clipAxis: 'none',
    clipPos: 15,
    cameraPreset: 'front',
    showLabels: false,
  },
];

export function ReproductiveExplorationWidget({
  modelId,
  activePreset,
  onApplyPreset,
  onSwitchCounterpartModel,
  compact = false,
}: {
  modelId: AnatomyModelId;
  activePreset: ReproductiveExplorationModeId;
  onApplyPreset: (action: ReproductivePresetAction) => void;
  onSwitchCounterpartModel?: (targetModel: AnatomyModelId) => void;
  compact?: boolean;
}) {
  const presets =
    modelId === 'female' ? FEMALE_REPRODUCTIVE_PRESETS : MALE_REPRODUCTIVE_PRESETS;
  const targetModel: AnatomyModelId = modelId === 'female' ? 'male' : 'female';

  return (
    <div className="rounded-2xl border border-pink-200/90 bg-gradient-to-br from-pink-50/75 via-white to-blue-50/45 p-3.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#101C2C]">
          <BookOpenCheck className="h-4 w-4 text-pink-600 shrink-0" />
          <span>
            Mode Pembelajaran 3D Sistem Reproduksi{' '}
            {modelId === 'female' ? 'Perempuan (6 Mode)' : 'Laki-Laki (4 Mode)'}
          </span>
        </span>
        {onSwitchCounterpartModel && (
          <button
            type="button"
            onClick={() => onSwitchCounterpartModel(targetModel)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1976D2]/30 bg-[#E8F2FC] px-2.5 py-1 text-[10px] font-bold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>
              Bandingkan {targetModel === 'male' ? 'Reproduksi Pria' : 'Reproduksi Wanita'}
            </span>
          </button>
        )}
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-[#586A80]">
        {modelId === 'female'
          ? 'Pilih fokus anatomis agar setiap lapisan organ dalam, 3 lapisan dinding rahim, vulva-klitoris-vestibulum, hingga penyangga panggul terlihat jelas tanpa saling menutupi:'
          : 'Pilih fokus anatomis untuk mengamati gonad testis-epididimis, saluran vas deferens, kelenjar prostat-vesikula seminalis, dan jaringan erektil:'}
      </p>
      <div
        className={`mt-2.5 grid gap-1.5 ${
          compact
            ? 'grid-cols-2'
            : modelId === 'female'
              ? 'grid-cols-2 sm:grid-cols-3'
              : 'grid-cols-2'
        }`}
      >
        {presets.map((preset) => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onApplyPreset({
                  mode: preset.id,
                  label: preset.label,
                  highlightedKeywords: preset.highlightedKeywords,
                  hiddenKeywords: preset.hiddenKeywords,
                  hiddenOrganIds: preset.hiddenOrganIds,
                  clipAxis: preset.clipAxis,
                  clipPos: preset.clipPos,
                  cameraPreset: preset.cameraPreset,
                  showLabels: preset.showLabels,
                })
              }
              title={preset.subtitle}
              className={`flex flex-col rounded-xl border px-2.5 py-2 text-left transition-all ${
                isActive
                  ? 'border-pink-600 bg-pink-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-[#101C2C] hover:border-pink-400 hover:bg-pink-50/50'
              }`}
            >
              <span className="text-[11px] font-bold leading-snug">{preset.label}</span>
              {!compact && (
                <span
                  className={`mt-0.5 line-clamp-2 text-[10px] leading-tight ${
                    isActive ? 'text-pink-100' : 'text-[#586A80]'
                  }`}
                >
                  {preset.subtitle}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const REPRODUCTIVE_HOMOLOGY_ROWS: Array<{
  aspect: string;
  femaleStructure: string;
  maleStructure: string;
  educationalNote: string;
}> = [
  {
    aspect: 'Gonad Primer & Sel Gamet',
    femaleStructure: 'Ovarium Kanan & Kiri (Folikel Graaf & Corpus Luteum)',
    maleStructure: 'Testis Kanan & Kiri (Tubulus Seminiferus)',
    educationalNote:
      'Ovarium menghasilkan oosit sekunder + hormon estrogen & progesteron secara siklik; testis menghasilkan spermatozoa + hormon testosteron secara kontinu.',
  },
  {
    aspect: 'Saluran Gamet & Ruang Perkembangan',
    femaleStructure: 'Fimbriae → Tuba Fallopi (Ampula) → Uterus (3 Lapisan)',
    maleStructure: 'Epididimis → Duktus (Vas) Deferens → Duktus Ejakulatorius',
    educationalNote:
      'Ampula tuba falopi merupakan tempat pembuahan (fertilisasi), sedangkan dinding endometrium-miometrium rahim menopang implantasi dan kehamilan.',
  },
  {
    aspect: 'Pemisahan Saluran Kemih & Reproduksi',
    femaleStructure: 'Muara Uretra (~4 cm) TERPISAH di depan Muara Vagina',
    maleStructure: 'Uretra Pria (~20 cm) menjadi saluran bersama urine & semen',
    educationalNote:
      'Pada perempuan terdapat dua muara terpisah di dalam vestibulum vaginae: Ostium Urethrae Externum (anterior) dan Ostium Vaginae (posterior).',
  },
  {
    aspect: 'Homologi Jaringan Erektil',
    femaleStructure: 'Glans, Korpus & Krura Klitoridis + Bulbus Vestibuli',
    maleStructure: 'Glans Penis, Korpora Kavernosa + Korpus Spongiosum',
    educationalNote:
      'Berasal dari struktur embriologis yang sama: krura & korpus klitoridis homolog dengan korpora kavernosa penis, sedangkan bulbus vestibuli homolog dengan korpus spongiosum.',
  },
  {
    aspect: 'Kelenjar Aksesori & Lipatan Luar',
    femaleStructure: 'Kelenjar Skene & Kelenjar Bartholin + Labia Mayora-Minora',
    maleStructure: 'Kelenjar Prostat & Vesikula Seminalis/Bulbouretralis + Skrotum',
    educationalNote:
      'Kelenjar parauretra Skene homolog dengan prostat pria, kelenjar Bartholin melumasi vestibulum vaginae, dan labia mayora homolog dengan jaringan skrotum.',
  },
];

export function ReproductiveHomologyComparisonCard({
  activeModel,
  onSwitchModel,
}: {
  activeModel: AnatomyModelId;
  onSwitchModel?: (target: AnatomyModelId) => void;
}) {
  const nextModel: AnatomyModelId = activeModel === 'female' ? 'male' : 'female';

  return (
    <div className="medical-card rounded-2xl p-6 sm:p-8 border border-pink-200/70">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-[11px] font-bold text-pink-700 border border-pink-200">
            <BookOpenCheck className="h-3.5 w-3.5" />
            <span>Modul Pembelajaran Perbandingan & Homologi Anatomi</span>
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#101C2C] sm:text-2xl">
            Perbandingan Sistem Reproduksi Perempuan vs Laki-Laki
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#586A80]">
            Tabel referensi pembelajaran untuk memahami persamaan fungsi, perbedaan jalur saluran
            kemih-reproduksi, serta homologi struktur internal & eksternal antara perempuan dan
            laki-laki.
          </p>
        </div>

        {onSwitchModel && (
          <button
            type="button"
            onClick={() => onSwitchModel(nextModel)}
            className="shrink-0 inline-flex h-10 items-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors shadow-xs"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>
              Lihat Model 3D {nextModel === 'male' ? 'Reproduksi Laki-Laki' : 'Reproduksi Perempuan'}
            </span>
          </button>
        )}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-[#F4F7FA]">
            <tr>
              <th className="px-4 py-3 font-bold text-[#101C2C]">Aspek Pembelajaran</th>
              <th className="px-4 py-3 font-bold text-pink-700">
                Sistem Reproduksi Perempuan (Female)
              </th>
              <th className="px-4 py-3 font-bold text-[#1976D2]">
                Sistem Reproduksi Laki-Laki (Male)
              </th>
              <th className="px-4 py-3 font-bold text-[#253448]">Konsep Kunci Fisiologi & Homologi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {REPRODUCTIVE_HOMOLOGY_ROWS.map((row) => (
              <tr key={row.aspect} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-4 py-3 font-bold text-[#101C2C] align-top">{row.aspect}</td>
                <td className="px-4 py-3 font-semibold text-pink-900 bg-pink-50/35 align-top">
                  {row.femaleStructure}
                </td>
                <td className="px-4 py-3 font-semibold text-blue-950 bg-blue-50/35 align-top">
                  {row.maleStructure}
                </td>
                <td className="px-4 py-3 text-xs leading-relaxed text-[#586A80] align-top">
                  {row.educationalNote}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
