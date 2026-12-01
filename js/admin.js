/**
 * admin.js — Admin dashboard: stats, member table, payment table, CRUD
 */

/** Load / refresh the entire admin dashboard */
function loadAdminDashboard() {
  const members = DB.getMembers();

  const goldCount   = members.filter(m => m.plan === 'GOLD').length;
  const silverCount = members.filter(m => m.plan === 'SILVER').length;
  const bronzeCount = members.filter(m => m.plan === 'BRONZE').length;
  const activeCount = members.filter(m => getPaymentStatus(m.lastPayment) === 'active').length;
  const lateCount   = members.length - activeCount;
  const revenue     = members.reduce((sum, m) => sum + PLANS[m.plan].fee, 0);

  // Stat cards
  document.getElementById('admin-stat-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Members</div>
      <div class="stat-val accent">${members.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Active Payments</div>
      <div class="stat-val ok">${activeCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Late Payments</div>
      <div class="stat-val" style="color:var(--warn)">${lateCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Gold Members</div>
      <div class="stat-val gold">${goldCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Silver Members</div>
      <div class="stat-val silver">${silverCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Bronze Members</div>
      <div class="stat-val bronze">${bronzeCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Monthly Revenue</div>
      <div class="stat-val small" style="color:var(--accent)">৳${revenue.toLocaleString()}</div>
    </div>
  `;

  renderMembersTable(members);
  renderPaymentsTable(members);

  // Live search
  const searchInput = document.getElementById('member-search');
  searchInput.oninput = function () {
    const q = this.value.toLowerCase();
    renderMembersTable(
      members.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.includes(q)
      )
    );
  };
}

/** Render the members table */
function renderMembersTable(members) {
  const tbody = document.getElementById('members-tbody');
  if (members.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:32px">No members found.</td></tr>`;
    return;
  }
  tbody.innerHTML = members.map(m => {
    const st = getPaymentStatus(m.lastPayment);
    return `<tr>
      <td><strong>${escHtml(m.name)}</strong></td>
      <td style="color:var(--muted)">${escHtml(m.email)}</td>
      <td style="color:var(--muted)">${escHtml(m.phone)}</td>
      <td><span class="plan-tag ${m.plan}">${m.plan}</span></td>
      <td>${st === 'active'
        ? '<span class="badge-active">Active</span>'
        : '<span class="badge-late">Late</span>'}</td>
      <td style="color:var(--muted);font-size:12px">${fmtDate(m.joinDate)}</td>
      <td style="color:var(--muted);font-size:12px">${fmtDate(m.lastPayment)}</td>
      <td>
        <button class="action-btn"        onclick="openEditModal(${m.id})">Edit</button>
        <button class="action-btn ok-btn" onclick="doRecordPayment(${m.id})">Pay ✓</button>
        <button class="action-btn danger" onclick="openDeleteModal(${m.id})">Delete</button>
      </td>
    </tr>`;
  }).join('');
}

/** Render the payments table */
function renderPaymentsTable(members) {
  const tbody = document.getElementById('payments-tbody');
  if (members.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:32px">No members yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = members.map(m => {
    const st = getPaymentStatus(m.lastPayment);
    return `<tr>
      <td><strong>${escHtml(m.name)}</strong></td>
      <td><span class="plan-tag ${m.plan}">${m.plan}</span></td>
      <td>৳${PLANS[m.plan].fee.toLocaleString()}</td>
      <td style="color:var(--muted);font-size:12px">${fmtDate(m.lastPayment)}</td>
      <td>${st === 'active'
        ? '<span class="badge-active">On Time</span>'
        : '<span class="badge-late">Late</span>'}</td>
      <td><button class="action-btn ok-btn" onclick="doRecordPayment(${m.id})">Record Payment</button></td>
    </tr>`;
  }).join('');
}

/* ---- Record Payment ---- */
function doRecordPayment(id) {
  const m = DB.recordPayment(id);
  loadAdminDashboard();
  showModal(`
    <h3>PAYMENT RECORDED ✓</h3>
    <p style="color:var(--muted);font-size:14px;margin-bottom:6px">
      Payment recorded for <strong style="color:var(--text)">${escHtml(m.name)}</strong>.
    </p>
    <p style="font-size:13px;color:var(--muted)">Date: ${fmtDate(m.lastPayment)}</p>
    <div class="modal-btns">
      <button class="form-btn" onclick="closeModal()" style="padding:10px 24px;width:auto">OK</button>
    </div>
  `);
}

/* ---- Edit Member Modal ---- */
function openEditModal(id) {
  const m = DB.getMember(id);
  if (!m) return;
  showModal(`
    <h3>EDIT MEMBER</h3>
    <div class="field">
      <label>Full Name</label>
      <input id="em-name" value="${escAttr(m.name)}" type="text">
    </div>
    <div class="field">
      <label>Phone</label>
      <input id="em-phone" value="${escAttr(m.phone)}" type="tel">
    </div>
    <div class="field">
      <label>Membership Plan</label>
      <select id="em-plan">
        <option value="GOLD"   ${m.plan==='GOLD'  ?'selected':''}>GOLD — ৳3,500/month</option>
        <option value="SILVER" ${m.plan==='SILVER'?'selected':''}>SILVER — ৳2,200/month</option>
        <option value="BRONZE" ${m.plan==='BRONZE'?'selected':''}>BRONZE — ৳1,200/month</option>
      </select>
    </div>
    <div class="field">
      <label>Reset Password (leave blank to keep)</label>
      <input id="em-pass" type="password" placeholder="New password">
    </div>
    <div id="em-msg" class="form-msg"></div>
    <div class="modal-btns">
      <button class="action-btn" onclick="closeModal()">Cancel</button>
      <button class="form-btn" onclick="saveEdit(${id})" style="padding:10px 24px;width:auto">Save Changes</button>
    </div>
  `);
}

function saveEdit(id) {
  const name  = document.getElementById('em-name').value.trim();
  const phone = document.getElementById('em-phone').value.trim();
  const plan  = document.getElementById('em-plan').value;
  const pass  = document.getElementById('em-pass').value;
  const msgEl = document.getElementById('em-msg');

  if (!name || !phone) return showMsg(msgEl, 'Name and phone are required.', 'err');

  const updates = { name, phone, plan };
  if (pass.length > 0) {
    if (pass.length < 6) return showMsg(msgEl, 'Password must be at least 6 characters.', 'err');
    updates.password = pass;
  }

  DB.updateMember(id, updates);
  closeModal();
  loadAdminDashboard();
}

/* ---- Delete Member Modal ---- */
function openDeleteModal(id) {
  const m = DB.getMember(id);
  if (!m) return;
  showModal(`
    <h3>DELETE MEMBER</h3>
    <p style="color:var(--muted);font-size:14px;margin-bottom:4px">
      You are about to permanently remove:
    </p>
    <p style="font-size:15px;margin-bottom:4px"><strong>${escHtml(m.name)}</strong></p>
    <p style="font-size:13px;color:var(--muted)">${escHtml(m.email)}</p>
    <p style="font-size:13px;color:var(--warn);margin-top:12px">This action cannot be undone.</p>
    <div class="modal-btns">
      <button class="action-btn" onclick="closeModal()">Cancel</button>
      <button class="form-btn" onclick="confirmDelete(${id})"
        style="background:#ef4444;padding:10px 24px;width:auto">Delete</button>
    </div>
  `);
}

function confirmDelete(id) {
  DB.deleteMember(id);
  closeModal();
  loadAdminDashboard();
}

/* ---- Admin Add Member ---- */
function adminAddMember() {
  const name  = document.getElementById('add-name').value.trim();
  const email = document.getElementById('add-email').value.trim();
  const phone = document.getElementById('add-phone').value.trim();
  const pass  = document.getElementById('add-pass').value;
  const plan  = document.getElementById('add-plan').value;
  const msgEl = document.getElementById('add-msg');

  if (!name || !email || !phone || !pass) return showMsg(msgEl, 'All fields are required.', 'err');
  if (!/\S+@\S+\.\S+/.test(email))        return showMsg(msgEl, 'Invalid email address.', 'err');
  if (DB.getMemberByEmail(email))          return showMsg(msgEl, 'Email already registered.', 'err');
  if (pass.length < 6)                     return showMsg(msgEl, 'Password min 6 characters.', 'err');

  DB.addMember({ name, email, phone, password: pass, plan });
  showMsg(msgEl, `Member "${name}" added successfully!`, 'ok');
  ['add-name','add-email','add-phone','add-pass'].forEach(id => {
    document.getElementById(id).value = '';
  });
  loadAdminDashboard();
}
