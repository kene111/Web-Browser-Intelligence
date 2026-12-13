// export async function getBrowserTabs() {
//   const tabs = await browser.tabs.query({});

//   return tabs.map((tab) => ({
//     id: tab.id,
//     title: tab.title ?? "Untitled",
//     url: tab.url ?? "",
//     favicon: tab.favIconUrl,
//     active: tab.active,
//     pinned: tab.pinned,
//     audible: tab.audible,
//   }));
// }

import type { BrowserTab } from "@/types/browser.types";

export async function getBrowserTabs(): Promise<BrowserTab[]> {
  const tabs = await browser.tabs.query({});

  return tabs
    .filter((tab) => tab.id !== undefined)
    .map((tab) => ({
      id: tab.id!,
      title: tab.title ?? "Untitled",
      url: tab.url ?? "",
      favicon: tab.favIconUrl,
      active: tab.active,
      pinned: tab.pinned,
      audible: tab.audible ?? false,
      lastAccessed: tab.lastAccessed,
    }));
}