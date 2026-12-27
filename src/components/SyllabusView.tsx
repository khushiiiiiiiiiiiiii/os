import { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  MessageSquareText,
  Mic,
} from 'lucide-react';
import { ALL_LESSONS, SYLLABUS_MODULES, findLessonById } from '../data/syllabus';
import { GOJO_QUOTES } from '../data/quotes';
import { LabId, UserProgress } from '../types';

interface SyllabusViewProps {
  selectedLessonId: string;
  progress: UserProgress;
  onSelectLesson: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onSaveNote: (lessonId: string, text: string) => void;
  onOpenLab: (lab: LabId) => void;
  onAskProfessor: (topicTitle: string, moduleTitle: string, level: 1 | 2 | 3, presetPrompt?: string) => void;
  onSpeakText: (text: string) => void;
}

export function SyllabusView({
  selectedLessonId,
  progress,
  onSelectLesson,
  onToggleComplete,
  onToggleBookmark,
  onSaveNote,
  onOpenLab,
  onAskProfessor,
  onSpeakText,
}: SyllabusViewProps) {
  const [depth, setDepth] = useState<1 | 2 | 3>(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const found = findLessonById(selectedLessonId) || {
    module: SYLLABUS_MODULES[0],
    lesson: SYLLABUS_MODULES[0].lessons[0],
  };
  const { module: activeMod, lesson } = found;

  const flatIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = flatIdx > 0 ? ALL_LESSONS[flatIdx - 1] : null;
  const nextLesson = flatIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[flatIdx + 1] : null;

  const isCompleted = progress.completedLessons.includes(lesson.id);
  const isBookmarked = progress.bookmarkedLessons.includes(lesson.id);
  const quote = GOJO_QUOTES[activeMod.quoteIndex % GOJO_QUOTES.length];

  const tierText =
    lesson.tier === 'official'
      ? 'Official GATE Syllabus'
      : lesson.tier === 'supporting'
      ? 'Supporting Core Concept'
      : 'Advanced Enrichment';

  const levelLines =
    depth === 1
      ? lesson.level1Beginner
      : depth === 2
      ? lesson.level2Technical
      : lesson.level3Gate;

  return (
    <div className="grid lg:grid-cols-[290px_1fr] gap-6 items-start">
      {/* Left Sidebar: 11 Modules */}
      <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] p-4 space-y-4 lg:sticky lg:top-24 max-h-[82vh] overflow-y-auto">
        <div className="px-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Syllabus Navigator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {progress.completedLessons.length} / {ALL_LESSONS.length} lessons completed
          </p>
        </div>

        <div className="space-y-4">
          {SYLLABUS_MODULES.map((mod) => (
            <div key={mod.id} className="space-y-1.5">
              <p className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {mod.number}. {mod.shortTitle}
              </p>
              {mod.lessons.map((l) => {
                const active = l.id === lesson.id;
                const done = progress.completedLessons.includes(l.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => {
                      onSelectLesson(l.id);
                      setQuizAnswers({});
                    }}
                    className={`w-full flex items-start gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors ${
                      active
                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                        done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                    <span className="leading-snug">{l.title}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Structured Lesson Page */}
      <article className="space-y-8 min-w-0">
        {/* Header */}
        <header className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
              <span>Module {activeMod.number}: {activeMod.title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-sky-600 dark:text-sky-400 font-medium">{tierText}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.readMinutes} min read</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleBookmark(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  isBookmarked
                    ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isBookmarked ? 'Saved' : 'Bookmark'}
              </button>
              <button
                onClick={() => onToggleComplete(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Completed'}
              </button>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight [text-wrap:balance]">
            {lesson.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {lesson.introduction}
          </p>

          <p className="text-xs italic text-slate-500 dark:text-slate-400">
            “{quote.text}”
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              onClick={() => onAskProfessor(lesson.title, activeMod.title, depth)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 whitespace-nowrap"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              Ask AI Professor
            </button>
            <button
              onClick={() =>
                onSpeakText(`${lesson.title}. ${lesson.analogy} ${lesson.quickSummary.join('. ')}`)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 text-sky-500" />
              Listen to Summary
            </button>
            {lesson.linkedLab && (
              <button
                onClick={() => onOpenLab(lesson.linkedLab!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 whitespace-nowrap"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Open Interactive Lab
              </button>
            )}
          </div>
        </header>

        {/* Subtopics Covered, Why it Matters, Prerequisites, Real-World Analogy */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Why This Concept Matters & Prerequisites
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lesson.whyItMatters}
            </p>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Prerequisites
              </p>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {lesson.prerequisites.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-sky-500/8 via-white to-violet-500/8 dark:from-sky-500/10 dark:via-[#0B1024] dark:to-violet-500/10 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Real-World Analogy
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {lesson.analogy}
            </p>
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Subtopics Covered
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {lesson.subtopicsCovered.join(' · ')}
              </p>
            </div>
          </div>
        </section>

        {/* Three-Level Adaptive Explanation Switcher */}
        <section className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Three-Level Explanation
            </h2>
            <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {([
                [1, 'Level 1: Beginner'],
                [2, 'Level 2: Technical'],
                [3, 'Level 3: GATE Mastery'],
              ] as [1 | 2 | 3, string][]).map(([lvl, lbl]) => (
                <button
                  key={lvl}
                  onClick={() => setDepth(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                    depth === lvl
                      ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
            {levelLines.map((line, idx) => (
              <li key={idx} className="pb-3.5 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 last:pb-0">
                {line}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              onClick={() =>
                onAskProfessor(
                  lesson.title,
                  activeMod.title,
                  1,
                  `Explain "${lesson.title}" even more simply with an everyday analogy for a total beginner.`,
                )
              }
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Explain it more simply
            </button>
            <button
              onClick={() =>
                onAskProfessor(
                  lesson.title,
                  activeMod.title,
                  depth,
                  `Give me another fresh step-by-step worked example for "${lesson.title}" like a GATE CSE exam problem.`,
                )
              }
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Give me another example
            </button>
          </div>
        </section>

        {/* Worked Step-by-Step Example */}
        <section className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Worked Example: {lesson.workedExample.title}
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {lesson.workedExample.problem}
          </p>
          <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 font-mono bg-slate-50 dark:bg-[#060917] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {lesson.workedExample.steps.map((st, idx) => (
              <li key={idx} className="leading-relaxed">{st}</li>
            ))}
          </ol>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            Answer: {lesson.workedExample.answer}
          </p>
        </section>

        {/* Formulas & Pseudocode */}
        {(lesson.formulas.length > 0 || lesson.pseudocode) && (
          <section className="grid md:grid-cols-2 gap-5">
            {lesson.formulas.length > 0 && (
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Key Formulas
                </h3>
                {lesson.formulas.map((f) => (
                  <div key={f.label} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{f.label}</p>
                    <p className="text-sm font-mono font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                      {f.expression}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{f.meaning}</p>
                  </div>
                ))}
              </div>
            )}

            {lesson.pseudocode && (
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Algorithm / Pseudocode
                </h3>
                <pre className="p-4 rounded-xl bg-slate-950 text-sky-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  {lesson.pseudocode}
                </pre>
              </div>
            )}
          </section>
        )}

        {/* GATE Relevance, Common Mistakes & Quick Summary */}
        <section className="grid md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">GATE Relevance</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {lesson.gateRelevance}
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Common Mistakes</h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {lesson.commonMistakes.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Quick Summary</h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {lesson.quickSummary.map((q) => (
                <li key={q}>• {q}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Mini Quiz */}
        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Lesson Mini Check
          </h2>
          {lesson.miniQuiz.map((q, qi) => {
            const key = `${lesson.id}-${qi}`;
            const picked = quizAnswers[key];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={key} className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => {
                    const selected = picked === oi;
                    const showRight = picked !== undefined && oi === q.correctIndex;
                    const showWrong = selected && !isCorrect;
                    return (
                      <button
                        key={oi}
                        onClick={() => setQuizAnswers({ ...quizAnswers, [key]: oi })}
                        className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                          showRight
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold'
                            : showWrong
                            ? 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined && (
                  <p className={`text-xs leading-relaxed ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {isCorrect ? 'Correct! ' : 'Not quite — '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* Personal Lesson Notes */}
        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Your Personal Notes for This Lesson
          </h3>
          <textarea
            value={progress.notes[lesson.id] || ''}
            onChange={(e) => onSaveNote(lesson.id, e.target.value)}
            rows={4}
            placeholder="Jot down formulas, doubts, or tricky GATE observations..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#060917] p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 outline-none"
          />
        </section>

        {/* Previous / Next Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {prevLesson ? (
            <button
              onClick={() => onSelectLesson(prevLesson.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] text-xs font-medium hover:border-sky-400"
            >
              <ChevronLeft className="w-4 h-4" />
              {prevLesson.title}
            </button>
          ) : (
            <span />
          )}
          {nextLesson && (
            <button
              onClick={() => onSelectLesson(nextLesson.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold hover:opacity-90"
            >
              Next: {nextLesson.title}
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
