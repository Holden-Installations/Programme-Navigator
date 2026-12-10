/* Programme Navigator — navigator-map.js
 * Board Map tab: the dashed lines between cards, and the "How this fits together" panels.
 */
function connector(svg, wrapBox, fromEl, toEl){
  var from = fromEl.getBoundingClientRect();
  var to = toEl.getBoundingClientRect();
  var startX = from.left - wrapBox.left + from.width / 2;
  var startY = from.bottom - wrapBox.top;
  var endX = to.left - wrapBox.left + to.width / 2;
  var endY = to.top - wrapBox.top;
  var midY = startY + (endY - startY) / 2;
  var d = 'M ' + startX + ' ' + startY +
          ' C ' + startX + ' ' + midY + ', ' + endX + ' ' + midY + ', ' + endX + ' ' + endY;
  var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
}

function drawLines(){
  var svg = document.getElementById('lines');
  var wrap = document.querySelector('.map');
  var wrapBox = wrap.getBoundingClientRect();
  svg.setAttribute('viewBox', '0 0 ' + wrapBox.width + ' ' + wrapBox.height);
  svg.innerHTML = '';

  var sales = document.getElementById('node-sales');
  var portfolio = document.getElementById('node-portfolio');
  var branchIds = ['node-design','node-commercial','node-hs','node-quality','node-reporting'];

  connector(svg, wrapBox, sales, portfolio);
  branchIds.forEach(function(id){
    connector(svg, wrapBox, portfolio, document.getElementById(id));
  });
}
window.addEventListener('load', drawLines);
window.addEventListener('resize', drawLines);

document.querySelectorAll('.process-toggle').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var panel = document.getElementById(btn.getAttribute('data-panel'));
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    if (panel) panel.classList.toggle('show', !expanded);
    drawLines();
  });
});
