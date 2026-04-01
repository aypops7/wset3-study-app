"use client";

import Link from "next/link";

import { flashcards, topics } from "@/data/content";
import { useStudy } from "@/components/study-provider";
import { EmptyState, Meter, Pill, SectionCard, Shell, StatCard } from "@/components/ui";
import { getCurrentJourneyStage, getJourneyProgress, getJourneyStageFlashcards, getJourneyStageTopicLabel, getNextJourneyGateLabel } from "@/lib/journey";
import { Bolt, Flame, Star } from "@/lib/icons";
import { getDailyPlan, getMasteryCounts, getTopicInsights, getTopicName } from "@/lib/study-engine";

export function DashboardScreen() {
  const { state, hydrated } = useStudy();

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Loading your study cellar">
          <p className="text-slate-300">Preparing cards, quiz history, and your daily plan.</p>
        </SectionCard>
      </Shell>
    );
  }

  const currentStage = getCurrentJourneyStage(state);
  const stageCards = getJourneyStageFlashcards(currentStage.stage);
  const visibleTopicIds = Array.from(new Set(stageCards.map((card) => card.topic)));
  const plan = getDailyPlan(state, stageCards, visibleTopicIds);
  const mastery = getMasteryCounts(state);
  const journey = getJourneyProgress(state);
  const nextGate = getNextJourneyGateLabel(state);
  const topicInsights = getTopicInsights(state)
    .filter((entry) => visibleTopicIds.includes(entry.topic))
    .sort((left, right) => right.weakScore - left.weakScore)
    .slice(0, 4);
  const averageAccuracy =
    state.quizSessions.length > 0
      ? Math.round(state.quizSessions.reduce((sum, session) => sum + session.percentage, 0) / state.quizSessions.length)
      : 0;

  return (
    <Shell>
      <section className="hero-panel">
        <div className="space-y-4">
          <p className="eyebrow">WSET Level 3 MVP</p>
          <div className="space-y-2">
            <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Short, repeatable study sessions built for a busy week.
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
              Today&apos;s path blends due review with weak-topic repair and stage unlocks so you always know what to clear next.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/flashcards" className="primary-button">
              Start today&apos;s cards
            </Link>
            <Link href="/quiz" className="secondary-button">
              Take a quick quiz
            </Link>
          </div>
        </div>
        <div className="rounded-[28px] border border-white/10 bg-black/15 p-5">
          <p className="text-sm font-semibold text-slate-200">Current stage</p>
          <p className="mt-3 text-3xl font-semibold text-white">{currentStage.stage.shortLabel}</p>
          <p className="mt-2 text-sm text-slate-300">{getJourneyStageTopicLabel(currentStage.stage)}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Next gate</p>
          <p className="mt-2 text-sm text-slate-100">{nextGate}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Pill>{plan.recommendedCount} cards queued</Pill>
            <Pill>{plan.dueToday} due now</Pill>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="XP" value={String(state.xp)} hint="Earned from card reviews and quiz sessions." />
        <StatCard label="Level" value={`Lv ${state.level}`} hint="Every 120 XP opens the next tier." />
        <StatCard label="Streak" value={`${state.streak}d`} hint="Any study action keeps the streak alive." />
        <StatCard label="Quiz Accuracy" value={`${averageAccuracy}%`} hint="Average across recent quiz sessions." />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="Journey map" eyebrow="Tollgates">
          <div className="grid gap-3">
            {journey.map((entry) => (
              <div
                key={entry.stage.id}
                className={`rounded-[24px] border p-4 ${
                  entry.passed
                    ? "border-emerald-300/25 bg-emerald-300/10"
                    : entry.unlocked
                      ? "border-amber-300/25 bg-amber-300/10"
                      : "border-white/10 bg-white/5 opacity-70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">Stage {entry.stage.order}</p>
                    <p className="text-lg font-semibold text-white">{entry.stage.title}</p>
                    <p className="mt-2 text-sm text-slate-300">{entry.stage.description}</p>
                  </div>
                  {entry.unlocked ? (
                    <Link href={`/flashcards?stage=${entry.stage.id}`} className="secondary-button">
                      {entry.passed ? "Review" : "Open"}
                    </Link>
                  ) : (
                    <Pill>Locked</Pill>
                  )}
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <Meter
                    label="Known cards"
                    leftValue={String(entry.knownCards)}
                    rightValue={String(entry.stage.gate.minimumKnownCards)}
                    percent={(entry.knownCards / entry.stage.gate.minimumKnownCards) * 100}
                  />
                  <Meter
                    label="Quiz sessions"
                    leftValue={String(entry.quizSessions)}
                    rightValue={String(entry.stage.gate.minimumQuizSessions)}
                    percent={(entry.quizSessions / entry.stage.gate.minimumQuizSessions) * 100}
                  />
                  <Meter
                    label="Quiz accuracy"
                    leftValue={`${entry.quizAccuracy}%`}
                    rightValue={`${entry.stage.gate.minimumQuizAccuracy}%`}
                    percent={(entry.quizAccuracy / entry.stage.gate.minimumQuizAccuracy) * 100}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Study today" eyebrow="Recommended path">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
              <p className="text-sm text-slate-300">Cards due today</p>
              <p className="mt-2 text-3xl font-semibold text-white">{plan.dueToday}</p>
              <p className="mt-2 text-sm text-slate-300">Limited to unlocked journey stages and prioritized by weak areas.</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
              <p className="text-sm text-slate-300">Overall mastery</p>
              <p className="mt-2 text-3xl font-semibold text-white">{mastery.masteryPct}%</p>
              <p className="mt-2 text-sm text-slate-300">
                {mastery.known} known / {flashcards.length} total cards
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {topicInsights.map((insight) => (
              <Meter
                key={insight.topic}
                label={getTopicName(insight.topic)}
                leftValue={`${insight.mastery}% mastery`}
                rightValue={`${insight.accuracy}% quiz`}
                percent={(insight.mastery + insight.accuracy) / 2}
              />
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {plan.weakTopics.length ? plan.weakTopics.map((topic) => <Pill key={topic}>{topic}</Pill>) : <Pill>Strong coverage so far</Pill>}
          </div>
        </SectionCard>

        <SectionCard title="Milestones" eyebrow="Motivation">
          <div className="grid gap-3">
            {state.badges.map((badge) => (
              <div key={badge.id} className={`rounded-[22px] border p-4 ${badge.unlockedAt ? "border-amber-300/30 bg-amber-300/12" : "border-white/10 bg-white/5"}`}>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full p-2 ${badge.unlockedAt ? "bg-amber-200/20 text-amber-100" : "bg-white/8 text-slate-400"}`}>
                    {badge.id === "first-session" ? <Bolt className="h-4 w-4" /> : badge.id === "three-day-streak" ? <Flame className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{badge.label}</p>
                    <p className="text-sm text-slate-300">{badge.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Browse the syllabus" eyebrow="Topic architecture">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => (
            <Link key={topic.id} href="/topics" className="rounded-[24px] border border-white/10 bg-white/5 p-4 transition hover:bg-white/8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{topic.category}</p>
              <p className="mt-2 text-lg font-semibold text-white">{topic.name}</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">{topic.shortDescription}</p>
            </Link>
          ))}
        </div>
      </SectionCard>

      {state.quizSessions.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No quiz sessions yet"
            description="Run a short mixed quiz to start generating weak-area recommendations and topic accuracy trends."
          />
        </div>
      ) : null}
    </Shell>
  );
}
