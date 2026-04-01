"use client";

import { useStudy } from "@/components/study-provider";
import { EmptyState, Meter, SectionCard, Shell, StatCard } from "@/components/ui";
import { getJourneyProgress, getNextJourneyGateLabel } from "@/lib/journey";
import { getMasteryCounts, getTopicInsights, getTopicName } from "@/lib/study-engine";

export function ProgressScreen() {
  const { state, hydrated } = useStudy();

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Loading progress">
          <p className="text-slate-300">Gathering mastery, streaks, and quiz performance by topic.</p>
        </SectionCard>
      </Shell>
    );
  }

  const mastery = getMasteryCounts(state);
  const insights = getTopicInsights(state).sort((left, right) => left.mastery - right.mastery);
  const journey = getJourneyProgress(state);

  return (
    <Shell>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="XP" value={String(state.xp)} hint="Progress from active study, not passive browsing." />
        <StatCard label="Level" value={`Lv ${state.level}`} hint="Challenge rises as mastery improves." />
        <StatCard label="Known cards" value={String(mastery.known)} hint={`Out of ${mastery.allCards} total flashcards.`} />
        <StatCard label="Needs work" value={String(mastery.needsWork)} hint="Cards marked hard or still unstable." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <SectionCard title="Journey progress" eyebrow="Unlock system">
          <p className="text-sm leading-6 text-slate-300">Next gate: {getNextJourneyGateLabel(state)}</p>
          <div className="mt-5 space-y-4">
            {journey.map((entry) => (
              <div key={entry.stage.id} className="space-y-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-white">{entry.stage.order}. {entry.stage.title}</p>
                  <p className="text-sm text-slate-300">{entry.passed ? "Cleared" : entry.unlocked ? "Open" : "Locked"}</p>
                </div>
                <Meter label="Known cards" leftValue={String(entry.knownCards)} rightValue={String(entry.stage.gate.minimumKnownCards)} percent={(entry.knownCards / entry.stage.gate.minimumKnownCards) * 100} />
                <Meter label="Quiz sessions" leftValue={String(entry.quizSessions)} rightValue={String(entry.stage.gate.minimumQuizSessions)} percent={(entry.quizSessions / entry.stage.gate.minimumQuizSessions) * 100} />
                <Meter label="Quiz accuracy" leftValue={`${entry.quizAccuracy}%`} rightValue={`${entry.stage.gate.minimumQuizAccuracy}%`} percent={(entry.quizAccuracy / entry.stage.gate.minimumQuizAccuracy) * 100} />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Topic performance" eyebrow="Mastery and accuracy">
          <div className="space-y-5">
            {insights.map((insight) => (
              <div key={insight.topic} className="space-y-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{getTopicName(insight.topic)}</p>
                <Meter label="Mastery" leftValue={`${insight.mastery}%`} rightValue="100%" percent={insight.mastery} />
                <Meter label="Quiz accuracy" leftValue={`${insight.accuracy}%`} rightValue="100%" percent={insight.accuracy} />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Recent quiz sessions" eyebrow="Score history">
          {state.quizSessions.length ? (
            <div className="space-y-3">
              {state.quizSessions.slice(0, 6).map((session) => (
                <div key={session.id} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{session.topic === "all" ? "Mixed quiz" : getTopicName(session.topic)}</p>
                      <p className="text-sm text-slate-300">{session.score}/{session.total} correct</p>
                    </div>
                    <p className="text-lg font-semibold text-white">{session.percentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No quiz history yet" description="Complete a quiz to populate score trends and weak-area signals." />
          )}
        </SectionCard>
      </div>
    </Shell>
  );
}
