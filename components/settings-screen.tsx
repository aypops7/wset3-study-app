"use client";

import { ChangeEvent, useRef, useState } from "react";

import { topics } from "@/data/content";
import { useStudy } from "@/components/study-provider";
import { SectionCard, Shell } from "@/components/ui";

export function SettingsScreen() {
  const { state, hydrated, resetProgress, setPreferredTopic, toggleDarkMode, exportProgress, importProgress } = useStudy();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<string>("");

  const handleExport = () => {
    const payload = exportProgress();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `wset3-progress-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    window.URL.revokeObjectURL(url);
    setMessage("Progress exported as JSON.");
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const text = await file.text();
    const result = importProgress(text);
    setMessage(result.ok ? "Progress imported successfully." : result.error);
    event.target.value = "";
  };

  if (!hydrated) {
    return (
      <Shell>
        <SectionCard title="Loading settings">
          <p className="text-slate-300">Preparing local preferences and saved progress controls.</p>
        </SectionCard>
      </Shell>
    );
  }

  return (
    <Shell>
      <SectionCard title="Settings" eyebrow="MVP controls">
        <div className="grid gap-4">
          <label className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <span className="block text-sm font-semibold text-white">Preferred focus topic</span>
            <span className="mt-1 block text-sm text-slate-300">
              Use this if you want the app to keep nudging one area alongside normal weak-topic review.
            </span>
            <select
              value={state.preferredTopic ?? "all"}
              onChange={(event) => setPreferredTopic(event.target.value)}
              className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
            >
              <option value="all">No preference</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Dark mode</p>
                <p className="mt-1 text-sm text-slate-300">Included as an easy MVP enhancement.</p>
              </div>
              <button type="button" onClick={toggleDarkMode} className="secondary-button">
                {state.darkMode ? "Turn off" : "Turn on"}
              </button>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">Backup and restore progress</p>
            <p className="mt-1 text-sm text-slate-300">
              Export your local study progress to JSON or import it later on this browser or another device.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={handleExport} className="secondary-button">
                Export JSON
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="secondary-button">
                Import JSON
              </button>
              <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />
            </div>
            {message ? <p className="mt-3 text-sm text-slate-200">{message}</p> : null}
          </div>

          <div className="rounded-[24px] border border-rose-300/20 bg-rose-300/8 p-4">
            <p className="text-sm font-semibold text-white">Reset local progress</p>
            <p className="mt-1 text-sm text-slate-200">
              Clears saved flashcard progress, favorites, streaks, XP, and quiz history from this browser only.
            </p>
            <button type="button" onClick={resetProgress} className="mt-4 rounded-full bg-rose-200 px-4 py-2 text-sm font-semibold text-slate-950">
              Reset MVP progress
            </button>
          </div>
        </div>
      </SectionCard>
    </Shell>
  );
}
