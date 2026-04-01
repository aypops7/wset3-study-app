import { flashcards, quizQuestions } from "@/data/content";
import { getCardProgress, getTopicName } from "@/lib/study-engine";
import { StudyState } from "@/lib/types";

export type JourneyContentFilter = {
  topic: string;
  subtopics?: string[];
};

export type JourneyStage = {
  id: string;
  order: number;
  title: string;
  shortLabel: string;
  description: string;
  content: JourneyContentFilter[];
  gate: {
    minimumKnownCards: number;
    minimumQuizAccuracy: number;
    minimumQuizSessions: number;
  };
};

export type JourneyStageProgress = {
  stage: JourneyStage;
  unlocked: boolean;
  passed: boolean;
  knownCards: number;
  totalCards: number;
  quizSessions: number;
  quizAccuracy: number;
  remainingKnownCards: number;
  remainingQuizSessions: number;
  remainingAccuracy: number;
};

export const journeyStages: JourneyStage[] = [
  {
    id: "foundations-trail",
    order: 1,
    title: "Foundations Trail",
    shortLabel: "Foundations",
    description: "Climate, viticulture, winemaking, and tasting structure. This is the core language that makes the rest of WSET 3 easier to retain.",
    content: [{ topic: "production" }, { topic: "tasting" }],
    gate: {
      minimumKnownCards: 4,
      minimumQuizAccuracy: 70,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "grape-trail",
    order: 2,
    title: "Grape Trail",
    shortLabel: "Grapes",
    description: "Build fast recognition of white and black grape styles before moving into larger regional complexity.",
    content: [{ topic: "white-grapes" }, { topic: "black-grapes" }],
    gate: {
      minimumKnownCards: 5,
      minimumQuizAccuracy: 70,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "france-italy-route",
    order: 3,
    title: "France and Italy Route",
    shortLabel: "France + Italy",
    description: "Learn the classic Old World anchors first: Bordeaux, Burgundy, Loire, Piedmont, Tuscany, and Amarone logic.",
    content: [
      { topic: "regions", subtopics: ["France", "Bordeaux", "Burgundy", "Loire", "Italy", "Chianti Classico"] },
    ],
    gate: {
      minimumKnownCards: 5,
      minimumQuizAccuracy: 70,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "spain-germany-route",
    order: 4,
    title: "Spain and Germany Route",
    shortLabel: "Spain + Germany",
    description: "Move into Rioja, Jerez, Mosel, Trocken, Kabinett, and why Riesling thrives in Germany.",
    content: [{ topic: "regions", subtopics: ["Spain", "Rioja", "Germany", "Portugal", "Climate patterns"] }],
    gate: {
      minimumKnownCards: 5,
      minimumQuizAccuracy: 72,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "new-world-route",
    order: 5,
    title: "New World Route",
    shortLabel: "New World",
    description: "Lock in the benchmark New World associations that show up repeatedly in comparative study and exam recall.",
    content: [{ topic: "regions", subtopics: ["USA", "New Zealand", "Argentina", "Chile", "South Africa"] }],
    gate: {
      minimumKnownCards: 4,
      minimumQuizAccuracy: 72,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "sparkling-ascent",
    order: 6,
    title: "Sparkling Ascent",
    shortLabel: "Sparkling",
    description: "Traditional method, tank method, and house-style blending before you move into fortified logic.",
    content: [{ topic: "sparkling-fortified", subtopics: ["Sparkling production", "Prosecco", "Champagne"] }],
    gate: {
      minimumKnownCards: 4,
      minimumQuizAccuracy: 75,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "fortified-cellar",
    order: 7,
    title: "Fortified Cellar",
    shortLabel: "Fortified",
    description: "Port and Sherry sub-styles reward process thinking, especially spirit addition, flor, and oxidation.",
    content: [{ topic: "sparkling-fortified", subtopics: ["Fortified production", "Port", "Sherry", "Fortified study"] }],
    gate: {
      minimumKnownCards: 5,
      minimumQuizAccuracy: 75,
      minimumQuizSessions: 2,
    },
  },
  {
    id: "service-finish",
    order: 8,
    title: "Service Finish",
    shortLabel: "Service",
    description: "Storage, service, and pairing tie technical knowledge back to real-world wine communication and hospitality.",
    content: [{ topic: "service" }],
    gate: {
      minimumKnownCards: 2,
      minimumQuizAccuracy: 70,
      minimumQuizSessions: 1,
    },
  },
];

function matchesStageContent(item: { topic: string; subtopic?: string }, stage: JourneyStage) {
  return stage.content.some((filter) => {
    if (item.topic !== filter.topic) {
      return false;
    }

    if (!filter.subtopics?.length) {
      return true;
    }

    return item.subtopic ? filter.subtopics.includes(item.subtopic) : false;
  });
}

function getStageQuizStats(state: StudyState, stage: JourneyStage) {
  const sessions = state.quizSessions.filter((session) => session.stageId === stage.id);
  const averageAccuracy = sessions.length
    ? Math.round(sessions.reduce((sum, session) => sum + session.percentage, 0) / sessions.length)
    : 0;

  return {
    sessions: sessions.length,
    accuracy: averageAccuracy,
  };
}

export function getJourneyProgress(state: StudyState): JourneyStageProgress[] {
  const progress: JourneyStageProgress[] = [];

  journeyStages.forEach((stage, index) => {
    const stageCards = flashcards.filter((card) => matchesStageContent(card, stage));
    const knownCards = stageCards.filter((card) => getCardProgress(state, card.id).mastery === "known").length;
    const quiz = getStageQuizStats(state, stage);
    const previousPassed = index === 0 ? true : progress[index - 1]?.passed;
    const passed =
      knownCards >= stage.gate.minimumKnownCards &&
      quiz.sessions >= stage.gate.minimumQuizSessions &&
      quiz.accuracy >= stage.gate.minimumQuizAccuracy;

    progress.push({
      stage,
      unlocked: index === 0 ? true : Boolean(previousPassed),
      passed,
      knownCards,
      totalCards: stageCards.length,
      quizSessions: quiz.sessions,
      quizAccuracy: quiz.accuracy,
      remainingKnownCards: Math.max(0, stage.gate.minimumKnownCards - knownCards),
      remainingQuizSessions: Math.max(0, stage.gate.minimumQuizSessions - quiz.sessions),
      remainingAccuracy: Math.max(0, stage.gate.minimumQuizAccuracy - quiz.accuracy),
    });
  });

  return progress;
}

export function getUnlockedTopicIds(state: StudyState) {
  return Array.from(
    new Set(
      getJourneyProgress(state)
    .filter((entry) => entry.unlocked)
        .flatMap((entry) => entry.stage.content.map((filter) => filter.topic)),
    ),
  );
}

export function getCurrentJourneyStage(state: StudyState) {
  const progress = getJourneyProgress(state);
  return progress.find((entry) => entry.unlocked && !entry.passed) ?? progress[progress.length - 1];
}

export function getNextJourneyGateLabel(state: StudyState) {
  const current = getCurrentJourneyStage(state);
  if (!current) {
    return "Journey complete";
  }

  if (current.passed) {
    return "All stages cleared";
  }

  const needs: string[] = [];

  if (current.remainingKnownCards > 0) {
    needs.push(`${current.remainingKnownCards} more known cards`);
  }

  if (current.remainingQuizSessions > 0) {
    needs.push(`${current.remainingQuizSessions} more quiz sessions`);
  }

  if (current.quizSessions >= current.stage.gate.minimumQuizSessions && current.quizAccuracy < current.stage.gate.minimumQuizAccuracy) {
    needs.push(`raise quiz accuracy to ${current.stage.gate.minimumQuizAccuracy}%`);
  }

  return needs.join(" · ");
}

export function getJourneyStageTopicLabel(stage: JourneyStage) {
  return stage.content
    .map((filter) =>
      filter.subtopics?.length
        ? filter.subtopics.join(" · ")
        : getTopicName(filter.topic),
    )
    .join(" + ");
}

export function getJourneyStageById(stageId: string | null) {
  if (!stageId) {
    return undefined;
  }

  return journeyStages.find((stage) => stage.id === stageId);
}

export function getJourneyStageFlashcards(stage: JourneyStage) {
  return flashcards.filter((card) => matchesStageContent(card, stage));
}

export function getJourneyStageQuestions(stage: JourneyStage) {
  return quizQuestions.filter((question) => matchesStageContent(question, stage));
}

export function getUnlockedJourneyStages(state: StudyState) {
  return getJourneyProgress(state)
    .filter((entry) => entry.unlocked)
    .map((entry) => entry.stage);
}

export function getUnlockedStageIds(state: StudyState) {
  return getUnlockedJourneyStages(state).map((stage) => stage.id);
}
