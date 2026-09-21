// Central Data Access Module for Real Estate Site Ledger
// PostgreSQL API adapter with authentication token management (/api)

const API_BASE = typeof window !== 'undefined' ? '/api' : 'http://localhost:3001/api';
let authToken = typeof localStorage !== 'undefined' ? localStorage.getItem('site_ledger_token') : null;

export function setAuthToken(token) {
  authToken = token;
  if (typeof localStorage !== 'undefined') {
    if (token) localStorage.setItem('site_ledger_token', token);
    else localStorage.removeItem('site_ledger_token');
  }
}

export function getAuthToken() {
  return authToken;
}

async function fetchJson(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const rawText = await res.text();
    let errText;
    try {
      const errJson = JSON.parse(rawText);
      errText = errJson.error || errJson.message || JSON.stringify(errJson);
    } catch (e) {
      errText = rawText;
    }
    throw new Error(errText || `HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

/**
 * AUTHENTICATION API
 */
export async function loginUser(username, password) {
  const data = await fetchJson(`${API_BASE}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  if (data.token) {
    setAuthToken(data.token);
  }
  return data;
}

export async function logoutUser() {
  setAuthToken(null);
  return { success: true };
}

export async function getCurrentUser() {
  if (!authToken) return null;
  try {
    const data = await fetchJson(`${API_BASE}/auth/me`);
    return data.user;
  } catch (err) {
    setAuthToken(null);
    return null;
  }
}

export async function changePassword(oldPassword, newPassword) {
  return fetchJson(`${API_BASE}/auth/change-password`, {
    method: 'POST',
    body: JSON.stringify({ oldPassword, newPassword })
  });
}

export async function listUsers() {
  return fetchJson(`${API_BASE}/auth/users`);
}

export async function createUser(userData) {
  return fetchJson(`${API_BASE}/auth/users`, {
    method: 'POST',
    body: JSON.stringify(userData)
  });
}

export async function updateUser(id, updates) {
  return fetchJson(`${API_BASE}/auth/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function getAuditLogs() {
  return fetchJson(`${API_BASE}/auth/audit-logs`);
}

/**
 * DEMO & CLEANUP API
 */
export async function resetDemoData() {
  const data = await fetchJson(`${API_BASE}/reset-demo-data`, { method: 'POST' });
  return { success: true, meta: data };
}

export async function cleanDatabase() {
  return fetchJson(`${API_BASE}/clean-db`, { method: 'POST' });
}

/**
 * SITES & CATEGORIES
 */
export async function listSites() {
  return fetchJson(`${API_BASE}/sites`);
}

export async function getSite(id) {
  const sites = await listSites();
  return sites.find(s => s.id === id) || null;
}

export const STANDARD_CATEGORIES = [
  "Cement",
  "Steel",
  "Sand & Aggregate",
  "Labour",
  "Machinery",
  "Transport",
  "Electrical",
  "Plumbing",
  "Site Expenses",
  "Legal / Land",
  "Other"
];

export async function getSiteCategories(siteId) {
  return fetchJson(`${API_BASE}/sites/${siteId}/categories`);
}

export async function getSiteCategoryLedger(siteId, category) {
  return fetchJson(`${API_BASE}/sites/${siteId}/categories/${encodeURIComponent(category)}/ledger`);
}

export async function createSite(siteData) {
  return fetchJson(`${API_BASE}/sites`, {
    method: 'POST',
    body: JSON.stringify(siteData)
  });
}

export async function updateSite(siteId, updates) {
  return fetchJson(`${API_BASE}/sites/${siteId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

/**
 * EXPENSES
 */
export async function listExpenses(filters = {}) {
  const query = new URLSearchParams();
  if (filters.siteId) query.set('siteId', filters.siteId);
  if (filters.accountId) query.set('accountId', filters.accountId);
  if (filters.category) query.set('category', filters.category);
  if (filters.paymentMode) query.set('paymentMode', filters.paymentMode);
  if (filters.from) query.set('from', filters.from);
  if (filters.to) query.set('to', filters.to);

  const qs = query.toString();
  return fetchJson(`${API_BASE}/expenses${qs ? `?${qs}` : ''}`);
}

export async function getExpenseById(id) {
  return fetchJson(`${API_BASE}/expenses/${id}`);
}

export async function createExpense(expenseData) {
  return fetchJson(`${API_BASE}/expenses`, {
    method: 'POST',
    body: JSON.stringify(expenseData)
  });
}

/**
 * SUPPLIERS / KHATAS
 */
export async function listAccounts() {
  return fetchJson(`${API_BASE}/suppliers`);
}

export async function getAccountLedger(id) {
  return fetchJson(`${API_BASE}/suppliers/${id}/ledger`);
}

export async function createAccount(accountData) {
  return fetchJson(`${API_BASE}/suppliers`, {
    method: 'POST',
    body: JSON.stringify(accountData)
  });
}

export async function getSupplierOutstandingBills(supplierId) {
  return fetchJson(`${API_BASE}/suppliers/${supplierId}/outstanding-bills`);
}

/**
 * PAYMENTS
 */
export async function createPayment(paymentData) {
  return fetchJson(`${API_BASE}/payments`, {
    method: 'POST',
    body: JSON.stringify(paymentData)
  });
}

export async function listPayments(filters = {}) {
  const query = new URLSearchParams();
  if (filters.accountId) query.set('accountId', filters.accountId);
  if (filters.siteId) query.set('siteId', filters.siteId);
  if (filters.paymentMethod) query.set('paymentMethod', filters.paymentMethod);
  if (filters.month) query.set('month', filters.month);
  if (filters.from) query.set('from', filters.from);
  if (filters.to) query.set('to', filters.to);

  const qs = query.toString();
  return fetchJson(`${API_BASE}/payments${qs ? `?${qs}` : ''}`);
}

/**
 * REPORTS & ROKAR
 */
export async function getSummaryMetrics() {
  return fetchJson(`${API_BASE}/reports/summary`);
}

export async function getDailyRokar(filters = {}) {
  const query = new URLSearchParams();
  if (filters.from) query.set('from', filters.from);
  if (filters.to) query.set('to', filters.to);
  if (filters.method) query.set('method', filters.method);

  const qs = query.toString();
  return fetchJson(`${API_BASE}/reports/rokar${qs ? `?${qs}` : ''}`);
}

/**
 * SITE DOCUMENTS REPOSITORY
 */
export async function listSiteDocuments(siteId) {
  return fetchJson(`${API_BASE}/sites/${siteId}/documents`);
}

export async function createSiteDocument(docData) {
  return fetchJson(`${API_BASE}/sites/${docData.siteId}/documents`, {
    method: 'POST',
    body: JSON.stringify(docData)
  });
}

export async function deleteSiteDocument(id, siteId = 'any') {
  return fetchJson(`${API_BASE}/sites/${siteId}/documents/${id}`, {
    method: 'DELETE'
  });
}
