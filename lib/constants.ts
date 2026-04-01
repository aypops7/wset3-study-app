import { Badge, StudyState } from "@/lib/types";

export const STORAGE_KEY = "wset3-study-app-state";
export const DAILY_GOAL = 12;
export const QUIZ_LENGTH = 6;

export const defaultBadges: Badge[] = [
  { id: "first-session", label: "First Pour", description: "Finish your first study session." },
  { id: "three-day-streak", label: "Cellar Rhythm", description: "Study for 3 straight days." },
  { id: "topic-master", label: "Region Closer", description: "Reach 80% mastery in any topic." },
  { id: "quiz-sharp", label: "Blind Taster", description: "Score 80% or better on a quiz." },
];

export const initialStudyState: StudyState = {
  cards: {},
  quizAttempts: [],
  quizSessions: [],
  streak: 0,
  xp: 0,
  level: 1,
  badges: defaultBadges,
  darkMode: false,
};
