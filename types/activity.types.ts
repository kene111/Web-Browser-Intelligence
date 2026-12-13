
/**
 * Represents the website currently being tracked.
 */
export interface ActiveSession {
  tabId: number;
  windowId: number;
  domain: string;
  startedAt: number;
}

/**
 * Represents accumulated browsing time for a website.
 */
export interface WebsiteActivity {
  domain: string;
  date: string;
  durationMs: number;
  updatedAt: number;
}

/**
 * The tracker's current state.
 * This state must survive service-worker restarts.
 */
export type BrowserIdleState = "active" | "idle" | "locked";

export interface ActivityTrackerState {
  activeSession: ActiveSession | null;
  isWindowFocused: boolean;
  idleState: BrowserIdleState;
}

export interface WebsiteActivityRecord extends WebsiteActivity {
  id: string;
}

export interface BrowsingSession {
  id: string;
  domain: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
}