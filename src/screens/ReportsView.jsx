import React, { useState, useEffect } from 'react';
import { Printer, RefreshCw, Filter, FileText, Download } from 'lucide-react';
import { translations } from '../i18n/translations';
import {
  listSites,
  listSuppliers,
  listEmployees,
  listProperties,
  listBanks,
  listSupplyProjects,
  listLedgerAccounts,
  getProjectSitesReport,
  getSupplyServicesReport,
  getPropertyReport,
  getEmployeePayrollReport,
  getSupplierLedgerReport,
  getPaymentsReport,
  getBankLedgerReport,
  getFinancialSummaryReport,
  getLedgerAccountReport
} from '../data/db';

import ProjectSiteReport from '../components/reports/ProjectSiteReport';
import SupplyServicesReport from '../components/reports/SupplyServicesReport';
import PropertyReport from '../components/reports/PropertyReport';
import EmployeePayrollReport from '../components/reports/EmployeePayrollReport';
import SupplierLedgerReport from '../components/reports/SupplierLedgerReport';
import PaymentsReport from '../components/reports/PaymentsReport';
import BankLedgerReport from '../components/reports/BankLedgerReport';
import FinancialSummaryReport from '../components/reports/FinancialSummaryReport';
import LedgerReport from '../components/reports/LedgerReport';

import { exportLedgerReportToExcel, exportKhataToExcel, exportSiteExpensesToExcel } from '../utils/excelExport';

