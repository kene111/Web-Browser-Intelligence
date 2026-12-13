import { useEffect, useState } from "react";
import { getBrowserExtensions } from "@/services/browser/extensions.service";
import type { BrowserExtension } from "@/types/extensions.types";

export function useExtensions() {
  const [extensions, setExtensions] = useState<BrowserExtension[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let refreshTimeout: ReturnType<typeof setTimeout>;

    async function refreshExtensions() {
      try {
        const data = await getBrowserExtensions();

        if (isMounted) {
          setExtensions(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to retrieve installed extensions");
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
        void refreshExtensions();
      }, 100);
    }

    // Listen for extension changes
    browser.management.onInstalled.addListener(scheduleRefresh);
    browser.management.onUninstalled.addListener(scheduleRefresh);
    browser.management.onEnabled.addListener(scheduleRefresh);
    browser.management.onDisabled.addListener(scheduleRefresh);

    // Initial retrieval
    void refreshExtensions();

    // Cleanup
    return () => {
      isMounted = false;

      clearTimeout(refreshTimeout);

      browser.management.onInstalled.removeListener(scheduleRefresh);
      browser.management.onUninstalled.removeListener(scheduleRefresh);
      browser.management.onEnabled.removeListener(scheduleRefresh);
      browser.management.onDisabled.removeListener(scheduleRefresh);
    };
  }, []);

  return { extensions, loading, error };
}
