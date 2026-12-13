import type {
  ActiveSession,
  ActivityTrackerState,
  BrowserIdleState,
  WebsiteActivity,
} from "@/types/activity.types";

import { getActivityDB } from "@/database/activity.db";
import type {
  WebsiteActivityRecord,
  BrowsingSession,
} from "@/types/activity.types";

export default defineBackground(() => {
  const STATE_KEY = "activityTrackerState";
  const ACTIVITY_KEY = "websiteActivities";

  const IDLE_THRESHOLD_SECONDS = 60;

  let trackerState: ActivityTrackerState = {
    activeSession: null,
    isWindowFocused: false,
    idleState: "active",
  };

  let initialized = false;

  // Serialize event handling to prevent concurrent updates.
  let eventQueue = Promise.resolve();

  function enqueue(task: () => Promise<void>) {
    eventQueue = eventQueue
      .then(task)
      .catch((error) => {
        console.error("Activity tracker error:", error);
      });

    return eventQueue;
  }

  /**
   * Extract a domain from a URL.
   * We only track regular HTTP and HTTPS websites.
   */
  function getDomain(url?: string): string | null {
    if (!url) return null;

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return null;
      }

      return parsedUrl.hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return null;
    }
  }

  /**
   * Persist the current tracker state.
   */
  async function saveTrackerState() {
    await browser.storage.local.set({
      [STATE_KEY]: trackerState,
    });
  }

  /**
   * Accumulate elapsed time for a website.
   * Sessions crossing midnight are split across their respective dates.
   */
  
  async function recordActivity(
    session: ActiveSession,
    endedAt: number,
  ) {
    const db = await getActivityDB();

    const startedAt = session.startedAt;
    const durationMs = Math.max(0, endedAt - startedAt);

    if (durationMs === 0) return;

    const tx = db.transaction(
      ["websiteActivities", "browsingSessions"],
      "readwrite",
    );

    const activityStore = tx.objectStore("websiteActivities");
    const sessionStore = tx.objectStore("browsingSessions");

    // Split activity across calendar days if necessary.
    let cursor = startedAt;

    while (cursor < endedAt) {
      const currentDate = new Date(cursor);

      const date = [
        currentDate.getFullYear(),
        String(currentDate.getMonth() + 1).padStart(2, "0"),
        String(currentDate.getDate()).padStart(2, "0"),
      ].join("-");

      const nextMidnight = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate() + 1,
      ).getTime();

      const segmentEnd = Math.min(endedAt, nextMidnight);
      const segmentDuration = segmentEnd - cursor;

      const id = `${session.domain}:${date}`;

      const existing = await activityStore.get(id);

      const activity: WebsiteActivityRecord = {
        id,
        domain: session.domain,
        date,
        durationMs:
          (existing?.durationMs ?? 0) + segmentDuration,
        updatedAt: endedAt,
      };

      await activityStore.put(activity);

      cursor = segmentEnd;
    }

    // Save the individual browsing session.
    const browsingSession: BrowsingSession = {
      id: `${session.tabId}:${session.startedAt}`,
      domain: session.domain,
      startedAt,
      endedAt,
      durationMs,
    };

    await sessionStore.put(browsingSession);

    await tx.done;

    try {
      await browser.runtime.sendMessage({
        type: "ACTIVITY_UPDATED",
      });
    } catch {
      // Dashboard may not be open. That's okay.
    }
  }

  /**
   * End the current session and save its duration.
   */

  async function stopSession() {
    const session = trackerState.activeSession;

    if (!session) return;

    const endedAt = Date.now();

    await recordActivity(session, endedAt);

    trackerState.activeSession = null;

    await saveTrackerState();

    console.log(`Stopped tracking: ${session.domain}`);
  }

  /**
   * Start tracking a website.
   */
  async function startSession(session: ActiveSession) {
    trackerState.activeSession = session;

    await saveTrackerState();

    console.log(`Started tracking: ${session.domain}`);
  }

  /**
   * Find the currently active tab in the focused Chrome window.
   */
  async function getCurrentActiveSession(): Promise<ActiveSession | null> {
    if (trackerState.idleState !== "active") {
      return null;
    }

    const focusedWindow = await browser.windows.getLastFocused();

    trackerState.isWindowFocused = focusedWindow.focused;

    if (!focusedWindow.focused || focusedWindow.id === undefined) {
      return null;
    }

    if (focusedWindow.id === undefined || focusedWindow.id === -1) {
      return null;
    }

    const [tab] = await browser.tabs.query({
      active: true,
      windowId: focusedWindow.id,
    });

    if (!tab || tab.id === undefined || tab.windowId === undefined) {
      return null;
    }

    const domain = getDomain(tab.url);

    if (!domain) return null;

    return {
      tabId: tab.id,
      windowId: tab.windowId,
      domain,
      startedAt: Date.now(),
    };
  }

  /**
   * Reconcile the current session with actual browser state.
   */
  async function refreshSession() {
    const nextSession = await getCurrentActiveSession();
    const currentSession = trackerState.activeSession;

    const sameSession =
      currentSession !== null &&
      nextSession !== null &&
      currentSession.tabId === nextSession.tabId &&
      currentSession.domain === nextSession.domain;

    if (sameSession) return;

    if (currentSession) {
      await stopSession();
    }

    if (nextSession) {
      await startSession(nextSession);
    }
  }

  /**
   * Initialize the tracker.
   */
  async function initializeTracker() {
    if (initialized) return;

    const stored = await browser.storage.local.get(STATE_KEY);

    const savedState = stored[STATE_KEY] as
      | ActivityTrackerState
      | undefined;

    if (savedState) {
      trackerState = savedState;
    }

    const [focusedWindow, idleState] = await Promise.all([
      browser.windows.getLastFocused(),
      browser.idle.queryState(IDLE_THRESHOLD_SECONDS),
    ]);

    trackerState.isWindowFocused = focusedWindow.focused;

    // trackerState.isWindowFocused =
    //   focusedWindow.id !== undefined &&
    //   focusedWindow.id !== -1;

    trackerState.idleState = idleState as BrowserIdleState;

    initialized = true;

    await refreshSession();

    await saveTrackerState();

    console.log("Activity tracker initialized");
  }

  // --------------------------------------------------
  // Browser event listeners
  // --------------------------------------------------

  browser.tabs.onActivated.addListener(() => {
    if (!initialized) return;

    void enqueue(refreshSession);
  });

  browser.tabs.onUpdated.addListener(
    (_tabId, changeInfo) => {
      if (!initialized || !changeInfo.url) return;

      void enqueue(refreshSession);
    },
  );

  browser.tabs.onRemoved.addListener(() => {
    if (!initialized) return;

    void enqueue(refreshSession);
  });

  browser.windows.onFocusChanged.addListener((windowId) => {
    if (!initialized) return;

    void enqueue(async () => {
      trackerState.isWindowFocused = windowId !== -1;

      await refreshSession();
      await saveTrackerState();
    });
  });

  browser.idle.onStateChanged.addListener((newState) => {
    if (!initialized) return;

    void enqueue(async () => {
      trackerState.idleState = newState as BrowserIdleState;

      await refreshSession();
      await saveTrackerState();
    });
  });

  browser.windows.onFocusChanged.addListener((windowId) => {
    if (!initialized) return;

    void enqueue(async () => {
      trackerState.isWindowFocused = windowId !== -1;

      console.log("Window focus changed:", {
        windowId,
        isWindowFocused: trackerState.isWindowFocused,
      });

      await refreshSession();
      await saveTrackerState();
    });
  });

  browser.runtime.onMessage.addListener(async (message) => {
    if (message?.type !== "CLEAR_LOCAL_DATA") {
      return;
    }

    try {
      // Reset the in-memory tracking session.
      trackerState.activeSession = null;

      // Remove the persisted operational tracker state.
      await browser.storage.local.remove("activityTrackerState");

      return { success: true };
    } catch (error) {
      console.error("Unable to reset activity tracker:", error);
      return { success: false };
    }
  });

  // Configure the idle detection threshold.
  browser.idle.setDetectionInterval(IDLE_THRESHOLD_SECONDS);

  // Start initialization.
  void enqueue(initializeTracker);
});