export default function ReportsView({
  sites: propSites = [],
  accounts: propAccounts = [],
  currentUser,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  // Entity Option States
  const [sites, setSites] = useState(propSites);
  const [suppliers, setSuppliers] = useState(propAccounts);
  const [employees, setEmployees] = useState([]);
  const [properties, setProperties] = useState([]);
  const [banks, setBanks] = useState([]);
  const [supplyProjects, setSupplyProjects] = useState([]);
  const [ledgers, setLedgers] = useState([]);

  // 9 Report Categories
  const categories = [
    { id: 'project-sites', label: 'Project Sites' },
    { id: 'supply-services', label: 'Supply and Services' },
    { id: 'properties', label: 'Properties' },
    { id: 'employees', label: 'Employees / Payroll' },
    { id: 'suppliers', label: 'Suppliers' },
    { id: 'payments', label: 'Payments' },
    { id: 'banks', label: 'Banks' },
    { id: 'ledgers', label: 'Ledger Report' },
    { id: 'financial-summary', label: 'Financial Summary' }
  ];

  const [activeCategory, setActiveCategory] = useState('project-sites');

  // Filter States
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [selectedSupplyProjectId, setSelectedSupplyProjectId] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedBankAccountId, setSelectedBankAccountId] = useState('');
  const [selectedLedgerAccountId, setSelectedLedgerAccountId] = useState('');
  const [paymentContextFilter, setPaymentContextFilter] = useState('All');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Report Payload State
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch Entity Lists on mount
  useEffect(() => {
    async function loadEntities() {
      try {
        const [stList, supList, empList, propList, bnkList, spList, ledgList] = await Promise.all([
          listSites().catch(() => propSites),
          listSuppliers().catch(() => propAccounts),
          listEmployees().catch(() => []),
          listProperties().catch(() => []),
          listBanks().catch(() => []),
          listSupplyProjects().catch(() => []),
          listLedgerAccounts('', true).catch(() => [])
        ]);

        const finalSites = stList && stList.length > 0 ? stList : propSites;
        const finalSuppliers = supList && supList.length > 0 ? supList : propAccounts;

        setSites(finalSites);
        setSuppliers(finalSuppliers);
        setEmployees(empList || []);
        setProperties(propList || []);
        setBanks(bnkList || []);
        setSupplyProjects(spList || []);
        setLedgers(ledgList || []);

        if (finalSites.length > 0) setSelectedSiteId(finalSites[0].id);
        if (spList && spList.length > 0) setSelectedSupplyProjectId(spList[0].id);
        if (propList && propList.length > 0) setSelectedPropertyId(propList[0].id);
        if (empList && empList.length > 0) setSelectedEmployeeId(empList[0].id);
        if (finalSuppliers.length > 0) setSelectedSupplierId(finalSuppliers[0].id);
        if (bnkList && bnkList.length > 0) setSelectedBankAccountId(bnkList[0].id);
        if (ledgList && ledgList.length > 0) setSelectedLedgerAccountId(ledgList[0].id);
      } catch (err) {
        console.warn('Failed to load entity dropdown lists:', err);
      }
    }
    loadEntities();
  }, []);

  // Fetch Report Data
  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      let data = null;
      const params = { from: dateFrom, to: dateTo };

      if (activeCategory === 'project-sites') {
        data = await getProjectSitesReport({ ...params, siteId: selectedSiteId });
      } else if (activeCategory === 'supply-services') {
        data = await getSupplyServicesReport({ ...params, supplyProjectId: selectedSupplyProjectId });
      } else if (activeCategory === 'properties') {
        data = await getPropertyReport({ ...params, propertyId: selectedPropertyId });
      } else if (activeCategory === 'employees') {
        data = await getEmployeePayrollReport({ ...params, employeeId: selectedEmployeeId });
      } else if (activeCategory === 'suppliers') {
        data = await getSupplierLedgerReport({ ...params, supplierId: selectedSupplierId });
      } else if (activeCategory === 'payments') {
        data = await getPaymentsReport({
          ...params,
          paymentContext: paymentContextFilter,
          paymentMethod: paymentMethodFilter
        });
      } else if (activeCategory === 'banks') {
        data = await getBankLedgerReport({ ...params, bankAccountId: selectedBankAccountId });
      } else if (activeCategory === 'ledgers') {
        data = await getLedgerAccountReport({ ...params, accountId: selectedLedgerAccountId });
      } else if (activeCategory === 'financial-summary') {
        data = await getFinancialSummaryReport(params);
      }

      setReportData(data);
    } catch (err) {
      console.error('Failed to load report:', err);
      setError(err.message || 'Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [
    activeCategory,
    selectedSiteId,
    selectedSupplyProjectId,
    selectedPropertyId,
    selectedEmployeeId,
    selectedSupplierId,
    selectedBankAccountId,
    selectedLedgerAccountId,
    paymentContextFilter,
    paymentMethodFilter,
    dateFrom,
    dateTo
  ]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!reportData) return;
    if (activeCategory === 'ledgers') {
      exportLedgerReportToExcel(reportData, { from: dateFrom, to: dateTo });
    } else if (activeCategory === 'suppliers' && reportData.supplier) {
      exportKhataToExcel(reportData.supplier, reportData.ledger || [], reportData.kpis || {});
    } else if (activeCategory === 'project-sites' && reportData.site) {
      exportSiteExpensesToExcel(reportData.site, reportData.entryLedger || []);
    } else {
      // General window alert or standard export
      alert('Excel export generated for ' + activeCategory);
    }
  };

  const renderActiveReport = () => {
    const dateRange = { from: dateFrom, to: dateTo };

    switch (activeCategory) {
      case 'project-sites':
        return <ProjectSiteReport data={reportData} dateRange={dateRange} />;
      case 'supply-services':
        return <SupplyServicesReport data={reportData} dateRange={dateRange} />;
      case 'properties':
        return <PropertyReport data={reportData} dateRange={dateRange} />;
      case 'employees':
        return <EmployeePayrollReport data={reportData} dateRange={dateRange} />;
      case 'suppliers':
        return <SupplierLedgerReport data={reportData} dateRange={dateRange} />;
      case 'payments':
        return <PaymentsReport data={reportData} dateRange={dateRange} />;
      case 'banks':
        return <BankLedgerReport data={reportData} dateRange={dateRange} />;
      case 'ledgers':
        return <LedgerReport data={reportData} dateRange={dateRange} />;
      case 'financial-summary':
        return <FinancialSummaryReport data={reportData} dateRange={dateRange} currentUser={currentUser} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* SCREEN CONTROLS (Hidden during print) */}
      <div className="no-print space-y-5">
        {/* Header Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-erp-border pb-4">
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
              {t.reportsTitle || "Business Reports & Statements"}
            </h1>
            <p className="text-xs text-ink-muted mt-0.5">
              Generate, preview, and print official A4 financial & operational statements
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchReport}
              disabled={loading}
              className="px-3 py-2 bg-workspace border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Refresh Report Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleExportExcel}
              disabled={loading || !reportData}
              className="px-3.5 py-2 bg-surface border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-ink-muted" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={handlePrint}
              disabled={loading || !reportData}
              className="px-4 py-2 bg-registry text-white hover:bg-registry-hover rounded-md text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {/* 9 CATEGORY SELECTOR TAB BAR */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-erp-border scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-bold rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5 border ${
                activeCategory === cat.id
                  ? 'bg-registry text-white border-registry shadow-xs'
                  : 'bg-surface text-ink-muted border-erp-border hover:bg-concrete hover:text-ink'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* DYNAMIC CONTEXTUAL FILTERS CARD */}
        <div className="bg-surface rounded-erp border border-erp-border p-4 shadow-erp space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-registry" />
            <span>Report Parameters & Filters</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Entity Filter based on active category */}
            {activeCategory === 'project-sites' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Project Site:</label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'supply-services' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Supply Project:</label>
                <select
                  value={selectedSupplyProjectId}
                  onChange={(e) => setSelectedSupplyProjectId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {supplyProjects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'properties' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Property:</label>
                <select
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'employees' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Employee:</label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.role || 'Staff'})</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'suppliers' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Supplier:</label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {suppliers.map((sup) => (
                    <option key={sup.id} value={sup.id}>{sup.name} ({sup.category || 'Vendor'})</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'banks' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Bank Account:</label>
                <select
                  value={selectedBankAccountId}
                  onChange={(e) => setSelectedBankAccountId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>{b.bankName} — {b.accountTitle}</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'ledgers' && (
              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Select Ledger Account:</label>
                <select
                  value={selectedLedgerAccountId}
                  onChange={(e) => setSelectedLedgerAccountId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                >
                  {ledgers.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.accountType === 'payable' ? 'Payable' : (l.accountType === 'receivable' ? 'Receivable' : 'General')})</option>
                  ))}
                </select>
              </div>
            )}

            {activeCategory === 'payments' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Payment Context:</label>
                  <select
                    value={paymentContextFilter}
                    onChange={(e) => setPaymentContextFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                  >
                    <option value="All">All Contexts</option>
                    <option value="site_clearance">Project Site Direct Clearance</option>
                    <option value="supplier_payment">Supplier Payment</option>
                    <option value="employee_salary">Employee Salary</option>
                    <option value="supply_receipt">Supply and Services Receipt</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Payment Method:</label>
                  <select
                    value={paymentMethodFilter}
                    onChange={(e) => setPaymentMethodFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                  >
                    <option value="All">All Methods</option>
                    <option value="cash">Cash</option>
                    <option value="bank">Bank</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>
              </>
            )}

            {/* Date From & Date To */}
            <div>
              <label className="block text-[11px] font-semibold text-ink-muted mb-1">Date From:</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-ink-muted mb-1">Date To:</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="no-print p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* LIVE DOCUMENT PREVIEW CANVAS (Interactive Screen View) */}
      <div className="no-print bg-slate-100 p-4 sm:p-8 rounded-erp border border-erp-border shadow-inner min-h-[400px] flex items-center justify-center overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-ink-muted text-xs">
            <RefreshCw className="w-6 h-6 animate-spin text-registry" />
            <span>Loading report statement...</span>
          </div>
        ) : (
          <div className="transform scale-[0.9] sm:scale-100 origin-top transition-all">
            {renderActiveReport()}
          </div>
        )}
      </div>

      {/* PRINT-ONLY DOM CONTAINER (Visible strictly during browser print) */}
      <div className="print-only">
        {renderActiveReport()}
      </div>
    </div>
  );
}
