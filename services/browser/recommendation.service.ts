import type { BrowserTab } from "@/types/browser.types";
import type { Recommendation } from "@/types/recommendations.types";
import type { BrowsingSession } from "@/types/activity.types";
import type { BrowserExtension } from "@/types/extensions.types";


const FORGOTTEN_TAB_THRESHOLD = 7 * 24 * 60 * 60 * 1000;

function normalizeUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    // Ignore URL fragments when comparing duplicates.
    url.hash = "";

    return url.toString();
  } catch {
    return null;
  }
}

export function generateTabRecommendations(
  tabs: BrowserTab[],
  now = Date.now(),
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // 1. Find duplicate tabs.
  const urlGroups = new Map<string, BrowserTab[]>();

  for (const tab of tabs) {
    const normalizedUrl = normalizeUrl(tab.url);

    if (!normalizedUrl) continue;

    const group = urlGroups.get(normalizedUrl) ?? [];
    group.push(tab);

    urlGroups.set(normalizedUrl, group);
  }

  for (const [url, group] of urlGroups) {
    if (group.length < 2) continue;

    recommendations.push({
      id: `duplicate:${url}`,
      category: "duplicate-tabs",
      severity: "warning",
      title: "Duplicate tabs detected",
      description: `${group.length} tabs are open with the same URL.`,
      affectedCount: group.length - 1,
      tabIds: group.map((tab) => tab.id),
      createdAt: now,
    });
  }

  // 2. Find forgotten tabs.
  const forgottenTabs = tabs.filter((tab) => {
    if (tab.active || tab.pinned || tab.audible) {
      return false;
    }

    if (!tab.lastAccessed) {
      return false;
    }

    return now - tab.lastAccessed >= FORGOTTEN_TAB_THRESHOLD;
  });

  if (forgottenTabs.length > 0) {
    recommendations.push({
      id: "forgotten-tabs",
      category: "forgotten-tabs",
      severity: "info",
      title: "You have forgotten tabs",
      description: `${forgottenTabs.length} tabs haven't been accessed in at least 7 days.`,
      affectedCount: forgottenTabs.length,
      tabIds: forgottenTabs.map((tab) => tab.id),
      createdAt: now,
    });
  }

  return recommendations;
}


const INACTIVE_WEBSITE_THRESHOLD =
  30 * 24 * 60 * 60 * 1000;

export function generateInactiveWebsiteRecommendations(
  sessions: BrowsingSession[],
  now = Date.now(),
): Recommendation[] {
  const lastVisitedByDomain = new Map<string, number>();

  for (const session of sessions) {
    const existing = lastVisitedByDomain.get(session.domain);

    if (!existing || session.endedAt > existing) {
      lastVisitedByDomain.set(
        session.domain,
        session.endedAt,
      );
    }
  }

  const inactiveWebsites = Array.from(
    lastVisitedByDomain.entries(),
  ).filter(([, lastVisited]) => {
    return now - lastVisited >= INACTIVE_WEBSITE_THRESHOLD;
  });

  return inactiveWebsites.map(([domain, lastVisited]) => {
    const inactiveDays = Math.floor(
      (now - lastVisited) / (24 * 60 * 60 * 1000),
    );

    return {
      id: `inactive-website:${domain}`,
      category: "inactive-websites",
      severity: "info",
      title: "Website you haven't visited recently",
      description: `You haven't visited ${domain} in approximately ${inactiveDays} days.`,
      affectedCount: 1,
      domain,
      createdAt: now,
    };
  });
}


export function generateExtensionRecommendations(
  extensions: BrowserExtension[],
  now = Date.now(),
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // 1. Identify disabled extensions.
  const disabledExtensions = extensions.filter(
    (extension) => !extension.enabled,
  );

  if (disabledExtensions.length > 0) {
    recommendations.push({
      id: "disabled-extensions",
      category: "extension-insights",
      severity: "info",
      title: "Disabled extensions",
      description: `${disabledExtensions.length} installed extensions are currently disabled. Review whether you still need them.`,
      affectedCount: disabledExtensions.length,
      extensionIds: disabledExtensions.map(
        (extension) => extension.id,
      ),
      createdAt: now,
    });
  }

  // 2. Identify extensions with broad website access.
  const broadAccessExtensions = extensions.filter(
    (extension) =>
      extension.enabled &&
      extension.hostPermissions.some((permission) =>
        permission === "<all_urls>" ||
        permission === "*://*/*" ||
        permission === "http://*/*" ||
        permission === "https://*/*",
      ),
  );

  if (broadAccessExtensions.length > 0) {
    recommendations.push({
      id: "broad-extension-permissions",
      category: "extension-insights",
      severity: "warning",
      title: "Extensions with broad website access",
      description: `${broadAccessExtensions.length} enabled extensions request access across broad website patterns. Review whether this access is necessary.`,
      affectedCount: broadAccessExtensions.length,
      extensionIds: broadAccessExtensions.map(
        (extension) => extension.id,
      ),
      createdAt: now,
    });
  }

  return recommendations;
}