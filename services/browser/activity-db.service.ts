
import { getActivityDB } from "@/database/activity.db";

import type {
  WebsiteActivityRecord,
  BrowsingSession,
} from "@/types/activity.types";

export async function saveWebsiteActivity(
  activity: WebsiteActivityRecord,
) {
  const db = await getActivityDB();

  await db.put("websiteActivities", activity);
}

export async function getAllWebsiteActivities(): Promise<
  WebsiteActivityRecord[]
> {
  const db = await getActivityDB();

  return db.getAll("websiteActivities");
}

export async function getWebsiteActivityByDate(
  date: string,
): Promise<WebsiteActivityRecord[]> {
  const db = await getActivityDB();

  return db.getAllFromIndex(
    "websiteActivities",
    "by-date",
    date,
  );
}

export async function getWebsiteActivityByDomain(
  domain: string,
): Promise<WebsiteActivityRecord[]> {
  const db = await getActivityDB();

  return db.getAllFromIndex(
    "websiteActivities",
    "by-domain",
    domain,
  );
}

export async function saveBrowsingSession(
  session: BrowsingSession,
) {
  const db = await getActivityDB();

  await db.put("browsingSessions", session);
}

export async function getAllBrowsingSessions(): Promise<
  BrowsingSession[]
> {
  const db = await getActivityDB();

  return db.getAll("browsingSessions");
}
