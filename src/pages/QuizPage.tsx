import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Keyboard,
  RotateCcw,
} from 'lucide-react';
import { MainLayout } from '../components/layout/MainLayout';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { ScrollablePillStrip } from '../components/ui/ScrollablePillStrip';
import { SystemBadge } from '../components/ui/SystemBadge';
import { SystemIcon } from '../components/ui/SystemIcon';
import { useToast } from '../components/ui/ToastContext';
import { useAnatomyModel } from '../context/AnatomyModelContext';
import {
  getQuizQuestions,
  getSystemsForModel,
  saveLatestQuizResult,
} from '../data/anatomyRepository';
import type { QuizSessionResult, SystemId } from '../types/anatomy';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const { activeModel } = useAnatomyModel();
  const systems = getSystemsForModel(activeModel);
  const allModelQuestions = useMemo(
    () => getQuizQuestions('all', activeModel),
    [activeModel]
  );

  const initialSys = (searchParams.get('system') as SystemId | 'all') || 'all';
  const [systemFilter, setSystemFilter] = useState<SystemId | 'all'>(initialSys);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [instantFeedback, setInstantFeedback] = useState(false);

  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);
  const [pendingFilterSwitch, setPendingFilterSwitch] = useState<SystemId | 'all' | null>(null);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const questions = useMemo(
    () => getQuizQuestions(systemFilter, activeModel),
    [systemFilter, activeModel]
  );
  const currentQuestion = questions[currentIdx] || questions[0];

  const prevModelRef = useRef(activeModel);
  useEffect(() => {
    if (prevModelRef.current !== activeModel) {
      prevModelRef.current = activeModel;
      setAnswers({});
      setCurrentIdx(0);
    }
    if (systemFilter !== 'all' && !systems.some((s) => s.id === systemFilter)) {
      setSystemFilter('all');
    }
  }, [activeModel, systemFilter, systems]);

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers]
  );

  const applyReset = (nextFilter: SystemId | 'all') => {
    setSystemFilter(nextFilter);
    setAnswers({});
    setCurrentIdx(0);
    const params = new URLSearchParams();
    if (nextFilter !== 'all') params.set('system', nextFilter);
    setSearchParams(params, { replace: true });
    notify('Kuis telah direset dan siap dikerjakan kembali', 'info');
  };

  const requestFilterChange = (nextFilter: SystemId | 'all') => {
    if (nextFilter === systemFilter) return;
    if (answeredCount > 0) {
      setPendingFilterSwitch(nextFilter);
      setConfirmRestartOpen(true);
    } else {
      applyReset(nextFilter);
    }
  };

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: optionIndex,
      }));
    },
    [currentQuestion]
  );

  // Keyboard accessibility shortcuts (A-D / 1-4 for options, Left/Right arrows for navigation)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmRestartOpen || confirmSubmitOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toUpperCase();
      if (key === '1' || key === 'A') handleSelectOption(0);
      else if (key === '2' || key === 'B') handleSelectOption(1);
      else if (key === '3' || key === 'C') handleSelectOption(2);
      else if (key === '4' || key === 'D') handleSelectOption(3);
      else if (e.key === 'ArrowLeft') setCurrentIdx((i) => Math.max(0, i - 1));
      else if (e.key === 'ArrowRight')
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmRestartOpen, confirmSubmitOpen, handleSelectOption, questions.length]);

  const finalizeQuiz = () => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    for (const q of questions) {
      const picked = answers[q.id];
      if (picked === undefined) {
        unanswered += 1;
      } else if (picked === q.correctIndex) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }

    const pct = Math.round((correct / Math.max(1, questions.length)) * 100);
    const result: QuizSessionResult = {
      completedAt: new Date().toISOString(),
      systemFilter,
      totalQuestions: questions.length,
      correctCount: correct,
      wrongCount: wrong + unanswered,
      unansweredCount: unanswered,
      scorePercentage: pct,
      answers,
      questionIds: questions.map((q) => q.id),
    };

    saveLatestQuizResult(result);
    notify(`Kuis selesai! Skor akhir Anda: ${pct}%`, 'success');
    navigate('/kuis/hasil', { state: { result } });
  };

  const handleSubmitAttempt = () => {
    if (answeredCount < questions.length) {
      setConfirmSubmitOpen(true);
    } else {
      finalizeQuiz();
    }
  };

  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const progressPct = Math.round((answeredCount / Math.max(1, questions.length)) * 100);

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Breadcrumb items={[{ label: 'Kuis Evaluasi Anatomi' }]} />

        {/* Header & Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">
              Evaluasi Interaktif
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[#101C2C] sm:text-3xl">
              Kuis Pemahaman Anatomi Tubuh Manusia
            </h1>
            <p className="mt-1.5 text-sm text-[#586A80]">
              Pilih jawaban yang paling tepat pada setiap soal, lalu tekan selesai untuk melihat
              skor penilaian otomatis beserta pembahasan lengkap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#253448] shadow-2xs">
              <input
                type="checkbox"
                checked={instantFeedback}
                onChange={(e) => setInstantFeedback(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1976D2]"
              />
              <span>Tampilkan Pembahasan Langsung</span>
            </label>

            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPendingFilterSwitch(systemFilter);
                  setConfirmRestartOpen(true);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#253448] hover:border-amber-400 hover:text-amber-700 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ulangi</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs — Auto-centers clicked/active tab */}
        <ScrollablePillStrip
          activeKey={systemFilter}
          showArrows
          wrapperClassName="mt-6"
          ariaLabel="Filter kategori sistem kuis"
          className="flex items-center gap-2 pb-1 px-0.5"
        >
          <button
            type="button"
            data-pill-active={systemFilter === 'all' ? 'true' : undefined}
            onClick={() => requestFilterChange('all')}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              systemFilter === 'all'
                ? 'bg-[#101C2C] text-white'
                : 'bg-white border border-slate-200 text-[#253448] hover:border-[#1976D2]'
            }`}
          >
            Semua {systems.length} Sistem ({allModelQuestions.length} Soal)
          </button>
          {systems.map((sys) => {
            const active = systemFilter === sys.id;
            return (
              <button
                key={sys.id}
                type="button"
                data-pill-active={active ? 'true' : undefined}
                onClick={() => requestFilterChange(sys.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1976D2] text-white'
                    : 'bg-white border border-slate-200 text-[#253448] hover:border-[#1976D2]'
                }`}
              >
                <SystemIcon iconName={sys.iconName} className="h-3.5 w-3.5" />
                <span>{sys.name}</span>
              </button>
            );
          })}
        </ScrollablePillStrip>

        {/* ==================== BALANCED QUIZ WORKSPACE ==================== */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Active Question Card */}
          <section className="medical-card lg:col-span-8 flex flex-col justify-between rounded-3xl p-6 sm:p-8">
            <div>
              {/* Top Question Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 items-center rounded-xl bg-[#101C2C] px-3 text-xs font-bold text-white">
                    Soal {currentIdx + 1} / {questions.length}
                  </span>
                  <SystemBadge
                    systemId={currentQuestion.system}
                    label={currentQuestion.systemName}
                    showIcon
                  />
                </div>
                <span className="text-xs font-semibold text-[#586A80]">
                  Terjawab: <strong className="text-[#101C2C]">{answeredCount}</strong> dari{' '}
                  {questions.length} soal
                </span>
              </div>

              {/* Question Text */}
              <h2 className="mt-6 text-base sm:text-lg font-bold leading-relaxed text-[#101C2C]">
                {currentQuestion.question}
              </h2>

              {/* Four Multiple-Choice Options */}
              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
                {currentQuestion.options.map((optText, idx) => {
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const showFeedback = instantFeedback && selectedOption !== undefined;

                  let cardStyle =
                    'border-slate-200 bg-[#F4F7FA]/75 text-[#253448] hover:border-[#1976D2]/60 hover:bg-white';
                  let badgeStyle = 'bg-white border border-slate-200 text-[#101C2C]';

                  if (showFeedback) {
                    if (isCorrect) {
                      cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                    } else if (isPicked && !isCorrect) {
                      cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                      badgeStyle = 'bg-rose-600 text-white border-rose-600';
                    }
                  } else if (isPicked) {
                    cardStyle =
                      'border-[#1976D2] bg-[#E8F2FC] text-[#101C2C] ring-2 ring-[#1976D2]/15';
                    badgeStyle = 'bg-[#1976D2] text-white border-[#1976D2]';
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left text-sm transition-all ${cardStyle}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="flex-1 font-medium leading-snug">{optText}</span>
                      {isPicked && !showFeedback && (
                        <CheckCircle2 className="h-5 w-5 text-[#1976D2] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Optional Instant Explanation */}
              {instantFeedback && selectedOption !== undefined && (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F4F7FA] p-4 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 font-bold text-[#101C2C]">
                    <HelpCircle className="h-4 w-4 text-[#1976D2]" />
                    <span>Pembahasan Anatomi</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#586A80]">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}
            </div>

            {/* Previous / Next / Finish Navigation */}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs sm:text-sm font-semibold text-[#253448] hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1976D2] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
                >
                  <span>Soal Berikutnya</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitAttempt}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Selesai & Nilai Kuis</span>
                </button>
              )}
            </div>
          </section>

          {/* Question Number Navigator & Instructions Sidebar (Balanced Height) */}
          <aside className="lg:col-span-4 flex flex-col gap-5">
            <div className="medical-card flex-1 rounded-3xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#101C2C]">
                    <span>Progres Pengerjaan</span>
                    <span className="text-[#1976D2]">{progressPct}%</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F7FA]">
                    <div
                      className="h-full rounded-full bg-[#1976D2] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101C2C]">
                    Indikator Nomor Soal
                  </h3>
                  <div className="mt-3 grid grid-cols-6 gap-2">
                    {questions.map((q, idx) => {
                      const isCurrent = idx === currentIdx;
                      const isAnswered = answers[q.id] !== undefined;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          aria-label={`Lompat ke soal nomor ${idx + 1}`}
                          className={`flex h-10 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                            isCurrent
                              ? 'bg-[#101C2C] text-white ring-2 ring-[#1976D2]'
                              : isAnswered
                              ? 'bg-[#E8F2FC] text-[#1976D2] border border-[#1976D2]/30'
                              : 'bg-[#F4F7FA] text-[#586A80] hover:bg-slate-200/70'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[#586A80]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#101C2C]" /> Aktif
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#E8F2FC] border border-[#1976D2]" />{' '}
                      Sudah Dijawab
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#F4F7FA] border border-slate-300" />{' '}
                      Belum Dijawab
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/75 bg-[#F4F7FA] p-4 text-xs text-[#586A80] space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#101C2C]">
                    <Keyboard className="h-3.5 w-3.5 text-[#1976D2]" />
                    <span>Pintasan Keyboard</span>
                  </div>
                  <p>
                    Tekan tombol <kbd className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#101C2C] border border-slate-200">A</kbd>–<kbd className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#101C2C] border border-slate-200">D</kbd> untuk memilih jawaban dan tombol panah <kbd className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#101C2C] border border-slate-200">←</kbd> <kbd className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#101C2C] border border-slate-200">→</kbd> untuk berpindah soal.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmitAttempt}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>Kumpulkan & Lihat Hasil</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      <ConfirmModal
        open={confirmRestartOpen}
        title="Ulangi Sesi Kuis?"
        description="Jawaban yang sudah Anda pilih pada sesi ini akan dihapus dan kuis akan dimulai kembali dari nomor pertama."
        confirmLabel="Ya, Ulangi Kuis"
        onConfirm={() => {
          setConfirmRestartOpen(false);
          applyReset(pendingFilterSwitch ?? systemFilter);
          setPendingFilterSwitch(null);
        }}
        onCancel={() => {
          setConfirmRestartOpen(false);
          setPendingFilterSwitch(null);
        }}
      />

      <ConfirmModal
        open={confirmSubmitOpen}
        title="Masih Ada Soal Belum Dijawab"
        description={`Anda baru menjawab ${answeredCount} dari ${questions.length} soal. Soal yang dikosongkan akan dihitung sebagai jawaban salah. Tetap selesaikan kuis?`}
        confirmLabel="Selesaikan & Lihat Nilai"
        onConfirm={() => {
          setConfirmSubmitOpen(false);
          finalizeQuiz();
        }}
        onCancel={() => setConfirmSubmitOpen(false)}
      />
    </MainLayout>
  );
}
