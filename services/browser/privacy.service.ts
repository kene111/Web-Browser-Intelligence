import { getActivityDB } from "@/database/activity.db";

export async function clearAllLocalData(): Promise<void> {
  // Ask the background service worker to reset its in-memory state.
  const response = await browser.runtime.sendMessage({
    type: "CLEAR_LOCAL_DATA",
  });

  if (!response?.success) {
    throw new Error("Unable to reset the activity tracker.");
  }

  // Clear all extension-owned IndexedDB records.
  const db = await getActivityDB();

  const transaction = db.transaction(
    [
      "websiteActivities",
      "browsingSessions",
      "recommendationDismissals",
    ],
    "readwrite",
  );

  transaction.objectStore("websiteActivities").clear();
  transaction.objectStore("browsingSessions").clear();
  transaction.objectStore("recommendationDismissals").clear();

  await transaction.done;

  // Remove any remaining extension-owned local storage data.
  await browser.storage.local.remove("activityTrackerState");
}
