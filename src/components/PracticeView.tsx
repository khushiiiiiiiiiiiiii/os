import { useEffect, useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { QUESTION_BANK } from '../data/questions';
import { SYLLABUS_MODULES } from '../data/syllabus';
import { Difficulty, PracticeTab, QuestionItem, QuestionType, UserProgress } from '../types';
import { MediaImage } from './MediaImage';

interface PracticeViewProps {
  tab: PracticeTab;
  onChangeTab: (t: PracticeTab) => void;
  progress: UserProgress;
  onRecordAttempt: (questionId: string, moduleId: string, isCorrect: boolean, timeSeconds: number) => void;
  onToggleMarkQuestion: (questionId: string) => void;
  onOpenLesson: (lessonId: string) => void;
}

export function PracticeView({
  tab,
  onChangeTab,
  progress,
  onRecordAttempt,
  onToggleMarkQuestion,
  onOpenLesson,
}: PracticeViewProps) {
  const [moduleFilter, setModuleFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [timedMode, setTimedMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number[]>>({});
  const [natInputs, setNatInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, { isCorrect: boolean }>>({});

  useEffect(() => {
    if (!timedMode) return;
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(id);
  }, [timedMode]);

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (tab === 'pyq' && q.sourceKind !== 'pyq-reconstruction') return false;
      if (moduleFilter !== 'all' && q.moduleId !== moduleFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false;
      return true;
    });
  }, [tab, moduleFilter, typeFilter, diffFilter]);

  const toggleOption = (q: QuestionItem, idx: number) => {
    if (submitted[q.id]) return;
    setSelectedOptions((prev) => {
      const cur = prev[q.id] || [];
      if (q.type === 'MCQ') return { ...prev, [q.id]: [idx] };
      return {
        ...prev,
        [q.id]: cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx],
      };
    });
  };

  const checkAnswer = (q: QuestionItem) => {
    let isCorrect = false;
    if (q.type === 'NAT') {
      const userVal = parseFloat((natInputs[q.id] || '').trim());
      const ansVal = parseFloat(q.correctAnswer);
      isCorrect = !Number.isNaN(userVal) && Math.abs(userVal - ansVal) <= 0.05;
    } else {
      const chosen = [...(selectedOptions[q.id] || [])].sort();
      const target = [...(q.correctIndices || [])].sort();
      isCorrect = chosen.length === target.length && chosen.every((v, i) => v === target[i]);
    }
    setSubmitted((prev) => ({ ...prev, [q.id]: { isCorrect } }));
    onRecordAttempt(q.id, q.moduleId, isCorrect, Math.max(5, timedMode ? Math.min(elapsed, 300) : 35));
    setElapsed(0);
  };

  // Analytics computed from real progress attempts
  const totalAttempts = progress.quizAttempts.length;
  const correctAttempts = progress.quizAttempts.filter((a) => a.isCorrect).length;
  const overallAcc = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
  const avgSpeed =
    totalAttempts > 0
      ? Math.round(
          progress.quizAttempts.reduce((s, a) => s + a.timeSeconds, 0) / totalAttempts,
        )
      : 0;

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[160px] flex items-end">
        <MediaImage
          src={ASSETS.hollowPurple}
          alt="Hollow Purple Practice Arena"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTitle="Practice & PYQ Arena"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050713]/92 via-[#050713]/72 to-[#050713]/35" />
        <div className="relative z-10 p-6 sm:p-8 flex flex-wrap items-end justify-between gap-4 w-full">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-violet-300">
              Practice, PYQ Reconstructions & Performance Analytics
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Sharpen your GATE problem-solving instincts
            </h2>
          </div>
          <div className="flex p-1 rounded-xl bg-black/50 backdrop-blur-sm border border-white/15">
            {([
              ['quiz', 'Practice Center'],
              ['pyq', 'PYQ Patterns'],
              ['analytics', 'Analytics'],
            ] as [PracticeTab, string][]).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => onChangeTab(k)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  tab === k ? 'bg-sky-400 text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'analytics' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Total Attempts', String(totalAttempts)],
              ['Correct Answers', String(correctAttempts)],
              ['Overall Accuracy', totalAttempts > 0 ? `${overallAcc}%` : '—'],
              ['Avg Solve Speed', totalAttempts > 0 ? `${avgSpeed}s` : '—'],
            ].map(([label, val]) => (
              <div key={label} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]">
                <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Module-Wise Accuracy Breakdown
            </h3>
            <div className="space-y-3">
              {SYLLABUS_MODULES.map((m) => {
                const modAttempts = progress.quizAttempts.filter((a) => a.moduleId === m.id);
                const modCorrect = modAttempts.filter((a) => a.isCorrect).length;
                const pct = modAttempts.length > 0 ? Math.round((modCorrect / modAttempts.length) * 100) : 0;
                return (
                  <div key={m.id} className="flex flex-wrap items-center gap-4">
                    <span className="w-52 text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {m.number}. {m.shortTitle}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden min-w-[120px]">
                      <div
                        className={`h-full transition-all ${
                          modAttempts.length === 0
                            ? 'bg-transparent'
                            : pct >= 70
                            ? 'bg-emerald-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${modAttempts.length === 0 ? 0 : pct}%` }}
                      />
                    </div>
                    <span className="w-28 text-right text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {modAttempts.length > 0 ? `${pct}% (${modCorrect}/${modAttempts.length})` : 'No attempts'}
                    </span>
                    <button
                      onClick={() => onOpenLesson(m.lessons[0].id)}
                      className="text-xs text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      Review
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Integrity Notice on PYQ Tab */}
          {tab === 'pyq' && (
            <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
              Academic Integrity Note: These items are clearly labeled <strong>official-pattern conceptual reconstructions</strong> covering classic GATE CSE OS themes — they are NOT claimed to be verbatim scanned paper questions or verified official answer keys.
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2"
            >
              <option value="all">All 11 Modules</option>
              {SYLLABUS_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  Module {m.number}: {m.shortTitle}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | QuestionType)}
              className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2"
            >
              <option value="all">All Types (MCQ / MSQ / NAT)</option>
              <option value="MCQ">MCQ (Single Choice)</option>
              <option value="MSQ">MSQ (Multiple Select)</option>
              <option value="NAT">NAT (Numerical)</option>
            </select>

            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as 'all' | Difficulty)}
              className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="GATE Advanced">GATE Advanced</option>
            </select>

            <button
              onClick={() => {
                setTimedMode((t) => !t);
                setElapsed(0);
              }}
              className={`ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border ${
                timedMode
                  ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {timedMode ? `Timer: ${elapsed}s` : 'Start Timer'}
            </button>
          </div>

          {/* Question Cards */}
          <div className="space-y-5">
            {filteredQuestions.map((q) => {
              const sub = submitted[q.id];
              const marked = progress.markedQuestions.includes(q.id);
              const picked = selectedOptions[q.id] || [];
              return (
                <div
                  key={q.id}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sky-600 dark:text-sky-400">{q.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.subtopic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.yearLabel || 'Practice Question'}</span>
                    </div>
                    <button
                      onClick={() => onToggleMarkQuestion(q.id)}
                      className={`inline-flex items-center gap-1 text-xs ${
                        marked ? 'text-violet-500 font-semibold' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {marked ? 'Marked' : 'Mark'}
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] text-slate-900 dark:text-white whitespace-pre-wrap leading-relaxed">
                    {q.prompt}
                  </p>

                  {q.type === 'NAT' ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={natInputs[q.id] || ''}
                        onChange={(e) => setNatInputs({ ...natInputs, [q.id]: e.target.value })}
                        disabled={Boolean(sub)}
                        placeholder="Enter numeric answer..."
                        className="w-56 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-sm tabular-nums"
                      />
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {q.options?.map((opt, idx) => {
                        const isPicked = picked.includes(idx);
                        const isRight = q.correctIndices?.includes(idx);
                        const letter = String.fromCharCode(65 + idx);
                        return (
                          <button
                            key={idx}
                            onClick={() => toggleOption(q, idx)}
                            disabled={Boolean(sub)}
                            className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-colors ${
                              sub && isRight
                                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold'
                                : sub && isPicked && !isRight
                                ? 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                                : isPicked
                                ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white font-medium'
                                : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                            }`}
                          >
                            <span className="font-mono font-semibold mr-2">{letter}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!sub ? (
                    <button
                      onClick={() => checkAnswer(q)}
                      disabled={q.type === 'NAT' ? !(natInputs[q.id] || '').trim() : picked.length === 0}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 disabled:opacity-40"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#060A19] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs leading-relaxed">
                      <p
                        className={`font-semibold text-sm flex items-center gap-1.5 ${
                          sub.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {sub.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {sub.isCorrect ? 'Correct!' : `Incorrect — Correct Answer: ${q.correctAnswer}`}
                      </p>
                      <div className="space-y-1 text-slate-700 dark:text-slate-300">
                        {q.solution.map((line, i) => (
                          <p key={i}>• {line}</p>
                        ))}
                      </div>
                      <p className="text-sky-700 dark:text-sky-300">
                        <strong>Shortcut:</strong> {q.shortcut}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        <strong>Common Mistake:</strong> {q.commonMistake}
                      </p>
                      {q.whyOthersWrong && (
                        <p className="text-slate-600 dark:text-slate-400">
                          <strong>Why other options fail:</strong> {q.whyOthersWrong}
                        </p>
                      )}
                      <p className="text-slate-500 italic">{q.authenticityNote}</p>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredQuestions.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                No questions match the selected filters. Try clearing one filter.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
