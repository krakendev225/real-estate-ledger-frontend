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
