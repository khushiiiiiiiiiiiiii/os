import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Moon, Search, Sun, LogIn, LogOut, Menu, X } from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  fetchCloudProgress,
  getTodayISO,
  loadLocalProgress,
  mergeProgress,
  saveCloudProgress,
  saveLocalProgress,
} from './lib/progress';
import { LabId, NavSection, PracticeTab, RevisionTab, UserProgress } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { SyllabusView } from './components/SyllabusView';
import { LabsHub } from './components/LabsHub';
import { PracticeView } from './components/PracticeView';
import { RevisionView } from './components/RevisionView';
import { ProfessorView } from './components/ProfessorView';
import { VoiceDock, type VoiceName } from './components/VoiceDock';
import { SearchModal } from './components/SearchModal';

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'labs', label: 'Visual Labs' },
  { id: 'practice', label: 'Practice' },
  { id: 'revision', label: 'Revision' },
];

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('limitless_os_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [section, setSection] = useState<NavSection>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState('m1-intro-os');
  const [activeLab, setActiveLab] = useState<LabId>('cpu');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('quiz');
  const [revisionTab, setRevisionTab] = useState<RevisionTab>('flashcards');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profSeed, setProfSeed] = useState<{
    topicTitle: string;
    moduleTitle: string;
    level: 1 | 2 | 3;
    prompt?: string;
  } | null>(null);

  const [externalSpeech, setExternalSpeech] = useState<{ text: string; id: number } | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('limitless_os_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Keyboard shortcut Ctrl/Cmd+K for global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Test Firestore connectivity & subscribe to auth state
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const cloud = await fetchCloudProgress(nextUser.uid);
          if (cloud) {
            const merged = mergeProgress(loadLocalProgress(), cloud);
            setProgress(merged);
            saveLocalProgress(merged);
          } else {
            await saveCloudProgress(nextUser.uid, loadLocalProgress());
          }
          setCloudSynced(true);
        } catch (err) {
          console.error('Failed to sync cloud progress:', err);
          setCloudSynced(false);
        }
      } else {
        setCloudSynced(false);
      }
    });
    return unsub;
  }, []);

  // Track study minutes every 60s when tab is active
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((prev) => {
          const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
          const weekly = [...prev.weeklyMinutes];
          weekly[todayIdx] = (weekly[todayIdx] || 0) + 1;
          const next = {
            ...prev,
            studyMinutes: prev.studyMinutes + 1,
            weeklyMinutes: weekly,
            lastStudyDate: getTodayISO(),
          };
          saveLocalProgress(next);
          return next;
        });
      }
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  // Debounced persist to localStorage + Firestore (when authenticated)
  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveLocalProgress(next);
      if (authReady && user) {
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = window.setTimeout(() => {
          void saveCloudProgress(user.uid, next).catch((err) => {
            console.error('Cloud save error:', err);
          });
        }, 1200);
      }
      return next;
    });
  };

  const openLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setSection('syllabus');
    updateProgress((p) => ({
      ...p,
      recentLessons: [lessonId, ...p.recentLessons.filter((id) => id !== lessonId)].slice(0, 10),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLab = (lab: LabId) => {
    setActiveLab(lab);
    setSection('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const speakText = (text: string) => {
    setExternalSpeech({ text, id: Date.now() });
  };

  const handleToggleComplete = (lessonId: string) => {
    updateProgress((p) => ({
      ...p,
      completedLessons: p.completedLessons.includes(lessonId)
        ? p.completedLessons.filter((id) => id !== lessonId)
        : [...p.completedLessons, lessonId],
    }));
  };

  const handleToggleBookmark = (lessonId: string) => {
    updateProgress((p) => ({
      ...p,
      bookmarkedLessons: p.bookmarkedLessons.includes(lessonId)
        ? p.bookmarkedLessons.filter((id) => id !== lessonId)
        : [...p.bookmarkedLessons, lessonId],
    }));
  };

  const handleSaveNote = (lessonId: string, text: string) => {
    updateProgress((p) => ({
      ...p,
      notes: { ...p.notes, [lessonId]: text },
    }));
  };

  const handleRecordAttempt = (
    questionId: string,
    moduleId: string,
    isCorrect: boolean,
    timeSeconds: number,
  ) => {
    updateProgress((p) => ({
      ...p,
      quizAttempts: [
        ...p.quizAttempts,
        {
          id: `${questionId}-${Date.now()}`,
          questionId,
          moduleId,
          isCorrect,
          timeSeconds,
          answeredAt: new Date().toISOString(),
        },
      ].slice(-120),
    }));
  };

  const handleToggleMarkQuestion = (questionId: string) => {
    updateProgress((p) => ({
      ...p,
      markedQuestions: p.markedQuestions.includes(questionId)
        ? p.markedQuestions.filter((id) => id !== questionId)
        : [...p.markedQuestions, questionId],
    }));
  };

  const handleReviewFlashcard = (cardId: string, result: 'again' | 'good' | 'easy') => {
    updateProgress((p) => {
      const prevBox = p.flashcardReviews[cardId]?.box || 1;
      const nextBox =
        result === 'again' ? 1 : result === 'good' ? Math.min(5, prevBox + 1) : Math.min(5, prevBox + 2);
      const nextDays = [1, 1, 3, 7, 14, 30][nextBox] || 1;
      const nextDate = new Date(Date.now() + nextDays * 86400000).toISOString();
      return {
        ...p,
        flashcardReviews: {
          ...p.flashcardReviews,
          [cardId]: { cardId, box: nextBox, nextReviewAt: nextDate, lastResult: result },
        },
      };
    });
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  return (
    <ErrorBoundary>
      <div
        className={`min-h-screen transition-colors ${
          darkMode ? 'bg-[#050713] text-[#EEF2FF] void-grid' : 'bg-[#F6F5FC] text-[#111322] light-void-grid'
        }`}
      >
        {/* Clean 3-Zone Top Navigation Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#050713]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              onClick={() => setSection('dashboard')}
              className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              Limitless OS
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    section === item.id
                      ? 'text-slate-900 dark:text-white border-sky-500'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: 1 Primary Action (+ mobile menu button) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setSection('professor')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-sky-400 dark:text-slate-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Ask Professor
              </button>
              <button
                onClick={() => setMobileMenuOpen((m) => !m)}
                className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-wrap gap-2 bg-white dark:bg-[#080C1C]">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                    section === item.id
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Quiet Utility Sub-Toolbar (Search, Theme Switch, Cloud Sync) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1024]/80 text-xs text-slate-500 dark:text-slate-400 hover:border-sky-400 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search topics, formulas, PYQs...</span>
            <span className="hidden sm:inline font-mono text-[10px] opacity-70 ml-2">Ctrl+K</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1024]/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400 whitespace-nowrap"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
              {darkMode ? 'Light Studio' : 'Infinite Void'}
            </button>

            {user ? (
              <button
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1024]/80 text-xs text-slate-700 dark:text-slate-200 hover:border-rose-400 whitespace-nowrap"
                title={cloudSynced ? 'Progress synced with Firebase' : 'Signed in'}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{user.displayName?.split(' ')[0] || 'Account'}</span>
                <span className="sm:hidden">Sign out</span>
              </button>
            ) : (
              <button
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1024]/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-sky-500" />
                Sync Progress
              </button>
            )}
          </div>
        </div>

        {authError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
            <p className="text-xs text-rose-600 dark:text-rose-400">{authError}</p>
          </div>
        )}

        {/* Main Workspace */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
          {section === 'dashboard' && (
            <DashboardView
              progress={progress}
              onOpenLesson={openLesson}
              onNavigate={setSection}
              onOpenLab={openLab}
              onSpeakText={speakText}
              onOpenDailyChallenge={() => {
                setPracticeTab('quiz');
                setSection('practice');
              }}
            />
          )}

          {section === 'syllabus' && (
            <SyllabusView
              selectedLessonId={selectedLessonId}
              progress={progress}
              onSelectLesson={openLesson}
              onToggleComplete={handleToggleComplete}
              onToggleBookmark={handleToggleBookmark}
              onSaveNote={handleSaveNote}
              onOpenLab={openLab}
              onAskProfessor={(topicTitle, moduleTitle, level, prompt) => {
                setProfSeed({ topicTitle, moduleTitle, level, prompt });
                setSection('professor');
              }}
              onSpeakText={speakText}
            />
          )}

          {section === 'labs' && (
            <LabsHub activeLab={activeLab} onSelectLab={setActiveLab} />
          )}

          {section === 'practice' && (
            <PracticeView
              tab={practiceTab}
              onChangeTab={setPracticeTab}
              progress={progress}
              onRecordAttempt={handleRecordAttempt}
              onToggleMarkQuestion={handleToggleMarkQuestion}
              onOpenLesson={openLesson}
            />
          )}

          {section === 'revision' && (
            <RevisionView
              tab={revisionTab}
              onChangeTab={setRevisionTab}
              progress={progress}
              onReviewFlashcard={handleReviewFlashcard}
              onOpenLesson={openLesson}
              onSpeakText={speakText}
            />
          )}

          {section === 'professor' && (
            <ProfessorView
              progress={progress}
              seedContext={profSeed}
              onClearSeed={() => setProfSeed(null)}
              onSpeakText={speakText}
            />
          )}
        </main>

        {/* Quiet Academic Footer */}
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>
              Limitless OS · GATE CSE Operating Systems Mastery · Referenced to Silberschatz, Tanenbaum & OSTEP
            </p>
            <div className="flex items-center gap-5">
              <button onClick={() => setSection('syllabus')} className="hover:text-sky-500">
                Syllabus
              </button>
              <button onClick={() => setSection('labs')} className="hover:text-sky-500">
                Visual Labs
              </button>
              <button onClick={() => { setRevisionTab('formulas'); setSection('revision'); }} className="hover:text-sky-500">
                Formulas
              </button>
              <button onClick={() => setSection('professor')} className="hover:text-sky-500">
                AI Professor
              </button>
            </div>
          </div>
        </footer>

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onOpenLesson={openLesson}
          onNavigate={setSection}
          onOpenRevisionTab={(tab) => {
            setRevisionTab(tab);
            setSection('revision');
          }}
        />

        <VoiceDock
          preferredVoice={progress.preferredVoice}
          onChangeVoice={(voice: VoiceName) =>
            updateProgress((p) => ({ ...p, preferredVoice: voice }))
          }
          externalSpeech={externalSpeech}
        />
      </div>
    </ErrorBoundary>
  );
}
