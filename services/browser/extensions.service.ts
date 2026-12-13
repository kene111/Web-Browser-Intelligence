import type { BrowserExtension } from "@/types/extensions.types";

export async function getBrowserExtensions(): Promise<BrowserExtension[]> {
  const extensions = await browser.management.getAll();

  return extensions
    .filter((extension) => extension.type === "extension")
    .map((extension) => ({
      id: extension.id,
      name: extension.name,
      description: extension.description || "No description available",
      version: extension.version,
      enabled: extension.enabled,
      icon: extension.icons
        ?.slice()
        .sort((a, b) => b.size - a.size)[0]?.url,
      permissions: extension.permissions ?? [],
      hostPermissions: extension.hostPermissions ?? [],
    }));
}
