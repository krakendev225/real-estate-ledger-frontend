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
      if (rawText && rawText.includes('<pre>')) {
        const match = rawText.match(/<pre>(.*?)<\/pre>/s);
        errText = match ? match[1].trim() : 'Server route error';
      } else if (rawText && (rawText.startsWith('<!DOCTYPE') || rawText.includes('<html'))) {
        errText = `HTTP ${res.status}: ${res.statusText || 'Route error'}. If you recently added new routes, please restart the backend server.`;
      } else {
        errText = rawText;
      }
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
  if (filters.accountId || filters.supplierId) query.set('accountId', filters.accountId || filters.supplierId);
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
 * SUPPLIERS
 */
export async function listSuppliers() {
  return fetchJson(`${API_BASE}/suppliers`);
}
export const listAccounts = listSuppliers;

export async function getSupplier(id) {
  return fetchJson(`${API_BASE}/suppliers/${id}`);
}

export async function getSupplierLedger(id) {
  return fetchJson(`${API_BASE}/suppliers/${id}/ledger`);
}
export const getAccountLedger = getSupplierLedger;

export async function createSupplier(supplierData) {
  return fetchJson(`${API_BASE}/suppliers`, {
    method: 'POST',
    body: JSON.stringify(supplierData)
  });
}
export const createAccount = createSupplier;

export async function updateSupplier(id, updates) {
  return fetchJson(`${API_BASE}/suppliers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deactivateSupplier(id) {
  return fetchJson(`${API_BASE}/suppliers/${id}`, {
    method: 'DELETE'
  });
}

export async function getSupplierOutstandingBills(supplierId) {
  return fetchJson(`${API_BASE}/suppliers/${supplierId}/outstanding-bills`);
}

/**
 * EMPLOYEES
 */
export async function listEmployees() {
  return fetchJson(`${API_BASE}/employees`);
}

export async function getEmployee(id) {
  const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.employeeId) : id;
  return fetchJson(`${API_BASE}/employees/${cleanId}`);
}

export async function createEmployee(employeeData) {
  return fetchJson(`${API_BASE}/employees`, {
    method: 'POST',
    body: JSON.stringify(employeeData)
  });
}

export async function updateEmployee(id, updates) {
  const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.employeeId) : id;
  return fetchJson(`${API_BASE}/employees/${cleanId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deactivateEmployee(id) {
  const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.employeeId) : id;
  return fetchJson(`${API_BASE}/employees/${cleanId}`, {
    method: 'DELETE'
  });
}

export async function getEmployeeSalaryPeriods(id, year) {
  const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.employeeId) : id;
  const query = year ? `?year=${year}` : '';
  return fetchJson(`${API_BASE}/employees/${cleanId}/salary-periods${query}`);
}

export async function generateEmployeeSalaryPeriods(id, year) {
  const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.employeeId) : id;
  return fetchJson(`${API_BASE}/employees/${cleanId}/salary-periods/generate`, {
    method: 'POST',
    body: JSON.stringify({ year })
  });
}

/**
 * PROPERTIES
 */
export async function listProperties() {
  return fetchJson(`${API_BASE}/properties`);
}

export async function getProperty(id) {
  return fetchJson(`${API_BASE}/properties/${id}`);
}

export async function createProperty(propertyData) {
  return fetchJson(`${API_BASE}/properties`, {
    method: 'POST',
    body: JSON.stringify(propertyData)
  });
}

export async function updateProperty(id, updates) {
  return fetchJson(`${API_BASE}/properties/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deactivateProperty(id) {
  return fetchJson(`${API_BASE}/properties/${id}`, {
    method: 'DELETE'
  });
}

/**
 * BANKS
 */
export async function listBanks() {
  return fetchJson(`${API_BASE}/banks`);
}

export async function getBank(id) {
  return fetchJson(`${API_BASE}/banks/${id}`);
}

export async function createBank(bankData) {
  return fetchJson(`${API_BASE}/banks`, {
    method: 'POST',
    body: JSON.stringify(bankData)
  });
}

export async function updateBank(id, updates) {
  return fetchJson(`${API_BASE}/banks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deactivateBank(id) {
  return fetchJson(`${API_BASE}/banks/${id}`, {
    method: 'DELETE'
  });
}

export async function getBankOutflowSummary() {
  return fetchJson(`${API_BASE}/banks/outflow-summary`);
}

/**
 * DOCUMENTS
 */
export async function listDocuments(filters = {}) {
  const query = new URLSearchParams();
  if (filters.siteId) query.set('siteId', filters.siteId);
  if (filters.propertyId) query.set('propertyId', filters.propertyId);
  if (filters.supplierId) query.set('supplierId', filters.supplierId);
  if (filters.employeeId) query.set('employeeId', filters.employeeId);
  if (filters.docType) query.set('docType', filters.docType);

  const qs = query.toString();
  return fetchJson(`${API_BASE}/documents${qs ? `?${qs}` : ''}`);
}

export async function uploadDocument(formData) {
  const headers = {};
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}/documents`, {
    method: 'POST',
    headers,
    body: formData
  });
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

export async function deleteDocument(id) {
  return fetchJson(`${API_BASE}/documents/${id}`, {
    method: 'DELETE'
  });
}

export function getDocumentViewUrl(id) {
  return `${API_BASE}/documents/${id}/view`;
}

export function getDocumentDownloadUrl(id) {
  return `${API_BASE}/documents/${id}/download`;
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
  if (filters.accountId || filters.supplierId) query.set('accountId', filters.accountId || filters.supplierId);
  if (filters.siteId) query.set('siteId', filters.siteId);
  if (filters.employeeId) query.set('employeeId', filters.employeeId);
  if (filters.bankAccountId) query.set('bankAccountId', filters.bankAccountId);
  if (filters.paymentMethod) query.set('paymentMethod', filters.paymentMethod);
  if (filters.paymentContext) query.set('paymentContext', filters.paymentContext);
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

export async function getProjectSitesReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/project-sites${query ? `?${query}` : ''}`);
}

