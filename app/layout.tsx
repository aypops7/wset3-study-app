import type { Metadata } from "next";
import type { ReactNode } from "react";

import { BottomNav } from "@/components/bottom-nav";
import { StudyProvider } from "@/components/study-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: "WSET 3 Study App",
  description: "A mobile-first MVP for WSET Level 3 flashcards, quizzes, progress tracking, and gamified study.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StudyProvider>
          {children}
          <BottomNav />
        </StudyProvider>
      </body>
    </html>
  );
}
