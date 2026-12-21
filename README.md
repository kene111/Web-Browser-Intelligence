# Browser Analytics & Intelligence

A privacy-first browser analytics and decluttering Chrome extension built with WXT, React, and TypeScript.

Browser Intelligence helps users understand their browsing habits, monitor website activity, analyze browser usage, and identify opportunities to declutter their browser.

All collected analytics and activity records are stored locally in the browser. The application does not require a backend or transmit browsing analytics to an external server.

## Features

### 1. Browser Data Collection

Uses Chrome Extension APIs to retrieve:

- **Active Tabs:** Monitor currently open browser tabs and their properties.
- **Browsing History:** Retrieve recent browsing history.
- **Frequently Visited Websites:** Retrieve Chrome's frequently visited sites.
- **Installed Extensions:** Inspect installed extensions, enabled status, and declared permissions.

### 2. Website Activity Tracking

Tracks estimated foreground browsing time for websites.

The background service worker monitors:

- Active tab changes.
- Tab URL changes.
- Browser window focus.
- Browser idle and locked states.
- Tab closure.

Only eligible HTTP and HTTPS website sessions are tracked.

Activity is aggregated by website and local calendar date.

### 3. Browser Analytics

Provides an overview of browsing behavior through:

- Total browsing duration.
- Average daily browsing duration.
- Total browsing sessions.
- Number of unique websites visited.
- Most frequently used websites.
- Daily browsing activity trends.

Charts are rendered using Recharts.

### 4. Recommendation Engine

Generates deterministic recommendations based on collected browser information.

Supported recommendations include:

- Duplicate browser tabs.
- Forgotten or inactive tabs.
- Inactive websites.
- Disabled browser extensions.
- Extensions with broad host permissions.

Recommendations can be dismissed and restored. Dismissal records persist locally.

### 5. Browser Decluttering

Users can take action on recommendations:

- Close duplicate tabs while preserving active and pinned tabs.
- Select individual forgotten tabs to close.
- Review installed extensions through Chrome's extension management page.

Destructive actions require explicit user interaction.

### 6. Privacy Controls

Users can clear extension-owned local data, including:

- Website activity records.
- Browsing session records.
- Dismissed recommendation records.
- Persisted activity tracker state.

The extension does not delete Chrome's native browsing history, bookmarks, cookies, or installed extensions.

## Technology Stack

| Technology | Purpose |
|---|---|
| TypeScript | Application logic and type safety |
| React | Dashboard interface |
| WXT | Browser extension development framework |
| Chrome Extension APIs | Browser data retrieval and management |
| Manifest V3 | Extension platform |
| IndexedDB | Persistent local analytics storage |
| `idb` | IndexedDB promise-based interface |
| Chrome Storage API | Operational tracker state |
| Tailwind CSS | Dashboard styling |
| Recharts | Analytics visualization |

## Architecture

The application follows a service-oriented frontend architecture.

```text
Chrome Extension APIs
        |
        v
Browser Services
        |
        v
React Hooks
        |
        v
Dashboard Components
```

The background activity-tracking workflow operates separately:

```text
Chrome Browser Events
        |
        v
Background Service Worker
        |
        v
Activity Tracking
        |
        v
IndexedDB
        |
        v
Analytics Services
        |
        v
React Dashboard
```

### Project Structure