export async function getSupplyServicesReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/supply-services${query ? `?${query}` : ''}`);
}

export async function getPropertyReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/properties${query ? `?${query}` : ''}`);
}

export async function getEmployeePayrollReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/employees${query ? `?${query}` : ''}`);
}

export async function getSupplierLedgerReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/suppliers${query ? `?${query}` : ''}`);
}

export async function getPaymentsReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/payments${query ? `?${query}` : ''}`);
}

export async function getBankLedgerReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/banks${query ? `?${query}` : ''}`);
}

export async function getFinancialSummaryReport(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchJson(`${API_BASE}/reports/financial-summary${query ? `?${query}` : ''}`);
}

export async function getLedgerAccountReport(params = {}) {
  const { accountId, from, to } = params;
  try {
    const query = new URLSearchParams(params).toString();
    return await fetchJson(`${API_BASE}/reports/ledger-account${query ? `?${query}` : ''}`);
  } catch (err) {
    // Fallback if backend server endpoint is 404 / not present
    console.warn('Backend server /api/reports/ledger-account returned 404. Falling back to client-calculated ledger report.');
    const allAccounts = await listLedgerAccounts('', true).catch(() => []);
    const selectedAccountId = accountId || (allAccounts[0] ? allAccounts[0].id : null);

    if (!selectedAccountId) {
      return {
        account: null,
        periodOpeningBalance: 0,
        periodOpeningBalanceDirection: 'payable',
        periodTransactions: [],
        kpis: { totalIn: 0, totalOut: 0, endingBalance: 0, endingBalanceDirection: 'payable' },
        allAccounts: []
      };
    }

    const selectedAccount = await getLedgerAccount(selectedAccountId);
    const opBal = Number(selectedAccount.openingBalance || 0);
    const opDir = selectedAccount.openingBalanceDirection || 'payable';
    const allTxs = (selectedAccount.transactions || []).sort((a, b) => new Date(a.date) - new Date(b.date));

    let preIn = 0;
    let preOut = 0;
    allTxs.forEach(t => {
      if (from && t.date < from) {
        if (t.direction === 'in') preIn += Number(t.amount || 0);
        if (t.direction === 'out') preOut += Number(t.amount || 0);
      }
    });

    let periodOpBal = 0;
    let periodOpDir = opDir;
    if (selectedAccount.accountType === 'payable') {
      const net = (opDir === 'payable' ? opBal : -opBal) + preIn - preOut;
      periodOpBal = Math.abs(net);
      periodOpDir = net >= 0 ? 'payable' : 'receivable';
    } else if (selectedAccount.accountType === 'receivable') {
      const net = (opDir === 'receivable' ? opBal : -opBal) + preOut - preIn;
      periodOpBal = Math.abs(net);
      periodOpDir = net >= 0 ? 'receivable' : 'payable';
    } else {
      const net = (opDir === 'receivable' ? opBal : -opBal) + preOut - preIn;
      periodOpBal = Math.abs(net);
      periodOpDir = net >= 0 ? 'receivable' : 'payable';
    }

    let periodTxs = allTxs.filter(t => {
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      return true;
    });

    let runningNet = periodOpDir === 'payable' ? periodOpBal : -periodOpBal;
    let totalIn = 0;
    let totalOut = 0;

    const txRows = periodTxs.map(t => {
      const amt = Number(t.amount || 0);
      if (t.direction === 'in') {
        totalIn += amt;
        runningNet += amt;
      } else {
        totalOut += amt;
        runningNet -= amt;
      }
      const absRunning = Math.abs(runningNet);
      const isPayable = runningNet >= 0;
      return {
        id: t.id,
        date: t.date,
        particulars: t.particulars,
        referenceNo: t.referenceNo,
        remarks: t.remarks,
        direction: t.direction,
        amount: amt,
        paymentIn: t.direction === 'in' ? amt : 0,
        paymentOut: t.direction === 'out' ? amt : 0,
        runningBalance: absRunning,
        receivable: !isPayable ? absRunning : 0,
        payable: isPayable ? absRunning : 0
      };
    });

    const endingBal = Math.abs(runningNet);
    const endingDir = runningNet >= 0 ? 'payable' : 'receivable';

    return {
      account: {
        id: selectedAccount.id,
        name: selectedAccount.name,
        accountType: selectedAccount.accountType,
        description: selectedAccount.description,
        openingBalance: opBal,
        openingBalanceDirection: opDir
      },
      periodOpeningBalance: periodOpBal,
      periodOpeningBalanceDirection: periodOpDir,
      periodTransactions: txRows,
      kpis: {
        totalIn,
        totalOut,
        endingBalance: endingBal,
        endingBalanceDirection: endingDir
      },
      allAccounts: allAccounts.map(a => ({ id: a.id, name: a.name, accountType: a.accountType }))
    };
  }
}

