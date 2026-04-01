"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";

import { STORAGE_KEY, initialStudyState } from "@/lib/constants";
import { getUnlockedStageIds, journeyStages } from "@/lib/journey";
import {
  getLevelFromXp,
  hydrateState,
  recordQuizSession,
  syncBadges,
  toggleFavorite as toggleFavoriteCard,
  updateCardReview,
} from "@/lib/study-engine";
import { CardRating, MasteryState, QuizQuestion, StudyBackup, StudyState } from "@/lib/types";

type StudyContextValue = {
  state: StudyState;
  hydrated: boolean;
  unlockCelebration: { stageId: string; title: string; nextTitle?: string } | null;
  reviewCard: (cardId: string, rating: CardRating, mastery: MasteryState) => void;
  toggleFavorite: (cardId: string) => void;
  finishQuiz: (result: {
    topic: string;
    stageId?: string;
    difficulty: "intro" | "standard" | "advanced" | "mixed";
    score: number;
    total: number;
    percentage: number;
    weakTopics: string[];
  }, answers: { question: QuizQuestion; correct: boolean }[]) => void;
  toggleDarkMode: () => void;
  setPreferredTopic: (topic: string) => void;
  resetProgress: () => void;
  exportProgress: () => StudyBackup;
  importProgress: (raw: string) => { ok: true } | { ok: false; error: string };
  dismissUnlockCelebration: () => void;
};

const StudyContext = createContext<StudyContextValue | null>(null);

function makeFreshInitialState(): StudyState {
  return {
    ...initialStudyState,
    badges: initialStudyState.badges.map((badge) => ({ ...badge })),
  };
}

function sanitizeImportedState(raw: unknown): StudyState {
  if (!raw || typeof raw !== "object") {
    throw new Error("That file does not contain valid study progress.");
  }

  const candidate = raw as Partial<StudyState>;
  const cards = candidate.cards && typeof candidate.cards === "object" ? candidate.cards : {};
  const quizAttempts = Array.isArray(candidate.quizAttempts) ? candidate.quizAttempts : [];
  const quizSessions = Array.isArray(candidate.quizSessions) ? candidate.quizSessions : [];
  const badges = Array.isArray(candidate.badges) ? candidate.badges : initialStudyState.badges;

  const xp = typeof candidate.xp === "number" && Number.isFinite(candidate.xp) ? Math.max(0, candidate.xp) : 0;
  const streak =
    typeof candidate.streak === "number" && Number.isFinite(candidate.streak) ? Math.max(0, candidate.streak) : 0;

  return syncBadges({
    ...makeFreshInitialState(),
    ...candidate,
    cards,
    quizAttempts,
    quizSessions,
    badges,
    xp,
    streak,
    level: getLevelFromXp(xp),
    preferredTopic: typeof candidate.preferredTopic === "string" ? candidate.preferredTopic : undefined,
    darkMode: Boolean(candidate.darkMode),
    lastStudyDate: typeof candidate.lastStudyDate === "string" ? candidate.lastStudyDate : undefined,
  });
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudyState>(makeFreshInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [unlockCelebration, setUnlockCelebration] = useState<StudyContextValue["unlockCelebration"]>(null);

  function applyProgressUpdate(updater: (current: StudyState) => StudyState) {
    setState((current) => {
      const beforeUnlocked = getUnlockedStageIds(current);
      const next = updater(current);
      const afterUnlocked = getUnlockedStageIds(next);
      const newlyUnlockedId = afterUnlocked.find((stageId) => !beforeUnlocked.includes(stageId));

      if (newlyUnlockedId) {
        const unlockedStage = journeyStages.find((stage) => stage.id === newlyUnlockedId);
        const previousStage = journeyStages.find((stage) => stage.id === beforeUnlocked[beforeUnlocked.length - 1]);

        if (unlockedStage) {
          setUnlockCelebration({
            stageId: unlockedStage.id,
            title: unlockedStage.title,
            nextTitle: previousStage?.title,
          });
        }
      }

      return next;
    });
  }

  useEffect(() => {
    const nextState = hydrateState(window.localStorage.getItem(STORAGE_KEY));
    nextState.level = getLevelFromXp(nextState.xp);
    setState(syncBadges(nextState));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    document.documentElement.classList.toggle("theme-dark", state.darkMode);
  }, [hydrated, state]);

  useEffect(() => {
    if (!unlockCelebration) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setUnlockCelebration(null);
    }, 4200);

    return () => window.clearTimeout(timeoutId);
  }, [unlockCelebration]);

  const value: StudyContextValue = {
    state,
    hydrated,
    unlockCelebration,
    reviewCard(cardId, rating, mastery) {
      applyProgressUpdate((current) => syncBadges(updateCardReview(current, cardId, rating, mastery)));
    },
    toggleFavorite(cardId) {
      setState((current) => toggleFavoriteCard(current, cardId));
    },
    finishQuiz(result, answers) {
      applyProgressUpdate((current) => syncBadges(recordQuizSession(current, result, answers)));
    },
    toggleDarkMode() {
      setState((current) => ({
        ...current,
        darkMode: !current.darkMode,
      }));
    },
    setPreferredTopic(topic) {
      setState((current) => ({
        ...current,
        preferredTopic: topic,
      }));
    },
    resetProgress() {
      setState(makeFreshInitialState());
      window.localStorage.removeItem(STORAGE_KEY);
    },
    exportProgress() {
      return {
        version: 1,
        exportedAt: new Date().toISOString(),
        app: "wset3-study-app",
        state,
      };
    },
    importProgress(raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<StudyBackup> | StudyState;
        const importedState =
          parsed && typeof parsed === "object" && "state" in parsed
            ? sanitizeImportedState((parsed as StudyBackup).state)
            : sanitizeImportedState(parsed);

        setState(importedState);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(importedState));
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Import failed.",
        };
      }
    },
    dismissUnlockCelebration() {
      setUnlockCelebration(null);
    },
  };

  return (
    <StudyContext.Provider value={value}>
      {children}
      {unlockCelebration ? (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
          <div className="pointer-events-auto w-full max-w-md rounded-[28px] border border-amber-200/30 bg-[linear-gradient(135deg,rgba(245,209,154,0.95),rgba(243,181,155,0.92))] p-5 text-slate-950 shadow-2xl shadow-amber-500/20">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-700">Stage unlocked</p>
            <p className="mt-2 text-2xl font-semibold">{unlockCelebration.title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-800">
              You cleared the previous tollgate and opened the next stretch of the journey.
            </p>
            <button
              type="button"
              onClick={() => setUnlockCelebration(null)}
              className="mt-4 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
            >
              Keep going
            </button>
          </div>
        </div>
      ) : null}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);

  if (!context) {
    throw new Error("useStudy must be used inside StudyProvider");
  }

  return context;
}
