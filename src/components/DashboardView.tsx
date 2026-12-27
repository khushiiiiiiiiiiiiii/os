import { ArrowRight, Mic, CheckCircle2, Flame, Clock, Target, BookOpen } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { ALL_LESSONS, SYLLABUS_MODULES, findLessonById } from '../data/syllabus';
import { QUESTION_BANK } from '../data/questions';
import { GOJO_QUOTES } from '../data/quotes';
import { LabId, NavSection, UserProgress } from '../types';
import { MediaImage } from './MediaImage';

interface DashboardViewProps {
  progress: UserProgress;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (section: NavSection) => void;
  onOpenLab: (lab: LabId) => void;
  onSpeakText: (text: string) => void;
  onOpenDailyChallenge: () => void;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DashboardView({
  progress,
  onOpenLesson,
  onNavigate,
  onOpenLab,
  onSpeakText,
  onOpenDailyChallenge,
}: DashboardViewProps) {
  const totalLessons = ALL_LESSONS.length;
  const completedCount = progress.completedLessons.length;
  const remainingCount = Math.max(0, totalLessons - completedCount);
  const completionPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  const totalAttempts = progress.quizAttempts.length;
  const correctAttempts = progress.quizAttempts.filter((a) => a.isCorrect).length;
  const accuracyPct = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  // Determine weak modules
  const moduleStats = SYLLABUS_MODULES.map((mod) => {
    const attempts = progress.quizAttempts.filter((a) => a.moduleId === mod.id);
    const correct = attempts.filter((a) => a.isCorrect).length;
    const acc = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : null;
    const doneInMod = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
    return { mod, attempts: attempts.length, acc, doneInMod, totalInMod: mod.lessons.length };
  });

  const weakModules = moduleStats.filter((s) => s.acc !== null && s.acc < 70).slice(0, 3);
  const nextLesson =
    ALL_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) || ALL_LESSONS[0];
  const dayOfYear = Math.floor(Date.now() / 86400000);
  const dailyQuote = GOJO_QUOTES[dayOfYear % GOJO_QUOTES.length];
  const dailyQuestion = QUESTION_BANK[dayOfYear % QUESTION_BANK.length];
  const maxWeekly = Math.max(30, ...progress.weeklyMinutes);