/**
 * STANDALONE LEDGERS MODULE API
 */
export async function listLedgerAccounts(q = '', activeOnly = false) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (activeOnly) params.set('active', 'true');
  const qs = params.toString();
  return fetchJson(`${API_BASE}/ledgers${qs ? `?${qs}` : ''}`);
}

export async function getLedgerAccount(id) {
  return fetchJson(`${API_BASE}/ledgers/${id}`);
}

export async function createLedgerAccount(accountData) {
  return fetchJson(`${API_BASE}/ledgers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(accountData)
  });
}

export async function updateLedgerAccount(id, accountData) {
  return fetchJson(`${API_BASE}/ledgers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(accountData)
  });
}

export async function listLedgerTransactions(filters = {}) {
  const params = new URLSearchParams();
  if (filters.accountId) params.set('accountId', filters.accountId);
  if (filters.q) params.set('q', filters.q);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);

  const qs = params.toString();
  return fetchJson(`${API_BASE}/ledgers/all/transactions${qs ? `?${qs}` : ''}`);
}

export async function createLedgerTransaction(accountId, transactionData) {
  return fetchJson(`${API_BASE}/ledgers/${accountId}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transactionData)
  });
}

/**
 * SITE DOCUMENTS REPOSITORY (Legacy compatibility)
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

/**
 * BANK LEDGER API
 */
export async function getBankLedger(bankId) {
  return fetchJson(`${API_BASE}/banks/${bankId}/ledger`);
}

export async function setBankOpeningBalance(bankId, amount, date) {
  return fetchJson(`${API_BASE}/banks/${bankId}/opening-balance`, {
    method: 'POST',
    body: JSON.stringify({ amount, date })
  });
}

export async function addBankManualEntry(bankId, entryData) {
  return fetchJson(`${API_BASE}/banks/${bankId}/manual-entry`, {
    method: 'POST',
    body: JSON.stringify(entryData)
  });
}

/**
 * SERVICES & SUPPLY API
 */
export async function listSupplyProjects() {
  return fetchJson(`${API_BASE}/supply-projects`);
}

export async function getSupplyProject(id) {
  return fetchJson(`${API_BASE}/supply-projects/${id}`);
}

export async function createSupplyProject(projectData) {
  return fetchJson(`${API_BASE}/supply-projects`, {
    method: 'POST',
    body: JSON.stringify(projectData)
  });
}

export async function updateSupplyProject(id, updates) {
  return fetchJson(`${API_BASE}/supply-projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deactivateSupplyProject(id) {
  return fetchJson(`${API_BASE}/supply-projects/${id}`, {
    method: 'DELETE'
  });
}

export async function addSupplyItem(projectId, itemData) {
  return fetchJson(`${API_BASE}/supply-projects/${projectId}/items`, {
    method: 'POST',
    body: JSON.stringify(itemData)
  });
}

export async function deleteSupplyItem(projectId, itemId) {
  return fetchJson(`${API_BASE}/supply-projects/${projectId}/items/${itemId}`, {
    method: 'DELETE'
  });
}

export async function recordSupplyReceipt(receiptData) {
  return fetchJson(`${API_BASE}/payments`, {
    method: 'POST',
    body: JSON.stringify({
      ...receiptData,
      paymentContext: 'supply_receipt'
    })
  });
}


