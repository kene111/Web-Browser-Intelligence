import { openDB, type DBSchema, type IDBPDatabase } from "idb";

import type {
  WebsiteActivityRecord,
  BrowsingSession,
} from "@/types/activity.types";

interface ActivityDatabase extends DBSchema {
  websiteActivities: {
    key: string;
    value: WebsiteActivityRecord;
    indexes: {
      "by-domain": string;
      "by-date": string;
      "by-domain-date": [string, string];
    };
  };

  browsingSessions: {
    key: string;
    value: BrowsingSession;
    indexes: {
      "by-domain": string;
      "by-started-at": number;
    };
  };

  recommendationDismissals: {
    key: string;
    value: {
      id: string;
      dismissedAt: number;
    };
  };
}

const DATABASE_NAME = "browser-intelligence";
const DATABASE_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<ActivityDatabase>> | undefined;

export function getActivityDB() {
  if (!dbPromise) {
    dbPromise = openDB<ActivityDatabase>(
      DATABASE_NAME,
      DATABASE_VERSION,
      {
        upgrade(db) {

          if (!db.objectStoreNames.contains("recommendationDismissals")) {
            db.createObjectStore("recommendationDismissals", {
              keyPath: "id",
            });
          }

          // Daily website activity
          if (!db.objectStoreNames.contains("websiteActivities")) {
            const activityStore = db.createObjectStore(
              "websiteActivities",
              { keyPath: "id" },
            );

            activityStore.createIndex("by-domain", "domain");
            activityStore.createIndex("by-date", "date");

            activityStore.createIndex(
              "by-domain-date",
              ["domain", "date"],
            );
          }

          // Individual browsing sessions
          if (!db.objectStoreNames.contains("browsingSessions")) {
            const sessionStore = db.createObjectStore(
              "browsingSessions",
              { keyPath: "id" },
            );

            sessionStore.createIndex("by-domain", "domain");

            sessionStore.createIndex(
              "by-started-at",
              "startedAt",
            );
          }
        },
      },
    );
  }

  return dbPromise;
}


