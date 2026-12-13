import { useCallback, useEffect, useMemo, useState } from "react";

import { useBrowserTabs } from "@/hooks/useBrowserTabs";
import { useExtensions } from "@/hooks/useExtensions";

import {
  getAllBrowsingSessions,
} from "@/services/browser/activity-db.service";

import {
  generateTabRecommendations,
  generateInactiveWebsiteRecommendations,
  generateExtensionRecommendations,
} from "@/services/browser/recommendation.service";

import type { BrowsingSession } from "@/types/activity.types";
import type { Recommendation } from "@/types/recommendations.types";
import {
  dismissRecommendation,
  getDismissedRecommendations,
  restoreRecommendation,
} from "@/services/browser/recommendation-db.service";

export function useRecommendations() {
  const {
    tabs,
    loading: tabsLoading,
    error: tabsError,
  } = useBrowserTabs();

  const {
    extensions,
    loading: extensionsLoading,
    error: extensionsError,
  } = useExtensions();

  const [sessions, setSessions] = useState<BrowsingSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set(),);

  const refreshSessions = useCallback(async () => {
    try {
      const data = await getAllBrowsingSessions();
      setSessions(data);
      setSessionsError(null);
    } catch (error) {
      console.error("Unable to retrieve browsing sessions:", error);
      setSessionsError("Unable to retrieve browsing sessions");
    } finally {
      setSessionsLoading(false);
    }
  }, []);


  const refreshDismissals = useCallback(async () => {
    const records = await getDismissedRecommendations();

    setDismissedIds(
      new Set(records.map((record) => record.id)),
    );
  }, []);

  useEffect(() => {
    void refreshSessions();
    void refreshDismissals();

    function handleMessage(message: { type?: string }) {
      if (message?.type === "ACTIVITY_UPDATED") {
        void refreshSessions();
      }
    }

    browser.runtime.onMessage.addListener(handleMessage);

    return () => {
      browser.runtime.onMessage.removeListener(handleMessage);
    };
  }, [refreshSessions, refreshDismissals]);

  const recommendations = useMemo<Recommendation[]>(() => {
    return [
      ...generateTabRecommendations(tabs),
      ...generateInactiveWebsiteRecommendations(sessions),
      ...generateExtensionRecommendations(extensions),
    ];
  }, [tabs, sessions, extensions]);

  const dismiss = useCallback(async (id: string) => {
    await dismissRecommendation(id);

    setDismissedIds((previous) => {
      const next = new Set(previous);
      next.add(id);
      return next;
    });
  }, []);

  const restore = useCallback(async (id: string) => {
    await restoreRecommendation(id);

    setDismissedIds((previous) => {
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }, []);

  return {
    recommendations: recommendations.map((recommendation) => ({
      ...recommendation,
      status: dismissedIds.has(recommendation.id)
        ? "dismissed"
        : "active",
    })),

    loading:
      tabsLoading ||
      extensionsLoading ||
      sessionsLoading,

    error: tabsError || extensionsError || sessionsError,

    dismiss,
    restore,
  };
}