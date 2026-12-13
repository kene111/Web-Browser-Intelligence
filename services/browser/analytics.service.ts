import type {
  WebsiteActivityRecord,
  BrowsingSession,
} from "@/types/activity.types";

import type {
  BrowserAnalytics,
  DomainAnalytics,
  DailyAnalytics,
} from "@/types/analytics.types";

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function calculateBrowserAnalytics(
  activities: WebsiteActivityRecord[],
  sessions: BrowsingSession[],
  days = 7,
): BrowserAnalytics {
  const today = new Date();

  const dailyTrend: DailyAnalytics[] = [];

  // Generate the last N calendar days.
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    dailyTrend.push({
      date: formatLocalDate(date),
      durationMs: 0,
    });
  }

  const dateMap = new Map(
    dailyTrend.map((item) => [item.date, item]),
  );

  const domainMap = new Map<string, DomainAnalytics>();

  let totalDurationMs = 0;

  for (const activity of activities) {
    const dailyRecord = dateMap.get(activity.date);

    // Ignore records outside the selected period.
    if (!dailyRecord) continue;

    dailyRecord.durationMs += activity.durationMs;
    totalDurationMs += activity.durationMs;

    const existing = domainMap.get(activity.domain);

    if (existing) {
      existing.durationMs += activity.durationMs;
    } else {
      domainMap.set(activity.domain, {
        domain: activity.domain,
        durationMs: activity.durationMs,
        sessionCount: 0,
      });
    }
  }

  // Count sessions within the selected period.
  const startDate = dailyTrend[0]?.date;

  const filteredSessions = sessions.filter((session) => {
    const sessionDate = formatLocalDate(
      new Date(session.startedAt),
    );

    return dateMap.has(sessionDate);
  });

  for (const session of filteredSessions) {
    const domain = domainMap.get(session.domain);

    if (domain) {
      domain.sessionCount += 1;
    } else {
      domainMap.set(session.domain, {
        domain: session.domain,
        durationMs: 0,
        sessionCount: 1,
      });
    }
  }

  const topDomains = Array.from(domainMap.values())
    .sort((a, b) => b.durationMs - a.durationMs);

  return {
    totalDurationMs,
    averageDailyDurationMs:
      days > 0 ? totalDurationMs / days : 0,
    totalSessions: filteredSessions.length,
    uniqueDomains: domainMap.size,
    topDomains,
    dailyTrend,
  };
}