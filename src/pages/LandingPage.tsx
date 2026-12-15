import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Eye,
  Layers,
  MousePointerClick,
  Rotate3d,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { AnatomyModelSelectorCards } from '../components/anatomy/AnatomyModelSelectorCards';
import { EmbeddedAnatomyViewer } from '../components/three/EmbeddedAnatomyViewer';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_ORGANS,
  MALE_ORGANS,
  getModelConfig,
  getOrgansBySystem,
  getOrgansForModel,
  getSystemsForModel,
} from '../data/anatomyRepository';
import type { AnatomyOrgan } from '../types/anatomy';

export function LandingPage() {
  const { activeModel } = useAnatomyModel();
  const [previewOrgan, setPreviewOrgan] = useState<AnatomyOrgan | null>(null);

  useEffect(() => {
    setPreviewOrgan(null);
  }, [activeModel]);

  const systems = getSystemsForModel(activeModel);
  const organs = getOrgansForModel(activeModel);
  const fullBodyConfig = getModelConfig('full-body', activeModel);

  const features = [
    {
      code: '01',
      icon: Rotate3d,
      title: 'Visualisasi 3D Realistis 360°',
      tag: 'WebGL 2.0 Real-Time',
      description:
        'Putar objek anatomi ke segala arah, perbesar detail struktur, dan amati tubuh manusia dari sudut depan, belakang, kiri, maupun kanan secara langsung.',
    },
    {
      code: '02',
      icon: MousePointerClick,
      title: 'Pemilihan & Highlight Organ Presisi',
      tag: 'Three.js Raycasting',
      description:
        'Klik atau sentuh bagian organ langsung pada model 3D untuk menyalakan highlight medis dan membaca penjelasan fungsi serta letak anatomisnya.',
    },
    {
      code: '03',
      icon: Eye,
      title: 'Kontrol Visibilitas & Isolasi Lapisan',
      tag: 'Multi-Layer Inspection',
      description:
        'Sembunyikan lapisan otot atau rangka penghalang, aktifkan mode tembus pandang lapisan luar, atau isolasi satu organ spesifik untuk pengamatan mendalam.',
    },
    {
      code: '04',
      icon: BookOpen,
      title: `Materi ${systems.length} Sistem & Studio Organ`,
      tag: 'Terminologia Anatomica',
      description:
        `Mencakup ${systems.length} sistem anatomi tubuh utuh serta ${organs.length} Studio Organ Individual bilateral (kanan & kiri) pada model ${activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'} lengkap dengan pohon hierarki internal.`,
    },
    {
      code: '05',
      icon: Search,
      title: 'Pencarian Cepat Multi-Istilah',
      tag: 'ID • EN • Latin Index',
      description:
        'Temukan organ berdasarkan nama Indonesia, istilah bahasa Inggris, nomenklatur ilmiah Latin, maupun kategori sistem organ lalu buka langsung dalam 3D.',
    },
    {
      code: '06',
      icon: ClipboardCheck,
      title: 'Kuis Evaluasi & Pembahasan Lengkap',
      tag: 'Penilaian Otomatis',
      description:
        'Uji pemahaman struktur dan fungsi tubuh manusia melalui soal pilihan ganda interaktif dengan penilaian otomatis serta pembahasan ilmiah setiap nomor.',
    },
  ];

  return (
    <MainLayout>
      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden bg-[#101C2C] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-medical-grid opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 72% 40%, rgba(25, 118, 210, 0.25) 0%, transparent 56%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#60A5FA]/35 bg-[#1976D2]/18 px-3.5 py-1.5 text-xs font-semibold text-[#93C5FD]">
                <Layers className="h-3.5 w-3.5" />
                <span>Platform Edukasi Anatomi 3D Interaktif</span>
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.85rem] leading-[1.14]">
                Kenali Tubuh Manusia Lebih Dekat
              </h1>

              <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300">
                <strong className="font-semibold text-white">
                  ANATOMY 3D – Explore The Human Body
                </strong>{' '}
                menghadirkan pengalaman belajar struktur anatomi manusia secara langsung melalui
                model tiga dimensi realistis berbasis dataset ilmiah dengan dua spesimen lengkap:{' '}
                <strong className="text-white">Male Anatomy</strong> &{' '}
                <strong className="text-white">Female Anatomy</strong>. Eksplorasi{' '}
                {systems.length} sistem anatomi manusia, bedah struktur internal organ secara
                individual, dan uji pemahaman Anda secara mandiri.
              </p>

              {/* Primary Action Buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/beranda"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#1976D2] px-6 text-sm font-semibold text-white shadow-lg shadow-[#1976D2]/25 hover:bg-[#1E88E5] transition-colors"
                >
                  <Compass className="h-4 w-4" />
                  <span>Mulai Belajar</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/explorer"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-white/6 px-6 text-sm font-semibold text-white hover:bg-white/12 transition-colors"
                >
                  <Box className="h-4 w-4 text-[#60A5FA]" />
                  <span>Jelajahi Anatomi 3D</span>
                </Link>
              </div>

              {/* Structured Medical Telemetry Strip */}
              <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                <div className="rounded-xl border border-white/10 bg-white/4 px-3.5 py-3">
                  <p className="font-['Poppins'] text-xl sm:text-2xl font-bold text-white">
                    {systems.length}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300">Sistem Anatomi</p>
                </div>
                <div className="rounded-xl border border-[#60A5FA]/25 bg-[#1976D2]/15 px-3.5 py-3">
                  <p className="font-['Poppins'] text-xl sm:text-2xl font-bold text-[#60A5FA]">
                    {organs.length}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-200">Struktur Organ 3D</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/4 px-3.5 py-3">
                  <p className="font-['Poppins'] text-xl sm:text-2xl font-bold text-white">360°</p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300">Interaksi Real-Time</p>
                </div>
              </div>
            </div>

            {/* Hero Real 3D Model Interactive Stage */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/15 bg-white/5 p-2.5 shadow-2xl backdrop-blur-xs">
                <EmbeddedAnatomyViewer
                  modelPath={fullBodyConfig.path}
                  expectedFileName={fullBodyConfig.expectedFileName}
                  cameraDistance={fullBodyConfig.cameraDistance}
                  verticalOffset={-0.05}
                  autoRotate
                  defaultXray={activeModel === 'male'}
                  skinOpacity={activeModel === 'female' ? 0.34 : undefined}
                  showXrayToggle
                  selectedOrganId={previewOrgan?.id ?? null}
                  onSelectOrgan={setPreviewOrgan}
                  heightClassName="h-[430px] sm:h-[490px]"
                  caption="Putar 360° • Klik organ pada model untuk inspeksi"
                />

                {/* Live Interactive Feedback Strip below Hero 3D Viewer */}
                <div className="mt-2.5 flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#0B1420] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  {previewOrgan ? (
                    <>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#60A5FA]">
                          Organ Terdeteksi: {previewOrgan.name}
                        </p>
                        <p className="truncate text-xs text-slate-300">
                          <span className="italic">{previewOrgan.scientificName}</span> •{' '}
                          {previewOrgan.systemName}
                        </p>
                      </div>
                      <Link
                        to={`/explorer?system=${previewOrgan.system}&organ=${previewOrgan.id}`}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#1976D2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E88E5] transition-colors"
                      >
                        <span>Buka di Explorer</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                        <span>
                          Spesimen Aktif:{' '}
                          <strong className="text-white">
                            {activeModel === 'female'
                              ? 'Female Anatomy (NIH Visible Human Female)'
                              : 'Male Anatomy (BodyParts3D Atlas)'}
                          </strong>
                        </span>
                      </div>
                      <Link
                        to="/explorer"
                        className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
                      >
                        <span>Workstation Penuh</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== DUAL ANATOMY MODEL SELECTION SECTION ==================== */}
      <section className="border-b border-slate-200/80 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Pemilihan Jenis Anatomi Manusia
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#101C2C] sm:text-3xl">
                Dua Model Anatomi 3D Lengkap & Terpisah
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#586A80]">
                Pilih antara <strong>Male Anatomy</strong> dan <strong>Female Anatomy</strong>.
                Seluruh filter sistem, pencarian organ, label 3D, kuis, dan navigasi otomatis
                menyesuaikan model yang aktif tanpa menghapus data sebelumnya.
              </p>
            </div>
          </div>
          <AnatomyModelSelectorCards
            maleCount={MALE_ORGANS.length}
            femaleCount={FEMALE_ORGANS.length}
          />
        </div>
      </section>

      {/* ==================== FEATURE INTRODUCTION ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
              Arsitektur Pembelajaran
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#101C2C] sm:text-3xl">
              Teknologi Visualisasi Medis untuk Masyarakat Umum
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#586A80]">
              Dirancang agar pembelajaran anatomi tidak lagi terbatas pada ilustrasi dua dimensi
              yang statis, melainkan melalui pengamatan spasial yang akurat di berbagai perangkat.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#586A80]">
            <ShieldCheck className="h-4 w-4 text-[#1976D2]" />
            <span>Materi Terkurasi Buku Ajar Anatomi Standar</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ code, icon: Icon, title, tag, description }) => (
            <div
              key={code}
              className="medical-card medical-card-hover relative overflow-hidden rounded-2xl p-6"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1976D2] to-[#60A5FA]/40" />
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F2FC] text-[#1976D2]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#F4F7FA] px-2.5 py-1 text-[11px] font-semibold text-[#586A80]">
                    {tag}
                  </span>
                  <span className="font-['Poppins'] text-xs font-bold text-slate-300">{code}</span>
                </div>
              </div>

              <h3 className="mt-5 text-base font-bold text-[#101C2C]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#586A80]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== PREVIEW 6 ORGAN SYSTEMS ==================== */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Cakupan Materi Utama
              </span>
              <h2 className="mt-2 text-2xl font-bold text-[#101C2C] sm:text-3xl">
                {systems.length} Sistem Anatomi Tubuh Manusia ({activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'})
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#586A80]">
                Setiap sistem dilengkapi penjelasan terstruktur, daftar organ penyusun, hubungan
                kerja sama antarorgan, serta model 3D interaktifnya masing-masing.
              </p>
            </div>

            <Link
              to="/materi"
              className="inline-flex h-11 items-center gap-2 self-start rounded-xl border border-slate-200 bg-[#F4F7FA] px-4 text-sm font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
            >
              <span>Katalog Materi Lengkap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {systems.map((sys, idx) => {
              const sysOrgans = getOrgansBySystem(sys.id, activeModel);
              return (
                <article
                  key={sys.id}
                  className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F2FC] text-[#1976D2]">
                          <SystemIcon iconName={sys.iconName} className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#586A80]">
                            Sistem {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-[#101C2C] leading-snug">
                            {sys.name}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-slate-200 bg-[#F4F7FA] px-2.5 py-1 text-[11px] font-semibold text-[#253448]">
                        {sysOrgans.length} Organ 3D
                      </span>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#F4F7FA] px-2.5 py-1 text-xs text-[#586A80]">
                      <span>{sys.englishName}</span>
                      <span>•</span>
                      <span className="italic font-medium text-[#253448]">{sys.latinName}</span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#586A80]">
                      {sys.shortDescription}
                    </p>

                    <div className="mt-4 rounded-xl border border-slate-100 bg-[#F4F7FA]/70 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#586A80] mb-2">
                        Contoh Struktur Utama
                      </p>
                      <ul className="space-y-1.5">
                        {sysOrgans.slice(0, 3).map((org) => (
                          <li
                            key={org.id}
                            className="flex items-center gap-2 text-xs font-medium text-[#253448]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#1976D2] shrink-0" />
                            <span className="truncate">{org.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-100">
                    <Link
                      to={`/sistem/${sys.slug}`}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                    >
                      Pelajari Materi
                    </Link>
                    <Link
                      to={`/explorer?system=${sys.id}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1976D2] px-3 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Eksplorasi 3D</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== LEARNING WORKFLOW & CTA BANNER ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#101C2C] p-6 text-white sm:p-10 lg:p-12 shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-medical-grid opacity-25"
          />
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                Alur Belajar Mandiri
              </span>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Mulai Eksplorasi Anatomi Tubuh Manusia Sekarang
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300">
                Pelajari konsep dasar tiap sistem organ, amati bentuk tiga dimensinya di
                workstation interaktif, lalu ukur pemahaman Anda melalui kuis evaluasi.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  ['01', 'Pelajari Sistem', `Baca struktur & fungsi ${systems.length} sistem organ`],
                  ['02', 'Bedah & Studio 3D', `Inspeksi internal ${organs.length} organ 3D`],
                  ['03', 'Evaluasi Kuis', 'Kerjakan soal & tinjau pembahasan'],
                ].map(([step, title, sub]) => (
                  <div
                    key={step}
                    className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3"
                  >
                    <span className="text-[11px] font-bold text-[#60A5FA]">LANGKAH {step}</span>
                    <p className="mt-0.5 text-xs font-semibold text-white">{title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-300">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <Link
                to="/beranda"
                className="inline-flex h-12 w-full lg:max-w-xs items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-6 text-sm font-semibold text-white hover:bg-[#1E88E5] transition-colors"
              >
                <span>Buka Beranda Belajar</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/kuis"
                className="inline-flex h-12 w-full lg:max-w-xs items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/6 px-6 text-sm font-semibold text-white hover:bg-white/12 transition-colors"
              >
                <ClipboardCheck className="h-4 w-4 text-[#60A5FA]" />
                <span>Coba Kuis Evaluasi Anatomi</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
