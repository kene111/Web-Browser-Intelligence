
export async function openExtensionManagement(): Promise<void> {
  await browser.tabs.create({
    url: "chrome://extensions/",
  });
}
