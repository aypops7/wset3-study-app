import { flashcards, quizQuestions, topics } from "@/data/content";
import { DAILY_GOAL, initialStudyState } from "@/lib/constants";
import {
  Badge,
  CardProgress,
  CardRating,
  Flashcard,
  MasteryState,
  QuizQuestion,
  QuizSessionResult,
  StudyState,
  TopicInsight,
} from "@/lib/types";

const DAY_MS = 1000 * 60 * 60 * 24;

export function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getCardProgress(state: StudyState, cardId: string): CardProgress {
  return (
    state.cards[cardId] ?? {
      id: cardId,
      mastery: "unseen",
      favorite: false,
      intervalDays: 0,
      easeFactor: 2.4,
      reviewCount: 0,
    }
  );
}

export function getDueCards(state: StudyState, cardPool: Flashcard[] = flashcards) {
  const today = startOfToday();
  return cardPool.filter((card) => {
    const progress = getCardProgress(state, card.id);
    if (!progress.dueDate) {
      return true;
    }

    return new Date(progress.dueDate) <= today;
  });
}

export function getWeakTopicIds(state: StudyState, topicIds?: string[]) {
  return getTopicInsights(state)
    .filter((entry) => !topicIds || topicIds.includes(entry.topic))
    .sort((a, b) => b.weakScore - a.weakScore)
    .slice(0, 3)
    .map((topic) => topic.topic);
}

export function getRecommendedCards(state: StudyState, cardPool: Flashcard[] = flashcards, topicIds?: string[]) {
  const dueCards = getDueCards(state, cardPool);
  const weakTopics = new Set(getWeakTopicIds(state, topicIds));

  const prioritized = [...dueCards].sort((left, right) => {
    const leftWeak = weakTopics.has(left.topic) ? 1 : 0;
    const rightWeak = weakTopics.has(right.topic) ? 1 : 0;

    if (leftWeak !== rightWeak) {
      return rightWeak - leftWeak;
    }

    const leftProgress = getCardProgress(state, left.id);
    const rightProgress = getCardProgress(state, right.id);

    return leftProgress.reviewCount - rightProgress.reviewCount;
  });

  return prioritized.slice(0, DAILY_GOAL);
}

export function getFilteredCards(
  state: StudyState,
  cardPool: Flashcard[],
  selectedTopic: string,
  shuffle: boolean,
  onlyFavorites: boolean,
  onlyDifficult: boolean,
) {
  let cards = cardPool.filter((card) => selectedTopic === "all" || card.topic === selectedTopic);

  if (onlyFavorites) {
    cards = cards.filter((card) => getCardProgress(state, card.id).favorite);
  }

  if (onlyDifficult) {
    cards = cards.filter((card) => {
      const progress = getCardProgress(state, card.id);
      return progress.mastery === "needs-work" || progress.rating === "hard";
    });
  }

  if (shuffle) {
    return [...cards].sort(() => Math.random() - 0.5);
  }

  return cards;
}

export function getQuizSet(selectedTopic: string, difficulty: string, questionPool: QuizQuestion[] = quizQuestions) {
  let set = questionPool.filter((question) => selectedTopic === "all" || question.topic === selectedTopic);

  if (difficulty !== "mixed") {
    set = set.filter((question) => question.difficulty === difficulty);
  }

  return [...set].sort(() => Math.random() - 0.5).slice(0, 6);
}

export function getLevelFromXp(xp: number) {
  return Math.floor(xp / 120) + 1;
}

export function awardXp(state: StudyState, amount: number) {
  const xp = state.xp + amount;
  return {
    xp,
    level: getLevelFromXp(xp),
  };
}

export function updateCardReview(
  state: StudyState,
  cardId: string,
  rating: CardRating,
  mastery: MasteryState,
) {
  const current = getCardProgress(state, cardId);
  const today = startOfToday();

  const ratingAdjustments: Record<CardRating, { interval: number; ease: number; xp: number }> = {
    easy: { interval: Math.max(3, Math.round((current.intervalDays || 1) * current.easeFactor)), ease: 0.2, xp: 14 },
    medium: { interval: Math.max(2, Math.round((current.intervalDays || 1) * 1.6)), ease: 0.05, xp: 9 },
    hard: { interval: 1, ease: -0.2, xp: 5 },
  };

  const adjustment = ratingAdjustments[rating];
  const nextDue = new Date(today.getTime() + adjustment.interval * DAY_MS);

  const updated: CardProgress = {
    ...current,
    rating,
    mastery,
    intervalDays: adjustment.interval,
    easeFactor: Math.min(2.8, Math.max(1.5, current.easeFactor + adjustment.ease)),
    lastReviewedAt: today.toISOString(),
    dueDate: nextDue.toISOString(),
    reviewCount: current.reviewCount + 1,
  };

  const streakState = updateStreak(state);
  const xpState = awardXp(streakState, adjustment.xp);

  return {
    ...streakState,
    ...xpState,
    cards: {
      ...state.cards,
      [cardId]: updated,
    },
  };
}

export function toggleFavorite(state: StudyState, cardId: string) {
  const current = getCardProgress(state, cardId);

  return {
    ...state,
    cards: {
      ...state.cards,
      [cardId]: {
        ...current,
        favorite: !current.favorite,
      },
    },
  };
}

