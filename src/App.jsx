import React, { useState, useEffect, useCallback } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import LoginScreen from './components/LoginScreen';
import UserManagementModal from './components/UserManagementModal';
import VoucherModal from './components/VoucherModal';

import SitesOverview from './screens/SitesOverview';
import SiteCategoriesView from './screens/SiteCategoriesView';
import CategoryLedgerView from './screens/CategoryLedgerView';
import KhatasList from './screens/KhatasList';
import KhataDetail from './screens/KhataDetail';
import PaymentsScreen from './screens/PaymentsScreen';
import ReportsView from './screens/ReportsView';
import DashboardView from './screens/DashboardView';

import EmployeesView from './screens/EmployeesView';
import EmployeeDetail from './screens/EmployeeDetail';
import EmployeeFormPage from './screens/EmployeeFormPage';

import PropertiesView from './screens/PropertiesView';
import PropertyDetail from './screens/PropertyDetail';
import PropertyFormPage from './screens/PropertyFormPage';

import BanksView from './screens/BanksView';
import BankFormPage from './screens/BankFormPage';
import BankDetailPage from './screens/BankDetailPage';
import BankManualEntryPage from './screens/BankManualEntryPage';

import LedgersView from './screens/LedgersView';
import LedgerDetailPage from './screens/LedgerDetailPage';
import LedgerFormPage from './screens/LedgerFormPage';
import LedgerManualEntryPage from './screens/LedgerManualEntryPage';

import ServicesSupplyView from './screens/ServicesSupplyView';

import DocumentsView from './screens/DocumentsView';
import DocumentUploadPage from './screens/DocumentUploadPage';

