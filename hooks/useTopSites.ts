
import { useEffect, useState } from "react";
import { getTopSites } from "@/services/browser/top-sites.service";
import type { BrowserTopSite } from "@/types/top-sites.types";

export function useTopSites() {
  const [sites, setSites] = useState<BrowserTopSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTopSites() {
      try {
        const data = await getTopSites();

        if (isMounted) {
          setSites(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to retrieve frequently visited websites");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadTopSites();

    return () => {
      isMounted = false;
    };
  }, []);

  return { sites, loading, error };
}
