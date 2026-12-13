import { defineConfig } from 'wxt';
import tailwindcss from "@tailwindcss/vite";

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
// export default defineConfig({
//   modules: ['@wxt-dev/module-react'],
// });


export default defineConfig({
  manifest: {
    modules: ['@wxt-dev/module-react'],
    name: "Browser Intelligence",
    description: "Privacy-first browser analytics and decluttering",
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