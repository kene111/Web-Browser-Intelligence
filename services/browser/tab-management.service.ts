
import type { BrowserTab } from "@/types/browser.types";

/**
 * Close duplicate tabs while preserving:
 * - The active tab.
 * - Any pinned tabs.
 *
 * The user must explicitly trigger this function.
 */
export async function closeDuplicateTabs(
  duplicateTabIds: number[],
): Promise<number[]> {
  const currentTabs = await browser.tabs.query({});

  const duplicateTabs = currentTabs.filter(
    (tab) =>
      tab.id !== undefined &&
      duplicateTabIds.includes(tab.id),
  );

  // Never close pinned tabs.
  const unpinnedTabs = duplicateTabs.filter(
    (tab) => !tab.pinned,
  );

  // Preserve the active tab if it is not pinned.
  const activeTab = unpinnedTabs.find((tab) => tab.active);

  const tabsToClose = unpinnedTabs.filter(
    (tab) => tab.id !== activeTab?.id,
  );

  const idsToClose = tabsToClose
    .map((tab) => tab.id)
    .filter((id): id is number => id !== undefined);

  if (idsToClose.length > 0) {
    await browser.tabs.remove(idsToClose);
  }

  return idsToClose;
}

/**
 * Close user-selected forgotten tabs.
 *
 * Re-checks their current state before closing them.
 * Active, pinned and audible tabs are protected.
 */
export async function closeSelectedForgottenTabs(
  selectedTabIds: number[],
): Promise<number[]> {
  const currentTabs = await browser.tabs.query({});

  const tabsToClose = currentTabs.filter(
    (tab) =>
      tab.id !== undefined &&
      selectedTabIds.includes(tab.id) &&
      !tab.active &&
      !tab.pinned &&
      !tab.audible,
  );

  const idsToClose = tabsToClose
    .map((tab) => tab.id)
    .filter((id): id is number => id !== undefined);

  if (idsToClose.length > 0) {
    await browser.tabs.remove(idsToClose);
  }

  return idsToClose;
}
