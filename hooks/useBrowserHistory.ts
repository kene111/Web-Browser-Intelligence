
import { useEffect, useState } from "react";
import { getBrowserHistory } from "@/services/browser/history.service";
import type { BrowserHistoryEntry } from "@/types/history.types";

export function useBrowserHistory(days = 7) {
  const [history, setHistory] = useState<BrowserHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let refreshTimeout: ReturnType<typeof setTimeout>;

    async function refreshHistory() {
      try {
        const data = await getBrowserHistory(days);

        if (isMounted) {
          setHistory(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to retrieve browsing history");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    function scheduleRefresh() {
      clearTimeout(refreshTimeout);

      refreshTimeout = setTimeout(() => {
        void refreshHistory();
      }, 300);
    }

    browser.history.onVisited.addListener(scheduleRefresh);
    browser.history.onVisitRemoved.addListener(scheduleRefresh);

    void refreshHistory();

    return () => {
      isMounted = false;

      clearTimeout(refreshTimeout);

      browser.history.onVisited.removeListener(scheduleRefresh);
      browser.history.onVisitRemoved.removeListener(scheduleRefresh);
    };
  }, [days]);

  return { history, loading, error };
}
