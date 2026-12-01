/**
 * ui.js — UI utilities: page navigation, modal, tab switching, helpers
 */

/* ---- Page Navigation ---- */
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(pageId);
  if (target) target.classList.add('active');
  window.scrollTo(0, 0);
}

/* ---- Tab Switching ---- */
function switchTab(btn, tabGroupId, tabContentId) {
  // Deactivate all tabs within the same tabs group
  const tabGroup = document.getElementById(tabGroupId);
  if (tabGroup) {
    tabGroup.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  }
  btn.classList.add('active');

  // Hide all sibling tab-content panels
  // Find them via the closest .dash-container or .admin-dash
  const container = btn.closest('.dash-container');
  if (container) {
    container.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
  }
  const target = document.getElementById(tabContentId);
  if (target) target.classList.add('active');
}

/* ---- Modal ---- */
function showModal(html) {
  const box = document.getElementById('modal-box');
  const overlay = document.getElementById('modal-overlay');
  box.innerHTML = html;
  overlay.style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
  document.getElementById('modal-box').innerHTML = '';
}

function handleModalClick(event) {
  // Close if clicking on the overlay backdrop (not the modal itself)
  if (event.target === event.currentTarget) closeModal();
}

/* Escape key closes modal */
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
});

/* ---- Form Message Helper ---- */
function showMsg(el, text, type) {
  el.textContent = text;
  el.className = 'form-msg ' + (type || '');
}

/* ---- HTML Safety Helpers ---- */
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function escAttr(str) {
  return escHtml(str);
}
