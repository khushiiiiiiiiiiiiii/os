import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_LESSONS } from '../data/syllabus';
import { FORMULA_LIBRARY } from '../data/references';
import { QUESTION_BANK } from '../data/questions';
import { NavSection, RevisionTab } from '../types';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenLesson: (id: string) => void;
  onNavigate: (section: NavSection) => void;
  onOpenRevisionTab: (tab: RevisionTab) => void;
}

export function SearchModal({
  open,
  onClose,
  onOpenLesson,
  onNavigate,
  onOpenRevisionTab,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const lessons = ALL_LESSONS.filter(
      (l) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.subtopicsCovered.some((s) => s.toLowerCase().includes(q)),
    ).slice(0, 6);

    const formulas = FORMULA_LIBRARY.filter(
      (f) =>
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.expression.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q),
    ).slice(0, 4);

    const questions = QUESTION_BANK.filter(
      (item) =>
        !q ||
        item.subtopic.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q),
    ).slice(0, 4);

    return { lessons, formulas, questions };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1024] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-sky-500 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, algorithms, formulas, or PYQs..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-4 space-y-5">
          {results.lessons.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2">Lessons</p>
              {results.lessons.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    onOpenLesson(l.id);
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                >
                  {l.title}
                </button>
              ))}
            </div>
          )}

          {results.formulas.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2">Formulas</p>
              {results.formulas.map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    onOpenRevisionTab('formulas');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-3"
                >
                  <span className="text-sm text-slate-900 dark:text-slate-100">{f.name}</span>
                  <span className="text-xs font-mono text-sky-600 dark:text-sky-400 truncate max-w-[200px]">
                    {f.expression}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.questions.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2">Practice & PYQs</p>
              {results.questions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => {
                    onNavigate('practice');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="font-semibold text-violet-500 mr-2">{q.type}</span>
                  {q.subtopic}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
