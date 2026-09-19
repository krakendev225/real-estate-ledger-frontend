// Automated verification script for core accounting invariants & new category breakdown
// Tests:
// 1. Baseline site figures: Total Cost = 7,157,000, Paid Amount = 2,272,000, Pending Payment = 4,885,000
// 2. Exact Category breakdown:
//    - Cement: Total Cost = 1,410,000, Paid Amount = 500,000, Pending Payment = 910,000
//    - Steel:  Total Cost = 1,180,000, Paid Amount = 700,000, Pending Payment = 480,000
//    - Labour: Total Cost = 815,000,   Paid Amount = 815,000, Pending Payment = 0
// 3. Mathematical invariant: Pending Payment = Total Cost - Paid Amount
// 4. Category Ledger row-level bill tracking (getSiteCategoryLedger):
//    - exp-101: rowPaid=200,000  rowPending=300,000  rowStatus=partial
//    - exp-102: rowPaid=300,000  rowPending=0        rowStatus=paid
//    - exp-103: rowPaid=0        rowPending=610,000  rowStatus=unpaid
// 5. Non-financial Site Documents: Uploading/deleting documents never touches financial figures
// 6. Expense increases site cost + vendor liability (if credit), increases Pending Payment.
// 7. Site payment increases Paid Amount, reduces Pending Payment, and NEVER changes Total Cost.
// 8. General payment (no siteId) reduces vendor liability, does NOT touch site Paid or Pending Payment.
// 9. Chronological running balance in Party Khata.

