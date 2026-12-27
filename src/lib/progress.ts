import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { UserProgress } from '../types';

const STORAGE_KEY = 'limitless_os_progress_v1';

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultProgress(): UserProgress {
  return {
    completedLessons: [],
    bookmarkedLessons: [],
    markedQuestions: [],
    notes: {},
    quizAttempts: [],
    flashcardReviews: {},
    studyMinutes: 25,
    streakDays: 1,
    lastStudyDate: getTodayISO(),
    weeklyMinutes: [25, 0, 0, 0, 0, 0, 0],
    recentLessons: ['m1-intro-os'],
    dailyChallengeDoneDate: null,
    preferredVoice: 'Charon',
  };
}

export function loadLocalProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...defaultProgress(),
      ...parsed,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts.slice(-200) : [],
      flashcardReviews:
        parsed.flashcardReviews && typeof parsed.flashcardReviews === 'object'
          ? parsed.flashcardReviews
          : {},
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      bookmarkedLessons: Array.isArray(parsed.bookmarkedLessons) ? parsed.bookmarkedLessons : [],
      markedQuestions: Array.isArray(parsed.markedQuestions) ? parsed.markedQuestions : [],
      recentLessons: Array.isArray(parsed.recentLessons) ? parsed.recentLessons : ['m1-intro-os'],
      weeklyMinutes:
        Array.isArray(parsed.weeklyMinutes) && parsed.weeklyMinutes.length === 7
          ? parsed.weeklyMinutes
          : [25, 0, 0, 0, 0, 0, 0],
    };
  } catch {
    return defaultProgress();
  }
}

export function saveLocalProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

function sanitizeForFirestore(userId: string, progress: UserProgress) {
  return {
    ownerId: userId,
    completedLessons: progress.completedLessons.slice(0, 120),
    bookmarkedLessons: progress.bookmarkedLessons.slice(0, 120),
    markedQuestions: progress.markedQuestions.slice(0, 120),
    notes: Object.fromEntries(
      Object.entries(progress.notes)
        .slice(0, 40)
        .map(([k, v]) => [k.slice(0, 64), String(v).slice(0, 2000)]),
    ),
    quizAttempts: progress.quizAttempts.slice(-80).map((a) => ({
      id: String(a.id).slice(0, 64),
      questionId: String(a.questionId).slice(0, 64),
      moduleId: String(a.moduleId).slice(0, 32),
      isCorrect: Boolean(a.isCorrect),
      timeSeconds: Math.max(0, Math.min(3600, Math.round(a.timeSeconds || 0))),
      answeredAt: String(a.answeredAt).slice(0, 40),
    })),
    flashcardReviews: Object.fromEntries(
      Object.entries(progress.flashcardReviews)
        .slice(0, 60)
        .map(([k, v]) => [
          k.slice(0, 64),
          {
            cardId: String(v.cardId).slice(0, 64),
            box: Math.max(1, Math.min(5, Math.round(v.box || 1))),
            nextReviewAt: String(v.nextReviewAt).slice(0, 40),
            lastResult: v.lastResult === 'easy' || v.lastResult === 'again' ? v.lastResult : 'good',
          },
        ]),
    ),
    studyMinutes: Math.max(0, Math.min(100000, Math.round(progress.studyMinutes || 0))),
    streakDays: Math.max(0, Math.min(10000, Math.round(progress.streakDays || 1))),
    lastStudyDate: String(progress.lastStudyDate || getTodayISO()).slice(0, 20),
    weeklyMinutes: progress.weeklyMinutes.slice(0, 7).map((n) => Math.max(0, Math.min(1440, Math.round(n || 0)))),
    recentLessons: progress.recentLessons.slice(0, 12).map((s) => String(s).slice(0, 64)),
    dailyChallengeDoneDate: progress.dailyChallengeDoneDate ? String(progress.dailyChallengeDoneDate).slice(0, 20) : '',
    preferredVoice: progress.preferredVoice || 'Charon',
    updatedAt: serverTimestamp(),
  };
}

export async function fetchCloudProgress(userId: string): Promise<UserProgress | null> {
  const path = `users/${userId}/state/progress`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'state', 'progress'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<UserProgress>;
    return {
      ...defaultProgress(),
      ...data,
      notes: data.notes && typeof data.notes === 'object' ? data.notes : {},
      quizAttempts: Array.isArray(data.quizAttempts) ? data.quizAttempts : [],
      flashcardReviews:
        data.flashcardReviews && typeof data.flashcardReviews === 'object'
          ? data.flashcardReviews
          : {},
      completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
      bookmarkedLessons: Array.isArray(data.bookmarkedLessons) ? data.bookmarkedLessons : [],
      markedQuestions: Array.isArray(data.markedQuestions) ? data.markedQuestions : [],
      recentLessons: Array.isArray(data.recentLessons) ? data.recentLessons : ['m1-intro-os'],
      weeklyMinutes:
        Array.isArray(data.weeklyMinutes) && data.weeklyMinutes.length === 7
          ? data.weeklyMinutes
          : [25, 0, 0, 0, 0, 0, 0],
      dailyChallengeDoneDate: data.dailyChallengeDoneDate ? data.dailyChallengeDoneDate : null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(userId: string, progress: UserProgress): Promise<void> {
  const path = `users/${userId}/state/progress`;
  try {
    const payload = sanitizeForFirestore(userId, progress);
    await setDoc(doc(db, 'users', userId, 'state', 'progress'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function mergeProgress(local: UserProgress, cloud: UserProgress): UserProgress {
  const uniq = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
  const attemptsMap = new Map<string, UserProgress['quizAttempts'][number]>();
  [...cloud.quizAttempts, ...local.quizAttempts].forEach((a) => attemptsMap.set(a.id, a));

  return {
    completedLessons: uniq(cloud.completedLessons, local.completedLessons),
    bookmarkedLessons: uniq(cloud.bookmarkedLessons, local.bookmarkedLessons),
    markedQuestions: uniq(cloud.markedQuestions, local.markedQuestions),
    notes: { ...cloud.notes, ...local.notes },
    quizAttempts: Array.from(attemptsMap.values()).slice(-120),
    flashcardReviews: { ...cloud.flashcardReviews, ...local.flashcardReviews },
    studyMinutes: Math.max(cloud.studyMinutes, local.studyMinutes),
    streakDays: Math.max(cloud.streakDays, local.streakDays),
    lastStudyDate:
      local.lastStudyDate > cloud.lastStudyDate ? local.lastStudyDate : cloud.lastStudyDate,
    weeklyMinutes: cloud.weeklyMinutes.map((v, i) => Math.max(v, local.weeklyMinutes[i] || 0)),
    recentLessons: uniq(local.recentLessons, cloud.recentLessons).slice(0, 10),
    dailyChallengeDoneDate: local.dailyChallengeDoneDate || cloud.dailyChallengeDoneDate,
    preferredVoice: local.preferredVoice || cloud.preferredVoice || 'Charon',
  };
}
