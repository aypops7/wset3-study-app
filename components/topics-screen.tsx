"use client";

import Link from "next/link";

import { flashcards, topics } from "@/data/content";
import { useStudy } from "@/components/study-provider";
import { Meter, Pill, SectionCard, Shell } from "@/components/ui";
import { getJourneyProgress, getUnlockedTopicIds } from "@/lib/journey";
import { getTopicInsights } from "@/lib/study-engine";

export function TopicsScreen() {
  const { state, hydrated } = useStudy();

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Loading topic browser">
          <p className="text-slate-300">Organizing your WSET map by foundations, grapes, regions, and service.</p>
        </SectionCard>
      </Shell>
    );
  }

  const insights = getTopicInsights(state);
  const unlockedTopics = getUnlockedTopicIds(state);
  const journey = getJourneyProgress(state);

  return (
    <Shell>
      <SectionCard title="Topic browser" eyebrow="WSET structure">
        <p className="text-sm leading-6 text-slate-300">
          The content is now organized as a guided journey. Clear each tollgate to open the next section, so study feels paced and purposeful instead of wide open all at once.
        </p>
      </SectionCard>

      <SectionCard title="Journey order" eyebrow="Unlock path">
        <div className="flex flex-wrap gap-3">
          {journey.map((entry) => (
            <div key={entry.stage.id} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-100">
              {entry.stage.order}. {entry.stage.shortLabel} · {entry.passed ? "Cleared" : entry.unlocked ? "Open" : "Locked"}
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="mt-6 grid gap-5">
        {topics.map((topic) => {
          const insight = insights.find((entry) => entry.topic === topic.id);
          const count = flashcards.filter((card) => card.topic === topic.id).length;
          const unlocked = unlockedTopics.includes(topic.id);

          return (
            <section key={topic.id} className={`panel ${unlocked ? "" : "opacity-75"}`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="eyebrow">{topic.category}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-semibold text-white">{topic.name}</h2>
                    <Pill>{unlocked ? "Unlocked" : "Locked"}</Pill>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{topic.shortDescription}</p>
                </div>
                {unlocked ? (
                  <Link href={`/flashcards`} className="secondary-button">
                    Study cards
                  </Link>
                ) : (
                  <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
                    Clear the prior stage first
                  </div>
                )}
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">Flashcards</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{count}</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">Mastery</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{insight?.mastery ?? 0}%</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">Due now</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{insight?.dueCount ?? 0}</p>
                </div>
              </div>
              <div className="mt-5 space-y-4">
                <Meter label="Flashcard mastery" leftValue={`${insight?.mastery ?? 0}%`} rightValue="100%" percent={insight?.mastery ?? 0} />
                <Meter label="Quiz accuracy" leftValue={`${insight?.accuracy ?? 0}%`} rightValue="100%" percent={insight?.accuracy ?? 0} />
              </div>
            </section>
          );
        })}
      </div>
    </Shell>
  );
}
