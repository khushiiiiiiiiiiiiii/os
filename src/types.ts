export type SyllabusTier = 'official' | 'supporting' | 'enrichment';

export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'GATE Advanced';

export type NavSection =
  | 'dashboard'
  | 'syllabus'
  | 'labs'
  | 'practice'
  | 'revision'
  | 'professor';

export type PracticeTab = 'quiz' | 'pyq' | 'analytics';
export type RevisionTab = 'notes' | 'flashcards' | 'formulas' | 'roadmap' | 'bookmarks';
export type LabId =
  | 'cpu'
  | 'states'
  | 'sync'
  | 'banker'
  | 'paging'
  | 'replacement'
  | 'disk'
  | 'files'
  | 'io';

export interface MiniQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FormulaSnippet {
  label: string;
  expression: string;
  meaning: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  tier: SyllabusTier;
  readMinutes: number;
  introduction: string;
  whyItMatters: string;
  prerequisites: string[];
  analogy: string;
  level1Beginner: string[];
  level2Technical: string[];
  level3Gate: string[];
  subtopicsCovered: string[];
  workedExample: {
    title: string;
    problem: string;
    steps: string[];
    answer: string;
  };
  formulas: FormulaSnippet[];
  pseudocode?: string;
  gateRelevance: string;
  commonMistakes: string[];
  quickSummary: string[];
  linkedLab?: LabId;
  miniQuiz: MiniQuizItem[];
}

export interface SyllabusModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  tagline: string;
  tier: SyllabusTier;
  weightage: string;
  quoteIndex: number;
  lessons: Lesson[];
}

export interface QuestionItem {
  id: string;
  moduleId: string;
  subtopic: string;
  sourceKind: 'pyq-reconstruction' | 'practice';
  yearLabel?: string;
  authenticityNote: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  correctIndices?: number[];
  solution: string[];
  conceptTested: string;
  shortcut: string;
  whyOthersWrong?: string;
  commonMistake: string;
  relatedConcepts: string[];
}

export interface FormulaEntry {
  id: string;
  moduleId: string;
  category: string;
  name: string;
  expression: string;
  variables: { symbol: string; meaning: string }[];
  whenToUse: string;
  workedExample: string;
  commonMistake: string;
}

export interface ComparisonTable {
  id: string;
  title: string;
  moduleId: string;
  headers: string[];
  rows: string[][];
}

export interface FlashcardItem {
  id: string;
  moduleId: string;
  front: string;
  back: string;
  hint: string;
  quoteLine: string;
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  moduleIds: string[];
  focus: string;
  targetHours: string;
  checkpoint: string;
}

export interface GojoQuote {
  id: string;
  text: string;
  context: string;
  voicePrompt: string;
}

export interface QuizAttempt {
  id: string;
  questionId: string;
  moduleId: string;
  isCorrect: boolean;
  timeSeconds: number;
  answeredAt: string;
}

export interface FlashcardReview {
  cardId: string;
  box: number; // Leitner 1..5
  nextReviewAt: string;
  lastResult: 'easy' | 'good' | 'again';
}

export interface UserProgress {
  completedLessons: string[];
  bookmarkedLessons: string[];
  markedQuestions: string[];
  notes: Record<string, string>;
  quizAttempts: QuizAttempt[];
  flashcardReviews: Record<string, FlashcardReview>;
  studyMinutes: number;
  streakDays: number;
  lastStudyDate: string;
  weeklyMinutes: number[]; // Mon..Sun
  recentLessons: string[];
  dailyChallengeDoneDate: string | null;
  preferredVoice: 'Charon' | 'Fenrir' | 'Puck' | 'Kore' | 'Zephyr';
  updatedAt?: string;
}
