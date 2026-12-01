/**
 * app.js — Application bootstrap
 * Runs after all other scripts are loaded.
 */

document.addEventListener('DOMContentLoaded', function () {
  // Show the landing page by default
  showPage('page-landing');

  // Seed some demo data if the database is empty (makes it easier to explore)
  const members = DB.getMembers();
  if (members.length === 0) {
    seedDemoData();
  }
});

/**
 * Seed demo members so the admin dashboard isn't empty on first run.
 */
function seedDemoData() {
  const today = new Date();

  // On-time payer (paid today)
  DB.addMember({
    name:        'Rahim Khan',
    email:       'rahim@example.com',
    phone:       '01711000001',
    password:    'member123',
    plan:        'GOLD',
    lastPayment: today.toISOString().split('T')[0],
  });

  // On-time payer (paid this month)
  DB.addMember({
    name:        'Sadia Islam',
    email:       'sadia@example.com',
    phone:       '01722000002',
    password:    'member123',
    plan:        'SILVER',
    lastPayment: new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0],
  });

  // Late payer (paid 2 months ago)
  const twoMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 2, 15);
  DB.addMember({
    name:        'Karim Hossain',
    email:       'karim@example.com',
    phone:       '01733000003',
    password:    'member123',
    plan:        'BRONZE',
    lastPayment: twoMonthsAgo.toISOString().split('T')[0],
  });

  console.log('IronForge: demo data seeded. Members:', DB.getMembers().length);
}
