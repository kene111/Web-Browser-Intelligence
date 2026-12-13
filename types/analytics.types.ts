import type { WebsiteActivityRecord } from "./activity.types";

export interface DomainAnalytics {
  domain: string;
  durationMs: number;
  sessionCount: number;
}

export interface DailyAnalytics {
  date: string;
  durationMs: number;
}

export interface BrowserAnalytics {
  totalDurationMs: number;
  averageDailyDurationMs: number;
  totalSessions: number;
  uniqueDomains: number;
  topDomains: DomainAnalytics[];
  dailyTrend: DailyAnalytics[];
}