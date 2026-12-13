export interface BrowserHistoryEntry {
  id: string;
  title: string;
  url: string;
  visitCount: number;
  typedCount: number;
  lastVisitTime?: number;
}
