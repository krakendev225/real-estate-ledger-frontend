// Excel Export Utility using SheetJS (xlsx)
// Generates clean, properly formatted Excel spreadsheets that open natively in Microsoft Excel

import * as XLSX from 'xlsx';

/**
 * Format currency number
 */
function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-PK');
}

/**
 * Export Site Expenses to an Excel workbook
 */
export function exportSiteExpensesToExcel(site, expenses) {
  const rows = [];

  // Title & Metadata
  rows.push(["AL-REHMAN REAL ESTATE & DEVELOPERS"]);
  rows.push([`SITE EXPENDITURE STATEMENT: ${site.name.toUpperCase()}`]);
  rows.push([`Location: ${site.location || 'N/A'}`]);
  rows.push([`Total Area: ${site.area || 'N/A'}`]);
  rows.push([`Generated On: ${new Date().toLocaleDateString('en-GB')}`]);
  rows.push([]); // blank line

  // Summary Block
  rows.push(["FINANCIAL SUMMARY"]);
  rows.push(["Total Development Cost (PKR)", site.totalCost]);
  rows.push(["Cash Paid (PKR)", site.cashSpent]);
  rows.push(["Credit / Baqaya Incurred (PKR)", site.creditAmount]);
  rows.push([]); // blank line

  // Expense Table Header
  rows.push([
    "Date",
    "Bill / Bilty #",
    "Party / Khata",
    "Category",
    "Development Stage",
    "Particulars / Details",
    "Qty & Unit",
    "Vehicle #",
    "Payment Mode",
    "Amount (PKR)"
  ]);

  // Data rows
  expenses.forEach(exp => {
    rows.push([
      exp.date,
      exp.billNo || "N/A",
      exp.accountName || "N/A",
      exp.category,
      exp.stage || "General",
      exp.particulars,
      exp.quantity ? `${exp.quantity} ${exp.unit || ''}`.trim() : "-",
      exp.vehicleNo || "-",
      exp.paymentMode === 'cash' ? "CASH (ROKAR)" : "CREDIT (UDHAAR)",
      exp.amount
    ]);
  });

  // Total row
  rows.push([]);
  rows.push([
    "TOTAL SITE COST",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    site.totalCost
  ]);

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Set column widths
  ws['!cols'] = [
    { wch: 12 }, // Date
    { wch: 15 }, // Bill #
    { wch: 32 }, // Party
    { wch: 20 }, // Category
    { wch: 20 }, // Stage
    { wch: 45 }, // Particulars
    { wch: 18 }, // Qty
    { wch: 15 }, // Vehicle
    { wch: 16 }, // Mode
    { wch: 18 }  // Amount
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Site Expenses");

  const filename = `${site.code || 'SITE'}_Expenses_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * Export Khata (Party Statement) to Excel
 */
export function exportKhataToExcel(account, ledgerRows, summary) {
  const rows = [];

  // Title
  rows.push(["AL-REHMAN REAL ESTATE & DEVELOPERS"]);
  rows.push([`PARTY KHATA STATEMENT: ${account.name.toUpperCase()}`]);
  rows.push([`Category: ${account.category} | Contact: ${account.phone || 'N/A'}`]);
  rows.push([`City / Yard: ${account.city || 'N/A'}`]);
  rows.push([`Generated On: ${new Date().toLocaleDateString('en-GB')}`]);
  rows.push([]);

  // Balance status
  const balanceLabel = summary.finalBaqaya > 0 
    ? "CURRENT BAQAYA (WE OWE)" 
    : (summary.finalBaqaya < 0 ? "CURRENT ADVANCE (THEY OWE)" : "ACCOUNT SETTLED");
  rows.push([balanceLabel, Math.abs(summary.finalBaqaya)]);
  rows.push([]);

  // Table header
  rows.push([
    "Date",
    "Ref / Bill #",
    "Site Name",
    "Particulars / Transaction",
    "Debit (Bill/Expense)",
    "Credit (Payment)",
    "Running Balance (PKR)"
  ]);

  // Data rows
  ledgerRows.forEach(r => {
    rows.push([
      r.date,
      r.refNo,
      r.siteName || "-",
      r.particulars,
      r.debit > 0 ? r.debit : "-",
      r.credit > 0 ? r.credit : "-",
      r.runningBalance
    ]);
  });

  // Footer Totals
  rows.push([]);
  rows.push([
    "TOTALS",
    "",
    "",
    "",
    summary.totalDebit,
    summary.totalCredit,
    summary.finalBaqaya
  ]);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws['!cols'] = [
    { wch: 12 }, // Date
    { wch: 16 }, // Ref
    { wch: 32 }, // Site
    { wch: 45 }, // Particulars
    { wch: 20 }, // Debit
    { wch: 20 }, // Credit
    { wch: 22 }  // Running
  ];

  const wb = XLSX.utils.book_new();
  const safeName = account.name.slice(0, 25).replace(/[\\/?*[\]]/g, '');
  XLSX.utils.book_append_sheet(wb, ws, safeName || "Khata");

  const filename = `Khata_${safeName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * Export Standalone Ledger Account Statement to Excel
 */
export function exportLedgerAccountToExcel(account, rawTxs = []) {
  const rows = [];

  const opBal = Number(account.openingBalance || 0);
  const opDir = account.openingBalanceDirection || 'payable';

  // Sort ascending by date for chronological presentation
  const sortedAsc = [...rawTxs].sort((a, b) => new Date(a.date) - new Date(b.date));

  // Title
  rows.push(["AL-REHMAN REAL ESTATE & DEVELOPERS"]);
  rows.push([`STANDALONE LEDGER ACCOUNT STATEMENT: ${account.name.toUpperCase()}`]);
  rows.push([`Account Type: ${(account.accountType || 'general').toUpperCase()} | Generated On: ${new Date().toLocaleDateString('en-GB')}`]);
  if (account.description) {
    rows.push([`Description: ${account.description}`]);
  }
  rows.push([]);

  // KPI Summary
  rows.push(["FINANCIAL SUMMARY"]);
  rows.push(["Opening Balance (PKR)", opBal, `(${opDir.toUpperCase()})`]);
  rows.push(["Total Payment In (PKR)", Number(account.totalIn || 0)]);
  rows.push(["Total Payment Out (PKR)", Number(account.totalOut || 0)]);
  rows.push(["Current Outstanding Balance (PKR)", Number(account.currentBalance || 0), `(${(account.currentBalanceDirection || 'payable').toUpperCase()})`]);
  rows.push([]);

  // Table Header
  rows.push([
    "Date",
    "Particulars / Description",
    "Ref No.",
    "Payment In",
    "Payment Out",
    "Running Balance",
    "Receivable",
    "Payable"
  ]);

  // Opening Balance Row
  const isOpPayable = opDir === 'payable';
  rows.push([
    "Account Opening",
    "Opening Balance",
    "-",
    "-",
    "-",
    opBal,
    !isOpPayable && opBal > 0 ? opBal : "-",
    isOpPayable && opBal > 0 ? opBal : "-"
  ]);

  // Compute running balance
  let running = isOpPayable ? opBal : -opBal;
  let totalInSum = 0;
  let totalOutSum = 0;

  sortedAsc.forEach(tx => {
    const amt = Number(tx.amount || 0);
    const isIn = tx.direction === 'in';
    if (isIn) {
      running += amt;
      totalInSum += amt;
    } else {
      running -= amt;
      totalOutSum += amt;
    }

    const absRunning = Math.abs(running);
    const isPayable = running >= 0;

    rows.push([
      tx.date,
      tx.particulars + (tx.remarks ? ` (${tx.remarks})` : ''),
      tx.referenceNo || "-",
      isIn ? amt : "-",
      !isIn ? amt : "-",
      absRunning,
      !isPayable ? absRunning : "-",
      isPayable ? absRunning : "-"
    ]);
  });

  // Totals Row
  rows.push([]);
  const finalAbs = Math.abs(running);
  const finalIsPayable = running >= 0;

  rows.push([
    "TOTALS",
    "",
    "",
    totalInSum,
    totalOutSum,
    finalAbs,
    !finalIsPayable ? finalAbs : "-",
    finalIsPayable ? finalAbs : "-"
  ]);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws['!cols'] = [
    { wch: 15 }, // Date
    { wch: 45 }, // Particulars
    { wch: 16 }, // Ref No
    { wch: 18 }, // Payment In
    { wch: 18 }, // Payment Out
    { wch: 20 }, // Running Balance
    { wch: 18 }, // Receivable
    { wch: 18 }  // Payable
  ];

  const wb = XLSX.utils.book_new();
  const safeName = account.name.slice(0, 25).replace(/[\\/?*[\]]/g, '');
  XLSX.utils.book_append_sheet(wb, ws, safeName || "LedgerAccount");

  const filename = `Ledger_${safeName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * Export Ledger Report (Reports Module) to Excel
 */
export function exportLedgerReportToExcel(reportData, dateRange = {}) {
  if (!reportData || !reportData.account) return;

  const { account, periodOpeningBalance, periodOpeningBalanceDirection, periodTransactions, kpis } = reportData;
  const rows = [];

  rows.push(["AL-REHMAN REAL ESTATE & DEVELOPERS"]);
  rows.push([`OFFICIAL LEDGER STATEMENT: ${account.name.toUpperCase()}`]);
  rows.push([`Date Range: ${dateRange.from || 'All Time'} to ${dateRange.to || 'Present'} | Generated On: ${new Date().toLocaleDateString('en-GB')}`]);
  rows.push([]);

  // KPIs
  rows.push(["PERIOD SUMMARY"]);
  rows.push(["Period Opening Balance (PKR)", periodOpeningBalance, `(${(periodOpeningBalanceDirection || 'payable').toUpperCase()})`]);
  rows.push(["Total Payment In (PKR)", kpis.totalIn]);
  rows.push(["Total Payment Out (PKR)", kpis.totalOut]);
  rows.push(["Ending Outstanding Balance (PKR)", kpis.endingBalance, `(${(kpis.endingBalanceDirection || 'payable').toUpperCase()})`]);
  rows.push([]);

  // Header
  rows.push([
    "Date",
    "Particulars / Description",
    "Ref No.",
    "Payment In",
    "Payment Out",
    "Running Balance",
    "Receivable",
    "Payable"
  ]);

  // Opening balance row
  const isOpPayable = periodOpeningBalanceDirection === 'payable';
  rows.push([
    dateRange.from ? `As of ${dateRange.from}` : "Account Opening",
    "Period Opening Balance",
    "-",
    "-",
    "-",
    periodOpeningBalance,
    !isOpPayable && periodOpeningBalance > 0 ? periodOpeningBalance : "-",
    isOpPayable && periodOpeningBalance > 0 ? periodOpeningBalance : "-"
  ]);

  (periodTransactions || []).forEach(t => {
    rows.push([
      t.date,
      t.particulars + (t.remarks ? ` (${t.remarks})` : ''),
      t.referenceNo || "-",
      t.direction === 'in' ? t.amount : "-",
      t.direction === 'out' ? t.amount : "-",
      t.runningBalance,
      t.receivable > 0 ? t.receivable : "-",
      t.payable > 0 ? t.payable : "-"
    ]);
  });

  // Totals Row
  rows.push([]);
  rows.push([
    "TOTALS",
    "",
    "",
    kpis.totalIn,
    kpis.totalOut,
    kpis.endingBalance,
    kpis.endingBalanceDirection === 'receivable' ? kpis.endingBalance : "-",
    kpis.endingBalanceDirection === 'payable' ? kpis.endingBalance : "-"
  ]);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws['!cols'] = [
    { wch: 15 },
    { wch: 45 },
    { wch: 16 },
    { wch: 18 },
    { wch: 18 },
    { wch: 20 },
    { wch: 18 },
    { wch: 18 }
  ];

  const wb = XLSX.utils.book_new();
  const safeName = account.name.slice(0, 25).replace(/[\\/?*[\]]/g, '');
  XLSX.utils.book_append_sheet(wb, ws, safeName || "LedgerReport");

  const filename = `Ledger_Report_${safeName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/**
 * Export Daily Rokar (Cashbook) to Excel
 */
export function exportDailyRokarToExcel(rokarData) {
  const items = rokarData?.items || [];
  const totalOutflow = rokarData?.totalOutflow || 0;
  const rows = [];

  rows.push(["AL-REHMAN REAL ESTATE & DEVELOPERS"]);
  rows.push(["DAILY ROKAR / CASHBOOK REGISTER"]);
  rows.push([`Generated On: ${new Date().toLocaleDateString('en-GB')}`]);
  rows.push([`Total Cash / Bank Outflow (PKR):`, totalOutflow]);
  rows.push([]);

  rows.push([
    "Date",
    "Site / Module",
    "Party / Recipient",
    "Particulars / Details",
    "Method",
    "Ref / Cheque #",
    "Context",
    "Amount (PKR)"
  ]);

  items.forEach(it => {
    rows.push([
      it.date,
      it.siteName || "General",
      it.party || it.recipientName || "-",
      it.particulars || "-",
      (it.paymentMethod || "cash").toUpperCase(),
      it.referenceNo || "-",
      it.paymentContext || "-",
      Number(it.amount || 0)
    ]);
  });

  rows.push([]);
  rows.push(["TOTAL OUTFLOW", "", "", "", "", "", "", totalOutflow]);

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 12 },
    { wch: 25 },
    { wch: 30 },
    { wch: 40 },
    { wch: 12 },
    { wch: 16 },
    { wch: 20 },
    { wch: 18 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Daily Rokar");

  const filename = `Daily_Rokar_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}
