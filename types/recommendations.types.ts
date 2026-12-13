export type RecommendationCategory =
  | "duplicate-tabs"
  | "forgotten-tabs"
  | "inactive-websites"
  | "extension-insights";

export type RecommendationSeverity =
  | "info"
  | "warning"
  | "critical";


export type RecommendationStatus =
  | "active"
  | "dismissed";

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  severity: RecommendationSeverity;
  title: string;
  description: string;
  affectedCount: number;
  tabIds?: number[];
  extensionIds?: string[];
  domain?: string;
  createdAt: number;
  status?: RecommendationStatus;
}
