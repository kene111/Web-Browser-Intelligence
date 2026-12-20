import { useEffect, useState, type ReactNode } from "react";

import { getActivityDB } from "@/database/activity.db";

import { useTopSites } from "@/hooks/useTopSites";
import { useBrowserTabs } from "@/hooks/useBrowserTabs";
import { useExtensions } from "@/hooks/useExtensions";
import { useBrowserHistory } from "@/hooks/useBrowserHistory";
import { useWebsiteActivity } from "@/hooks/useWebsiteActivity";
import { useBrowserAnalytics } from "@/hooks/useBrowserAnalytics";
import { useRecommendations } from "@/hooks/useRecommendations";

import { DailyBrowsingChart } from "@/components/analytics/DailyBrowsingChart";
import { WebsiteUsageChart } from "@/components/analytics/WebsiteUsageChart";

import {
  closeDuplicateTabs,
  closeSelectedForgottenTabs,
} from "@/services/browser/tab-management.service";

import {
  openExtensionManagement,
} from "@/services/browser/extension-management.service";

import { clearAllLocalData } from "@/services/browser/privacy.service";

/**
 * A dashboard card that opens on hover and stays open when clicked.
 * Clicking again releases the card; it then collapses when the pointer leaves.
 */
function ExpandableSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);

  const isOpen = isHovered || isPinnedOpen;

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`self-start overflow-hidden rounded-2xl border transition-colors duration-200 ${
        isPinnedOpen
          ? "border-blue-500/50 bg-zinc-900 shadow-lg shadow-blue-950/20"
          : "border-zinc-800 bg-zinc-900/80 hover:border-zinc-700"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsPinnedOpen((current) => !current)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      >
        <span className="font-semibold text-zinc-100">{title}</span>

        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm transition-transform duration-200 ${
            isOpen
              ? "rotate-45 border-blue-500/40 bg-blue-500/10 text-blue-300"
              : "border-zinc-700 text-zinc-400"
          }`}
        >
          +
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-zinc-800 px-5 pb-5 pt-4">
          {children}
        </div>
      )}
    </article>
  );
}

