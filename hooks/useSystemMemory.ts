import { useCallback, useEffect, useState } from "react";
import { getSystemMemory } from "@/services/browser/memory.service";
import type { SystemMemory } from "@/types/memory.types";

export function useSystemMemory() {
  const [memory, setMemory] = useState<SystemMemory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshMemory = useCallback(async () => {
    try {
      const data = await getSystemMemory();

      setMemory(data);
      setError(null);
    } catch {
      setError("Unable to retrieve system memory information");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMemory();
  }, [refreshMemory]);

  return {
    memory,
    loading,
    error,
    refreshMemory,
  };
}