  return (
    <div className="space-y-10">
      {/* Hero Banner — Full Gojo Satoru Infinite Void Presence */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800/90 min-h-[340px] lg:min-h-[390px] flex items-center">
        <MediaImage
          src={ASSETS.heroVoid}
          alt="Gojo Satoru Infinite Void Theme"
          className="absolute inset-0 w-full h-full object-cover object-center lg:object-[72%_20%]"
          fallbackTitle="Limitless OS — Infinite Void"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050713]/95 via-[#050713]/78 to-[#050713]/15" />

        <div className="relative z-10 p-7 sm:p-10 lg:p-12 max-w-2xl space-y-5">
          <div className="flex items-center gap-2 text-xs text-sky-300 font-medium">
            <span>GATE CSE Operating Systems</span>
            <span aria-hidden="true">·</span>
            <span>{totalLessons} Full Lessons</span>
            <span aria-hidden="true">·</span>
            <span>9 Interactive Labs</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.1] [text-wrap:balance]">
            Operating Systems — Master the Concepts
          </h1>

          <p className="text-base text-slate-300 leading-relaxed max-w-xl">
            From absolute beginner to GATE-ready. “{dailyQuote.text}”
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onOpenLesson(nextLesson.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-400 text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0"
            >
              Continue Learning
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSpeakText(dailyQuote.voicePrompt)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Mic className="w-4 h-4 text-sky-300" />
              Hear Quote
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Syllabus Completion',
            value: `${completionPct}%`,
            sub: `${completedCount} completed · ${remainingCount} remaining`,
            icon: BookOpen,
          },
          {
            label: 'Learning Streak',
            value: `${progress.streakDays} ${progress.streakDays === 1 ? 'day' : 'days'}`,
            sub: 'Daily GATE habit active',
            icon: Flame,
          },
          {
            label: 'Study Time Logged',
            value: `${Math.floor(progress.studyMinutes / 60)}h ${progress.studyMinutes % 60}m`,
            sub: 'Across lessons & labs',
            icon: Clock,
          },
          {
            label: 'Quiz Accuracy',
            value: totalAttempts > 0 ? `${accuracyPct}%` : '—',
            sub: totalAttempts > 0 ? `${correctAttempts}/${totalAttempts} correct` : 'Take your first quiz',
            icon: Target,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-2"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-sky-500" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold font-display tabular-nums text-slate-900 dark:text-white">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Two-Column Feature Row: Study Corner (Daily Challenge + Concept) & Weekly Activity */}
      <section className="grid lg:grid-cols-[1.2fr_1fr] gap-6 items-stretch">
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] grid sm:grid-cols-[200px_1fr] items-stretch">
          <MediaImage
            src={ASSETS.studyCorner}
            alt="Late-night Tokyo study session"
            className="w-full h-48 sm:h-full object-cover"
            fallbackTitle="Daily Challenge"
          />
          <div className="p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                Daily GATE Challenge · {dailyQuestion.type} · {dailyQuestion.difficulty}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {dailyQuestion.subtopic}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                {dailyQuestion.prompt}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onOpenDailyChallenge}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 hover:opacity-90 whitespace-nowrap"
              >
                Solve Challenge
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onOpenLab('cpu')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
              >
                Open CPU Lab
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Weekly Study Rhythm
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Minutes invested per day this week
            </p>
          </div>
          <div className="flex items-end justify-between gap-2 h-28 pt-2">
            {progress.weeklyMinutes.map((mins, idx) => {
              const hPct = Math.max(6, (mins / maxWeekly) * 100);
              return (
                <div key={WEEK_DAYS[idx]} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {mins}m
                  </span>
                  <div
                    className={`w-full max-w-[34px] rounded-t-md transition-all ${
                      mins > 0
                        ? 'bg-gradient-to-t from-violet-600 to-sky-400'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {WEEK_DAYS[idx]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Studied & Weak Topics Row */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recently Studied
            </h3>
            <button
              onClick={() => onNavigate('syllabus')}
              className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
            >
              View all modules
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {progress.recentLessons.slice(0, 4).map((lid) => {
              const found = findLessonById(lid);
              if (!found) return null;
              const isDone = progress.completedLessons.includes(lid);
              return (
                <button
                  key={lid}
                  onClick={() => onOpenLesson(lid)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:opacity-80 transition-opacity"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {found.lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Module {found.module.number} · {found.lesson.readMinutes} min read
                    </p>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Weak Areas & Concept Focus
            </h3>
            <button
              onClick={() => onNavigate('practice')}
              className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
            >
              Open Practice
            </button>
          </div>
          {weakModules.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {weakModules.map((wm) => (
                <div key={wm.mod.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {wm.mod.title}
                    </p>
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                      {wm.acc}% accuracy across {wm.attempts} attempt(s)
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenLesson(wm.mod.lessons[0].id)}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                  >
                    Revise
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-4 space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Concept of the Day: <strong className="text-slate-900 dark:text-white">Effective Access Time (TLB)</strong> — even a 1% increase in TLB miss rate on multi-level paging multiplies RAM latency dramatically.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => onOpenLab('paging')}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Simulate TLB Latency
                </button>
                <button
                  onClick={() => onNavigate('professor')}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  Ask AI Professor
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Complete 11-Module Visual Syllabus Progress Tracker */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Complete GATE CSE Syllabus Map
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Official core syllabus, supporting concepts, and clearly labeled advanced enrichment.
            </p>
          </div>
          <button
            onClick={() => onNavigate('syllabus')}
            className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline"
          >
            Browse full syllabus
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {moduleStats.map(({ mod, doneInMod, totalInMod }) => {
            const pct = Math.round((doneInMod / Math.max(1, totalInMod)) * 100);
            const tierLabel =
              mod.tier === 'official'
                ? 'Official Core'
                : mod.tier === 'supporting'
                ? 'Supporting'
                : 'Enrichment';
            return (
              <button
                key={mod.id}
                onClick={() => onOpenLesson(mod.lessons[0].id)}
                className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] hover:border-sky-400/70 transition-colors text-left flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">Module {String(mod.number).padStart(2, '0')}</span>
                    <span>{tierLabel} · {mod.weightage}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {mod.tagline}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>{doneInMod} / {totalInMod} lessons</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-violet-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
