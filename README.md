# Programme Navigator

A monday board view for Holden's Unified Delivery Framework: a **Board Map** of every shared board,
and a **Process Flow** of how a project runs from won tender to completion. Add it as a board view on
the Projects board; the Projects card lists that board's live projects.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout, including the Board Map cards and their board links |
| `css/navigator-styles.css` | All styles |
| `js/navigator-utils.js` | Error banner and HTML escaping (loaded first) |
| `js/navigator-config.js` | Account domain, Projects board column ids, shared board ids |
| `js/navigator-flow-data.js` | Process Flow phases and steps |
| `js/navigator-map.js` | Board Map lines and "How this fits together" panels |
| `js/navigator-flow.js` | Process Flow rendering, project picker, tabs |
| `js/navigator-data.js` | monday SDK connection and queries |
| `js/navigator-app.js` | Start-up: loads live projects into the Projects card |

## Deploying

Pushing to `main` deploys through `.github/workflows/deploy.yml` (Holden's shared monday deploy workflow).
It needs the `MONDAY_API_TOKEN` repository secret and the app id set in that file.

To push by hand instead: `mapps code:push -c -d <this folder>`.

When you change a file, bump the `?v=` stamp on its `<script>` / `<link>` in `index.html`
(currently `20261210b`) so browsers fetch the new copy.
