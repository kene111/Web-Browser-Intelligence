import { useEffect, useState } from "react";
import { getActivityDB } from "@/database/activity.db";
import { useTopSites } from "@/hooks/useTopSites";
import { useBrowserTabs } from "@/hooks/useBrowserTabs";
import { useExtensions } from "@/hooks/useExtensions";
import { useSystemMemory } from "@/hooks/useSystemMemory";
import { useBrowserHistory } from "@/hooks/useBrowserHistory";
import { useWebsiteActivity } from "@/hooks/useWebsiteActivity";
import { useBrowserAnalytics } from "@/hooks/useBrowserAnalytics";

import { DailyBrowsingChart } from "@/components/analytics/DailyBrowsingChart";
import { WebsiteUsageChart } from "@/components/analytics/WebsiteUsageChart";
import { useRecommendations } from "@/hooks/useRecommendations";

import {
  closeDuplicateTabs,
  closeSelectedForgottenTabs,
} from "@/services/browser/tab-management.service";

import {
  openExtensionManagement,
} from "@/services/browser/extension-management.service";


import { clearAllLocalData } from "@/services/browser/privacy.service";


function App() {
  useEffect(() => {
    getActivityDB()
      .then(() => console.log("IndexedDB initialized successfully"))
      .catch(console.error);
  }, []);


  const [selectedForgottenTabIds, setSelectedForgottenTabIds] =useState<Set<number>>(new Set());
 
  const { tabs, loading, error } = useBrowserTabs();
  const { sites, loading: topSitesLoading, error: topSitesError,} = useTopSites();
  const { memory, loading: memoryLoading, error: memoryError, refreshMemory} = useSystemMemory();
  const { history, loading: historyLoading, error: historyError } = useBrowserHistory(7);
  const { extensions, loading: extensionsLoading, error: extensionsError} = useExtensions();
  const { activities, loading: activityLoading, error: activityError} = useWebsiteActivity();
  const { analytics, loading: analyticsLoading, error: analyticsError } = useBrowserAnalytics({ days: 7 });
  const { recommendations, loading: recommendationsLoading, error: recommendationsError, dismiss, restore} = useRecommendations();

  const stats = [
    ["Open Tabs", loading ? "..." : String(tabs.length)],
    ["Pages in History (7d)", historyLoading ? "..." : String(history.length)],
    ["Frequently Visited",topSitesLoading ? "..." : String(sites.length)],
    ["Active Extensions", extensionsLoading? "..."  : String(extensions.filter((ext) => ext.enabled).length)],
    ["System Memory", memoryLoading ? "..." : `${memory?.usagePercentage.toFixed(1)}%`],
  ];

  async function handleCloseDuplicates(tabIds: number[]) {
    const confirmed = window.confirm(
      "Close duplicate tabs? The active and pinned tabs will be preserved."
    );

    if (!confirmed) return;

    try {
      const closedTabs = await closeDuplicateTabs(tabIds);
      console.log(`Closed ${closedTabs.length} duplicate tabs.`);
    } catch (error) {
      console.error("Unable to close duplicate tabs:", error);
    }
  }

  async function handleReviewExtensions() {
    try {
      await openExtensionManagement();
    } catch (error) {
      console.error("Unable to open extension management:", error);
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
      `Are you sure you want to close ${selectedIds.length} selected tabs?`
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
    }
  }

  async function handleClearLocalData() {
    const confirmed = window.confirm(
      "This will permanently delete all browsing analytics, recorded sessions, and dismissed recommendations stored by this extension. Continue?"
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

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">
          Browser Intelligence
        </h1>
        <p className="mt-2 text-zinc-400">
          Your browser activity, intelligently organized.
        </p>
      </header>

      {/* Dashboard statistics */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <p className="text-sm text-zinc-400">{label}</p>
            <h2 className="mt-3 text-3xl font-semibold">
              {value}
            </h2>
          </div>
        ))}
      </section>

      {/* Open browser tabs */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Open Browser Tabs
          </h2>

          {!loading && !error && (
            <span className="text-sm text-zinc-400">
              {tabs.length} tabs
            </span>
          )}
        </div>

        {loading ? (
          <p className="text-zinc-400">
            Loading browser data...
          </p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : tabs.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-zinc-400">
            No open tabs found.
          </p>
        ) : (
          <div className="space-y-3">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
              >
                {tab.favicon && (
                  <img
                    src={tab.favicon}
                    alt=""
                    className="h-6 w-6"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium">
                    {tab.title}
                  </h3>
                  <p className="truncate text-sm text-zinc-400">
                    {tab.url}
                  </p>
                </div>

                {tab.active && (
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                    Active
                  </span>
                )}

                {tab.pinned && (
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                    Pinned
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Browsing History */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Recent Browsing History
          </h2>

          <span className="text-sm text-zinc-400">
            Last 7 days
          </span>
        </div>

        {historyLoading ? (
          <p className="text-zinc-400">
            Loading browsing history...
          </p>
        ) : historyError ? (
          <p className="text-red-400">{historyError}</p>
        ) : history.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-zinc-400">
            No browsing history found.
          </p>
        ) : (
          <div className="space-y-3">
            {history.slice(0, 10).map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
              >
                <h3 className="font-medium">
                  {entry.title}
                </h3>

                <p className="mt-1 truncate text-sm text-zinc-400">
                  {entry.url}
                </p>

                <div className="mt-3 flex gap-4 text-xs text-zinc-500">
                  <span>
                    Visits: {entry.visitCount}
                  </span>

                  <span>
                    Typed visits: {entry.typedCount}
                  </span>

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
      </section>

      {/* Frequently Visited Websites */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Frequently Visited Websites
          </h2>

          <span className="text-sm text-zinc-400">
            Chrome Top Sites
          </span>
        </div>

        {topSitesLoading ? (
          <p className="text-zinc-400">
            Loading frequently visited websites...
          </p>
        ) : topSitesError ? (
          <p className="text-red-400">
            {topSitesError}
          </p>
        ) : sites.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-zinc-400">
            No frequently visited websites found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sites.map((site) => (
              <div
                key={site.url}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
              >
                <h3 className="font-medium">
                  {site.title}
                </h3>

                <p className="mt-1 truncate text-sm text-zinc-400">
                  {site.url}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>


      {/* Installed Browser Extensions */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Installed Extensions
          </h2>

          {!extensionsLoading && !extensionsError && (
            <span className="text-sm text-zinc-400">
              {extensions.length} installed
            </span>
          )}
        </div>

        {extensionsLoading ? (
          <p className="text-zinc-400">
            Loading installed extensions...
          </p>
        ) : extensionsError ? (
          <p className="text-red-400">
            {extensionsError}
          </p>
        ) : extensions.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-zinc-400">
            No installed extensions found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {extensions.map((extension) => (
              <div
                key={extension.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
              >
                <div className="flex items-start gap-3">
                  {extension.icon ? (
                    <img
                      src={extension.icon}
                      alt=""
                      className="h-10 w-10 rounded-lg"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                      <span className="text-lg">🧩</span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">
                      {extension.name}
                    </h3>

                    <p className="mt-1 text-xs text-zinc-500">
                      Version {extension.version}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      extension.enabled
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {extension.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>

                <p className="mt-4 text-sm text-zinc-400">
                  {extension.description}
                </p>

                <div className="mt-4 border-t border-zinc-800 pt-3">
                  <p className="text-xs text-zinc-500">
                    API permissions: {extension.permissions.length}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Website permissions: {extension.hostPermissions.length}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* System Browser Memory */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">System Memory</h2>

          <button
            onClick={() => void refreshMemory()}
            disabled={memoryLoading}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
          >
            {memoryLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {memoryError ? (
          <p className="text-red-400">{memoryError}</p>
        ) : memoryLoading && !memory ? (
          <p className="text-zinc-400">Loading memory information...</p>
        ) : memory ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-zinc-400">Memory utilization</p>
                <h3 className="mt-2 text-3xl font-semibold">
                  {memory.usagePercentage.toFixed(1)}%
                </h3>
              </div>

              <p className="text-sm text-zinc-400">
                {(memory.totalBytes / 1024 ** 3).toFixed(1)} GB total
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{
                  width: `${memory.usagePercentage}%`,
                }}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-zinc-500">Used memory</p>
                <p className="mt-1 font-medium">
                  {(memory.usedBytes / 1024 ** 3).toFixed(2)} GB
                </p>
              </div>

              <div>
                <p className="text-sm text-zinc-500">Available memory</p>
                <p className="mt-1 font-medium">
                  {(memory.availableBytes / 1024 ** 3).toFixed(2)} GB
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Website Activity</h2>

        {!activityLoading && !activityError && (
          <span className="text-sm text-zinc-400">
            {activities.length} records
          </span>
        )}
      </div>

      {activityLoading ? (
        <p className="text-zinc-400">Loading website activity...</p>
      ) : activityError ? (
        <p className="text-red-400">{activityError}</p>
      ) : activities.length === 0 ? (
        <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-zinc-400">
          No website activity recorded yet. Browse a few websites
          and switch tabs to generate activity.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
          {activities.map((activity) => (
            <div
              key={`${activity.domain}-${activity.date}`}
              className="flex items-center justify-between border-b border-zinc-800 p-5 last:border-0"
            >
              <div>
                <h3 className="font-medium">{activity.domain}</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  {activity.date}
                </p>
              </div>

              <span className="text-sm font-medium">
                {(activity.durationMs / 60000).toFixed(1)} min
              </span>
            </div>
          ))}
        </div>
      )}
    </section>


    {analyticsLoading ? (
      <p>Calculating analytics...</p>
    ) : analyticsError ? (
      <p>{analyticsError}</p>
    ) : analytics ? (
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold">
            Browsing Analytics
          </h2>

          <p className="text-sm text-gray-500">
            Your browsing activity over the last 7 days
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <DailyBrowsingChart data={analytics.dailyTrend} />

          <WebsiteUsageChart data={analytics.topDomains} />
        </div>
      </section>
    ) : null}


    
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Recommendations
        </h2>

        <span className="text-sm text-gray-500">
          {recommendations.filter(
            (recommendation) => recommendation.status === "active"
          ).length} active
        </span>
      </div>

      {recommendationsLoading ? (
        <p className="text-sm text-gray-500">
          Loading recommendations...
        </p>
      ) : recommendationsError ? (
        <p className="text-sm text-red-500">
          {recommendationsError}
        </p>
      ) : recommendations.filter(
          (recommendation) => recommendation.status === "active"
        ).length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
          <p className="font-medium">You're all caught up!</p>
          <p className="mt-1 text-sm text-gray-500">
            No active recommendations at the moment.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {recommendations
            .filter(
              (recommendation) => recommendation.status === "active"
            )
            .map((recommendation) => (
              <div
                key={recommendation.id}
                className="rounded-xl border border-gray-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase text-gray-500">
                    {recommendation.category.replaceAll("-", " ")}
                  </span>

                  <span className="text-xs text-gray-500">
                    {recommendation.severity}
                  </span>
                </div>

                <h3 className="mt-3 font-semibold">
                  {recommendation.title}
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  {recommendation.description}
                </p>

                {recommendation.category === "forgotten-tabs" && (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm font-medium text-gray-700">
                      Select tabs to close:
                    </p>

                    <div className="max-h-60 space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-3">
                      {tabs
                        .filter((tab) =>
                          recommendation.tabIds?.includes(tab.id)
                        )
                        .map((tab) => (
                          <label
                            key={tab.id}
                            className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-gray-50"
                          >
                            <input
                              type="checkbox"
                              checked={selectedForgottenTabIds.has(tab.id)}
                              onChange={() => toggleForgottenTab(tab.id)}
                              className="mt-1"
                            />

                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-gray-800">
                                {tab.title}
                              </p>

                              <p className="truncate text-xs text-gray-500">
                                {tab.url}
                              </p>
                            </div>
                          </label>
                        ))}

                      {(!recommendation.tabIds ||
                        !tabs.some((tab) =>
                          recommendation.tabIds?.includes(tab.id)
                        )) && (
                        <p className="text-sm text-gray-500">
                          These tabs are no longer open.
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => void handleCloseForgottenTabs()}
                      disabled={
                        !recommendation.tabIds?.some((id) =>
                          selectedForgottenTabIds.has(id)
                        )
                      }
                      className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Close selected tabs (
                      {recommendation.tabIds?.filter((id) =>
                        selectedForgottenTabIds.has(id)
                      ).length ?? 0}
                      )
                    </button>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {recommendation.affectedCount} affected
                  </span>

                  <div className="flex gap-2">
                  {/* <div className="flex flex-wrap items-center gap-2"> */}
                    {recommendation.category === "duplicate-tabs" && (
                      <button
                        onClick={() =>
                          void handleCloseDuplicates(recommendation.tabIds ?? [])
                        }
                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                      >
                        Close duplicates
                      </button>
                    )}

                    {(recommendation.category === "extension-insights") && (
                      <button
                        onClick={() => void handleReviewExtensions()}
                        className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                      >
                        Review extensions
                      </button>
                    )}

                    <button
                      onClick={() => void dismiss(recommendation.id)}
                      // className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                      className="shrink-0 rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm font-medium text-gray-800 transition-colors hover:border-gray-400 hover:bg-gray-200"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </section>


    {/* Dismissed Recommendations */}
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-semibold">
        Dismissed Recommendations
      </h2>

      {recommendations.filter(
        (recommendation) => recommendation.status === "dismissed"
      ).length === 0 ? (
        <p className="text-sm text-gray-500">
          No dismissed recommendations.
        </p>
      ) : (
        <div className="grid gap-4">
          {recommendations
            .filter(
              (recommendation) => recommendation.status === "dismissed"
            )
            .map((recommendation) => (
              <div
                key={recommendation.id}
                className="rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase text-gray-500">
                    {recommendation.category.replaceAll("-", " ")}
                  </span>

                  <span className="text-xs text-gray-500">
                    Dismissed
                  </span>
                </div>

                <h3 className="mt-3 font-semibold">
                  {recommendation.title}
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  {recommendation.description}
                </p>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => void restore(recommendation.id)}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Restore
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </section>


    <section className="mt-10 rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="font-semibold text-gray-900">
        Privacy and Data
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        Your browsing analytics and activity records are stored locally
        in your browser. You can permanently delete the data collected
        by this extension at any time.
      </p>

      <button
        onClick={() => void handleClearLocalData()}
        className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        Clear all local data
      </button>
    </section>

    </main>
  );
}

export default App;
