/* Programme Navigator — navigator-utils.js
 * Shared helpers, loaded first: the error banner (so a failure in any later script is shown on the page)
 * and HTML escaping.
 */
function showError(msg) {
  var banner = document.getElementById('error-banner');
  if (!banner) { console.error(msg); return; }
  banner.textContent = (banner.textContent ? banner.textContent + '\n' : '') + msg;
  banner.classList.add('show');
}
window.addEventListener('error', function (e) {
  showError('Script error: ' + (e.message || e) + (e.filename ? ' (' + e.filename + ':' + e.lineno + ')' : ''));
});
window.addEventListener('unhandledrejection', function (e) {
  showError('Unhandled promise rejection: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
});

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
