/* Programme Navigator — navigator-config.js
 * Everything that points at a specific monday account, board or column, in one place.
 */
var CONFIG = {
  accountDomain: "hol-den.monday.com",
  apiVersion: "2024-10",
  // Columns on the Projects board this view is installed on
  columns: {
    rag: "portfolio_project_rag",
    stage: "portfolio_project_step",
    link: "portfolio_project_link"     // connect-boards column to the project's own Project Board
  },
  contextTimeoutMs: 6000
};

// Shared boards named in the Process Flow tab. A name not listed here shows as a grey (unlinked) tag.
window.BOARD_IDS = {
  "Tenders": "5100466464",
  "Projects": "5100469221",
  "Packages": "5100466592",
  "Revisions": "5100466600",
  "Requests for Information": "5100466608",
  "Call-Offs": "5100466561",
  "Purchase Orders": "5100466534",
  "Material Orders": "5100466517",
  "Bulk Orders": "5109239190",
  "Invoices": "5100466693",
  "Benchmark": "5106892134",
  "Check Sheets": "5106894810",
  "Handovers": "5106941328"
};
