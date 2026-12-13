import { getActivityDB } from "@/database/activity.db";

export interface RecommendationDismissal {
  id: string;
  dismissedAt: number;
}

export async function dismissRecommendation(
  id: string,
): Promise<void> {
  const db = await getActivityDB();

  await db.put("recommendationDismissals", {
    id,
    dismissedAt: Date.now(),
  });
}

export async function getDismissedRecommendations(): Promise<
  RecommendationDismissal[]
> {
  const db = await getActivityDB();

  return db.getAll("recommendationDismissals");
}

export async function restoreRecommendation(
  id: string,
): Promise<void> {
  const db = await getActivityDB();

  await db.delete("recommendationDismissals", id);
}