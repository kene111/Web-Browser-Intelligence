import type { WebsiteActivity } from "@/types/activity.types";

const ACTIVITY_KEY = "websiteActivities";

export async function getWebsiteActivities(): Promise<WebsiteActivity[]> {
  const result = await browser.storage.local.get(ACTIVITY_KEY);

  return result[ACTIVITY_KEY] ?? [];
}

export async function getWebsiteActivitiesByDate(
  date: string,
): Promise<WebsiteActivity[]> {
  const activities = await getWebsiteActivities();

  return activities.filter(
    (activity) => activity.date === date,
  );
}

export async function getWebsiteActivitiesByDomain(
  domain: string,
): Promise<WebsiteActivity[]> {
  const activities = await getWebsiteActivities();

  return activities.filter(
    (activity) => activity.domain === domain,
  );
}


