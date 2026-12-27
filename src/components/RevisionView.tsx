import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Mic, RotateCw, Search } from 'lucide-react';
import { COMPARISON_TABLES, FLASHCARDS, FORMULA_LIBRARY, ROADMAP_PHASES } from '../data/references';
import { ALL_LESSONS, SYLLABUS_MODULES, findLessonById } from '../data/syllabus';
import { RevisionTab, UserProgress } from '../types';

interface RevisionViewProps {
  tab: RevisionTab;
  onChangeTab: (t: RevisionTab) => void;
  progress: UserProgress;
  onReviewFlashcard: (cardId: string, result: 'again' | 'good' | 'easy') => void;
  onOpenLesson: (lessonId: string) => void;
  onSpeakText: (text: string) => void;
}

export function RevisionView({
  tab,
  onChangeTab,
  progress,
  onReviewFlashcard,
  onOpenLesson,
  onSpeakText,
}: RevisionViewProps) {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [formulaQuery, setFormulaQuery] = useState('');

  const activeCard = FLASHCARDS[cardIdx];
  const cardReview = progress.flashcardReviews[activeCard.id];

  const filteredFormulas = useMemo(() => {
    const q = formulaQuery.trim().toLowerCase();
    if (!q) return FORMULA_LIBRARY;
    return FORMULA_LIBRARY.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.expression.toLowerCase().includes(q),
    );
  }, [formulaQuery]);

  const gradeCard = (res: 'again' | 'good' | 'easy') => {
    onReviewFlashcard(activeCard.id, res);
    setFlipped(false);
    setCardIdx((i) => (i + 1) % FLASHCARDS.length);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Revision Center
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Spaced-repetition flashcards with voice playback, formula library, comparisons, roadmap & bookmarks.
          </p>
        </div>

        <div className="flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-[#0B1024] border border-slate-200 dark:border-slate-800">
          {([
            ['flashcards', 'Flashcards'],
            ['formulas', 'Formulas & Tables'],
            ['notes', 'Quick Notes'],
            ['roadmap', '10-Phase Roadmap'],
            ['bookmarks', 'Bookmarks'],
          ] as [RevisionTab, string][]).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => onChangeTab(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                tab === k
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* FLASHCARDS WITH 3D FLIP + VOICE + LEITNER SPACED REPETITION */}
      {tab === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Card {cardIdx + 1} / {FLASHCARDS.length}
            </span>
            <span>
              Leitner Box {cardReview?.box || 1} / 5
            </span>
          </div>

          <div
            className="flip-card cursor-pointer h-[290px]"
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            aria-label="Flip flashcard"
          >
            <div className={`flip-card-inner relative w-full h-full ${flipped ? 'flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face absolute inset-0 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D132A] flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Question · Click to flip</span>
                  <RotateCw className="w-4 h-4 text-sky-500" />
                </div>
                <p className="text-xl sm:text-2xl font-display font-semibold text-slate-900 dark:text-white leading-snug text-center [text-wrap:balance]">
                  {activeCard.front}
                </p>
                <p className="text-xs text-center text-sky-600 dark:text-sky-400">
                  Hint: {activeCard.hint}
                </p>
              </div>

              {/* Back */}
              <div className="flip-face flip-back absolute inset-0 p-8 rounded-3xl border border-violet-500/50 bg-gradient-to-br from-indigo-950 via-[#0E1330] to-violet-950 text-white flex flex-col justify-between shadow-xl">
                <div className="flex items-center justify-between text-xs text-sky-300">
                  <span>Answer</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeakText(`${activeCard.front} Answer: ${activeCard.back} ${activeCard.quoteLine}`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs"
                  >
                    <Mic className="w-3.5 h-3.5" /> Hear Voice
                  </button>
                </div>
                <p className="text-base sm:text-lg leading-relaxed text-center text-slate-100">
                  {activeCard.back}
                </p>
                <p className="text-xs italic text-center text-sky-200/90">
                  “{activeCard.quoteLine}”
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                }}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Previous card"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % FLASHCARDS.length);
                }}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Next card"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => gradeCard('again')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              >
                Again
              </button>
              <button
                onClick={() => gradeCard('good')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300"
              >
                Good
              </button>
              <button
                onClick={() => gradeCard('easy')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                Easy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FORMULAS & COMPARISON TABLES */}
      {tab === 'formulas' && (
        <div className="space-y-8">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={formulaQuery}
              onChange={(e) => setFormulaQuery(e.target.value)}
              placeholder="Search formulas (TLB, inode, turnaround, EAT)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1024] text-sm"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredFormulas.map((f) => (
              <div
                key={f.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2.5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{f.category}</p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{f.name}</h3>
                <p className="text-sm font-mono font-semibold text-sky-600 dark:text-sky-400 bg-slate-50 dark:bg-[#060917] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  {f.expression}
                </p>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {f.variables.map((v) => (
                    <p key={v.symbol}>
                      <span className="font-mono font-semibold">{v.symbol}</span>: {v.meaning}
                    </p>
                  ))}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Example:</strong> {f.workedExample}
                </p>
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  <strong>Trap:</strong> {f.commonMistake}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {COMPARISON_TABLES.map((ct) => (
              <div
                key={ct.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] overflow-x-auto space-y-3"
              >
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {ct.title}
                </h3>
                <table className="w-full text-xs min-w-[560px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      {ct.headers.map((h) => (
                        <th key={h} className="py-2 pr-4 text-left font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ct.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-slate-100 dark:border-slate-800/70 last:border-b-0">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`py-2.5 pr-4 ${ci === 0 ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONE-PAGE CHAPTER SUMMARIES / QUICK NOTES */}
      {tab === 'notes' && (
        <div className="grid md:grid-cols-2 gap-4">
          {SYLLABUS_MODULES.map((m) => (
            <div
              key={m.id}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {m.number}. {m.title}
                </h3>
                <button
                  onClick={() => onOpenLesson(m.lessons[0].id)}
                  className="text-xs text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  Open
                </button>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {m.lessons.flatMap((l) => l.quickSummary).map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* 10-PHASE ROADMAP */}
      {tab === 'roadmap' && (
        <div className="space-y-3">
          {ROADMAP_PHASES.map((ph) => {
            const phaseLessons = ALL_LESSONS.filter((l) => ph.moduleIds.includes(l.moduleId));
            const done = phaseLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const complete = phaseLessons.length > 0 && done === phaseLessons.length;
            return (
              <div
                key={ph.phase}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Phase {String(ph.phase).padStart(2, '0')} · {ph.targetHours} · {done}/{phaseLessons.length} lessons
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {ph.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{ph.focus}</p>
                  <p className="text-xs text-sky-600 dark:text-sky-400">
                    Checkpoint: {ph.checkpoint}
                  </p>
                </div>
                <button
                  onClick={() => phaseLessons[0] && onOpenLesson(phaseLessons[0].id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
                    complete
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  }`}
                >
                  {complete ? 'Revisit Phase' : 'Start Phase'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* BOOKMARKS & PERSONAL NOTES */}
      {tab === 'bookmarks' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Bookmarked Lessons ({progress.bookmarkedLessons.length})
            </h3>
            {progress.bookmarkedLessons.length === 0 ? (
              <p className="text-xs text-slate-500">Bookmark any lesson inside the Syllabus tab to keep it pinned here.</p>
            ) : (
              progress.bookmarkedLessons.map((lid) => {
                const found = findLessonById(lid);
                if (!found) return null;
                return (
                  <button
                    key={lid}
                    onClick={() => onOpenLesson(lid)}
                    className="block w-full text-left py-2 border-b border-slate-100 dark:border-slate-800 last:border-b-0 text-sm hover:text-sky-500"
                  >
                    {found.lesson.title}
                  </button>
                );
              })
            )}
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Your Saved Lesson Notes ({Object.keys(progress.notes).filter((k) => progress.notes[k]?.trim()).length})
            </h3>
            {Object.entries(progress.notes).filter(([, v]) => v.trim()).length === 0 ? (
              <p className="text-xs text-slate-500">Write notes inside any lesson page and they’ll collect here automatically.</p>
            ) : (
              Object.entries(progress.notes)
                .filter(([, v]) => v.trim())
                .map(([lid, txt]) => {
                  const found = findLessonById(lid);
                  return (
                    <div key={lid} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 space-y-1">
                      <button
                        onClick={() => onOpenLesson(lid)}
                        className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        {found?.lesson.title || lid}
                      </button>
                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{txt}</p>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
