/* ── CareTrack API helper ── */
// file:// orqali ochilsa localhost:5099 ishlatiladi,
// http:// orqali (backend serve qilsa) — o'sha origin ishlatiladi
const API = window.location.protocol === 'file:'
  ? 'http://localhost:5099/api'
  : (window.location.origin + '/api');

function getToken() { return localStorage.getItem('ct_token'); }
function getUser()  { try { return JSON.parse(localStorage.getItem('ct_user')); } catch { return null; } }

function authHeaders() {
  const t = getToken();
  return t ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` }
           : { 'Content-Type': 'application/json' };
}

async function request(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: authHeaders(),
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    localStorage.removeItem('ct_token');
    localStorage.removeItem('ct_user');
    const onLogin = location.pathname.endsWith('index.html') || location.pathname === '/';
    if (!onLogin) location.href = 'index.html';
    throw new Error('Unauthenticated');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, message: data.message || 'Server error', details: data.details };
  return data;
}

const api = {
  get:    (p)      => request('GET',    p),
  post:   (p, b)   => request('POST',   p, b),
  put:    (p, b)   => request('PUT',    p, b),
  delete: (p)      => request('DELETE', p),
};

/* ── Auth ── */
async function login(email, password) {
  const data = await api.post('/auth/login', { email, password });
  localStorage.setItem('ct_token', data.token);
  localStorage.setItem('ct_user', JSON.stringify(data.user));
  return data.user;
}
function logout() {
  localStorage.removeItem('ct_token');
  localStorage.removeItem('ct_user');
  location.href = 'index.html';
}
function requireAuth() {
  if (!getToken()) location.href = 'index.html';
}

/* ── SVG icons (inline) ── */
const ICONS = {
  plus:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  logout:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  dashboard:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  stethoscope:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>`,
  users:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  activity:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  search:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  edit:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`,
  close:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  arrowLeft:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  alert:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  user:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  phone:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  mappin:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  calendar:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  eye:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
};

/* ── Rol nomlari (o'zbekcha) ── */
const ROLE_UZ = {
  admin:         'Administrator',
  clinician:     'Klinitsist',
  receptionist:  'Qabulxona xodimi',
};

/* ── Sidebar builder ── */
function buildSidebar(activePage) {
  const user = getUser();
  if (!user) return '';

  const allLinks = [
    { page: 'dashboard', href: 'dashboard.html', label: 'Boshqaruv paneli', icon: 'dashboard' },
    { page: 'doctors',   href: 'doctors.html',   label: 'Shifokorlar',       icon: 'stethoscope' },
    { page: 'patients',  href: 'patients.html',  label: 'Bemorlar',           icon: 'users' },
    { page: 'illnesses', href: 'illnesses.html', label: 'Kasalliklar',        icon: 'activity', roles: ['admin','clinician'] },
  ];

  const links = allLinks
    .filter(l => !l.roles || l.roles.includes(user.role))
    .map(l => `
      <a href="${l.href}" class="nav-link ${activePage === l.page ? 'active' : ''}">
        ${ICONS[l.icon]} <span>${l.label}</span>
      </a>`).join('');

  return `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="sidebar-logo-icon">${ICONS.plus}</div>
        <div class="sidebar-logo-text">
          <p>CareTrack</p>
          <p>Klinikasi TYBT</p>
        </div>
      </div>
      <nav class="sidebar-nav">${links}</nav>
      <div class="sidebar-user">
        <div class="sidebar-user-card">
          <p class="name">${user.name}</p>
          <p class="email">${user.email}</p>
          <span class="badge badge-${user.role}">${ROLE_UZ[user.role] || user.role}</span>
        </div>
      </div>
    </aside>`;
}

/* ── Header builder ── */
function buildHeader(title, subtitle = '', actionsHTML = '') {
  const user = getUser();
  return `
    <header class="header">
      <div class="header-left">
        <h1>${title}</h1>
        ${subtitle ? `<p>${subtitle}</p>` : ''}
      </div>
      <div class="header-right">
        ${actionsHTML}
        <div class="header-user">
          <p class="name">${user?.name || ''}</p>
          <p class="role">${ROLE_UZ[user?.role] || user?.role || ''}</p>
        </div>
        <button class="btn-logout" onclick="logout()" title="Chiqish">${ICONS.logout}</button>
      </div>
    </header>`;
}

/* ── Severity badge ── */
function severityBadge(s) {
  const map = { Mild:'mild', Moderate:'moderate', Severe:'severe', Critical:'critical' };
  return `<span class="badge badge-${map[s]||'mild'}"><span class="badge-dot"></span>${s}</span>`;
}

/* ── Alert ── */
function alertEl(msg, type = 'error') {
  return `<div class="alert alert-${type}">${ICONS.alert}<span>${msg}</span></div>`;
}

/* ── Modal helpers ── */
function showModal(id) { document.getElementById(id).classList.remove('hidden'); }
function hideModal(id) { document.getElementById(id).classList.add('hidden'); }

/* ── Button loading ── */
function setLoading(btn, loading, text) {
  btn.disabled = loading;
  btn.innerHTML = loading ? `<span class="spinner"></span> ${text}` : text;
}

/* ── Validators ── */
function isValidIcd(v)   { return /^[A-TV-Z][0-9][A-Z0-9](?:\.[A-Z0-9]{1,4})?$/i.test(v?.trim()); }
function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v?.trim()); }
function isValidDate(v)  { return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v)); }
