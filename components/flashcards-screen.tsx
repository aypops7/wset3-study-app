"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { flashcards, topics } from "@/data/content";
import { useStudy } from "@/components/study-provider";
import { EmptyState, Pill, SectionCard, Shell } from "@/components/ui";
import { getCurrentJourneyStage, getJourneyStageById, getJourneyStageFlashcards } from "@/lib/journey";
import { getCardProgress, getDueCards, getFilteredCards, getRecommendedCards, getTopicName } from "@/lib/study-engine";
import { MasteryState } from "@/lib/types";

export function FlashcardsScreen() {
  const { state, hydrated, reviewCard, toggleFavorite } = useStudy();
  const searchParams = useSearchParams();
  const stageFilter = getJourneyStageById(searchParams.get("stage"));
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [shuffle, setShuffle] = useState(false);
  const [studyToday, setStudyToday] = useState(!stageFilter);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyDifficult, setOnlyDifficult] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteryChoice, setMasteryChoice] = useState<MasteryState>("known");
  const currentStage = getCurrentJourneyStage(state);
  const activeStage = stageFilter ?? currentStage.stage;
  const stageCards = getJourneyStageFlashcards(activeStage);
  const visibleTopics = topics.filter((topic) => stageCards.some((card) => card.topic === topic.id));

  const cards = studyToday
    ? getRecommendedCards(state, stageCards, visibleTopics.map((topic) => topic.id))
    : getFilteredCards(state, stageCards, selectedTopic, shuffle, onlyFavorites, onlyDifficult);
  const currentCard = cards[index];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [selectedTopic, shuffle, studyToday, onlyFavorites, onlyDifficult, searchParams]);

  useEffect(() => {
    if (stageFilter) {
      setStudyToday(false);
      setSelectedTopic("all");
    }
  }, [stageFilter]);

  useEffect(() => {
    if (!currentCard) {
      return;
    }

    const progress = getCardProgress(state, currentCard.id);
    setMasteryChoice(progress.mastery === "needs-work" ? "needs-work" : "known");
  }, [currentCard, state]);

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Preparing flashcards">
          <p className="text-slate-300">Loading your due cards and saved preferences.</p>
        </SectionCard>
      </Shell>
    );
  }

  const dueToday = getDueCards(state, stageCards).length;

  const handleReview = (rating: "easy" | "medium" | "hard") => {
    if (!currentCard) {
      return;
    }

    reviewCard(currentCard.id, rating, masteryChoice);
    setFlipped(false);
    setIndex((current) => (current + 1 < cards.length ? current + 1 : 0));
  };

  return (
    <Shell>
      <SectionCard
        title="Flashcards"
        eyebrow="Short study reps"
        action={<p className="text-sm text-slate-300">{dueToday} due today</p>}
      >
        <p className="mb-4 text-sm leading-6 text-slate-300">
          {stageFilter ? (
            <>
              Stage review: <span className="font-semibold text-white">{stageFilter.title}</span>. This set is filtered to the topics in that journey stage.
            </>
          ) : (
            <>
              Current journey stage: <span className="font-semibold text-white">{currentStage.stage.title}</span>. This study set stays inside the current stage until you clear the next tollgate.
            </>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <Pill active={studyToday} onClick={() => setStudyToday(true)}>
            Study today
          </Pill>
          <Pill active={!studyToday} onClick={() => setStudyToday(false)}>
            Browse all cards
          </Pill>
          <Pill active={shuffle} onClick={() => setShuffle((current) => !current)}>
            Shuffle
          </Pill>
          <Pill active={onlyFavorites} onClick={() => setOnlyFavorites((current) => !current)}>
            Favorites
          </Pill>
          <Pill active={onlyDifficult} onClick={() => setOnlyDifficult((current) => !current)}>
            Needs work
          </Pill>
        </div>
        {!studyToday ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill active={selectedTopic === "all"} onClick={() => setSelectedTopic("all")}>
              All topics
            </Pill>
            {visibleTopics.map((topic) => (
              <Pill key={topic.id} active={selectedTopic === topic.id} onClick={() => setSelectedTopic(topic.id)}>
                {topic.name}
              </Pill>
            ))}
          </div>
        ) : null}
      </SectionCard>

      {!currentCard ? (
        <div className="mt-6">
          <EmptyState
            title="No cards match this filter"
            description="Try switching off favorites or needs-work filters, or return to Study today mode."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="panel">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">{getTopicName(currentCard.topic)}</p>
                <p className="text-sm text-slate-300">
                  {currentCard.subtopic} · {currentCard.difficulty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleFavorite(currentCard.id)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  getCardProgress(state, currentCard.id).favorite
                    ? "border-amber-300/40 bg-amber-300/14 text-amber-50"
                    : "border-white/10 bg-white/6 text-slate-200"
                }`}
              >
                Favorite
              </button>
            </div>

            <button type="button" onClick={() => setFlipped((current) => !current)} className="study-card mt-5 w-full text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                {flipped ? "Answer" : "Question"}
              </p>
              <p className="mt-5 text-2xl font-semibold leading-tight text-white">
                {flipped ? currentCard.back : currentCard.front}
              </p>
              <p className="mt-10 text-sm text-slate-300">{flipped ? "Tap to hide answer" : "Tap to reveal answer"}</p>
            </button>

            <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-300">
              <span>
                Card {index + 1} of {cards.length}
              </span>
              <span>{currentCard.tags?.join(" · ")}</span>
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">Review signal</p>
            <h2 className="text-xl font-semibold text-white">Tell the app how this card felt.</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill active={masteryChoice === "known"} onClick={() => setMasteryChoice("known")}>
                Known
              </Pill>
              <Pill active={masteryChoice === "needs-work"} onClick={() => setMasteryChoice("needs-work")}>
                Needs work
              </Pill>
            </div>

            <div className="mt-5 grid gap-3">
              <button type="button" onClick={() => handleReview("easy")} className="rating-button rating-easy">
                Easy · longer review interval
              </button>
              <button type="button" onClick={() => handleReview("medium")} className="rating-button rating-medium">
                Medium · keep it in the rotation
              </button>
              <button type="button" onClick={() => handleReview("hard")} className="rating-button rating-hard">
                Hard · show again sooner
              </button>
            </div>

            <div className="mt-6 rounded-[24px] border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Why this flow works</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                WSET recall improves when climate, grape, region, and style links are revisited in short cycles. This review
                setting keeps due cards active while surfacing weak topics earlier.
              </p>
            </div>
          </section>
        </div>
      )}

      <SectionCard title="Sample content in this MVP" eyebrow="Seed data">
        <p className="text-sm leading-6 text-slate-300">
          The first pass includes {flashcards.length} sample flashcards across foundations, grapes, regions, sparkling and
          fortified wine, and service. Content is separated from UI so you can scale the study bank later without touching
          the screen logic.
        </p>
      </SectionCard>
    </Shell>
  );
}
