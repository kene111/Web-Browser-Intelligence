import { useCallback, useEffect, useState } from "react";
import { getAllWebsiteActivities } from "@/services/browser/activity-db.service";
import type { WebsiteActivityRecord } from "@/types/activity.types";

export function useWebsiteActivity() {
  const [activities, setActivities] = useState<WebsiteActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshActivities = useCallback(async () => {
    try {
      const data = await getAllWebsiteActivities();

      setActivities(data);
      setError(null);
    } catch {
      setError("Unable to retrieve website activity");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshActivities();

    function handleMessage(message: { type?: string }) {
      if (message?.type === "ACTIVITY_UPDATED") {
        void refreshActivities();
      }
    }

    browser.runtime.onMessage.addListener(handleMessage);

    return () => {
      browser.runtime.onMessage.removeListener(handleMessage);
    };
  }, [refreshActivities]);

  return {
    activities,
    loading,
    error,
    refreshActivities,
  };
}