import { useCallback, useEffect, useState } from "react";

import {
  getAllWebsiteActivities,
  getAllBrowsingSessions,
} from "@/services/browser/activity-db.service";

import { calculateBrowserAnalytics } from "@/services/browser/analytics.service";

import type { BrowserAnalytics } from "@/types/analytics.types";

interface UseBrowserAnalyticsOptions {
  days?: number;
}

export function useBrowserAnalytics({
  days = 7,
}: UseBrowserAnalyticsOptions = {}) {
  const [analytics, setAnalytics] = useState<BrowserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshAnalytics = useCallback(async () => {
    try {
      const [activities, sessions] = await Promise.all([
        getAllWebsiteActivities(),
        getAllBrowsingSessions(),
      ]);

      const result = calculateBrowserAnalytics(
        activities,
        sessions,
        days,
      );

      setAnalytics(result);
      setError(null);
    } catch (err) {
      console.error("Analytics retrieval failed:", err);
      setError("Unable to calculate browser analytics");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void refreshAnalytics();

    function handleMessage(message: { type?: string }) {
      if (message?.type === "ACTIVITY_UPDATED") {
        void refreshAnalytics();
      }
    }

    browser.runtime.onMessage.addListener(handleMessage);

    return () => {
      browser.runtime.onMessage.removeListener(handleMessage);
    };
  }, [refreshAnalytics]);

  return {
    analytics,
    loading,
    error,
    refreshAnalytics,
  };
}