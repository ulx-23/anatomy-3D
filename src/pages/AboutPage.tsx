import { Link } from 'react-router-dom';
import {
  BookMarked,
  Box,
  CheckCircle2,
  Code2,
  Database,
  GraduationCap,
  ShieldAlert,
  Target,
  UserCheck,
} from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_ORGANS,
  MALE_ORGANS,
  getModelConfigsForModel,
} from '../data/anatomyRepository';

export function AboutPage() {
  const { activeModel } = useAnatomyModel();
  const modelConfigs = getModelConfigsForModel(activeModel);

  // Balanced 8-item 4x2 / 2x4 grid (zero empty orphan slot!)
  const techStack = [
    { name: 'React.js 19', role: 'Arsitektur komponen antarmuka modern yang reaktif dan deklaratif.' },
    { name: 'TypeScript', role: `Keamanan tipe data statis untuk pemetaan Male (${MALE_ORGANS.length} organ) & Female (${FEMALE_ORGANS.length} organ) terpisah.` },
    { name: 'Vite 6', role: 'Sistem bundling berkecepatan tinggi dengan pemisahan chunk optimal.' },
    { name: 'Three.js (WebGL 2.0)', role: 'Mesin grafik tiga dimensi, pencahayaan PBR, dan deteksi Raycasting.' },
    { name: 'React Three Fiber', role: 'Integrasi scene graph Three.js terstruktur ke dalam ekosistem React.' },
    { name: '@react-three/drei', role: 'Kontrol OrbitControls 360°, pemuatan aset, dan animasi kamera.' },
    { name: 'Tailwind CSS v4 & Lucide', role: 'Sistem desain teknologi medis responsif dan ikonografi vektor.' },
    { name: 'GLB & JSON Lokal', role: 'Format model 3D terkuantisasi ringan serta basis data materi/kuis lokal.' },
  ];

  const references = [
    'Tortora, G. J., & Derrickson, B. (2017). Principles of Anatomy and Physiology (15th ed.). Hoboken, NJ: John Wiley & Sons.',
    "Drake, R. L., Vogl, A. W., & Mitchell, A. W. M. (2020). Gray's Anatomy for Students (4th ed.). Philadelphia, PA: Elsevier.",
    'Marieb, E. N., & Hoehn, K. (2019). Human Anatomy & Physiology (11th ed.). Pearson Education.',
    'Netter, F. H. (2019). Atlas of Human Anatomy (7th ed.). Philadelphia, PA: Elsevier.',
    'Hall, J. E., & Hall, M. E. (2021). Guyton and Hall Textbook of Medical Physiology (14th ed.). Elsevier.',
    "Splittgerber, R. (2019). Snell's Clinical Neuroanatomy (8th ed.). Wolters Kluwer.",
    "West, J. B., & Luks, A. M. (2021). West's Respiratory Physiology: The Essentials (11th ed.). Wolters Kluwer.",
    'Mitsuhashi, N., Fujieda, K., Tamura, T., Kawamoto, S., Takagi, T., & Okubo, K. (2009). BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research, 37(Database issue), D782–D785. https://doi.org/10.1093/nar/gkn613',
    'Börner, K., Teichmann, S. A., Quardokus, E. M., et al. (2021). Anatomical structures, cell types and biomarkers of the Human Reference Atlas (NIH HuBMAP). Nature Cell Biology, 23, 1117–1128. https://doi.org/10.1038/s41556-021-00788-6',
    'Z-Anatomy Open Medical 3D Atlas (CC BY-SA 4.0) & Standring, S. (2020). Gray’s Anatomy: The Anatomical Basis of Clinical Practice (42nd ed.). Elsevier.',
  ];

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        <Breadcrumb items={[{ label: 'Tentang Aplikasi' }]} />

        {/* ==================== PROFILE HEADER ==================== */}
        <section className="relative overflow-hidden rounded-3xl bg-[#101C2C] p-6 sm:p-10 text-white shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-medical-grid opacity-25"
          />
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#60A5FA]/30 bg-[#1976D2]/20 px-3.5 py-1 text-xs font-semibold text-[#93C5FD]">
                <GraduationCap className="h-4 w-4" />
                <span>Profil Produk Penelitian</span>
              </div>
              <h1 className="mt-4 text-2xl font-bold sm:text-3xl lg:text-4xl">
                ANATOMY 3D – EXPLORE THE HUMAN BODY
              </h1>
              <p className="mt-2.5 text-sm sm:text-base font-medium text-[#93C5FD]">
                "Media Pembelajaran Anatomi Tubuh Manusia Berbasis Website dengan Visualisasi 3D
                Interaktif."
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Aplikasi web edukasi ini dikembangkan untuk menjembatani pemahaman masyarakat umum
                terhadap struktur anatomi dan fungsi fisiologis tubuh manusia melalui pendekatan
                visualisasi tiga dimensi interaktif langsung pada peramban desktop, laptop, tablet,
                maupun ponsel pintar tanpa instalasi perangkat lunak tambahan.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-xs sm:text-sm text-amber-100">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>Penafian Edukasi Medis</span>
              </div>
              <p className="mt-2 leading-relaxed">
                Seluruh materi teks, visualisasi model 3D, dan soal kuis pada platform ini
                ditujukan murni untuk literasi dan edukasi anatomi masyarakat umum, serta bukan
                merupakan alat diagnosis klinis maupun pengganti konsultasi medis profesional.
              </p>
            </div>
          </div>
        </section>

        {/* ==================== LEARNING OBJECTIVES & DEVELOPER INFO ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="medical-card lg:col-span-7 rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <Target className="h-5 w-5 text-[#1976D2]" />
              <h2 className="text-lg sm:text-xl font-bold text-[#101C2C]">Tujuan Pembelajaran</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#253448]">
              {[
                'Memudahkan masyarakat umum mengenali bentuk tiga dimensi, posisi spasial, dan hubungan antarorgan pada sebelas sistem anatomi tubuh manusia.',
                'Menyajikan Studio Organ Individual beresolusi struktur internal tinggi dilengkapi fitur irisan penampang (Cross-Section), Exploded View, transparansi jaringan, dan label spasial 3D.',
                'Menyediakan pohon hierarki struktur internal (Parent–Child), kontrol kualitas provenansi ilmiah yang transparan, serta evaluasi mandiri melalui kuis interaktif.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-[#1976D2] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="medical-card lg:col-span-5 rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <UserCheck className="h-5 w-5 text-[#1976D2]" />
              <h2 className="text-lg sm:text-xl font-bold text-[#101C2C]">Informasi Pengembang</h2>
            </div>
            <div className="mt-4 space-y-2.5 rounded-xl bg-[#F4F7FA] p-4 text-xs sm:text-sm leading-relaxed text-[#586A80]">
              <p>
                <strong className="text-[#101C2C]">Nama Aplikasi:</strong> ANATOMY 3D – Explore The
                Human Body
              </p>
              <p>
                <strong className="text-[#101C2C]">Judul Penelitian:</strong> Media Pembelajaran
                Anatomi Tubuh Manusia Berbasis Website dengan Visualisasi 3D Interaktif
              </p>
              <p>
                <strong className="text-[#101C2C]">Sasaran Pengguna:</strong> Masyarakat umum,
                pelajar, dan pembelajar mandiri
              </p>
              <p>
                <strong className="text-[#101C2C]">Platform:</strong> Website Responsif (Desktop,
                Laptop, Tablet, Smartphone)
              </p>
            </div>
          </div>
        </section>

        {/* ==================== TECHNOLOGY STACK (BALANCED 4x2 GRID) ==================== */}
        <section className="medical-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-[#1976D2]" />
            <h2 className="text-lg font-bold text-[#101C2C] sm:text-xl">
              Teknologi yang Digunakan
            </h2>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {techStack.map((item, idx) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-200/75 bg-[#F4F7FA] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#E8F2FC] px-2 py-0.5 text-[10px] font-bold text-[#1976D2]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-[#101C2C]">{item.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#586A80]">{item.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== 3D MODEL SOURCES & SCIENTIFIC BIBLIOGRAPHY ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D Model Provenance */}
          <div className="medical-card lg:col-span-7 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-[#1976D2]" />
              <h2 className="text-lg font-bold text-[#101C2C] sm:text-xl">
                Sumber Model Anatomi 3D & Lisensi Aset
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#586A80]">
              Seluruh model anatomi tiga dimensi berformat <code>.glb</code> di dalam folder{' '}
              <code>public/models/</code> (Male Anatomy: 12 model sistem & {MALE_ORGANS.length} organ;
              Female Anatomy: 14 mode sistem & {FEMALE_ORGANS.length} organ pada{' '}
              <code>public/models/female/</code>) bersumber dari dataset anatomi ilmiah terbuka:{' '}
              <strong className="text-[#101C2C]">
                BodyParts3D (DBCLS, CC BY-SA 2.1 Japan)
              </strong>
              ,{' '}
              <strong className="text-[#101C2C]">
                NIH HuBMAP Human Reference Atlas / Visible Human Project (CC BY 4.0)
              </strong>
              , dan{' '}
              <strong className="text-[#101C2C]">Z-Anatomy Open Medical Atlas (CC BY-SA 4.0)</strong>
              . Tidak ada model organ yang digambar ulang secara generik oleh AI. Narasi edukatif
              belum menjalani peninjauan klinis formal oleh dokter spesialis anatomi sehingga murni
              ditujukan untuk pembelajaran ilmiah.
            </p>

            <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F7FA] text-[#101C2C]">
                    <th className="py-2.5 px-3.5 font-bold">Kategori Model</th>
                    <th className="py-2.5 px-3.5 font-bold">Berkas GLB</th>
                    <th className="py-2.5 px-3.5 font-bold">Lisensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[#586A80]">
                  {modelConfigs.map((cfg) => (
                    <tr key={cfg.id}>
                      <td className="py-2.5 px-3.5 font-semibold text-[#253448]">{cfg.label}</td>
                      <td className="py-2.5 px-3.5">
                        <code className="rounded bg-[#F4F7FA] px-1.5 py-0.5 text-[11px] text-[#1976D2]">
                          public{cfg.path}
                        </code>
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">{cfg.license}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bibliography */}
          <div className="medical-card lg:col-span-5 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <BookMarked className="h-5 w-5 text-[#1976D2]" />
                <h2 className="text-lg font-bold text-[#101C2C] sm:text-xl">
                  Daftar Pustaka & Referensi
                </h2>
              </div>
              <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#586A80]">
                {references.map((ref, i) => (
                  <li key={ref} className="flex items-start gap-2.5 rounded-xl bg-[#F4F7FA] p-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#E8F2FC] text-[10px] font-bold text-[#1976D2]">
                      {i + 1}
                    </span>
                    <span>{ref}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                to="/explorer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
              >
                <Box className="h-4 w-4" />
                <span>Buka 3D Explorer</span>
              </Link>
              <Link
                to="/materi"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FA] px-4 text-xs sm:text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2] transition-colors"
              >
                <span>Katalog Materi</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
