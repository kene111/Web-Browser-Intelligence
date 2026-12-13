import type { BrowserTopSite } from "@/types/top-sites.types";

export async function getTopSites(): Promise<BrowserTopSite[]> {
  const sites = await browser.topSites.get();

  return sites.map((site) => ({
    title: site.title || "Untitled",
    url: site.url,
  }));
}
