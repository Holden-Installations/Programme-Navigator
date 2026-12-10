/* Programme Navigator — navigator-flow.js
 * Process Flow tab: renders the phases from navigator-flow-data.js, the project picker, and the tab switching.
 */
function renderFlow(selectedProjectId) {
  var ACCOUNT_DOMAIN = CONFIG.accountDomain;
  var container = document.getElementById("flow-phases");
  var html = "";
  var uid = 0;

  var selectedProject = null;
  if (selectedProjectId && window.LIVE_PROJECTS) {
    selectedProject = window.LIVE_PROJECTS.filter(function (p) { return p.id === selectedProjectId; })[0] || null;
  }

  window.FLOW_PHASES.forEach(function (phase) {
    if (phase.connector) {
      html += '<div class="phase-connector"><span class="arrow-down">↓</span><span>' + phase.connector + '</span></div>';
    }
    html += '<div class="phase"><div class="phase-head"><span class="phase-title">' + phase.title + '</span><span class="phase-lane">' + phase.lane + '</span></div><div class="phase-steps">';
    phase.steps.forEach(function (step, idx) {
      uid++;
      var detailId = "step-detail-" + uid;
      var hasDetail = !!(step.detail || (step.bullets && step.bullets.length));
      html += '<div class="step-row"' + (hasDetail ? ' data-target="' + detailId + '"' : '') + '>';
      html += '<span class="step-index">' + (idx + 1) + '</span>';
      html += '<span class="step-name">' + step.name + '</span>';
      html += '<span class="step-kind-tag ' + step.kind + '">' + (step.kind === "user" ? "User task" : "Automation") + '</span>';
      html += '<div class="step-boards">';
      step.boards.forEach(function (b) {
        if (b === "Project Board") {
          if (selectedProject && selectedProject.boardId) {
            html += '<a class="step-board-chip linked" target="_blank" rel="noopener" href="https://' + ACCOUNT_DOMAIN + '/boards/' + selectedProject.boardId + '" onclick="event.stopPropagation()">' + escapeHtml(selectedProject.name) + '</a>';
          } else if (selectedProject) {
            html += '<span class="step-board-chip pending">' + escapeHtml(selectedProject.name) + ' (not linked yet)</span>';
          } else {
            html += '<span class="step-board-chip unlinked">Project Board</span>';
          }
          return;
        }
        var id = window.BOARD_IDS[b];
        if (id) {
          html += '<a class="step-board-chip linked" target="_blank" rel="noopener" href="https://' + ACCOUNT_DOMAIN + '/boards/' + id + '" onclick="event.stopPropagation()">' + b + '</a>';
        } else {
          html += '<span class="step-board-chip unlinked">' + b + '</span>';
        }
      });
      html += '</div>';
      if (hasDetail) {
        html += '<button class="step-expand" type="button" aria-label="Show details">+</button>';
      }
      html += '</div>';
      if (hasDetail) {
        html += '<div class="step-detail" id="' + detailId + '">';
        if (step.detail) html += '<p class="step-detail-text">' + step.detail + '</p>';
        if (step.bullets && step.bullets.length) {
          html += '<ul>';
          step.bullets.forEach(function (b) { html += '<li>' + b + '</li>'; });
          html += '</ul>';
        }
        html += '</div>';
      }
    });
    html += '</div></div>';
  });
  container.innerHTML = html;

  container.querySelectorAll('.step-row[data-target]').forEach(function (row) {
    row.addEventListener('click', function () {
      var detail = document.getElementById(row.getAttribute('data-target'));
      var chevron = row.querySelector('.step-expand');
      var open = detail.classList.toggle('show');
      if (chevron) chevron.classList.toggle('open', open);
    });
  });
}

renderFlow("");

window.populateProjectPicker = function () {
  var picker = document.getElementById("project-picker");
  if (!picker || !window.LIVE_PROJECTS) return;
  var currentValue = picker.value;
  picker.innerHTML = "";
  var allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "All projects (generic)";
  picker.appendChild(allOpt);
  window.LIVE_PROJECTS.forEach(function (p) {
    var opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    picker.appendChild(opt);
  });
  picker.value = currentValue;
};

document.getElementById("project-picker").addEventListener("change", function () {
  renderFlow(this.value);
});

document.querySelectorAll('.tabbtn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.tabbtn').forEach(function (b) { b.classList.remove('active'); });
    document.querySelectorAll('.tabpanel').forEach(function (p) { p.classList.remove('active'); });
    btn.classList.add('active');
    var panel = document.getElementById(btn.getAttribute('data-tab'));
    panel.classList.add('active');
    if (btn.getAttribute('data-tab') === 'tab-map') {
      drawLines();
    }
  });
});
