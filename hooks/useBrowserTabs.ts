// // import { useEffect, useState } from "react";
// // import { getBrowserTabs } from "../services/browser/tabs.service";

// // export function useBrowserTabs() {
// //   const [tabs, setTabs] = useState<
// //     Awaited<ReturnType<typeof getBrowserTabs>>
// //   >([]);

// //   useEffect(() => {
// //     const loadTabs = async () => {
// //       const result = await getBrowserTabs();
// //       setTabs(result);
// //     };

// //     loadTabs();

// //     browser.tabs.onCreated.addListener(loadTabs);
// //     browser.tabs.onRemoved.addListener(loadTabs);
// //     browser.tabs.onActivated.addListener(loadTabs);
// //     browser.tabs.onUpdated.addListener(loadTabs);

// //     return () => {
// //       browser.tabs.onCreated.removeListener(loadTabs);
// //       browser.tabs.onRemoved.removeListener(loadTabs);
// //       browser.tabs.onActivated.removeListener(loadTabs);
// //       browser.tabs.onUpdated.removeListener(loadTabs);
// //     };
// //   }, []);

// //   return tabs;
// // }

// import { useEffect, useState } from "react";
// import { getBrowserTabs } from "@/services/browser/tabs.service";
// import type { BrowserTab } from "@/types/browser.types";

// export function useBrowserTabs() {
//   const [tabs, setTabs] = useState<BrowserTab[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     async function loadTabs() {
//       try {
//         setLoading(true);
//         const data = await getBrowserTabs();
//         setTabs(data);
//         setError(null);
//       } catch (err) {
//         setError("Unable to retrieve browser tabs");
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadTabs();
//   }, []);

//   return { tabs, loading, error };
// }



import { useEffect, useState } from "react";
import { getBrowserTabs } from "@/services/browser/tabs.service";
import type { BrowserTab } from "@/types/browser.types";

export function useBrowserTabs() {
  const [tabs, setTabs] = useState<BrowserTab[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let refreshTimeout: ReturnType<typeof setTimeout>;

    // Retrieve the latest browser tabs
    async function refreshTabs() {
      try {
        const data = await getBrowserTabs();

        if (isMounted) {
          setTabs(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to retrieve browser tabs");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    // Avoid making too many requests when several
    // tab events occur close together.
    function scheduleRefresh() {
      clearTimeout(refreshTimeout);

      refreshTimeout = setTimeout(() => {
        void refreshTabs();
      }, 100);
    }

    // Listen for browser tab changes
    browser.tabs.onCreated.addListener(scheduleRefresh);
    browser.tabs.onRemoved.addListener(scheduleRefresh);
    browser.tabs.onUpdated.addListener(scheduleRefresh);
    browser.tabs.onActivated.addListener(scheduleRefresh);

    // Get the initial tab data
    void refreshTabs();

    // Remove listeners when the component unmounts
    return () => {
      isMounted = false;

      clearTimeout(refreshTimeout);

      browser.tabs.onCreated.removeListener(scheduleRefresh);
      browser.tabs.onRemoved.removeListener(scheduleRefresh);
      browser.tabs.onUpdated.removeListener(scheduleRefresh);
      browser.tabs.onActivated.removeListener(scheduleRefresh);
    };
  }, []);

  return { tabs, loading, error };
}