// Ensure localStorage exists in Node environment
if (!globalThis.localStorage) {
  let store = {};
  globalThis.localStorage = {
    getItem: (key) => store[key] || null,
    setItem: (key, val) => { store[key] = String(val); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
}

async function runTests() {
  const db = await import('../src/data/db.js');

  console.log("==================================================");
  console.log("RUNNING REAL ESTATE SITE LEDGER INVARIANT TESTS");
  console.log("==================================================");

  // 0. Authenticate as Admin for test runner
  console.log("Authenticating test runner as Admin...");
  await db.loginUser('admin', 'admin123');

  // 1. Reset to seed data
  await db.resetDemoData();
  const initialSites = await db.listSites();
  const site1 = initialSites.find(s => s.id === 'site-1');
  
  console.log(`\n[TEST 1] Verifying Site 1 Baseline Financial Figures...`);
  console.log(`  Total Cost:       Rs. ${site1.totalCost.toLocaleString('en-PK')}`);
  console.log(`  Paid Amount:      Rs. ${site1.paidAmount.toLocaleString('en-PK')}`);
  console.log(`  Pending Payment:  Rs. ${site1.pendingPayment.toLocaleString('en-PK')}`);

  if (site1.totalCost !== 7157000) {
    throw new Error(`FAIL: Expected Total Cost = 7,157,000, got ${site1.totalCost}`);
  }
  if (site1.paidAmount !== 2272000) {
    throw new Error(`FAIL: Expected Paid Amount = 2,272,000, got ${site1.paidAmount}`);
  }
  if (site1.pendingPayment !== 4885000) {
    throw new Error(`FAIL: Expected Pending Payment = 4,885,000, got ${site1.pendingPayment}`);
  }
  if (site1.totalCost - site1.paidAmount !== site1.pendingPayment) {
    throw new Error(`FAIL: Core relationship failed: ${site1.totalCost} - ${site1.paidAmount} !== ${site1.pendingPayment}`);
  }
  console.log(`[PASS] Baseline verified: Total Cost (7.157M) - Paid Amount (2.272M) = Pending Payment (4.885M)`);

  // Verify getSiteCategories returns exact same figures
  const siteCats = await db.getSiteCategories('site-1');
  if (siteCats.totalCost !== 7157000 || siteCats.paidAmount !== 2272000 || siteCats.pendingPayment !== 4885000) {
    throw new Error(`FAIL: getSiteCategories returned mismatched figures! Cost: ${siteCats.totalCost}, Paid: ${siteCats.paidAmount}, Pending: ${siteCats.pendingPayment}`);
  }
  console.log(`[PASS] getSiteCategories header totals match site totals.`);

  // 2. Verify Exact Category Target Breakdown
  console.log(`\n[TEST 2] Verifying Targeted Category Table Figures (Cement, Steel, Labour)...`);
  const cement = siteCats.categories.find(c => c.name === 'Cement');
  const steel = siteCats.categories.find(c => c.name === 'Steel');
  const labour = siteCats.categories.find(c => c.name === 'Labour');

  console.log(`  Cement: Cost=${cement.totalCost}, Paid=${cement.paidAmount}, Pending=${cement.pendingPayment}`);
  console.log(`  Steel:  Cost=${steel.totalCost}, Paid=${steel.paidAmount}, Pending=${steel.pendingPayment}`);
  console.log(`  Labour: Cost=${labour.totalCost}, Paid=${labour.paidAmount}, Pending=${labour.pendingPayment}`);

  if (cement.totalCost !== 1410000 || cement.paidAmount !== 500000 || cement.pendingPayment !== 910000) {
    throw new Error(`FAIL: Cement numbers mismatch! Expected 1,410,000 | 500,000 | 910,000`);
  }
  if (steel.totalCost !== 1180000 || steel.paidAmount !== 700000 || steel.pendingPayment !== 480000) {
    throw new Error(`FAIL: Steel numbers mismatch! Expected 1,180,000 | 700,000 | 480,000`);
  }
  if (labour.totalCost !== 815000 || labour.paidAmount !== 815000 || labour.pendingPayment !== 0) {
    throw new Error(`FAIL: Labour numbers mismatch! Expected 815,000 | 815,000 | 0`);
  }
  console.log(`[PASS] Exact target numbers verified:`);
  console.log(`  - Cement: Rs. 1,410,000 | Rs. 500,000 | Rs. 910,000`);
  console.log(`  - Steel:  Rs. 1,180,000 | Rs. 700,000 | Rs. 480,000`);
  console.log(`  - Labour: Rs. 815,000   | Rs. 815,000 | Rs. 0`);

  // 4. Row-level bill tracking via getSiteCategoryLedger
  console.log(`\n[TEST 4] Verifying Category Ledger Row-Level Bill Tracking (Cement, site-1)...`);
  const cementLedger = await db.getSiteCategoryLedger('site-1', 'Cement');

  // Header three-metric assertions
  if (cementLedger.totalCategoryCost !== 1410000) {
    throw new Error(`FAIL: Cement totalCategoryCost expected 1,410,000. Got ${cementLedger.totalCategoryCost}`);
  }
  if (cementLedger.categoryPaidAmount !== 500000) {
    throw new Error(`FAIL: Cement categoryPaidAmount expected 500,000. Got ${cementLedger.categoryPaidAmount}`);
  }
  if (cementLedger.categoryPendingPayment !== 910000) {
    throw new Error(`FAIL: Cement categoryPendingPayment expected 910,000. Got ${cementLedger.categoryPendingPayment}`);
  }
  console.log(`[PASS] Cement ledger header: Cost=1,410,000 | Paid=500,000 | Pending=910,000`);

  // Per-row assertions
  const row101 = cementLedger.expenses.find(e => e.id === 'exp-101'); // Al-Madina, bill=500,000 paid=200,000
  const row102 = cementLedger.expenses.find(e => e.id === 'exp-102'); // Khan Cement, bill=300,000 paid=300,000
  const row103 = cementLedger.expenses.find(e => e.id === 'exp-103'); // ABC Cement, bill=610,000 paid=0

  if (!row101 || !row102 || !row103) {
    throw new Error(`FAIL: Expected exp-101, exp-102, exp-103 in Cement ledger. Found: ${cementLedger.expenses.map(e=>e.id).join(', ')}`);
  }

  // exp-101: partial (paid=200,000, pending=300,000)
  if (row101.rowPaid !== 200000) throw new Error(`FAIL: exp-101 rowPaid expected 200,000. Got ${row101.rowPaid}`);
  if (row101.rowPending !== 300000) throw new Error(`FAIL: exp-101 rowPending expected 300,000. Got ${row101.rowPending}`);
  if (row101.rowStatus !== 'partial') throw new Error(`FAIL: exp-101 rowStatus expected 'partial'. Got ${row101.rowStatus}`);
  console.log(`[PASS] exp-101 Al-Madina: rowPaid=200,000 | rowPending=300,000 | status=partial`);

  // exp-102: paid (paid=300,000, pending=0)
  if (row102.rowPaid !== 300000) throw new Error(`FAIL: exp-102 rowPaid expected 300,000. Got ${row102.rowPaid}`);
  if (row102.rowPending !== 0) throw new Error(`FAIL: exp-102 rowPending expected 0. Got ${row102.rowPending}`);
  if (row102.rowStatus !== 'paid') throw new Error(`FAIL: exp-102 rowStatus expected 'paid'. Got ${row102.rowStatus}`);
  console.log(`[PASS] exp-102 Khan Cement: rowPaid=300,000 | rowPending=0 | status=paid`);

  // exp-103: unpaid (paid=0, pending=full bill amount)
  if (row103.rowPaid !== 0) throw new Error(`FAIL: exp-103 rowPaid expected 0. Got ${row103.rowPaid}`);
  if (row103.rowStatus !== 'unpaid') throw new Error(`FAIL: exp-103 rowStatus expected 'unpaid'. Got ${row103.rowStatus}`);
  if (row103.rowPending !== row103.amount) throw new Error(`FAIL: exp-103 rowPending expected ${row103.amount}. Got ${row103.rowPending}`);
  console.log(`[PASS] exp-103 ABC Cement: rowPaid=0 | rowPending=${row103.amount} | status=unpaid`);

  // Overpayment clamping: rowPending must never be negative
  cementLedger.expenses.forEach(e => {
    if (e.rowPending < 0) throw new Error(`FAIL: exp ${e.id} has negative rowPending=${e.rowPending}!`);
    if (e.rowPaid > Number(e.amount)) {
      if (!e.isOverpaid) throw new Error(`FAIL: exp ${e.id} is overpaid but isOverpaid flag is false!`);
    }
  });
  console.log(`[PASS] Overpayment clamping verified: no row has negative pending amount.`);

  // 5. Verify Non-Financial Site Documents Repository

  console.log(`\n[TEST 5] Verifying Site Documents Repository (Strictly Non-Financial)...`);
  const initialDocs = await db.listSiteDocuments('site-1');
  console.log(`  Site 1 initial documents: ${initialDocs.length}`);
  if (initialDocs.length === 0) {
    throw new Error(`FAIL: Expected seed site documents for site-1, found 0`);
  }

  // Create a new site document
  const testDoc = await db.createSiteDocument({
    siteId: 'site-1',
    title: 'Test Electricity Sanction',
    category: 'Electricity papers',
    referenceNo: 'TEST-IESCO-99',
    docType: 'pdf',
    fileName: 'IESCO_Sanction_Letter.pdf',
    notes: 'Non-financial test document'
  });

  const site1AfterDoc = await db.getSite('site-1');
  if (site1AfterDoc.totalCost !== 7157000 || site1AfterDoc.paidAmount !== 2272000 || site1AfterDoc.pendingPayment !== 4885000) {
    throw new Error(`CRITICAL INVARIANT VIOLATION: Adding a site document changed site financial figures!`);
  }
  console.log(`[PASS] Creating document did NOT alter financial invariants (Cost: ${site1AfterDoc.totalCost}, Paid: ${site1AfterDoc.paidAmount}, Pending: ${site1AfterDoc.pendingPayment})`);

  // Delete test document
  await db.deleteSiteDocument(testDoc.id);
  const site1AfterDelete = await db.getSite('site-1');
  if (site1AfterDelete.totalCost !== 7157000 || site1AfterDelete.paidAmount !== 2272000 || site1AfterDelete.pendingPayment !== 4885000) {
    throw new Error(`CRITICAL INVARIANT VIOLATION: Deleting a site document changed site financial figures!`);
  }
  console.log(`[PASS] Site documents repository operates strictly independently.`);

  // 4. Add gravel bill of Rs. 300,000 on credit to Al-Madina (acc-1)
  const accountsBefore = await db.listAccounts();
  const alMadinaBefore = accountsBefore.find(a => a.id === 'acc-1');
  const baqayaBefore = alMadinaBefore.currentBaqaya;

  console.log(`\n[TEST 6] Adding Credit Expense of Rs. 300,000 on Site 1 for Al-Madina...`);
  await db.createExpense({
    siteId: 'site-1',
    accountId: 'acc-1',
    category: 'Materials',
    stage: 'Road Development',
    amount: 300000,
    paymentMode: 'credit',
    paymentType: 'credit',
    particulars: 'Margalla Crushed Gravel for test run',
    billNo: 'TEST-INV-01',
    notes: 'Test notes',
    attachment: { name: 'bill.pdf', size: '100 KB', type: 'pdf' }
  });

  const sitesAfterExpense = await db.listSites();
  const site1AfterExpense = sitesAfterExpense.find(s => s.id === 'site-1');
  const accountsAfterExpense = await db.listAccounts();
  const alMadinaAfterExpense = accountsAfterExpense.find(a => a.id === 'acc-1');

  if (site1AfterExpense.totalCost !== 7457000) {
    throw new Error(`FAIL: Site cost should increase to 7,457,000. Got ${site1AfterExpense.totalCost}`);
  }
  if (site1AfterExpense.paidAmount !== 2272000) {
    throw new Error(`FAIL: Paid Amount must remain 2,272,000. Got ${site1AfterExpense.paidAmount}`);
  }
  if (site1AfterExpense.pendingPayment !== 5185000) {
    throw new Error(`FAIL: Site Pending Payment must increase to 5,185,000. Got ${site1AfterExpense.pendingPayment}`);
  }
  if (alMadinaAfterExpense.currentBaqaya !== baqayaBefore + 300000) {
    throw new Error(`FAIL: Al-Madina Baqaya should increase by 300,000. Got ${alMadinaAfterExpense.currentBaqaya}`);
  }
  console.log(`[PASS] Site Total Cost increased to Rs. ${site1AfterExpense.totalCost.toLocaleString('en-PK')}`);
  console.log(`[PASS] Site Pending Payment increased to Rs. ${site1AfterExpense.pendingPayment.toLocaleString('en-PK')}`);
  console.log(`[PASS] Al-Madina payable increased to Rs. ${alMadinaAfterExpense.currentBaqaya.toLocaleString('en-PK')}`);

  // 5. CORE INVARIANT TEST: Record site-associated payment of Rs. 100,000
  console.log(`\n[TEST 7] Recording Site Payment of Rs. 100,000 for Site 1 to Al-Madina...`);
  await db.createPayment({
    accountId: 'acc-1',
    siteId: 'site-1',
    amount: 100000,
    paymentMethod: 'bank',
    referenceNo: 'TEST-CHQ-100',
    remarks: 'Partial settlement test payment for Site 1'
  });

  const sitesAfterPayment = await db.listSites();
  const site1AfterPayment = sitesAfterPayment.find(s => s.id === 'site-1');
  const accountsAfterPayment = await db.listAccounts();
  const alMadinaAfterPayment = accountsAfterPayment.find(a => a.id === 'acc-1');

  // CRITICAL ASSERTION: Site cost must NOT change
  if (site1AfterPayment.totalCost !== 7457000) {
    throw new Error(`CRITICAL INVARIANT VIOLATION: Payment changed site cost from 7,457,000 to ${site1AfterPayment.totalCost}!`);
  }
  // CRITICAL ASSERTION: Paid Amount must increase by 100,000
  if (site1AfterPayment.paidAmount !== 2372000) {
    throw new Error(`FAIL: Paid Amount should increase to 2,372,000. Got ${site1AfterPayment.paidAmount}`);
  }
  // CRITICAL ASSERTION: Site Pending Payment must decrease by 100,000
  if (site1AfterPayment.pendingPayment !== 5085000) {
    throw new Error(`FAIL: Site Pending Payment should decrease to 5,085,000. Got ${site1AfterPayment.pendingPayment}`);
  }
  // CRITICAL ASSERTION: Vendor balance must decrease by 100,000
  if (alMadinaAfterPayment.currentBaqaya !== alMadinaAfterExpense.currentBaqaya - 100000) {
    throw new Error(`FAIL: Al-Madina payable should decrease by 100,000. Got ${alMadinaAfterPayment.currentBaqaya}`);
  }

  console.log(`[CRITICAL PASS] Core Invariant: Total Cost remained EXACTLY Rs. ${site1AfterPayment.totalCost.toLocaleString('en-PK')} (UNCHANGED)!`);
  console.log(`[PASS] Site Paid Amount increased to Rs. ${site1AfterPayment.paidAmount.toLocaleString('en-PK')}`);
  console.log(`[PASS] Site Pending Payment reduced to Rs. ${site1AfterPayment.pendingPayment.toLocaleString('en-PK')}`);
  console.log(`[PASS] Al-Madina vendor Baqaya reduced to Rs. ${alMadinaAfterPayment.currentBaqaya.toLocaleString('en-PK')}`);

  // 6. GENERAL PAYMENT TEST (no siteId): Must NOT touch site Paid or site Pending Payment
  console.log(`\n[TEST 8] Recording General Supplier Payment of Rs. 50,000 (siteId: null)...`);
  await db.createPayment({
    accountId: 'acc-1',
    siteId: null, // General supplier payment
    amount: 50000,
    paymentMethod: 'cash',
    referenceNo: 'TEST-GEN-50',
    remarks: 'General payment across all projects'
  });

  const sitesAfterGenPayment = await db.listSites();
  const site1AfterGen = sitesAfterGenPayment.find(s => s.id === 'site-1');
  const accountsAfterGen = await db.listAccounts();
  const alMadinaAfterGen = accountsAfterGen.find(a => a.id === 'acc-1');

  if (site1AfterGen.paidAmount !== 2372000 || site1AfterGen.pendingPayment !== 5085000) {
    throw new Error(`FAIL: General payment affected site Paid (${site1AfterGen.paidAmount}) or Pending Payment (${site1AfterGen.pendingPayment})!`);
  }
  if (alMadinaAfterGen.currentBaqaya !== alMadinaAfterPayment.currentBaqaya - 50000) {
    throw new Error(`FAIL: Supplier Baqaya did not reduce on general payment! Got ${alMadinaAfterGen.currentBaqaya}`);
  }
  console.log(`[CRITICAL PASS] General payment reduced supplier Baqaya but left Site Paid Amount & Pending Payment strictly UNCHANGED!`);

  // 9. Ledger chronological running balance test
  const ledger = await db.getAccountLedger('acc-1');
  const lastRow = ledger.rows[ledger.rows.length - 1];
  if (lastRow.runningBalance !== alMadinaAfterGen.currentBaqaya) {
    throw new Error(`FAIL: Running balance mismatch in ledger: ${lastRow.runningBalance} vs ${alMadinaAfterGen.currentBaqaya}`);
  }
  console.log(`[PASS] Traditional Khata Ledger verified with consistent running balance: Rs. ${lastRow.runningBalance.toLocaleString('en-PK')}`);

  // 10. Server-Side RBAC Enforcement Test (Manager Read-Only vs Admin)
  console.log(`\n[TEST 10] Verifying Server-Side RBAC Enforcement (Manager Role = Read-Only)...`);
  await db.loginUser('boss', 'boss123'); // Log in as Manager (Boss)

  // Manager CAN read sites
  const managerSites = await db.listSites();
  if (!managerSites || managerSites.length === 0) {
    throw new Error(`FAIL: Manager could not read sites!`);
  }
  console.log(`[PASS] Manager authenticated successfully and read ${managerSites.length} sites.`);

  // Manager CAN read Khatas / Suppliers
  const managerAccounts = await db.listAccounts();
  if (!managerAccounts) {
    throw new Error(`FAIL: Manager could not read supplier Khatas!`);
  }
  console.log(`[PASS] Manager read ${managerAccounts.length} supplier Khatas.`);

  // Manager CANNOT create an expense (must throw 403 Permission Denied)
  let expenseBlocked = false;
  try {
    await db.createExpense({
      siteId: 'site-1',
      accountId: 'acc-1',
      category: 'Materials',
      amount: 10000,
      paymentMode: 'credit',
      particulars: 'Unauthorized Manager Expense Attempt'
    });
  } catch (err) {
    if (err.message.includes('Permission denied') || err.message.includes('403') || err.message.includes('Forbidden')) {
      expenseBlocked = true;
    } else {
      throw new Error(`FAIL: Unexpected error on blocked expense: ${err.message}`);
    }
  }
  if (!expenseBlocked) {
    throw new Error(`CRITICAL SECURITY FAILURE: Server allowed Manager role to create an expense!`);
  }
  console.log(`[CRITICAL PASS] Server successfully blocked Manager from creating expense (403 Forbidden).`);

  // Manager CANNOT record a payment (must throw 403 Permission Denied)
  let paymentBlocked = false;
  try {
    await db.createPayment({
      accountId: 'acc-1',
      amount: 5000,
      paymentMethod: 'cash',
      remarks: 'Unauthorized Manager Payment Attempt'
    });
  } catch (err) {
    if (err.message.includes('Permission denied') || err.message.includes('403') || err.message.includes('Forbidden')) {
      paymentBlocked = true;
    } else {
      throw new Error(`FAIL: Unexpected error on blocked payment: ${err.message}`);
    }
  }
  if (!paymentBlocked) {
    throw new Error(`CRITICAL SECURITY FAILURE: Server allowed Manager role to record a payment!`);
  }
  console.log(`[CRITICAL PASS] Server successfully blocked Manager from recording payment (403 Forbidden).`);

  // Re-authenticate as Admin for remaining workflow
  await db.loginUser('admin', 'admin123');

  console.log("\n==================================================");
  console.log("ALL 10 ACCOUNTING, CATEGORY, REPOSITORY & RBAC TESTS PASSED 100%!");
  console.log("==================================================");
}

runTests().catch(err => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
