/* Programme Navigator — navigator-data.js
 * Everything that reads from monday: the SDK connection and the two queries the Projects card needs.
 */
var monday = window.mondaySdk ? window.mondaySdk() : null;
if (monday && typeof monday.setApiVersion === "function") {
  monday.setApiVersion(CONFIG.apiVersion);
}
// Error monitoring lives in js/monitoring.js (loaded first in the page head).
// If that file ever fails to load, these do-nothing stand-ins keep the app working.
var AM = window.AppMonitoring || {
  attach: function () {},
  wrapApiCall: function (p) { return p; },
  reportApiFailure: function (e) { return e; },
  reportLoadFailure: function () {},
  report: function () {}
};
if (monday) AM.attach(monday);

// The SDK is pinned to monday-sdk-js 0.5.9 in index.html, so monday.api()
// and setApiVersion() are always available. Every call uses CONFIG.apiVersion.
function mondayApi(query) {
  if (!monday || typeof monday.api !== "function") {
    return Promise.reject(new Error("The monday SDK did not load."));
  }
  return AM.wrapApiCall(monday.api(query));
}

function ragClass(text) {
  if (!text) return "pill-grey";
  var t = text.toLowerCase();
  if (t.indexOf("on track") !== -1) return "pill-green";
  if (t.indexOf("at risk") !== -1) return "pill-amber";
  if (t.indexOf("off track") !== -1) return "pill-red";
  return "pill-grey";
}

function getColumnValue(item, columnId) {
  var values = item.column_values || [];
  for (var i = 0; i < values.length; i++) {
    if (values[i].id === columnId) return values[i];
  }
  return null;
}

function linkedItemId(columnValue) {
  // board_relation columns always return null for text/value (documented
  // monday.com API behaviour) - the real linked item ids live in
  // linked_item_ids, which we ask for via an inline fragment on
  // BoardRelationValue.
  if (!columnValue || !columnValue.linked_item_ids || columnValue.linked_item_ids.length === 0) return null;
  return columnValue.linked_item_ids[0];
}

function fetchAllItems(boardId) {
  var allItems = [];
  function page(cursor) {
    var cursorArg = cursor ? '"' + cursor + '"' : "null";
    var query =
      "query {" +
      "  boards (ids: [" + boardId + "]) {" +
      "    items_page (limit: 100, cursor: " + cursorArg + ") {" +
      "      cursor" +
      "      items { id name column_values { id type text value ... on BoardRelationValue { linked_item_ids } } }" +
      "    }" +
      "  }" +
      "}";
    return mondayApi(query)
      .then(function (res) {
        console.log("fetchAllItems query:", query);
        console.log("fetchAllItems raw response:", res);
        if (res && res.errors) {
          throw new Error("fetchAllItems query=" + query + " | errors=" + JSON.stringify(res.errors));
        }
        if (!res || !res.data || !res.data.boards || !res.data.boards[0]) {
          throw new Error("fetchAllItems unexpected response shape. query=" + query + " | raw response=" + JSON.stringify(res));
        }
        var page_ = res.data.boards[0].items_page;
        allItems = allItems.concat(page_.items);
        if (page_.cursor) return page(page_.cursor);
        return allItems;
      });
  }
  return page(null);
}

function resolveLinkedBoards(itemIds) {
  var cleanIds = itemIds.filter(function (id) { return id !== null && id !== undefined && id !== ""; });
  if (cleanIds.length === 0) return Promise.resolve({});
  var query = "query { items (ids: [" + cleanIds.join(",") + "]) { id board { id } } }";
  return mondayApi(query).then(function (res) {
    console.log("resolveLinkedBoards query:", query);
    console.log("resolveLinkedBoards raw response:", res);
    if (res && res.errors) {
      throw new Error("resolveLinkedBoards query=" + query + " | errors=" + JSON.stringify(res.errors));
    }
    if (!res || !res.data) {
      throw new Error("resolveLinkedBoards unexpected response shape. query=" + query + " | raw response=" + JSON.stringify(res));
    }
    var map = {};
    (res.data.items || []).forEach(function (it) { map[it.id] = it.board.id; });
    return map;
  });
}
