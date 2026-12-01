/**
 * auth.js — Registration, Login, Logout
 */

const ADMIN_CREDENTIALS = {
  username: 'ironforge_admin',
  password: 'Admin@2024'
};

let currentUser = null;   // logged-in member object or null
let isAdmin     = false;  // true when admin is logged in

/* ---- REGISTER ---- */
function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;
  const plan  = document.getElementById('reg-plan').value;
  const msgEl = document.getElementById('reg-msg');

  // Validation
  if (!name || !email || !phone || !pass || !pass2) {
    return showMsg(msgEl, 'All fields are required.', 'err');
  }
  if (!/\S+@\S+\.\S+/.test(email)) {
    return showMsg(msgEl, 'Please enter a valid email address.', 'err');
  }
  if (pass.length < 6) {
    return showMsg(msgEl, 'Password must be at least 6 characters.', 'err');
  }
  if (pass !== pass2) {
    return showMsg(msgEl, 'Passwords do not match.', 'err');
  }
  if (DB.getMemberByEmail(email)) {
    return showMsg(msgEl, 'This email is already registered.', 'err');
  }

  const member = DB.addMember({ name, email, phone, password: pass, plan });
  showMsg(msgEl, 'Account created! Signing you in…', 'ok');

  setTimeout(() => {
    currentUser = member;
    isAdmin = false;
    loadMemberDashboard();
    showPage('page-member');
    clearRegisterForm();
  }, 900);
}

function clearRegisterForm() {
  ['reg-name','reg-email','reg-phone','reg-pass','reg-pass2'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('reg-msg').textContent = '';
}

/* ---- LOGIN ---- */
function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  const msgEl = document.getElementById('login-msg');

  if (!email || !pass) return showMsg(msgEl, 'Please fill in all fields.', 'err');

  const member = DB.getMemberByEmail(email);
  if (!member || member.password !== pass) {
    return showMsg(msgEl, 'Invalid email or password.', 'err');
  }

  currentUser = member;
  isAdmin = false;
  loadMemberDashboard();
  showPage('page-member');
  document.getElementById('login-msg').textContent = '';
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value = '';
}

/* ---- ADMIN LOGIN ---- */
function doAdminLogin() {
  const user  = document.getElementById('adm-user').value.trim();
  const pass  = document.getElementById('adm-pass').value;
  const msgEl = document.getElementById('adm-msg');

  if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
    isAdmin = true;
    currentUser = null;
    loadAdminDashboard();
    showPage('page-admin');
    document.getElementById('adm-msg').textContent = '';
    document.getElementById('adm-user').value = '';
    document.getElementById('adm-pass').value = '';
  } else {
    showMsg(msgEl, 'Invalid admin credentials.', 'err');
  }
}

/* ---- LOGOUT ---- */
function doLogout() {
  currentUser = null;
  isAdmin = false;
  clearCart();
  showPage('page-landing');
}

/* ---- ENTER KEY SUPPORT ---- */
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  const active = document.querySelector('.page.active');
  if (!active) return;
  const id = active.id;
  if (id === 'page-register')    doRegister();
  if (id === 'page-login')       doLogin();
  if (id === 'page-admin-login') doAdminLogin();
});