```text
browser-intelligence/
│
├── entrypoints/
│   ├── background.ts
│   └── dashboard/
│       ├── index.html
│       ├── main.tsx
│       └── App.tsx
│
├── components/
│   └── analytics/
│       ├── DailyBrowsingChart.tsx
│       └── WebsiteUsageChart.tsx
│
├── database/
│   └── activity.db.ts
│
├── hooks/
│   ├── useBrowserTabs.ts
│   ├── useBrowserHistory.ts
│   ├── useTopSites.ts
│   ├── useExtensions.ts
│   ├── useWebsiteActivity.ts
│   ├── useBrowserAnalytics.ts
│   └── useRecommendations.ts
│
├── services/
│   └── browser/
│       ├── tabs.service.ts
│       ├── history.service.ts
│       ├── top-sites.service.ts
│       ├── extensions.service.ts
│       ├── activity.service.ts
│       ├── activity-db.service.ts
│       ├── analytics.service.ts
│       ├── recommendation.service.ts
│       ├── recommendation-db.service.ts
│       ├── tab-management.service.ts
│       ├── extension-management.service.ts
│       └── privacy.service.ts
│
├── types/
│   ├── browser.types.ts
│   ├── history.types.ts
│   ├── top-sites.types.ts
│   ├── extensions.types.ts
│   ├── activity.types.ts
│   ├── analytics.types.ts
│   └── recommendation.types.ts
│
├── wxt.config.ts
├── package.json
└── README.md
```

*Note: The structure above describes the main application modules. Additional generated and configuration files may exist.*

## Prerequisites

Before running the project, ensure you have:

- Node.js 22 or later.
- npm.
- Google Chrome.
- Basic familiarity with browser extensions and developer tools.

## Running Locally

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd browser-intelligence
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

WXT starts the development environment and builds the Chrome extension.

Follow the terminal output to locate the generated extension directory.

### 4. Load the extension into Chrome

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Select the generated Chrome extension directory.

For a production build, the generated directory is:

```text
.output/chrome-mv3
```

### 5. Open the dashboard

Once the extension is loaded, open the dashboard using the extension's configured dashboard entrypoint.

You can also access the dashboard through the extension's configured runtime URL.

## Production Build

To generate a production build:

```bash
npm run build
```

WXT generates the Chrome extension in:

```text
.output/chrome-mv3
```

Load this directory into Chrome using the Load unpacked option to test the production build.

## Permissions

The extension uses Chrome permissions for the following functionality:

| Permission | Purpose |
|---|---|
| `tabs` | Retrieve and monitor browser tabs |
| `history` | Retrieve browsing history |
| `topSites` | Retrieve frequently visited websites |
| `management` | Inspect installed extensions |
| `storage` | Persist operational tracker state |
| `idle` | Detect browser idle and locked states |

The extension requests permissions to provide its browser intelligence and decluttering functionality.

## Data Storage and Privacy

Browser Intelligence uses local browser storage.

**IndexedDB** stores:

- Website activity aggregates.
- Browsing session records.
- Recommendation dismissal records.

**Chrome Storage API** stores:

- Operational activity tracker state.

No remote database or backend is required.

Users can delete extension-owned local data through the dashboard's Privacy and Data section.

## Limitations

The extension works within the capabilities and restrictions of Chrome Extension APIs.

- Website activity represents estimated foreground browsing time, not a complete record of everything a user does online.
- Browser history visit counts are Chrome-provided aggregates and should not be interpreted as exact counts for every selected reporting period.
- Chrome's Top Sites API provides a curated list rather than an exhaustive ranking of every website.
- Standard Chrome Extension APIs do not expose reliable exact RAM consumption for individual tabs.
- Inactive website recommendations are based on sessions recorded by the extension, not a complete reconstruction of historical browsing activity.
- Extension permission insights are indicators for review, not proof that an extension is malicious.
- Browser APIs may not expose every internal or protected browser resource.

## Privacy Philosophy

Browser Intelligence is designed around local-first processing.

The goal is to give users visibility into their browsing behavior without requiring them to send personal browsing information to an external analytics service.

## LINK TO DEMO VIDEO
- [Version 1.](https://drive.google.com/file/d/1S9pRShYXmWgrvGQjOu_oSgnJiSWdTe-I/view?usp=sharing)
- [Version 2.](https://drive.google.com/file/d/1ejZcCxMQaAVn6i7I2x7EqqEWiyA0DVqa/view?usp=drive_link)

## LINK TO EXTENSION
- [Public Link](https://chromewebstore.google.com/detail/browser-analytics-intelli/dkhgpccgfjbclijdcpbgadhdboiiikmg)