function App() {
  useEffect(() => {
    getActivityDB()
      .then(() => console.log("IndexedDB initialized successfully"))
      .catch(console.error);
  }, []);

  const [selectedForgottenTabIds, setSelectedForgottenTabIds] =
    useState<Set<number>>(new Set());

  const { tabs, loading, error } = useBrowserTabs();

  const {
    sites,
    loading: topSitesLoading,
    error: topSitesError,
  } = useTopSites();

  const {
    history,
    loading: historyLoading,
    error: historyError,
  } = useBrowserHistory(7);

  const {
    extensions,
    loading: extensionsLoading,
    error: extensionsError,
  } = useExtensions();

  const {
    activities,
    loading: activityLoading,
    error: activityError,
  } = useWebsiteActivity();

  const {
    analytics,
    loading: analyticsLoading,
    error: analyticsError,
  } = useBrowserAnalytics({ days: 7 });

  const {
    recommendations,
    loading: recommendationsLoading,
    error: recommendationsError,
    dismiss,
    restore,
  } = useRecommendations();

  const stats: [string, string][] = [
    ["Open Tabs", loading ? "..." : String(tabs.length)],
    [
      "Pages in History (7d)",
      historyLoading ? "..." : String(history.length),
    ],
    [
      "Frequently Visited",
      topSitesLoading ? "..." : String(sites.length),
    ],
    [
      "Active Extensions",
      extensionsLoading
        ? "..."
        : String(extensions.filter((extension) => extension.enabled).length),
    ],
  ];

  async function handleCloseDuplicates(tabIds: number[]) {
    const confirmed = window.confirm(
      "Close duplicate tabs? The active and pinned tabs will be preserved.",
    );

    if (!confirmed) return;

    try {
      const closedTabs = await closeDuplicateTabs(tabIds);
      console.log(`Closed ${closedTabs.length} duplicate tabs.`);
    } catch (error) {
      console.error("Unable to close duplicate tabs:", error);
      window.alert("Unable to close duplicate tabs. Please try again.");
    }
  }

  async function handleReviewExtensions() {
    try {
      await openExtensionManagement();
    } catch (error) {
      console.error("Unable to open extension management:", error);
      window.alert("Unable to open extension management.");
    }
  }

  function toggleForgottenTab(tabId: number) {
    setSelectedForgottenTabIds((previous) => {
      const next = new Set(previous);

      if (next.has(tabId)) {
        next.delete(tabId);
      } else {
        next.add(tabId);
      }

      return next;
    });
  }

  async function handleCloseForgottenTabs() {
    const selectedIds = Array.from(selectedForgottenTabIds);

    if (selectedIds.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to close ${selectedIds.length} selected tabs?`,
    );

    if (!confirmed) return;

    try {
      const closedIds = await closeSelectedForgottenTabs(selectedIds);

      setSelectedForgottenTabIds((previous) => {
        const next = new Set(previous);
        closedIds.forEach((id) => next.delete(id));
        return next;
      });

      console.log(`Closed ${closedIds.length} forgotten tabs.`);
    } catch (error) {
      console.error("Unable to close forgotten tabs:", error);
      window.alert("Unable to close the selected tabs. Please try again.");
    }
  }

  async function handleClearLocalData() {
    const confirmed = window.confirm(
      "This will permanently delete all browsing analytics, recorded sessions, and dismissed recommendations stored by this extension. Continue?",
    );

    if (!confirmed) return;

    try {
      await clearAllLocalData();
      window.location.reload();
    } catch (error) {
      console.error("Unable to clear local data:", error);
      window.alert("Unable to clear local data. Please try again.");
    }
  }

  const activeRecommendations = recommendations.filter(
    (recommendation) => recommendation.status === "active",
  );

  const dismissedRecommendations = recommendations.filter(
    (recommendation) => recommendation.status === "dismissed",
  );

  return (
    <main className="min-h-screen bg-zinc-950 px-5 py-8 text-white sm:px-8">
      <div className="mx-auto w-full max-w-7xl">
        {/* Dashboard header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Browser Analytics & Intelligence
          </h1>
          <p className="mt-2 text-sm text-zinc-400 sm:text-base">
            Your browser activity, intelligently organized.
          </p>
        </header>

        {/* Statistics remain separate from the expandable grid */}
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {stats.map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5"
            >
              <p className="text-xs text-zinc-400 sm:text-sm">{label}</p>
              <h2 className="mt-2 text-2xl font-semibold sm:mt-3 sm:text-3xl">
                {value}
              </h2>
            </div>
          ))}
        </section>

        {/* Expandable dashboard grid */}
        <section className="mt-8 grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {/* Open browser tabs */}
          <ExpandableSection title={`Open Browser Tabs (${tabs.length})`}>
            {loading ? (
              <p className="text-sm text-zinc-400">Loading browser data...</p>
            ) : error ? (
              <p className="text-sm text-red-400">{error}</p>
            ) : tabs.length === 0 ? (
              <p className="text-sm text-zinc-400">No open tabs found.</p>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto">
                {tabs.map((tab) => (
                  <div
                    key={tab.id}
                    className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    {tab.favicon && (
                      <img
                        src={tab.favicon}
                        alt=""
                        className="h-5 w-5 shrink-0"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-medium">
                        {tab.title}
                      </h3>
                      <p className="truncate text-xs text-zinc-500">
                        {tab.url}
                      </p>
                    </div>

                    {tab.active && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-400">
                        Active
                      </span>
                    )}

                    {tab.pinned && (
                      <span className="rounded-full bg-blue-500/10 px-2 py-1 text-[10px] text-blue-400">
                        Pinned
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Browsing history */}
          <ExpandableSection title="Recent Browsing History">
            <div className="mb-3 text-xs text-zinc-500">Last 7 days</div>

            {historyLoading ? (
              <p className="text-sm text-zinc-400">
                Loading browsing history...
              </p>
            ) : historyError ? (
              <p className="text-sm text-red-400">{historyError}</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No browsing history found.
              </p>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto">
                {history.slice(0, 10).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <h3 className="truncate text-sm font-medium">
                      {entry.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {entry.url}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-zinc-500">
                      <span>Visits: {entry.visitCount}</span>
                      <span>Typed: {entry.typedCount}</span>
                      {entry.lastVisitTime && (
                        <span>
                          Last visited:{" "}
                          {new Date(entry.lastVisitTime).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Frequently visited websites */}
          <ExpandableSection title={`Frequently Visited (${sites.length})`}>
            {topSitesLoading ? (
              <p className="text-sm text-zinc-400">
                Loading frequently visited websites...
              </p>
            ) : topSitesError ? (
              <p className="text-sm text-red-400">{topSitesError}</p>
            ) : sites.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No frequently visited websites found.
              </p>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto">
                {sites.map((site) => (
                  <div
                    key={site.url}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <h3 className="truncate text-sm font-medium">
                      {site.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {site.url}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Installed extensions */}
          <ExpandableSection title={`Installed Extensions (${extensions.length})`}>
            {extensionsLoading ? (
              <p className="text-sm text-zinc-400">
                Loading installed extensions...
              </p>
            ) : extensionsError ? (
              <p className="text-sm text-red-400">{extensionsError}</p>
            ) : extensions.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No installed extensions found.
              </p>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {extensions.map((extension) => (
                  <div
                    key={extension.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <div className="flex items-start gap-3">
                      {extension.icon ? (
                        <img
                          src={extension.icon}
                          alt=""
                          className="h-9 w-9 rounded-lg"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
                          🧩
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold">
                          {extension.name}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          Version {extension.version}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2 py-1 text-[10px] ${
                          extension.enabled
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {extension.enabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {extension.description}
                    </p>

                    <div className="mt-3 border-t border-zinc-800 pt-3 text-[11px] text-zinc-500">
                      <p>API permissions: {extension.permissions.length}</p>
                      <p className="mt-1">
                        Website permissions: {extension.hostPermissions.length}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Website activity */}
          <ExpandableSection title={`Website Activity (${activities.length})`}>
            {activityLoading ? (
              <p className="text-sm text-zinc-400">
                Loading website activity...
              </p>
            ) : activityError ? (
              <p className="text-sm text-red-400">{activityError}</p>
            ) : activities.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No website activity recorded yet. Browse a few websites and
                switch tabs to generate activity.
              </p>
            ) : (
              <div className="max-h-96 overflow-y-auto">
                {activities.map((activity) => (
                  <div
                    key={`${activity.domain}-${activity.date}`}
                    className="flex items-center justify-between gap-3 border-b border-zinc-800 py-3 last:border-0"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium">
                        {activity.domain}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {activity.date}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-zinc-300">
                      {(activity.durationMs / 60000).toFixed(1)} min
                    </span>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Browsing analytics */}
          <ExpandableSection title="Browsing Analytics">
            {analyticsLoading ? (
              <p className="text-sm text-zinc-400">Calculating analytics...</p>
            ) : analyticsError ? (
              <p className="text-sm text-red-400">{analyticsError}</p>
            ) : analytics ? (
              <div className="space-y-5">
                <p className="text-xs text-zinc-500">
                  Your browsing activity over the last 7 days
                </p>
                <div className="space-y-5">
                  <DailyBrowsingChart data={analytics.dailyTrend} />
                  <WebsiteUsageChart data={analytics.topDomains} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-zinc-400">
                Analytics are not available yet.
              </p>
            )}
          </ExpandableSection>

          {/* Active recommendations */}
          <ExpandableSection
            title={`Recommendations (${activeRecommendations.length} active)`}
          >
            {recommendationsLoading ? (
              <p className="text-sm text-zinc-400">
                Loading recommendations...
              </p>
            ) : recommendationsError ? (
              <p className="text-sm text-red-400">{recommendationsError}</p>
            ) : activeRecommendations.length === 0 ? (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-4 text-center">
                <p className="text-sm font-medium text-zinc-200">
                  You're all caught up!
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  No active recommendations at the moment.
                </p>
              </div>
            ) : (
              <div className="max-h-[32rem] space-y-3 overflow-y-auto">
                {activeRecommendations.map((recommendation) => (
                  <div
                    key={recommendation.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium uppercase text-zinc-500">
                        {recommendation.category.replaceAll("-", " ")}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {recommendation.severity}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-zinc-100">
                      {recommendation.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {recommendation.description}
                    </p>

                    {recommendation.category === "forgotten-tabs" && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-medium text-zinc-300">
                          Select tabs to close:
                        </p>

                        <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-zinc-800 p-2">
                          {tabs
                            .filter((tab) =>
                              recommendation.tabIds?.includes(tab.id),
                            )
                            .map((tab) => (
                              <label
                                key={tab.id}
                                className="flex cursor-pointer items-start gap-2 rounded-md p-2 hover:bg-zinc-800/70"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedForgottenTabIds.has(tab.id)}
                                  onChange={() => toggleForgottenTab(tab.id)}
                                  className="mt-0.5 accent-blue-500"
                                />
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-medium text-zinc-200">
                                    {tab.title}
                                  </span>
                                  <span className="block truncate text-[11px] text-zinc-500">
                                    {tab.url}
                                  </span>
                                </span>
                              </label>
                            ))}

                          {(!recommendation.tabIds ||
                            !tabs.some((tab) =>
                              recommendation.tabIds?.includes(tab.id),
                            )) && (
                            <p className="p-2 text-xs text-zinc-500">
                              These tabs are no longer open.
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => void handleCloseForgottenTabs()}
                          disabled={
                            !recommendation.tabIds?.some((id) =>
                              selectedForgottenTabIds.has(id),
                            )
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Close selected (
                          {recommendation.tabIds?.filter((id) =>
                            selectedForgottenTabIds.has(id),
                          ).length ?? 0}
                          )
                        </button>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3">
                      <span className="text-[11px] text-zinc-500">
                        {recommendation.affectedCount} affected
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {recommendation.category === "duplicate-tabs" && (
                          <button
                            onClick={() =>
                              void handleCloseDuplicates(
                                recommendation.tabIds ?? [],
                              )
                            }
                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500"
                          >
                            Close duplicates
                          </button>
                        )}

                        {recommendation.category === "extension-insights" && (
                          <button
                            onClick={() => void handleReviewExtensions()}
                            className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800"
                          >
                            Review extensions
                          </button>
                        )}

                        <button
                          onClick={() => void dismiss(recommendation.id)}
                          className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>

          {/* Dismissed recommendations */}
          <ExpandableSection
            title={`Dismissed Recommendations (${dismissedRecommendations.length})`}
          >
            {dismissedRecommendations.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No dismissed recommendations.
              </p>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {dismissedRecommendations.map((recommendation) => (
                  <div
                    key={recommendation.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium uppercase text-zinc-500">
                        {recommendation.category.replaceAll("-", " ")}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        Dismissed
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-zinc-200">
                      {recommendation.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">
                      {recommendation.description}
                    </p>

                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => void restore(recommendation.id)}
                        className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                      >
                        Restore
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ExpandableSection>
        </section>

        {/* Privacy footer - intentionally outside the dashboard grid */}
        <footer className="mt-10 border-t border-zinc-800/80 pt-5">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-zinc-500">
              Privacy-first browsing intelligence. Your activity data stays
              stored locally in your browser.
            </p>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-zinc-600">Privacy & Data</span>
              <span className="text-zinc-700">·</span>
              <button
                onClick={() => void handleClearLocalData()}
                className="text-zinc-500 underline decoration-zinc-700 underline-offset-4 transition-colors hover:text-red-400 hover:decoration-red-400"
              >
                Clear all local data
              </button>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}

export default App;
