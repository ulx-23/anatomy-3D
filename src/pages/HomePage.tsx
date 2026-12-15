import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  ClipboardCheck,
  Info,
  Layers,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { AnatomyModelSelectorCards } from '../components/anatomy/AnatomyModelSelectorCards';
import { SystemBadge } from '../components/ui/SystemBadge';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  FEMALE_ORGANS,
  MALE_ORGANS,
  getOrgansBySystem,
  getOrgansForModel,
  getPopularOrgans,
  getQuizQuestions,
  getSystemsForModel,
  loadLatestQuizResult,
} from '../data/anatomyRepository';

export function HomePage() {
  const navigate = useNavigate();
  const { activeModel } = useAnatomyModel();
  const [quickQuery, setQuickQuery] = useState('');
  const systems = getSystemsForModel(activeModel);
  const organs = getOrgansForModel(activeModel);
  const popularOrgans = getPopularOrgans(activeModel);
  const quizQuestions = getQuizQuestions('all', activeModel);
  const latestQuiz = loadLatestQuizResult();

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/pencarian?q=${encodeURIComponent(q)}` : '/pencarian');
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-12">
        {/* ==================== GREETING & EXPLORATION BANNER ==================== */}
        <section className="relative overflow-hidden rounded-3xl bg-[#101C2C] text-white shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-medical-grid opacity-25"
          />
          <div className="relative grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#60A5FA]/30 bg-[#1976D2]/20 px-3.5 py-1 text-xs font-semibold text-[#93C5FD]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Selamat Datang di Pusat Pembelajaran Anatomy 3D</span>
              </div>
              <h1 className="mt-3.5 text-2xl font-bold sm:text-3xl lg:text-4xl leading-tight">
                Eksplorasi Struktur & Fungsi Tubuh Manusia dalam Visualisasi 3D
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
                Pilih salah satu dari {systems.length} sistem anatomi{' '}
                <strong>{activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'}</strong> di
                bawah, cari organ maupun sub-struktur internal secara spesifik, atau masuk ke ruang
                kerja 3D untuk mengamati tubuh utuh serta studio organ individual beresolusi tinggi.
              </p>

              {/* Quick Search Form */}
              <form onSubmit={handleQuickSearch} className="mt-6 flex max-w-xl gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Cari organ (misal: Jantung, Cerebrum, Femur, Paru-paru)..."
                    className="h-12 w-full rounded-xl border border-white/15 bg-white/10 pr-4 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-[#60A5FA] focus:bg-white/15 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="shrink-0 h-12 rounded-xl bg-[#1976D2] px-5 text-sm font-semibold text-white hover:bg-[#1E88E5] transition-colors"
                >
                  Cari
                </button>
              </form>
            </div>

            {/* 3D Exploration Shortcuts Card — All 6 Systems Cleanly Fitted */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/6 p-5 backdrop-blur-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                    Pintasan Eksplorasi 3D
                  </span>
                  <Box className="h-4 w-4 text-[#60A5FA]" />
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-white">Buka Anatomy 3D Explorer</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Akses langsung tampilan tubuh manusia utuh atau lompat ke model 3D sistem organ:
                </p>

                <Link
                  to="/explorer"
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E88E5] transition-colors"
                >
                  <Layers className="h-4 w-4 shrink-0" />
                  <span>Tubuh Utuh ({organs.length} Struktur 3D)</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>

                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                  {systems.map((sys) => (
                    <Link
                      key={sys.id}
                      to={`/explorer?system=${sys.id}`}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/12 hover:text-white transition-colors"
                    >
                      <SystemIcon
                        iconName={sys.iconName}
                        className="h-3.5 w-3.5 text-[#60A5FA] shrink-0"
                      />
                      <span className="truncate">{sys.name.replace('Sistem ', '')}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== MODEL SELECTION CARDS ==================== */}
        <section>
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Pemilihan Model Anatomi 3D
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#101C2C] sm:text-2xl">
                Pilih Spesimen Aktif: Male Anatomy atau Female Anatomy
              </h2>
            </div>
          </div>
          <AnatomyModelSelectorCards
            maleCount={MALE_ORGANS.length}
            femaleCount={FEMALE_ORGANS.length}
          />
        </section>

        {/* ==================== SIX ORGAN SYSTEM CATEGORIES ==================== */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Kategori Utama
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#101C2C] sm:text-2xl">
                {systems.length} Sistem Anatomi Tubuh ({activeModel === 'female' ? 'Female Anatomy' : 'Male Anatomy'})
              </h2>
            </div>
            <Link
              to="/materi"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1976D2] hover:underline"
            >
              <span>Buka Katalog Materi Lengkap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {systems.map((sys, idx) => {
              const sysOrgans = getOrgansBySystem(sys.id, activeModel);
              return (
                <div
                  key={sys.id}
                  className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F2FC] text-[#1976D2]">
                        <SystemIcon iconName={sys.iconName} className="h-5 w-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-slate-200 bg-[#F4F7FA] px-3 py-1 text-xs font-semibold text-[#253448]">
                          {sysOrgans.length} Organ
                        </span>
                        <span className="font-['Poppins'] text-xs font-bold text-slate-300">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 text-base sm:text-lg font-bold text-[#101C2C]">
                      {sys.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#586A80]">
                      {sys.englishName} • <span className="italic">{sys.latinName}</span>
                    </p>
                    <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#586A80]">
                      {sys.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2 pt-4 border-t border-slate-100">
                    <Link
                      to={`/sistem/${sys.slug}`}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2] transition-colors"
                    >
                      Pelajari Sistem
                    </Link>
                    <Link
                      to={`/explorer?system=${sys.id}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1976D2] px-3 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Lihat 3D</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==================== POPULAR ORGAN MATERIALS (BALANCED 4x2 GRID) ==================== */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
                Rekomendasi Belajar
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#101C2C] sm:text-2xl">
                Materi Organ Populer
              </h2>
            </div>
            <Link
              to="/pencarian"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1976D2] hover:underline"
            >
              <span>Jelajahi Semua {organs.length} Organ</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularOrgans.slice(0, 8).map((organ) => (
              <div
                key={organ.id}
                className="medical-card medical-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <SystemBadge systemId={organ.system} label={organ.systemName} />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-[#101C2C] leading-snug">
                    {organ.name}
                  </h3>
                  <p className="mt-0.5 text-xs italic text-[#586A80] truncate">
                    {organ.scientificName}
                  </p>

                  <div className="mt-3 flex items-start gap-1.5 rounded-lg bg-[#F4F7FA] px-2.5 py-2 text-[11px] text-[#586A80]">
                    <MapPin className="h-3.5 w-3.5 text-[#1976D2] shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{organ.location}</span>
                  </div>

                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#586A80]">
                    {organ.function}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-3.5 border-t border-slate-100">
                  <Link
                    to={`/organ/${organ.id}`}
                    className="flex-1 inline-flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                  >
                    Detail Organ
                  </Link>
                  <Link
                    to={
                      organ.inFullBody === false
                        ? `/explorer?organ=${organ.id}&view=isolated`
                        : `/explorer?system=${organ.system}&organ=${organ.id}`
                    }
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#1976D2] px-3 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                    title={`Sorot ${organ.name} pada 3D Explorer`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== QUIZ ACCESS & BRIEF APP INFO ==================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quiz Access Card */}
          <div className="medical-card lg:col-span-7 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#E8F2FC] px-3 py-1.5 text-xs font-semibold text-[#1976D2]">
                <ClipboardCheck className="h-4 w-4" />
                <span>Evaluasi Pembelajaran</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#101C2C] sm:text-2xl">
                Uji Pemahaman Anda dengan Kuis Anatomi Interaktif
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#586A80]">
                Tersedia {quizQuestions.length} soal pilihan ganda terkurasi yang mencakup seluruh{' '}
                {systems.length} sistem anatomi manusia, lengkap dengan penilaian otomatis
                dan pembahasan ilmiah pada akhir sesi.
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                  <p className="font-['Poppins'] text-base font-bold text-[#101C2C]">
                    {quizQuestions.length} Soal
                  </p>
                  <p className="text-[11px] text-[#586A80]">Pilihan Ganda</p>
                </div>
                <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                  <p className="font-['Poppins'] text-base font-bold text-[#101C2C]">
                    {systems.length} Sistem
                  </p>
                  <p className="text-[11px] text-[#586A80]">Filter Kategori</p>
                </div>
                <div className="rounded-xl bg-[#F4F7FA] px-3 py-2.5">
                  <p className="font-['Poppins'] text-base font-bold text-[#1976D2]">100%</p>
                  <p className="text-[11px] text-[#586A80]">Pembahasan Ilmiah</p>
                </div>
              </div>

              {latestQuiz && (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-[#1976D2]/25 bg-[#E8F2FC]/55 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-5 w-5 text-[#1976D2] shrink-0" />
                    <div>
                      <p className="font-semibold text-[#101C2C]">
                        Skor Terakhir Anda: {latestQuiz.scorePercentage}% ({latestQuiz.correctCount}/
                        {latestQuiz.totalQuestions} benar)
                      </p>
                      <p className="text-[#586A80]">Klik hasil untuk meninjau kembali pembahasan</p>
                    </div>
                  </div>
                  <Link
                    to="/kuis/hasil"
                    className="shrink-0 rounded-lg bg-white px-3 py-1.5 font-semibold text-[#1976D2] border border-[#1976D2]/25 hover:bg-[#1976D2] hover:text-white transition-colors"
                  >
                    Lihat Hasil
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
              <Link
                to="/kuis"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
              >
                <span>Mulai Kuis Sekarang</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/materi"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FA] px-5 text-sm font-semibold text-[#253448] hover:border-[#1976D2] hover:bg-white hover:text-[#1976D2] transition-colors"
              >
                <BookOpen className="h-4 w-4" />
                <span>Tinjau Materi Dulu</span>
              </Link>
            </div>
          </div>

          {/* Brief Application Info Card */}
          <div className="medical-card lg:col-span-5 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#F4F7FA] border border-slate-200/80 px-3 py-1.5 text-xs font-semibold text-[#101C2C]">
                <Info className="h-4 w-4 text-[#1976D2]" />
                <span>Profil Penelitian & Dataset</span>
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#101C2C] sm:text-xl">
                ANATOMY 3D – Explore The Human Body
              </h2>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#586A80]">
                Dikembangkan sebagai media pembelajaran anatomi tubuh manusia berbasis website
                dengan visualisasi 3D interaktif. Seluruh geometri organ bersumber dari basis data
                anatomi ilmiah <strong className="text-[#101C2C]">BodyParts3D (DBCLS)</strong>,{' '}
                <strong className="text-[#101C2C]">NIH HuBMAP Reference Atlas</strong>, dan{' '}
                <strong className="text-[#101C2C]">Z-Anatomy</strong>.
              </p>

              <div className="mt-4 space-y-2 rounded-xl bg-[#F4F7FA] p-3.5 text-xs text-[#586A80]">
                <div className="flex items-center justify-between">
                  <span>Lisensi Model 3D</span>
                  <strong className="text-[#101C2C]">CC BY-SA 2.1 Japan</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Format Geometri</span>
                  <strong className="text-[#101C2C]">GLB / GLTF 2.0</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sasaran Pengguna</span>
                  <strong className="text-[#101C2C]">Masyarakat Umum</strong>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <Link
                to="/tentang"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1976D2] hover:underline"
              >
                <span>Pelajari Profil Penelitian, Lisensi & Referensi</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
