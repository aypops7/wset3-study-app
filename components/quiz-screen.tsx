"use client";

import { useState } from "react";

import { topics } from "@/data/content";
import { useStudy } from "@/components/study-provider";
import { EmptyState, Pill, SectionCard, Shell } from "@/components/ui";
import { getCurrentJourneyStage, getJourneyStageQuestions, getNextJourneyGateLabel } from "@/lib/journey";
import { getQuizSet, getTopicName, getWeakAreasLabel } from "@/lib/study-engine";
import { Difficulty, QuizQuestion } from "@/lib/types";

type AnswerLog = { question: QuizQuestion; correct: boolean };

export function QuizScreen() {
  const { state, hydrated, finishQuiz } = useStudy();
  const [topic, setTopic] = useState("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "mixed">("mixed");
  const [started, setStarted] = useState(false);
  const [questionSet, setQuestionSet] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string>("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [answers, setAnswers] = useState<AnswerLog[]>([]);
  const currentStage = getCurrentJourneyStage(state);
  const stageQuestions = getJourneyStageQuestions(currentStage.stage);
  const visibleTopics = topics.filter((entry) => stageQuestions.some((question) => question.topic === entry.id));

  const question = questionSet[index];
  const weakAreas = getWeakAreasLabel(state, visibleTopics.map((topic) => topic.id));

  const startQuiz = () => {
    const nextSet = getQuizSet(topic, difficulty, stageQuestions);
    setQuestionSet(nextSet);
    setStarted(true);
    setIndex(0);
    setSelected("");
    setShowFeedback(false);
    setAnswers([]);
  };

  const currentOptions =
    question?.type === "true-false" ? ["True", "False"] : question?.options ?? [];

  const isCorrect =
    question?.type === "true-false"
      ? String(question.answer).toLowerCase() === selected.toLowerCase()
      : question?.answer === selected;

  const handleSubmit = () => {
    if (!question || !selected) {
      return;
    }

    setShowFeedback(true);
    setAnswers((current) => [...current, { question, correct: Boolean(isCorrect) }]);
  };

  const handleNext = () => {
    const nextIndex = index + 1;

    if (nextIndex >= questionSet.length) {
      const finalAnswers = [...answers];
      const score = finalAnswers.filter((entry) => entry.correct).length;
      const weakTopics = Array.from(new Set(finalAnswers.filter((entry) => !entry.correct).map((entry) => entry.question.topic)));

      finishQuiz(
        {
          topic,
          stageId: currentStage.stage.id,
          difficulty,
          score,
          total: questionSet.length,
          percentage: Math.round((score / questionSet.length) * 100),
          weakTopics,
        },
        finalAnswers,
      );

      setStarted(false);
      setQuestionSet([]);
      setIndex(0);
      setSelected("");
      setShowFeedback(false);
      return;
    }

    setIndex(nextIndex);
    setSelected("");
    setShowFeedback(false);
  };

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Preparing quiz mode">
          <p className="text-slate-300">Loading question history and recommended weak areas.</p>
        </SectionCard>
      </Shell>
    );
  }

  const latestSession = state.quizSessions[0];

  return (
    <Shell>
      <SectionCard title="Quiz mode" eyebrow="Fast feedback">
        <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-sm text-slate-300">
              Mix multiple choice, true/false, and scenario questions to build retrieval speed under realistic WSET-style
              pressure.
            </p>
            <p className="mt-3 text-sm text-slate-200">
              Current tollgate: <span className="font-semibold text-white">{currentStage.stage.title}</span> · {getNextJourneyGateLabel(state)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill active={topic === "all"} onClick={() => setTopic("all")}>
                Mixed quiz
              </Pill>
              {visibleTopics.map((entry) => (
                <Pill key={entry.id} active={topic === entry.id} onClick={() => setTopic(entry.id)}>
                  {entry.name}
                </Pill>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["mixed", "intro", "standard", "advanced"].map((entry) => (
                <Pill key={entry} active={difficulty === entry} onClick={() => setDifficulty(entry as Difficulty | "mixed")}>
                  {entry}
                </Pill>
              ))}
            </div>
            <button type="button" onClick={startQuiz} className="primary-button mt-5">
              Start 6-question quiz
            </button>
          </div>
          <div className="rounded-[26px] border border-white/10 bg-white/6 p-5">
            <p className="eyebrow">Coach note</p>
            <p className="mt-2 text-lg font-semibold text-white">Current weak areas</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {weakAreas.length ? weakAreas.map((label) => <Pill key={label}>{label}</Pill>) : <Pill>No weak areas yet</Pill>}
            </div>
            <p className="mt-4 text-sm text-slate-300">
              Best next step: use a mixed quiz when you want fast breadth, then follow with cards in the weakest topic.
            </p>
          </div>
        </div>
      </SectionCard>

      {!started ? (
        latestSession ? (
          <div className="mt-6 panel">
            <p className="eyebrow">Most recent result</p>
            <h2 className="text-2xl font-semibold text-white">
              {latestSession.score}/{latestSession.total} correct ({latestSession.percentage}%)
            </h2>
            <p className="mt-3 text-sm text-slate-300">Weak areas: {latestSession.weakTopics.map(getTopicName).join(", ") || "None"}</p>
            <p className="mt-2 text-sm text-slate-300">
              Recommended next set: {latestSession.weakTopics[0] ? `${getTopicName(latestSession.weakTopics[0])} flashcards` : "Study today flashcards"}.
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No quiz sessions yet"
              description="Start with a mixed six-question quiz so the app can identify weak areas and adapt your next study set."
            />
          </div>
        )
      ) : started && questionSet.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No questions for this filter yet"
            description="Switch to Mixed or choose another topic so the quiz can assemble a full short session."
          />
        </div>
      ) : question ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <section className="panel">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">{getTopicName(question.topic)}</p>
                <p className="text-sm text-slate-300">
                  {question.subtopic} · {question.type}
                </p>
              </div>
              <p className="text-sm text-slate-300">
                Question {index + 1} / {questionSet.length}
              </p>
            </div>

            {question.scenario ? (
              <div className="mt-5 rounded-[22px] border border-white/10 bg-black/15 p-4 text-sm leading-6 text-slate-200">
                {question.scenario}
              </div>
            ) : null}

            <p className="mt-5 text-2xl font-semibold leading-tight text-white">{question.prompt}</p>

            <div className="mt-5 grid gap-3">
              {currentOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => !showFeedback && setSelected(option)}
                  className={`rounded-[22px] border px-4 py-4 text-left text-sm font-medium transition ${
                    selected === option
                      ? "border-amber-300/40 bg-amber-300/14 text-amber-50"
                      : "border-white/10 bg-white/6 text-slate-100 hover:bg-white/10"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="mt-5 flex gap-3">
              {!showFeedback ? (
                <button type="button" onClick={handleSubmit} disabled={!selected} className="primary-button disabled:opacity-50">
                  Check answer
                </button>
              ) : (
                <button type="button" onClick={handleNext} className="primary-button">
                  {index + 1 === questionSet.length ? "Finish quiz" : "Next question"}
                </button>
              )}
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">Feedback</p>
            {!showFeedback ? (
              <p className="text-sm leading-6 text-slate-300">Pick an answer to reveal correctness, explanation, and the linked topic.</p>
            ) : (
              <>
                <div className={`rounded-[22px] border p-4 ${isCorrect ? "border-emerald-300/35 bg-emerald-300/12" : "border-rose-300/30 bg-rose-300/10"}`}>
                  <p className="text-lg font-semibold text-white">{isCorrect ? "Correct" : "Not quite"}</p>
                  <p className="mt-2 text-sm text-slate-100">{question.explanation}</p>
                </div>
                <div className="mt-4 rounded-[22px] border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">Linked topic</p>
                  <p className="mt-2 font-semibold text-white">{getTopicName(question.topic)}</p>
                  <p className="mt-1 text-sm text-slate-300">{question.subtopic}</p>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}
    </Shell>
  );
}