import SupplierFormPage from './screens/SupplierFormPage';
import SupplierExpensePage from './screens/SupplierExpensePage';
import SiteFormPage from './screens/SiteFormPage';
import ExpenseFormPage from './screens/ExpenseFormPage';
import PaymentFormPage from './screens/PaymentFormPage';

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
  getExpenseById,
  listPayments,
  getSummaryMetrics,
  getCurrentUser,
  logoutUser
} from './data/db';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Primary Navigation Tab: 'dashboard' | 'sites' | 'properties' | 'suppliers' | 'employees' | 'payments' | 'documents' | 'banks' | 'reports'
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Sidebar Layout State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Full-Page Forms Global Overlay State
  const [isExpensePageActive, setIsExpensePageActive] = useState(false);
  const [expensePagePrefills, setExpensePagePrefills] = useState({});

  const [isPaymentPageActive, setIsPaymentPageActive] = useState(false);
  const [paymentPagePrefills, setPaymentPagePrefills] = useState({});

  // Sub-view Modes for Tab Full-Page Flows
  const [supplierMode, setSupplierMode] = useState('list'); // 'list' | 'detail' | 'form' | 'expense'
  const [employeeMode, setEmployeeMode] = useState('list'); // 'list' | 'detail' | 'form'
  const [propertyMode, setPropertyMode] = useState('list'); // 'list' | 'detail' | 'form'
  const [bankMode, setBankMode] = useState('list'); // 'list' | 'detail' | 'form' | 'manual-entry'
  const [ledgerMode, setLedgerMode] = useState('list'); // 'list' | 'detail' | 'form' | 'manual-entry'
  const [documentMode, setDocumentMode] = useState('list'); // 'list' | 'upload'
  const [siteMode, setSiteMode] = useState('overview'); // 'overview' | 'categories' | 'ledger' | 'form'

  // Selected Entities & Editing State
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [selectedBankId, setSelectedBankId] = useState(null);
  const [selectedLedgerId, setSelectedLedgerId] = useState(null);
  const [manualEntryType, setManualEntryType] = useState('incoming');

  const [editingSupplier, setEditingSupplier] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editingProperty, setEditingProperty] = useState(null);
  const [editingBank, setEditingBank] = useState(null);
  const [editingLedger, setEditingLedger] = useState(null);
  const [editingSite, setEditingSite] = useState(null);
  const [uploadDocPrefills, setUploadDocPrefills] = useState({});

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

  // Admin Modals (Non-form overlays)
  const [isUserManagementModalOpen, setIsUserManagementModalOpen] = useState(false);
  const [voucherData, setVoucherData] = useState(null);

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

  // Tab change wrapper
  const handleTabChange = (tab) => {
    setIsExpensePageActive(false);
    setIsPaymentPageActive(false);

    setSelectedSiteId(null);
    setSelectedCategory(null);
    setSelectedAccountId(null);
    setSelectedEmployeeId(null);
    setSelectedPropertyId(null);
    setSelectedBankId(null);
    setSelectedLedgerId(null);

    setSupplierMode('list');
    setEmployeeMode('list');
    setPropertyMode('list');
    setBankMode('list');
    setLedgerMode('list');
    setDocumentMode('list');
    setSiteMode('overview');

    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate into Site Categories
  const handleSelectSite = (siteId) => {
    setSelectedSiteId(siteId);
    setSelectedCategory(null);
    setSiteMode('categories');
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate into Category Ledger
  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    setHighlightExpenseId(null);
    setSiteMode('ledger');
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSiteCategory = (siteId, catName, expId = null) => {
    if (siteId) setSelectedSiteId(siteId);
    if (catName) setSelectedCategory(catName);
    setHighlightExpenseId(expId || null);
    setSiteMode('ledger');
    setCurrentTab('sites');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate into Supplier Ledger
  const handleSelectAccount = (accId) => {
    setSelectedAccountId(accId);
    setSupplierMode('detail');
    setCurrentTab('suppliers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open voucher
  const handleOpenVoucher = async (expenseId) => {
    const data = await getExpenseById(expenseId);
    if (data) {
      setVoucherData(data);
    }
  };

  // Trigger Full-Page Expense Form
  const handleOpenNewExpense = (siteId = null, category = null, supplierId = null) => {
    if (currentUser?.role === 'manager') {
      showToast('Manager role is read-only.');
      return;
    }
    const safeSiteId = typeof siteId === 'string' ? siteId : (selectedSiteId || null);
    const safeSupplierId = typeof supplierId === 'string' ? supplierId : (selectedAccountId || null);
    const safeCategory = typeof category === 'string' ? category : (selectedCategory || null);

    setExpensePagePrefills({
      siteId: safeSiteId,
      supplierId: safeSupplierId,
      category: safeCategory
    });
    setIsExpensePageActive(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Trigger Full-Page Payment Form
  const handleOpenPayment = (opts = {}) => {
    if (currentUser?.role === 'manager') {
      showToast('Manager role is read-only.');
      return;
    }

    let accId = null;
    let sId = null;
    let empId = null;
    let expId = null;
    let supProjId = null;
    let ctx = null;
    let amt = null;

    if (typeof opts === 'string') {
      accId = opts;
    } else if (opts && typeof opts === 'object') {
      accId = opts.accountId || opts.supplierId || null;
      sId = opts.siteId || null;
      empId = opts.employeeId || null;
      expId = opts.expenseId || null;
      supProjId = opts.supplyProjectId || null;
      ctx = opts.paymentContext || null;
      amt = opts.amount || null;
    }

    setPaymentPagePrefills({
      supplierId: accId || selectedAccountId || null,
      siteId: sId || selectedSiteId || null,
      employeeId: empId,
      expenseId: expId,
      supplyProjectId: supProjId,
      paymentContext: ctx,
      amount: amt
    });
    setIsPaymentPageActive(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Breadcrumbs
  const getBreadcrumbs = () => {
    const crumbs = [];

    if (isExpensePageActive) {
      crumbs.push({ label: 'Record New Entry', id: 'expense-form' });
      return crumbs;
    }
    if (isPaymentPageActive) {
      crumbs.push({ label: 'Record Payment Disbursement', id: 'payment-form' });
      return crumbs;
    }

    if (currentTab === 'dashboard') {
      crumbs.push({ label: 'Executive Business Overview', id: 'dashboard-root' });
    } else if (currentTab === 'sites') {
      crumbs.push({ label: 'Sites Directory', id: 'sites-root' });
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
    } else if (currentTab === 'suppliers' || currentTab === 'khatas') {
      crumbs.push({ label: 'Suppliers Directory', id: 'suppliers-root' });
      if (selectedAccountId && activeKhataLedger) {
        crumbs.push({
          label: `${activeKhataLedger.account.name} Ledger`,
          id: 'supplier-detail',
          accountId: selectedAccountId
        });
      }
    } else if (currentTab === 'employees') {
      crumbs.push({ label: 'Employees & Payroll', id: 'employees-root' });
    } else if (currentTab === 'properties') {
      crumbs.push({ label: 'Properties Register', id: 'properties-root' });
    } else if (currentTab === 'banks') {
      crumbs.push({ label: 'Bank Accounts', id: 'banks-root' });
    } else if (currentTab === 'ledgers') {
      crumbs.push({ label: 'Standalone Ledgers', id: 'ledgers-root' });
    } else if (currentTab === 'documents') {
      crumbs.push({ label: 'Central Document Cabinet', id: 'documents-root' });
    } else if (currentTab === 'payments') {
      crumbs.push({ label: 'Payments Register', id: 'payments-root' });
    } else if (currentTab === 'reports') {
      crumbs.push({ label: 'Business Reports', id: 'reports-root' });
    }

    return crumbs;
  };

  const handleNavigateBreadcrumb = (crumb) => {
    if (crumb.id === 'expense-form') {
      setIsExpensePageActive(false);
    } else if (crumb.id === 'payment-form') {
      setIsPaymentPageActive(false);
    } else if (crumb.id === 'dashboard-root') {
      handleTabChange('dashboard');
    } else if (crumb.id === 'sites-root') {
      setSelectedSiteId(null);
      setSelectedCategory(null);
      setSiteMode('overview');
    } else if (crumb.id === 'site-detail') {
      setSelectedCategory(null);
      setSiteMode('categories');
    } else if (crumb.id === 'suppliers-root') {
      setSelectedAccountId(null);
      setSupplierMode('list');
    } else if (crumb.id === 'employees-root') {
      setSelectedEmployeeId(null);
      setEmployeeMode('list');
    } else if (crumb.id === 'properties-root') {
      setSelectedPropertyId(null);
      setPropertyMode('list');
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
          setCurrentTab={handleTabChange}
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
                handleTabChange(tab);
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

      {/* Main Content Workspace Column */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden relative">
        {/* Mobile Menu Toggle Button (Mobile Only) */}
        {!isMobileMenuOpen && (
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden fixed top-3 left-3 z-40 p-2 bg-sidebar text-white rounded-md shadow-md hover:bg-sidebar-hover transition-colors"
            title="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Scrollable Main Workspace Container */}
        <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            
            {/* FULL PAGE FORM: EXPENSE FORM */}
            {isExpensePageActive ? (
              <ExpenseFormPage
                initialSiteId={expensePagePrefills.siteId}
                initialSupplierId={expensePagePrefills.supplierId}
                initialCategory={expensePagePrefills.category}
                onBack={() => setIsExpensePageActive(false)}
                onSaveSuccess={() => {
                  showToast('Expense recorded successfully!');
                  setIsExpensePageActive(false);
                  refreshData();
                }}
                lang={lang}
              />
            ) : isPaymentPageActive ? (
              <PaymentFormPage
                initialSupplierId={paymentPagePrefills.supplierId}
                initialSiteId={paymentPagePrefills.siteId}
                initialEmployeeId={paymentPagePrefills.employeeId}
                initialExpenseId={paymentPagePrefills.expenseId}
                initialSupplyProjectId={paymentPagePrefills.supplyProjectId}
                initialPaymentContext={paymentPagePrefills.paymentContext}
                initialAmount={paymentPagePrefills.amount}
                onBack={() => setIsPaymentPageActive(false)}
                onSaveSuccess={() => {
                  showToast('Payment recorded successfully!');
                  setIsPaymentPageActive(false);
                  refreshData();
                }}
                lang={lang}
              />
            ) : (
              <>
                {/* DOMAIN 1: DASHBOARD */}
                {currentTab === 'dashboard' && (
                  <DashboardView
                    sites={sites}
                    accounts={accounts}
                    payments={payments}
                    expenses={expenses}
                    summaryMetrics={summaryMetrics}
                    onSelectSite={handleSelectSite}
                    onSelectAccount={handleSelectAccount}
                    onNavigateTab={handleTabChange}
                    onOpenNewExpense={() => handleOpenNewExpense()}
                    onOpenPayment={() => handleOpenPayment()}
                    onOpenNewSite={() => {
                      if (currentUser?.role === 'manager') return showToast('Manager role is read-only.');
                      setEditingSite(null);
                      setSiteMode('form');
                      setCurrentTab('sites');
                    }}
                    lang={lang}
                    currentUser={currentUser}
                  />
                )}

                {/* DOMAIN 2: SITES */}
                {currentTab === 'sites' && (
                  siteMode === 'form' ? (
                    <SiteFormPage
                      site={editingSite}
                      onBack={() => setSiteMode('overview')}
                      onSaveSuccess={() => {
                        showToast('Site saved successfully!');
                        setSiteMode('overview');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : !selectedSiteId ? (
                    <SitesOverview
                      sites={sites}
                      onSelectSite={handleSelectSite}
                      onOpenNewSite={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingSite(null);
                        setSiteMode('form');
                      }}
                      onOpenNewExpense={handleOpenNewExpense}
                      onToggleSiteStatus={handleToggleSiteStatus}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  ) : !selectedCategory ? (
                    <SiteCategoriesView
                      siteData={activeSiteCategories}
                      onBack={() => {
                        setSelectedSiteId(null);
                        setSiteMode('overview');
                      }}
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
                        setSiteMode('categories');
                      }}
                      onOpenPartyKhata={handleSelectAccount}
                      onOpenNewExpense={handleOpenNewExpense}
                      onOpenClearPayment={(exp) => {
                        if (currentUser?.role === 'manager') return showToast('Manager role is read-only.');
                        handleOpenPayment({
                          supplierId: null,
                          siteId: selectedSiteId || exp.siteId,
                          expenseId: exp.id,
                          amount: exp.rowPending || exp.amount,
                          paymentContext: 'site_clearance'
                        });
                      }}
                      onOpenVoucher={handleOpenVoucher}
                      highlightExpenseId={highlightExpenseId}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN: SERVICES & SUPPLY */}
                {currentTab === 'services-supply' && (
                  <ServicesSupplyView
                    onOpenPayment={handleOpenPayment}
                    lang={lang}
                    currentUser={currentUser}
                  />
                )}

                {/* DOMAIN 3: PROPERTIES */}
                {currentTab === 'properties' && (
                  propertyMode === 'form' ? (
                    <PropertyFormPage
                      property={editingProperty}
                      onBack={() => setPropertyMode('list')}
                      onSaveSuccess={() => {
                        showToast('Property saved successfully!');
                        setPropertyMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : propertyMode === 'detail' && selectedPropertyId ? (
                    <PropertyDetail
                      propertyId={selectedPropertyId}
                      onBack={() => setPropertyMode('list')}
                      onOpenUploadDocument={(opts) => {
                        setUploadDocPrefills(opts || {});
                        setDocumentMode('upload');
                        setCurrentTab('documents');
                      }}
                      lang={lang}
                    />
                  ) : (
                    <PropertiesView
                      onSelectProperty={(id) => {
                        setSelectedPropertyId(id);
                        setPropertyMode('detail');
                      }}
                      onOpenNewProperty={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingProperty(null);
                        setPropertyMode('form');
                      }}
                      onEditProperty={(prop) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingProperty(prop);
                        setPropertyMode('form');
                      }}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN 4: SUPPLIERS / KHATAS */}
                {(currentTab === 'suppliers' || currentTab === 'khatas') && (
                  supplierMode === 'form' ? (
                    <SupplierFormPage
                      supplier={editingSupplier}
                      onBack={() => setSupplierMode('list')}
                      onSaveSuccess={() => {
                        showToast('Supplier saved successfully!');
                        setSupplierMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : supplierMode === 'expense' ? (
                    <SupplierExpensePage
                      initialSupplierId={selectedAccountId}
                      onBack={() => setSupplierMode('list')}
                      onSaveSuccess={() => {
                        showToast('Supplier expense recorded successfully!');
                        setSupplierMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : supplierMode === 'detail' && selectedAccountId ? (
                    <KhataDetail
                      ledger={activeKhataLedger}
                      onBack={() => {
                        setSelectedAccountId(null);
                        setSupplierMode('list');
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
                  ) : (
                    <KhatasList
                      accounts={accounts}
                      onSelectAccount={handleSelectAccount}
                      onOpenNewAccount={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingSupplier(null);
                        setSupplierMode('form');
                      }}
                      onOpenSupplierExpense={(supId) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        handleOpenNewExpense(null, null, supId);
                      }}
                      onOpenPayment={handleOpenPayment}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN 5: EMPLOYEES */}
                {currentTab === 'employees' && (
                  employeeMode === 'form' ? (
                    <EmployeeFormPage
                      employee={editingEmployee}
                      onBack={() => setEmployeeMode('list')}
                      onSaveSuccess={() => {
                        showToast('Employee saved successfully!');
                        setEmployeeMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : employeeMode === 'detail' && selectedEmployeeId ? (
                    <EmployeeDetail
                      employeeId={selectedEmployeeId}
                      onBack={() => setEmployeeMode('list')}
                      onOpenPayment={handleOpenPayment}
                      lang={lang}
                    />
                  ) : (
                    <EmployeesView
                      onSelectEmployee={(id) => {
                        setSelectedEmployeeId(id);
                        setEmployeeMode('detail');
                      }}
                      onOpenNewEmployee={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingEmployee(null);
                        setEmployeeMode('form');
                      }}
                      onEditEmployee={(emp) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingEmployee(emp);
                        setEmployeeMode('form');
                      }}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN 6: PAYMENTS */}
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

                {/* DOMAIN 7: DOCUMENTS */}
                {currentTab === 'documents' && (
                  documentMode === 'upload' ? (
                    <DocumentUploadPage
                      initialSiteId={uploadDocPrefills.siteId}
                      initialPropertyId={uploadDocPrefills.propertyId}
                      initialSupplierId={uploadDocPrefills.supplierId}
                      initialEmployeeId={uploadDocPrefills.employeeId}
                      onBack={() => setDocumentMode('list')}
                      onSaveSuccess={() => {
                        showToast('Document uploaded successfully!');
                        setDocumentMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : (
                    <DocumentsView
                      onOpenUploadDocument={(prefills) => {
                        setUploadDocPrefills(prefills || {});
                        setDocumentMode('upload');
                      }}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN 8: BANKS */}
                {currentTab === 'banks' && (
                  bankMode === 'form' ? (
                    <BankFormPage
                      bank={editingBank}
                      onBack={() => setBankMode('list')}
                      onSaveSuccess={() => {
                        showToast('Bank account saved successfully!');
                        setBankMode('list');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : bankMode === 'detail' && selectedBankId ? (
                    <BankDetailPage
                      bankId={selectedBankId}
                      onBack={() => {
                        setSelectedBankId(null);
                        setBankMode('list');
                      }}
                      onOpenManualEntry={(type) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setManualEntryType(type);
                        setBankMode('manual-entry');
                      }}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  ) : bankMode === 'manual-entry' && selectedBankId ? (
                    <BankManualEntryPage
                      bankId={selectedBankId}
                      initialType={manualEntryType}
                      onBack={() => setBankMode('detail')}
                      onSaveSuccess={() => {
                        showToast('Manual bank entry recorded!');
                        setBankMode('detail');
                        refreshData();
                      }}
                      lang={lang}
                    />
                  ) : (
                    <BanksView
                      onSelectBank={(id) => {
                        setSelectedBankId(id);
                        setBankMode('detail');
                      }}
                      onOpenNewBank={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingBank(null);
                        setBankMode('form');
                      }}
                      onEditBank={(b) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingBank(b);
                        setBankMode('form');
                      }}
                      lang={lang}
                      currentUser={currentUser}
                    />
                  )
                )}

                {/* DOMAIN 9: LEDGERS */}
                {currentTab === 'ledgers' && (
                  ledgerMode === 'form' ? (
                    <LedgerFormPage
                      account={editingLedger}
                      onBack={() => setLedgerMode(selectedLedgerId ? 'detail' : 'list')}
                      onSaveSuccess={() => {
                        showToast(editingLedger ? 'Ledger account updated successfully!' : 'Ledger account created successfully!');
                        setLedgerMode('list');
                      }}
                      lang={lang}
                    />
                  ) : ledgerMode === 'manual-entry' ? (
                    <LedgerManualEntryPage
                      initialAccountId={selectedLedgerId || ''}
                      onBack={() => setLedgerMode(selectedLedgerId ? 'detail' : 'list')}
                      onSaveSuccess={(accId) => {
                        showToast('Manual ledger transaction recorded!');
                        if (accId) setSelectedLedgerId(accId);
                        setLedgerMode('detail');
                      }}
                      currentUser={currentUser}
                      lang={lang}
                    />
                  ) : ledgerMode === 'detail' && selectedLedgerId ? (
                    <LedgerDetailPage
                      accountId={selectedLedgerId}
                      onBack={() => setLedgerMode('list')}
                      onOpenManualEntry={(accId) => {
                        setSelectedLedgerId(accId);
                        setLedgerMode('manual-entry');
                      }}
                      onEditAccount={(acc) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingLedger(acc);
                        setLedgerMode('form');
                      }}
                      currentUser={currentUser}
                      lang={lang}
                    />
                  ) : (
                    <LedgersView
                      onOpenAccountDetail={(id) => {
                        setSelectedLedgerId(id);
                        setLedgerMode('detail');
                      }}
                      onOpenNewAccountForm={() => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        setEditingLedger(null);
                        setLedgerMode('form');
                      }}
                      onOpenManualEntry={(accId) => {
                        if (currentUser.role === 'manager') return showToast('Manager role is read-only.');
                        if (accId && typeof accId === 'string') setSelectedLedgerId(accId);
                        setLedgerMode('manual-entry');
                      }}
                      currentUser={currentUser}
                      lang={lang}
                    />
                  )
                )}

                {/* DOMAIN 10: REPORTS */}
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
              </>
            )}
          </main>

          {/* Footer */}
          <footer className="bg-surface border-t border-erp-border py-3 text-xs text-ink-muted no-print mt-auto shrink-0">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">Real Estate Business Management ERP</span>
                <span className="text-ink-light">•</span>
                <span>Commercial ERP Engine v2.0</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Non-form Overlays (Voucher & Admin Users only) */}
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
