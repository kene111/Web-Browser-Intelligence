
import type { BrowserHistoryEntry } from "@/types/history.types";

export async function getBrowserHistory(
  days = 7
): Promise<BrowserHistoryEntry[]> {
  const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

  const historyItems = await browser.history.search({
    text: "",
    startTime,
    maxResults: 500,
  });

  return historyItems.map((item) => ({
    id: item.id,
    title: item.title ?? "Untitled",
    url: item.url ?? "",
    visitCount: item.visitCount ?? 0,
    typedCount: item.typedCount ?? 0,
    lastVisitTime: item.lastVisitTime,
  }));
}
