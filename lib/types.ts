export type Difficulty = "intro" | "standard" | "advanced";
export type QuizType = "multiple-choice" | "true-false" | "scenario";
export type CardRating = "easy" | "medium" | "hard";
export type MasteryState = "known" | "needs-work" | "unseen";

export type TopicMeta = {
  id: string;
  name: string;
  shortDescription: string;
  category: string;
  color: string;
  icon: string;
};

export type Flashcard = {
  id: string;
  front: string;
  back: string;
  topic: string;
  subtopic: string;
  difficulty: Difficulty;
  tags?: string[];
};

export type QuizQuestion = {
  id: string;
  type: QuizType;
  topic: string;
  subtopic: string;
  difficulty: Difficulty;
  prompt: string;
  explanation: string;
  options?: string[];
  answer: string | boolean;
  scenario?: string;
};

export type CardProgress = {
  id: string;
  rating?: CardRating;
  mastery: MasteryState;
  favorite: boolean;
  intervalDays: number;
  easeFactor: number;
  lastReviewedAt?: string;
  dueDate?: string;
  reviewCount: number;
};

export type QuizAttempt = {
  id: string;
  questionId: string;
  topic: string;
  correct: boolean;
  answeredAt: string;
};

export type QuizSessionResult = {
  id: string;
  topic: string;
  stageId?: string;
  difficulty: Difficulty | "mixed";
  score: number;
  total: number;
  percentage: number;
  streakAtEnd: number;
  completedAt: string;
  weakTopics: string[];
};

export type Badge = {
  id: string;
  label: string;
  description: string;
  unlockedAt?: string;
};

export type StudyState = {
  cards: Record<string, CardProgress>;
  quizAttempts: QuizAttempt[];
  quizSessions: QuizSessionResult[];
  streak: number;
  lastStudyDate?: string;
  xp: number;
  level: number;
  badges: Badge[];
  preferredTopic?: string;
  darkMode: boolean;
};

export type TopicInsight = {
  topic: string;
  accuracy: number;
  mastery: number;
  dueCount: number;
  weakScore: number;
};

export type StudyBackup = {
  version: 1;
  exportedAt: string;
  app: "wset3-study-app";
  state: StudyState;
};
