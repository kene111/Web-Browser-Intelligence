import type { SystemMemory } from "@/types/memory.types";

export async function getSystemMemory(): Promise<SystemMemory> {
  const memoryInfo = await browser.system.memory.getInfo();

  const totalBytes = memoryInfo.capacity;
  const availableBytes = memoryInfo.availableCapacity;
  const usedBytes = totalBytes - availableBytes;

  const usagePercentage =
    totalBytes > 0
      ? (usedBytes / totalBytes) * 100
      : 0;

  return {
    totalBytes,
    availableBytes,
    usedBytes,
    usagePercentage,
  };
}