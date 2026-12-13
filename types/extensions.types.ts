export interface BrowserExtension {
  id: string;
  name: string;
  description: string;
  version: string;
  enabled: boolean;
  icon?: string;
  permissions: string[];
  hostPermissions: string[];
}