export function recordQuizSession(
  state: StudyState,
  result: Omit<QuizSessionResult, "id" | "completedAt" | "streakAtEnd">,
  answers: { question: QuizQuestion; correct: boolean }[],
) {
  const streakState = updateStreak(state);
  const xpBase = result.percentage >= 80 ? 40 : result.percentage >= 60 ? 26 : 16;
  const xpState = awardXp(streakState, xpBase);

  const session: QuizSessionResult = {
    ...result,
    id: crypto.randomUUID(),
    streakAtEnd: streakState.streak,
    completedAt: new Date().toISOString(),
  };

  const attempts = answers.map((entry) => ({
    id: crypto.randomUUID(),
    questionId: entry.question.id,
    topic: entry.question.topic,
    correct: entry.correct,
    answeredAt: new Date().toISOString(),
  }));

  return {
    ...streakState,
    ...xpState,
    quizSessions: [session, ...state.quizSessions].slice(0, 30),
    quizAttempts: [...attempts, ...state.quizAttempts].slice(0, 200),
  };
}

export function updateStreak(state: StudyState) {
  const today = toISODate(new Date());
  const yesterday = toISODate(new Date(Date.now() - DAY_MS));

  if (state.lastStudyDate === today) {
    return state;
  }

  const streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;

  return {
    ...state,
    streak,
    lastStudyDate: today,
  };
}

export function getTopicInsights(state: StudyState): TopicInsight[] {
  return topics.map((topic) => {
    const topicCards = flashcards.filter((card) => card.topic === topic.id);
    const topicAttempts = state.quizAttempts.filter((attempt) => attempt.topic === topic.id);

    const masteredCount = topicCards.filter((card) => getCardProgress(state, card.id).mastery === "known").length;
    const dueCount = topicCards.filter((card) => {
      const progress = getCardProgress(state, card.id);
      return !progress.dueDate || new Date(progress.dueDate) <= startOfToday();
    }).length;

    const accuracy = topicAttempts.length
      ? Math.round((topicAttempts.filter((attempt) => attempt.correct).length / topicAttempts.length) * 100)
      : 0;
    const mastery = topicCards.length ? Math.round((masteredCount / topicCards.length) * 100) : 0;
    const weakScore = (100 - accuracy) * 0.6 + (100 - mastery) * 0.4 + dueCount * 4;

    return {
      topic: topic.id,
      accuracy,
      mastery,
      dueCount,
      weakScore,
    };
  });
}

export function getTopicName(topicId: string) {
  return topics.find((topic) => topic.id === topicId)?.name ?? topicId;
}

export function getWeakAreasLabel(state: StudyState, topicIds?: string[]) {
  return getWeakTopicIds(state, topicIds).map((topicId) => getTopicName(topicId));
}

export function getDailyPlan(state: StudyState, cardPool: Flashcard[] = flashcards, topicIds?: string[]) {
  const recommended = getRecommendedCards(state, cardPool, topicIds);
  const weakTopics = getWeakAreasLabel(state, topicIds);

  return {
    dueToday: getDueCards(state, cardPool).length,
    recommendedCount: recommended.length,
    recommendedTopic:
      weakTopics[0] ??
      topics.find((topic) => recommended[0] && topic.id === recommended[0].topic)?.name ??
      "Mixed foundations",
    weakTopics,
  };
}

export function getMasteryCounts(state: StudyState) {
  const allCards = flashcards.length;
  const known = flashcards.filter((card) => getCardProgress(state, card.id).mastery === "known").length;
  const needsWork = flashcards.filter((card) => getCardProgress(state, card.id).mastery === "needs-work").length;

  return {
    allCards,
    known,
    needsWork,
    masteryPct: Math.round((known / allCards) * 100),
  };
}

export function hydrateState(input: string | null): StudyState {
  if (!input) {
    return initialStudyState;
  }

  try {
    const parsed = JSON.parse(input) as StudyState;
    return {
      ...initialStudyState,
      ...parsed,
      badges: parsed.badges?.length ? parsed.badges : initialStudyState.badges,
    };
  } catch {
    return initialStudyState;
  }
}

export function syncBadges(state: StudyState): StudyState {
  const unlocked = new Set(
    state.badges.filter((badge) => badge.unlockedAt).map((badge) => badge.id),
  );
  const nextBadges: Badge[] = state.badges.map((badge) => ({ ...badge }));
  const insights = getTopicInsights(state);

  const unlock = (badgeId: string) => {
    if (unlocked.has(badgeId)) {
      return;
    }

    const badge = nextBadges.find((entry) => entry.id === badgeId);
    if (badge) {
      badge.unlockedAt = new Date().toISOString();
      unlocked.add(badgeId);
    }
  };

  if (state.xp > 0 || state.lastStudyDate) {
    unlock("first-session");
  }

  if (state.streak >= 3) {
    unlock("three-day-streak");
  }

  if (state.quizSessions.some((session) => session.percentage >= 80)) {
    unlock("quiz-sharp");
  }

  if (insights.some((topic) => topic.mastery >= 80)) {
    unlock("topic-master");
  }

  return {
    ...state,
    badges: nextBadges,
  };
}
