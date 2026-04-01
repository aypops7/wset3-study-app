# WSET 3 Study App

A polished MVP study app for WSET Level 3 students built with Next.js, React, TypeScript, Tailwind CSS, and browser local storage.

## What is included

- Home dashboard with daily study path, XP, level, streak, weak areas, and badges
- Guided study journey with tollgates that unlock the next stage after card mastery and quiz thresholds
- Flashcard study flow with flip, favorites, easy / medium / hard review, known / needs work status, shuffle, and category filters
- Quiz mode with multiple choice, true / false, and scenario questions plus explanations and recommended next study direction
- Topic browser organized around a WSET-friendly learning structure
- Progress page for mastery and quiz accuracy
- Settings page for local preferences and reset controls
- Export / import JSON backup for saved progress
- Seed study content separated from UI code in [`data/content.ts`](./data/content.ts)

## Project structure

```text
wset3-study-app/
  app/
    flashcards/
    progress/
    quiz/
    settings/
    topics/
  components/
  data/
  lib/
```

## Local setup

1. Install Node.js 20.9 or newer.
2. Open a terminal in `/Users/anth/Downloads/wset3-study-app`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

You can also run `npm run build` for a production verification pass.

## Content model

- Flashcards store question, answer, topic, subtopic, difficulty, and tags.
- Quiz questions store type, topic, difficulty, explanation, and correct answer.
- Progress is saved locally, including card reviews, favorites, XP, level, streak, and quiz history.

## Notes

- This MVP uses local storage only, so data is browser-specific.
- The code is structured so auth and a database can be added later without rewriting the content model or screens.
