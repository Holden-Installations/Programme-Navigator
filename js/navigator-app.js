/* Programme Navigator — navigator-app.js
 * Start-up: waits for monday's context, loads the live projects on the Projects card, and fills the project picker.
 */
var rowsEl = document.getElementById("project-rows");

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

function render(items, boardByItemId) {
  if (items.length === 0) {
    rowsEl.innerHTML = '<div class="project-loading">No projects on this board yet.</div>';
    return;
  }
  var html = "";
  var liveProjects = [];
  items.forEach(function (item) {
    var rag = getColumnValue(item, CONFIG.columns.rag);
    var stage = getColumnValue(item, CONFIG.columns.stage);
    var ragText = rag ? rag.text : "";
    var stageText = stage && stage.text ? stage.text : "Stage not set";
    var linkedId = linkedItemId(getColumnValue(item, CONFIG.columns.link));
    var targetBoardId = linkedId ? boardByItemId[linkedId] : null;
    var openHtml = targetBoardId
      ? '<a class="open-mini live" target="_blank" rel="noopener" href="https://' + CONFIG.accountDomain + '/boards/' + targetBoardId + '">Open board ↗</a>'
      : '<span class="open-mini disabled">Not linked yet</span>';

    liveProjects.push({ id: item.id, name: item.name, boardId: targetBoardId });

    html +=
      '<div class="project-row">' +
        '<div class="project-main">' +
          '<span class="project-name">' + escapeHtml(item.name) + '</span>' +
          '<span class="project-stage">' + escapeHtml(stageText) + '</span>' +
        '</div>' +
        (ragText ? '<span class="pill ' + ragClass(ragText) + '">' + escapeHtml(ragText) + '</span>' : '') +
        openHtml +
      '</div>';
  });
  rowsEl.innerHTML = html;
  drawLines();
  window.LIVE_PROJECTS = liveProjects;
  if (typeof window.populateProjectPicker === "function") window.populateProjectPicker();
}

// Start-up: wrapped in a function so it can stop early when the SDK is missing.
(function start() {
  if (!monday) {
    rowsEl.innerHTML = '<div class="project-error">Live projects only load inside monday.com.</div>';
    showError('window.mondaySdk is not available - the SDK script may not have loaded.');
    AM.reportLoadFailure(new Error('window.mondaySdk is not available - the SDK script may not have loaded.'), "Couldn't start");
    return;
  }

  var gotContext = false;
  setTimeout(function () {
    if (!gotContext) {
      showError('No context received from monday after 6s - check this file is added as a board view, not opened directly.');
    }
  }, CONFIG.contextTimeoutMs);

  monday.listen("context", function (res) {
    gotContext = true;
    var boardId = res.data.boardId;
    if (!boardId) {
      showError('Context received but no boardId was present: ' + JSON.stringify(res.data));
      return;
    }
    fetchAllItems(boardId)
      .then(function (items) {
        var linkedIds = [];
        items.forEach(function (item) {
          var id = linkedItemId(getColumnValue(item, CONFIG.columns.link));
          if (id !== null && id !== undefined && id !== "") linkedIds.push(id);
        });
        return resolveLinkedBoards(linkedIds).then(function (boardByItemId) {
          render(items, boardByItemId);
        });
      })
      .catch(function (err) {
        console.error(err);
        AM.reportLoadFailure(err, "Couldn't load projects");
        var msg = (err && err.message) ? err.message : JSON.stringify(err);
        if (err && err.data) {
          msg += " | detail: " + JSON.stringify(err.data);
        }
        rowsEl.innerHTML = '<div class="project-error">Could not load projects.</div>';
        showError('monday.api() error while loading projects: ' + msg);
      });
  });
})();
