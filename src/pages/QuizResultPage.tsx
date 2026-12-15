import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { SystemBadge } from '../components/ui/SystemBadge';
import {
  FEMALE_QUIZ_QUESTIONS,
  MALE_QUIZ_QUESTIONS,
  getOrganById,
  getSystemById,
  loadLatestQuizResult,
} from '../data/anatomyRepository';
import type { QuizSessionResult } from '../types/anatomy';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [confirmRetakeOpen, setConfirmRetakeOpen] = useState(false);

  const stateResult = (location.state as { result?: QuizSessionResult } | null)?.result;
  const result = useMemo(() => stateResult || loadLatestQuizResult(), [stateResult]);

  if (!result) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F2FC] text-[#1976D2]">
            <ClipboardCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#101C2C]">Belum Ada Hasil Kuis</h1>
          <p className="mt-2 text-sm text-[#586A80]">
            Anda belum menyelesaikan sesi kuis anatomi. Silakan kerjakan kuis terlebih dahulu untuk
            melihat nilai dan pembahasan lengkap.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/kuis"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
            >
              <span>Mulai Kuis Anatomi</span>
            </Link>
            <Link
              to="/materi"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[#101C2C]"
            >
              <span>Pelajari Materi</span>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const combinedQuizPool = [...MALE_QUIZ_QUESTIONS, ...FEMALE_QUIZ_QUESTIONS];
  const sessionQuestions = combinedQuizPool.filter((q) => result.questionIds.includes(q.id));
  const isFemaleSession = result.questionIds.some((id) => id.startsWith('fq-'));
  const systemObj =
    result.systemFilter !== 'all'
      ? getSystemById(result.systemFilter, isFemaleSession ? 'female' : 'male')
      : undefined;

  const gradeBadge =
    result.scorePercentage >= 85
      ? { label: 'Sangat Baik', tone: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' }
      : result.scorePercentage >= 70
      ? { label: 'Baik', tone: 'bg-[#1976D2]/25 text-[#93C5FD] border-[#60A5FA]/30' }
      : result.scorePercentage >= 55
      ? { label: 'Cukup', tone: 'bg-amber-500/20 text-amber-300 border-amber-400/30' }
      : { label: 'Perlu Penguatan Materi', tone: 'bg-rose-500/20 text-rose-300 border-rose-400/30' };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (result.scorePercentage / 100) * circumference;

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-10">
        <Breadcrumb
          items={[
            { label: 'Kuis Evaluasi Anatomi', to: '/kuis' },
            { label: 'Hasil & Pembahasan' },
          ]}
        />

        {/* ==================== SCORE SUMMARY HERO CARD ==================== */}
        <section className="relative overflow-hidden rounded-3xl bg-[#101C2C] p-6 sm:p-10 text-white shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-medical-grid opacity-25"
          />
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${gradeBadge.tone}`}
              >
                <Award className="h-4 w-4" />
                <span>Predikat Evaluasi: {gradeBadge.label}</span>
              </div>

              <h1 className="mt-3.5 text-2xl font-bold sm:text-3xl lg:text-4xl">
                Hasil Evaluasi Kuis Anatomi
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300">
                Cakupan Materi:{' '}
                <strong className="text-white">
                  {systemObj
                    ? systemObj.name
                    : isFemaleSession
                      ? 'Seluruh 13 Sistem Female Anatomy'
                      : 'Seluruh 11 Sistem Male Anatomy'}
                </strong>
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmRetakeOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-sm font-semibold text-white hover:bg-[#1E88E5] transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Ulangi Kuis</span>
                </button>
                <Link
                  to={systemObj ? `/sistem/${systemObj.slug}` : '/materi'}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/6 px-5 text-sm font-semibold text-white hover:bg-white/12 transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-[#60A5FA]" />
                  <span>Kembali ke Materi</span>
                </Link>
              </div>
            </div>

            {/* Radial Gauge + 3 Score Breakdown Cards */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-center gap-5 rounded-2xl border border-white/15 bg-white/5 p-5">
              {/* Circular Score Ring */}
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 124 124">
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-['Poppins'] text-2xl font-extrabold text-white">
                    {result.scorePercentage}%
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-300">Nilai</span>
                </div>
              </div>

              <div className="grid w-full grid-cols-3 sm:grid-cols-1 gap-2.5 flex-1">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-xs text-slate-300">Benar</span>
                  <span className="font-['Poppins'] text-base font-bold text-emerald-400">
                    {result.correctCount}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-xs text-slate-300">Salah</span>
                  <span className="font-['Poppins'] text-base font-bold text-rose-400">
                    {result.wrongCount}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-xs text-slate-300">Total Soal</span>
                  <span className="font-['Poppins'] text-base font-bold text-white">
                    {result.totalQuestions}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== DETAILED ANSWER EXPLANATIONS ==================== */}
        <section className="space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
              Ulasan Evaluasi
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#101C2C] sm:text-2xl">
              Pembahasan Lengkap Setiap Soal
            </h2>
          </div>

          <div className="space-y-4">
            {sessionQuestions.map((q, idx) => {
              const userChoice = result.answers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              const relatedOrgan = q.relatedOrganId ? getOrganById(q.relatedOrganId) : undefined;

              return (
                <article key={q.id} className="medical-card rounded-2xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#101C2C] px-2.5 py-1 text-xs font-bold text-white">
                        No. {idx + 1}
                      </span>
                      <SystemBadge systemId={q.system} label={q.systemName} />
                    </div>

                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Jawaban Benar</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        <span>{userChoice === undefined ? 'Tidak Dijawab' : 'Jawaban Salah'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3.5 text-sm sm:text-base font-bold text-[#101C2C]">
                    {q.question}
                  </h3>

                  {/* Options Breakdown */}
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isKey = optIdx === q.correctIndex;
                      const isUserPicked = optIdx === userChoice;

                      let cls = 'border-slate-200 bg-[#F4F7FA]/60 text-[#586A80]';
                      if (isKey) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (isUserPicked && !isKey) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-950';
                      }

                      return (
                        <div
                          key={`${q.id}-res-${optIdx}`}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${cls}`}
                        >
                          <span className="font-bold">{OPTION_LETTERS[optIdx]}.</span>
                          <span className="flex-1">{opt}</span>
                          {isKey && (
                            <span className="rounded bg-emerald-600/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                              Kunci
                            </span>
                          )}
                          {isUserPicked && !isKey && (
                            <span className="rounded bg-rose-600/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-800">
                              Pilihan Anda
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Scientific Explanation + Separated Action Buttons */}
                  <div className="mt-4 rounded-xl border border-slate-200/75 bg-[#F4F7FA] p-4 text-xs sm:text-sm leading-relaxed text-[#253448]">
                    <p>
                      <strong className="text-[#101C2C]">Pembahasan:</strong> {q.explanation}
                    </p>
                    {relatedOrgan && (
                      <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/explorer?system=${relatedOrgan.system}&organ=${relatedOrgan.id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1976D2] px-3 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
                        >
                          <Box className="h-3.5 w-3.5" />
                          <span>Amati {relatedOrgan.name} dalam 3D</span>
                        </Link>
                        <Link
                          to={`/organ/${relatedOrgan.id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#101C2C] hover:border-[#1976D2] hover:text-[#1976D2] transition-colors"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Detail Organ: {relatedOrgan.name}</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={confirmRetakeOpen}
        title="Mulai Ulang Kuis?"
        description="Anda akan kembali ke halaman pengerjaan kuis untuk mencoba sesi evaluasi baru."
        confirmLabel="Ya, Mulai Ulang"
        onConfirm={() => {
          setConfirmRetakeOpen(false);
          navigate(
            result.systemFilter !== 'all' ? `/kuis?system=${result.systemFilter}` : '/kuis'
          );
        }}
        onCancel={() => setConfirmRetakeOpen(false)}
      />
    </MainLayout>
  );
}
