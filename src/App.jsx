import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import LoginScreen from './components/LoginScreen';
import UserManagementModal from './components/UserManagementModal';

import SitesOverview from './screens/SitesOverview';
import SiteCategoriesView from './screens/SiteCategoriesView';
import CategoryLedgerView from './screens/CategoryLedgerView';
import KhatasList from './screens/KhatasList';
import KhataDetail from './screens/KhataDetail';
import PaymentsScreen from './screens/PaymentsScreen';
import ReportsView from './screens/ReportsView';
import DashboardView from './screens/DashboardView';

import NewExpenseModal from './components/NewExpenseModal';
import RecordPaymentModal from './components/RecordPaymentModal';
import ClearPaymentModal from './components/ClearPaymentModal';
import NewSiteModal from './components/NewSiteModal';
import NewAccountModal from './components/NewAccountModal';
import VoucherModal from './components/VoucherModal';

import {
  listSites,
  getSiteCategories,
  getSiteCategoryLedger,
  createSite,
  updateSite,
  listAccounts,
  getAccountLedger,
  createAccount,
  listExpenses,
  createExpense,
  getExpenseById,
  listPayments,
  createPayment,
  getSummaryMetrics,
  resetDemoData,
  getCurrentUser,
  logoutUser
} from './data/db';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Primary Navigation Tab: 'dashboard' | 'sites' | 'khatas' | 'payments' | 'reports'
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Sidebar Layout State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Hierarchy drilldown state
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [highlightExpenseId, setHighlightExpenseId] = useState(null);

  const [lang, setLang] = useState('en'); // 'en' | 'ur'

  // Data States
  const [sites, setSites] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summaryMetrics, setSummaryMetrics] = useState(null);

  // Drilldown data caches
  const [activeSiteCategories, setActiveSiteCategories] = useState(null);
  const [activeCategoryLedger, setActiveCategoryLedger] = useState(null);
  const [activeKhataLedger, setActiveKhataLedger] = useState(null);

  // Modal States
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [clearPaymentExpense, setClearPaymentExpense] = useState(null);
  const [isNewSiteModalOpen, setIsNewSiteModalOpen] = useState(false);
  const [isNewAccountModalOpen, setIsNewAccountModalOpen] = useState(false);
  const [isUserManagementModalOpen, setIsUserManagementModalOpen] = useState(false);
  const [voucherData, setVoucherData] = useState(null);

  const [modalPrefillSiteId, setModalPrefillSiteId] = useState(null);
  const [modalPrefillCategory, setModalPrefillCategory] = useState(null);
  const [modalPrefillAccountId, setModalPrefillAccountId] = useState(null);

  // Toast
  const [notification, setNotification] = useState(null);
  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Check auth status on mount
  useEffect(() => {
    async function initAuth() {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    }
    initAuth();
  }, []);

  // Logout handler
  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
  };

  // Reload data from db
  const refreshData = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [sitesData, accountsData, paymentsData, expensesData, summaryData] = await Promise.all([
        listSites(),
        listAccounts(),
        listPayments(),
        listExpenses(),
        getSummaryMetrics()
      ]);

      setSites(sitesData);
      setAccounts(accountsData);
      setPayments(paymentsData);
      setExpenses(expensesData);
      setSummaryMetrics(summaryData);

      // Refresh drilldowns if active
      if (selectedSiteId) {
        const siteCats = await getSiteCategories(selectedSiteId);
        setActiveSiteCategories(siteCats);

        if (selectedCategory) {
          const catLedger = await getSiteCategoryLedger(selectedSiteId, selectedCategory);
          setActiveCategoryLedger(catLedger);
        }
      }

      if (selectedAccountId) {
        const khataData = await getAccountLedger(selectedAccountId);
        setActiveKhataLedger(khataData);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  }, [currentUser, selectedSiteId, selectedCategory, selectedAccountId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Navigate into Site Categories
  const handleSelectSite = (siteId) => {
    setSelectedSiteId(siteId);
    setSelectedCategory(null);
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate into Category Ledger
  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    setHighlightExpenseId(null);
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSiteCategory = (siteId, catName, expId = null) => {
    if (siteId) setSelectedSiteId(siteId);
    if (catName) setSelectedCategory(catName);
    setHighlightExpenseId(expId || null);
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate into Party Khata
  const handleSelectAccount = (accId) => {
    setSelectedAccountId(accId);
    setCurrentTab('khatas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open voucher
  const handleOpenVoucher = async (expenseId) => {
    const data = await getExpenseById(expenseId);
    if (data) {
      setVoucherData(data);
    }
  };

  // Pre-fill and open expense modal
  const handleOpenNewExpense = (siteId = null, category = null) => {
    if (currentUser?.role === 'manager') {
      showToast('Manager role is read-only.');
      return;
    }
    
    // Defensive check: prevent event pollution from onClick
    const safeSiteId = typeof siteId === 'string' ? siteId : null;
    const safeCategory = typeof category === 'string' ? category : null;

    setModalPrefillSiteId(safeSiteId || selectedSiteId || (sites[0] ? sites[0].id : null));
    setModalPrefillCategory(safeCategory || selectedCategory || "Materials");
    setIsExpenseModalOpen(true);
  };

  // Pre-fill and open payment modal
  const handleOpenPayment = (accountId = null, siteId = null) => {
    if (currentUser?.role === 'manager') {
      showToast('Manager role is read-only.');
      return;
    }

    // Defensive check: prevent event pollution from onClick
    const safeAccountId = typeof accountId === 'string' ? accountId : null;
    const safeSiteId = typeof siteId === 'string' ? siteId : null;

    setModalPrefillAccountId(safeAccountId || selectedAccountId || (accounts[0] ? accounts[0].id : null));
    setModalPrefillSiteId(safeSiteId || selectedSiteId || null);
    setIsPaymentModalOpen(true);
  };

  // Handle Form Submissions
  const handleCreateSite = async (siteData) => {
    try {
      const newSite = await createSite(siteData);
      showToast(`Site '${newSite.name}' created successfully`);
      setIsNewSiteModalOpen(false);
      refreshData();
    } catch (err) {
      alert(err.message || "Failed to create site");
    }
  };

  const handleToggleSiteStatus = async (siteId, currentStatus) => {
    if (currentUser?.role === 'manager') {
      showToast('Manager role is read-only.');
      return;
    }
    const nextStatus = currentStatus === 'inactive' ? 'active' : 'inactive';
    try {
      await updateSite(siteId, { status: nextStatus });
      showToast(`Site status updated to ${nextStatus}`);
      await refreshData();
    } catch (err) {
      alert(err.message || "Failed to update site status");
    }
  };

  const handleCreateAccount = async (accountData) => {
    try {
      const newAcc = await createAccount(accountData);
      showToast(`Khata '${newAcc.name}' created successfully`);
      setIsNewAccountModalOpen(false);
      refreshData();
    } catch (err) {
      alert(err.message || "Failed to create party Khata");
    }
  };

  const handleCreateExpense = async (expenseData) => {
    try {
      const created = await createExpense(expenseData);
      showToast(`Expense of Rs. ${Number(expenseData.amount).toLocaleString('en-PK')} recorded`);
      setIsExpenseModalOpen(false);

      const siteChanged = expenseData.siteId && expenseData.siteId !== selectedSiteId;
      const catChanged = expenseData.category && expenseData.category !== selectedCategory;

      if (expenseData.siteId && expenseData.category) {
        setSelectedSiteId(expenseData.siteId);
        setSelectedCategory(expenseData.category);
        setCurrentTab('sites');
      }

      if (!siteChanged && !catChanged) {
        await refreshData();
      }

      return created;
    } catch (err) {
      alert(err.message || "Failed to record expense");
      throw err;
    }
  };

  const handleCreatePayment = async (paymentData) => {
    try {
      await createPayment(paymentData);
      showToast(`Payment of Rs. ${Number(paymentData.amount).toLocaleString('en-PK')} recorded`);
      setIsPaymentModalOpen(false);
      refreshData();
    } catch (err) {
      alert(err.message || "Failed to record payment");
    }
  };

  const handleResetDemo = async () => {
    if (window.confirm("Reset database to clean seed state?")) {
      await resetDemoData();
      showToast("Database reset to demo state.");
      setSelectedSiteId(null);
      setSelectedCategory(null);
      setSelectedAccountId(null);
      refreshData();
    }
  };

  // Navigation Breadcrumbs
  const getBreadcrumbs = () => {
    const crumbs = [];

    if (currentTab === 'dashboard') {
      crumbs.push({ label: 'Executive Business Overview', id: 'dashboard-root' });
    } else if (currentTab === 'sites') {
      crumbs.push({ label: 'Sites Overview', id: 'sites-root' });
      if (selectedSiteId && activeSiteCategories) {
        crumbs.push({
          label: activeSiteCategories.site.name,
          id: 'site-detail',
          siteId: selectedSiteId
        });
      }
      if (selectedCategory) {
        crumbs.push({
          label: `${selectedCategory} Ledger`,
          id: 'cat-ledger',
          category: selectedCategory
        });
      }
    } else if (currentTab === 'khatas') {
      crumbs.push({ label: 'All Khatas', id: 'khatas-root' });
      if (selectedAccountId && activeKhataLedger) {
        crumbs.push({
          label: `${activeKhataLedger.account.name} Khata`,
          id: 'khata-detail',
          accountId: selectedAccountId
        });
      }
    } else if (currentTab === 'payments') {
      crumbs.push({ label: 'Central Payments Register', id: 'payments-root' });
    } else if (currentTab === 'reports') {
      crumbs.push({ label: 'Business Reports & Rokar', id: 'reports-root' });
    }

    return crumbs;
  };

  const handleNavigateBreadcrumb = (crumb) => {
    if (crumb.id === 'dashboard-root') {
      setSelectedSiteId(null);
      setSelectedCategory(null);
      setSelectedAccountId(null);
    } else if (crumb.id === 'sites-root') {
      setSelectedSiteId(null);
      setSelectedCategory(null);
    } else if (crumb.id === 'site-detail') {
      setSelectedCategory(null);
    } else if (crumb.id === 'khatas-root') {
      setSelectedAccountId(null);
    }
  };

  // If loading auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-workspace flex items-center justify-center text-xs font-bold text-ink-muted">
        Authenticating session...
      </div>
    );
  }

  // If unauthenticated, show LoginScreen
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={setCurrentUser} />;
  }

  return (
    <div className="h-screen w-screen bg-workspace font-sans text-ink flex flex-row antialiased overflow-hidden">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-registry text-white px-4 py-2.5 rounded-md shadow-lg text-xs font-bold flex items-center gap-2 animate-bounce no-print">
          <span>✓ {notification}</span>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <div className="hidden md:block shrink-0 h-screen overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={(tab) => {
            setSelectedSiteId(null);
            setSelectedCategory(null);
            setSelectedAccountId(null);
            setCurrentTab(tab);
          }}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          lang={lang}
          setLang={setLang}
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenUserManagement={() => setIsUserManagementModalOpen(true)}
        />
      </div>

      {/* Mobile Drawer Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
          <div className="relative z-10 w-64 max-w-[80vw]">
            <Sidebar
              currentTab={currentTab}
              setCurrentTab={(tab) => {
                setSelectedSiteId(null);
                setSelectedCategory(null);
                setSelectedAccountId(null);
                setCurrentTab(tab);
                setIsMobileMenuOpen(false);
              }}
              isCollapsed={false}
              setIsCollapsed={() => {}}
              lang={lang}
              setLang={setLang}
              currentUser={currentUser}
              onLogout={handleLogout}
              onOpenUserManagement={() => {
                setIsUserManagementModalOpen(true);
                setIsMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content & Workspace Column */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        {/* Top Header */}
        <Navbar
          currentTab={currentTab}
          setCurrentTab={(tab) => {
            setSelectedSiteId(null);
            setSelectedCategory(null);
            setSelectedAccountId(null);
            setCurrentTab(tab);
          }}
          breadcrumbs={getBreadcrumbs()}
          onNavigateBreadcrumb={handleNavigateBreadcrumb}
          lang={lang}
          setLang={setLang}
          onResetDemo={handleResetDemo}
          onOpenNewExpense={() => handleOpenNewExpense()}
          onOpenPayment={() => handleOpenPayment()}
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenUserManagement={() => setIsUserManagementModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        {/* Scrollable Main Workspace Container */}
        <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            {/* TAB 0: DASHBOARD */}
            {currentTab === 'dashboard' && (
              <DashboardView
                sites={sites}
                accounts={accounts}
                payments={payments}
                expenses={expenses}
                summaryMetrics={summaryMetrics}
                onSelectSite={handleSelectSite}
                onSelectAccount={handleSelectAccount}
                onNavigateTab={(tab) => {
                  setSelectedSiteId(null);
                  setSelectedCategory(null);
                  setSelectedAccountId(null);
                  setCurrentTab(tab);
                }}
                onOpenNewExpense={() => handleOpenNewExpense()}
                onOpenPayment={() => handleOpenPayment()}
                onOpenNewSite={() => {
                  if (currentUser?.role === 'manager') return showToast('Manager role is read-only.');
                  setIsNewSiteModalOpen(true);
                }}
                lang={lang}
                currentUser={currentUser}
              />
            )}

            {/* TAB 1: SITES */}
            {currentTab === 'sites' && (
              !selectedSiteId ? (
                <SitesOverview
                  sites={sites}
                  onSelectSite={handleSelectSite}
                  onOpenNewSite={() => {
                    if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                    setIsNewSiteModalOpen(true);
                  }}
                  onOpenNewExpense={handleOpenNewExpense}
                  onToggleSiteStatus={handleToggleSiteStatus}
                  lang={lang}
                  currentUser={currentUser}
                />
              ) : !selectedCategory ? (
                <SiteCategoriesView
                  siteData={activeSiteCategories}
                  onBack={() => setSelectedSiteId(null)}
                  onSelectCategory={handleSelectCategory}
                  onOpenNewExpense={handleOpenNewExpense}
                  onOpenPayment={handleOpenPayment}
                  onToggleSiteStatus={handleToggleSiteStatus}
                  onRefresh={refreshData}
                  lang={lang}
                  currentUser={currentUser}
                />
              ) : (
                <CategoryLedgerView
                  ledgerData={activeCategoryLedger}
                  onBack={() => {
                    setSelectedCategory(null);
                    setHighlightExpenseId(null);
                  }}
                  onOpenPartyKhata={handleSelectAccount}
                  onOpenNewExpense={handleOpenNewExpense}
                  onOpenClearPayment={(exp) => {
                    if (currentUser?.role === 'manager') return showToast('Manager role is read-only.');
                    setClearPaymentExpense(exp);
                  }}
                  onOpenVoucher={handleOpenVoucher}
                  highlightExpenseId={highlightExpenseId}
                  lang={lang}
                  currentUser={currentUser}
                />
              )
            )}

            {/* TAB 2: KHATAS */}
            {currentTab === 'khatas' && (
              !selectedAccountId ? (
                <KhatasList
                  accounts={accounts}
                  onSelectAccount={handleSelectAccount}
                  onOpenNewAccount={() => {
                    if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                    setIsNewAccountModalOpen(true);
                  }}
                  onOpenPayment={handleOpenPayment}
                  lang={lang}
                  currentUser={currentUser}
                />
              ) : (
                <KhataDetail
                  ledger={activeKhataLedger}
                  onBack={() => {
                    setSelectedAccountId(null);
                    if (selectedSiteId && selectedCategory) {
                      setCurrentTab('sites');
                    }
                  }}
                  onOpenCategoryLedger={(siteId, catName) => {
                    handleSelectCategory(catName);
                    if (siteId) setSelectedSiteId(siteId);
                  }}
                  onOpenPayment={handleOpenPayment}
                  onOpenVoucher={handleOpenVoucher}
                  lang={lang}
                  currentUser={currentUser}
                />
              )
            )}

            {/* TAB 3: PAYMENTS */}
            {currentTab === 'payments' && (
              <PaymentsScreen
                payments={payments}
                sites={sites}
                accounts={accounts}
                onOpenPayment={() => handleOpenPayment()}
                onOpenPartyKhata={handleSelectAccount}
                onOpenSiteCategory={handleOpenSiteCategory}
                lang={lang}
                currentUser={currentUser}
              />
            )}

            {/* TAB 4: REPORTS */}
            {currentTab === 'reports' && (
              <ReportsView
                sites={sites}
                accounts={accounts}
                onOpenSiteDetail={handleSelectSite}
                onOpenKhataDetail={handleSelectAccount}
                lang={lang}
                currentUser={currentUser}
              />
            )}
          </main>

          {/* Footer inside scroll container */}
          <footer className="bg-surface border-t border-erp-border py-3 text-xs text-ink-muted no-print mt-auto shrink-0">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">Real Estate Site Ledger</span>
                <span className="text-ink-light">•</span>
                <span>Commercial ERP Engine</span>
              </div>
              {currentUser?.role === 'admin' && (
                <button
                  onClick={handleResetDemo}
                  className="text-ink-light hover:text-ink transition-colors"
                >
                  Reset Seed Data
                </button>
              )}
            </div>
          </footer>
        </div>
      </div>

      {/* Modals — Only active for Admin */}
      <NewExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={handleCreateExpense}
        sites={sites}
        accounts={accounts}
        preselectedSiteId={modalPrefillSiteId}
        preselectedCategory={modalPrefillCategory}
        onOpenNewAccount={() => setIsNewAccountModalOpen(true)}
        onOpenVoucher={handleOpenVoucher}
        lang={lang}
      />

      <RecordPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSubmit={handleCreatePayment}
        accounts={accounts}
        sites={sites}
        preselectedAccountId={modalPrefillAccountId}
        preselectedSiteId={modalPrefillSiteId}
        lang={lang}
      />

      <ClearPaymentModal
        isOpen={Boolean(clearPaymentExpense)}
        onClose={() => setClearPaymentExpense(null)}
        onSubmit={handleCreatePayment}
        expense={clearPaymentExpense}
        lang={lang}
      />

      <NewSiteModal
        isOpen={isNewSiteModalOpen}
        onClose={() => setIsNewSiteModalOpen(false)}
        onSubmit={handleCreateSite}
        lang={lang}
      />

      <NewAccountModal
        isOpen={isNewAccountModalOpen}
        onClose={() => setIsNewAccountModalOpen(false)}
        onSubmit={handleCreateAccount}
        lang={lang}
      />

      <UserManagementModal
        isOpen={isUserManagementModalOpen}
        onClose={() => setIsUserManagementModalOpen(false)}
        showToast={showToast}
      />

      <VoucherModal
        isOpen={Boolean(voucherData)}
        onClose={() => setVoucherData(null)}
        expense={voucherData}
        lang={lang}
      />
    </div>
  );
}
