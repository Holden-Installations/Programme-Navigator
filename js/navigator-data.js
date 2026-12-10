/* Programme Navigator — navigator-data.js
 * Everything that reads from monday: the SDK connection and the two queries the Projects card needs.
 */
var monday = window.mondaySdk ? window.mondaySdk() : null;
if (monday && typeof monday.setApiVersion === "function") {
  monday.setApiVersion(CONFIG.apiVersion);
}

// The hosted SDK build currently in use here has dropped the .api()
// convenience wrapper (monday.com shipped this recently). .api() was
// always just a thin call to the SDK's internal _localApi('api', ...),
// which is still present, so fall back to it directly when .api is gone.
// monday.api() normally unwraps the postMessage envelope for you,
// returning just {data, errors}. Our fallback via _localApi('api', ...)
// does NOT unwrap it - it resolves with the full envelope
// { method, data: { data: {...}, errors: [...] }, requestId }.
// Normalize both paths to the same {data, errors} shape.
function mondayApi(query) {
  if (typeof monday.api === "function") {
    return monday.api(query);
  }
  if (typeof monday._localApi === "function") {
    return monday._localApi("api", { query: query }).then(function (envelope) {
      var inner = (envelope && envelope.data) ? envelope.data : envelope;
      return { data: inner ? inner.data : undefined, errors: inner ? inner.errors : undefined };
    });
  }
  return Promise.reject(new Error("Neither monday.api nor monday._localApi is available on this SDK build."));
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
