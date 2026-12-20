import { defineConfig } from 'wxt';
import tailwindcss from "@tailwindcss/vite";

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
// export default defineConfig({
//   modules: ['@wxt-dev/module-react'],
// });


export default defineConfig({
  manifest: {
    modules: ['@wxt-dev/module-react'],
    name: "Browser Analytics & Intelligence",
    icons: {
      16: '/product_icons/16/16.png',
      32: '/product_icons/32/32.png',
      48: '/product_icons/48/48.png',
      128: '/product_icons/128/128.png',
    },
    description:
      'Understand your browsing habits, organize your tabs, and gain actionable insights.',
    version: '1.0.0',
    version_name: '1.0.0 Initial Release',
    permissions: [
      "tabs",
      "history",
      "topSites",
      "system.memory",
      "storage",
      "alarms",
      "idle",
      "management"
    ],
  },

  vite: () => ({
    plugins: [tailwindcss()],
  }),
});