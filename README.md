# Programme Navigator

A monday board view for Holden's Unified Delivery Framework: a **Board Map** of every shared board,
and a **Process Flow** of how a project runs from won tender to completion. Add it as a board view on
the Projects board; the Projects card lists that board's live projects.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout, including the Board Map cards and their board links |
| `js/monitoring.js` | Error monitoring: sends errors to the central Error Ingest workflow (loaded first) |
| `css/navigator-styles.css` | All styles |
| `js/navigator-utils.js` | Error banner and HTML escaping (loaded first) |
| `js/navigator-config.js` | Account domain, monday.com API version, Projects board column ids, shared board ids |
| `js/navigator-flow-data.js` | Process Flow phases and steps |
| `js/navigator-map.js` | Board Map lines and "How this fits together" panels |
| `js/navigator-flow.js` | Process Flow rendering, project picker, tabs |
| `js/navigator-data.js` | monday SDK connection (sets the API version), monitoring set-up and queries |
| `js/navigator-app.js` | Start-up: loads live projects into the Projects card |

## Error monitoring

`js/monitoring.js` (v1.3.0, the same file as the other Holden apps) sends crashes, load failures, API limits and
API errors to the central Error Ingest workflow (`/webhook/custom_app_error_handling`), which logs them on
Monday Support & Monitoring. It is loaded first in `index.html`. The same message is sent at most once a minute.
If the file fails to load, the app keeps working: `js/navigator-data.js` defines do-nothing stand-ins.

API calls go through `AppMonitoring.wrapApiCall()`, and a failed project load is reported as a load failure.

## monday.com API version

All monday.com calls use API version **2026-07**, the same as the n8n workflows (handover document, Section 9.1).
It is set in `js/navigator-config.js` (`apiVersion: "2026-07"`) and applied with `monday.setApiVersion()` in
`js/navigator-data.js`. The monday SDK is loaded from jsDelivr, pinned to `monday-sdk-js@0.5.9`; keep it pinned,
because the unpinned "latest" build has been unreliable.

To move to a newer API version, change `apiVersion` in `js/navigator-config.js`, test on a test board, and release.

## Deploying

Pushing to `main` deploys through `.github/workflows/deploy.yml` (Holden's shared monday deploy workflow).
It needs the `MONDAY_API_TOKEN` repository secret and the app id set in that file.

To push by hand instead: `mapps code:push -c -d <this folder>`.

When you change a file, bump the `?v=` stamp on its `<script>` / `<link>` in `index.html`
(currently `20261211`) so browsers fetch the new copy.
