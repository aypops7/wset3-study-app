import { FlashcardsScreen } from "@/components/flashcards-screen";

export default async function FlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  const params = await searchParams;

  return <FlashcardsScreen stageId={params.stage} />;
}
