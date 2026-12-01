/**
 * member.js — Member dashboard rendering
 */

const PLANS = {
  GOLD: {
    fee: 3500,
    colorClass: 'gold',
    benefits: [
      '24/7 Gym Access',
      'Personal Trainer Sessions',
      'Sauna & Spa Access',
      'Nutrition Plan',
      'All Group Classes',
      'Priority Booking',
      'Guest Pass (2/month)'
    ]
  },
  SILVER: {
    fee: 2200,
    colorClass: 'silver',
    benefits: [
      '6AM–10PM Access',
      'Group Classes',
      'Locker Room',
      'Fitness Assessment',
      'Basic Nutrition Guide'
    ]
  },
  BRONZE: {
    fee: 1200,
    colorClass: 'bronze',
    benefits: [
      '6AM–8PM Access',
      'Basic Equipment',
      'Locker Room',
      'Monthly Check-in'
    ]
  }
};

/**
 * Determine if a member's payment is 'active' or 'late'.
 * Active = paid this month, OR paid last month and current day <= 5.
 */
function getPaymentStatus(lastPayment) {
  const lp  = new Date(lastPayment);
  const now = new Date();
  const sameMonth = lp.getFullYear() === now.getFullYear() &&
                    lp.getMonth()    === now.getMonth();
  if (sameMonth) return 'active';

  // Grace period: if paid last month and today is 1–5
  const prevYear  = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const prevMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  const paidLastMonth = lp.getFullYear() === prevYear && lp.getMonth() === prevMonth;
  if (paidLastMonth && now.getDate() <= 5) return 'active';

  return 'late';
}

/** Get next payment due date string */
function getNextDue() {
  const now  = new Date();
  const day  = now.getDate();
  let year   = now.getFullYear();
  let month  = now.getMonth();
  if (day > 5) {
    month++;
    if (month > 11) { month = 0; year++; }
  }
  return new Date(year, month, 5).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

/** Format a date string nicely */
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

/** Load / refresh the member dashboard */
function loadMemberDashboard() {
  // Always refresh from DB in case admin changed something
  const fresh = DB.getMember(currentUser.id);
  if (fresh) currentUser = fresh;

  const m    = currentUser;
  const plan = PLANS[m.plan];
  const st   = getPaymentStatus(m.lastPayment);

  // Nav name
  document.getElementById('nav-member-name').textContent = m.name;

  // Greeting
  document.getElementById('dash-greeting').textContent =
    'HI, ' + m.name.split(' ')[0].toUpperCase();

  // Status badge
  document.getElementById('dash-status-badge').innerHTML =
    st === 'active'
      ? '<span class="badge-active">● Active</span>'
      : '<span class="badge-late">⚠ Payment Late</span>';

  // Stat cards
  document.getElementById('member-stat-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Membership Plan</div>
      <div class="stat-val ${plan.colorClass}">${m.plan}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Payment Status</div>
      <div>${st === 'active' ? '<span class="badge-active">On Time</span>' : '<span class="badge-late">Late</span>'}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Last Payment</div>
      <div class="stat-val small">${fmtDate(m.lastPayment)}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Next Payment Due</div>
      <div class="stat-val small">${getNextDue()}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Monthly Fee</div>
      <div class="stat-val accent">৳${plan.fee.toLocaleString()}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Member Since</div>
      <div class="stat-val small">${fmtDate(m.joinDate)}</div>
    </div>
  `;

  // Benefits
  document.getElementById('member-benefits').innerHTML =
    plan.benefits.map(b =>
      `<div class="benefit-item"><span class="check">✓</span>${b}</div>`
    ).join('');

  // Load shop
  loadShop();
}
