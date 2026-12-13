export interface BrowserTab {
  id: number;
  title: string;
  url: string;
  favicon?: string;
  active: boolean;
  pinned: boolean;
  audible: boolean;
  lastAccessed?: number;
}