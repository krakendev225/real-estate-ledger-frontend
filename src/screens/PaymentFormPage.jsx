import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, Landmark, Banknote, FileCheck, AlertCircle, ListChecks, CheckSquare, Square, Package } from 'lucide-react';
import { createPayment, listSuppliers, listSites, listEmployees, listBanks, listSupplyProjects, getSupplierOutstandingBills, uploadDocument } from '../data/db';
import DocumentAttachmentField from '../components/DocumentAttachmentField';

export default function PaymentFormPage({
  initialSupplierId = null,
  initialSiteId = null,
  initialEmployeeId = null,
  initialExpenseId = null,
  initialSupplyProjectId = null,
  initialPaymentContext = null,
  initialAmount = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [paymentContext, setPaymentContext] = useState(initialPaymentContext || (initialEmployeeId ? 'employee_salary' : initialSupplyProjectId ? 'supply_receipt' : 'supplier_payment'));
  const [supplierId, setSupplierId] = useState(initialSupplierId || '');
  const [siteId, setSiteId] = useState(initialSiteId || '');
  const [employeeId, setEmployeeId] = useState(initialEmployeeId || '');
  const [expenseId, setExpenseId] = useState(initialExpenseId || '');
  const [supplyProjectId, setSupplyProjectId] = useState(initialSupplyProjectId || '');
  const [bankAccountId, setBankAccountId] = useState('');
  const [directAmount, setDirectAmount] = useState(initialAmount ? String(initialAmount) : '');

  const [paymentMethod, setPaymentMethod] = useState('bank'); // 'cash' | 'bank' | 'cheque'
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');
  const [attachments, setAttachments] = useState([]);

  const [suppliers, setSuppliers] = useState([]);
  const [sites, setSites] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [supplyProjects, setSupplyProjects] = useState([]);

  // Supplier outstanding bills state
  const [outstandingBills, setOutstandingBills] = useState([]);
  const [loadingBills, setLoadingBills] = useState(false);
  const [selectedBillIds, setSelectedBillIds] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [supData, siteData, empData, bankData, supplyProjData] = await Promise.all([
          listSuppliers(),
          listSites(),
          listEmployees(),
          listBanks(),
          listSupplyProjects()
        ]);
        setSuppliers(supData || []);
        setSites(siteData || []);
        setEmployees(empData || []);
        setSupplyProjects(supplyProjData || []);

        const activeBanks = (bankData || []).filter(b => b.status === 'active');
        setBankAccounts(activeBanks);
        if (activeBanks.length > 0 && !bankAccountId) {
          setBankAccountId(activeBanks[0].id);
        }

        if (initialSupplierId && !supplierId) setSupplierId(initialSupplierId);
        else if (supData && supData.length > 0 && !supplierId) setSupplierId(supData[0].id);

        if (initialSupplyProjectId && !supplyProjectId) setSupplyProjectId(initialSupplyProjectId);
        else if (supplyProjData && supplyProjData.length > 0 && !supplyProjectId) setSupplyProjectId(supplyProjData[0].id);
      } catch (err) {
        setError('Failed to load selection options');
      }
    }
    loadData();
  }, [initialSupplierId, initialSupplyProjectId]);

  // Load outstanding bills for supplier clearance
  useEffect(() => {
    if (!supplierId || paymentContext !== 'supplier_payment') return;

    let isSubscribed = true;
    async function loadBills() {
      setLoadingBills(true);
      setError(null);
      try {
        const bills = await getSupplierOutstandingBills(supplierId);
        if (isSubscribed) {
          setOutstandingBills(bills);
          if (bills.length > 0) {
            setSelectedBillIds([bills[0].expenseId]);
          } else {
            setSelectedBillIds([]);
          }
        }
      } catch (err) {
        if (isSubscribed) console.error("Failed to load bills:", err);
      } finally {
        if (isSubscribed) setLoadingBills(false);
      }
    }
    loadBills();
    return () => { isSubscribed = false; };
  }, [supplierId, paymentContext]);

  const selectedBills = outstandingBills.filter(b => selectedBillIds.includes(b.expenseId));
  const selectedSupplyProject = supplyProjects.find(sp => sp.id === supplyProjectId);

  let calculatedAmount = 0;
  let allocList = [];

  if (paymentContext === 'employee_salary' || paymentContext === 'site_clearance' || paymentContext === 'supply_receipt') {
    calculatedAmount = parseFloat(directAmount) || 0;
  } else if (selectedBills.length > 0) {
    calculatedAmount = selectedBills.reduce((sum, b) => sum + b.remainingAmount, 0);
    allocList = selectedBills.map(b => ({ expenseId: b.expenseId, amount: b.remainingAmount }));
  } else {
    calculatedAmount = parseFloat(directAmount) || 0;
  }

  const handleToggleBill = (expenseId) => {
    setError(null);
    setSelectedBillIds(prev => {
      const exists = prev.includes(expenseId);
      return exists ? prev.filter(id => id !== expenseId) : [...prev, expenseId];
    });
  };

  const handlePayAllOutstanding = () => {
    setError(null);
    setSelectedBillIds(outstandingBills.map(b => b.expenseId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if ((paymentMethod === 'bank' || paymentMethod === 'cheque') && !bankAccountId) {
      setError('Please select an active Bank Account for bank transfers or cheque payments.');
      return;
    }

    if (calculatedAmount <= 0) {
      setError('Payment amount must be greater than zero.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        paymentContext: paymentContext || 'supplier_payment',
        amount: calculatedAmount,
        paymentMethod,
        bankAccountId: (paymentMethod === 'bank' || paymentMethod === 'cheque') ? bankAccountId : null,
        referenceNo: referenceNo.trim(),
        date,
        remarks: remarks.trim() || (referenceNo.trim() ? `Ref: ${referenceNo.trim()}` : `Payment disbursement`)
      };

      if (paymentContext === 'employee_salary') {
        if (!employeeId) {
          setError('Please select an employee');
          setLoading(false);
          return;
        }
        payload.employeeId = employeeId;
      } else if (paymentContext === 'supply_receipt') {
        if (!supplyProjectId) {
          setError('Please select a Supply and Services project');
          setLoading(false);
          return;
        }
        payload.supplyProjectId = supplyProjectId;
        payload.supplierId = null;
        payload.siteId = null;
        payload.employeeId = null;
        payload.expenseId = null;
        payload.allocations = [];
      } else if (paymentContext === 'site_clearance') {
        payload.supplierId = null;
        payload.siteId = siteId || initialSiteId;
        payload.expenseId = expenseId || initialExpenseId;
        payload.allocations = [];
      } else {
        if (!supplierId && paymentContext === 'supplier_payment') {
          setError('Please select a supplier');
          setLoading(false);
          return;
        }
        payload.supplierId = supplierId || null;
        payload.accountId = supplierId || null;
        payload.siteId = siteId || (selectedBills[0] ? selectedBills[0].siteId : null);
        payload.allocations = allocList;
      }

      const newPayment = await createPayment(payload);

      if (attachments.length > 0 && newPayment && newPayment.id) {
        for (const file of attachments) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('title', file.name);
          if (paymentContext === 'employee_salary') {
            fd.append('entityType', 'employee');
            fd.append('entityId', employeeId);
            fd.append('category', 'Salary Payment');
          } else if (paymentContext === 'supply_receipt') {
            fd.append('entityType', 'supply_project');
            fd.append('entityId', supplyProjectId);
            fd.append('category', 'Supply Receipt');
          } else if (supplierId) {
            fd.append('entityType', 'supplier');
            fd.append('entityId', supplierId);
            fd.append('category', 'Supplier Payment');
          } else if (siteId) {
            fd.append('entityType', 'site');
            fd.append('entityId', siteId);
            fd.append('category', 'Site Clearance Payment');
          } else {
            fd.append('entityType', 'payment');
            fd.append('entityId', newPayment.id);
            fd.append('category', 'Payment');
          }
          fd.append('paymentId', newPayment.id);
          try {
            await uploadDocument(fd);
          } catch (docErr) {
            console.warn('Failed to upload payment attachment:', docErr);
          }
        }
      }

      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-erp-border pb-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className={`text-xl font-bold text-ink ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "ادائیگی / وصولی کا اندراج کریں" : "Record Payment / Receipt"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سپلائر، ملازم تنخواہ، سپلائی و سروسز وصولی يا سائٹ خرچہ کے لیے ادائیگی" : "Official payment record linked to company bank account or cash ledger"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="space-y-4">
          {/* Payment Context Selector */}
          <div>
            <label htmlFor="paymentContext" className="block text-xs font-semibold text-ink mb-1">
              Payment Category / Recipient Type <span className="text-red-500">*</span>
            </label>
            <select
              id="paymentContext"
              name="paymentContext"
              value={paymentContext}
              onChange={(e) => setPaymentContext(e.target.value)}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold"
            >
              <option value="supplier_payment">Supplier Credit Clearance (Outgoing)</option>
              <option value="employee_salary">Employee Monthly Salary (Outgoing)</option>
              <option value="site_clearance">Site Direct Expense Settlement (Outgoing)</option>
              <option value="supply_receipt">Supply and Services Receipt (Incoming)</option>
            </select>
          </div>

          {/* Supplier Selector */}
          {paymentContext === 'supplier_payment' && (
            <div>
              <label htmlFor="paymentSupplierId" className="block text-xs font-semibold text-ink mb-1">
                Supplier / Vendor <span className="text-red-500">*</span>
              </label>
              <select
                id="paymentSupplierId"
                name="supplierId"
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Supplier --</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name} (Outstanding: Rs. {Number(sup.currentBaqaya || 0).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Employee Selector */}
          {paymentContext === 'employee_salary' && (
            <div>
              <label htmlFor="paymentEmployeeId" className="block text-xs font-semibold text-ink mb-1">
                Employee <span className="text-red-500">*</span>
              </label>
              <select
                id="paymentEmployeeId"
                name="employeeId"
                required
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.designation || 'Staff'}) - Base Salary: Rs. {Number(emp.monthlySalary || 0).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Supply Project Selector */}
          {paymentContext === 'supply_receipt' && (
            <div className="space-y-3">
              <div>
                <label htmlFor="supplyProjectId" className="block text-xs font-semibold text-ink mb-1">
                  Supply and Services Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="supplyProjectId"
                  name="supplyProjectId"
                  required
                  value={supplyProjectId}
                  onChange={(e) => {
                    const spId = e.target.value;
                    setSupplyProjectId(spId);
                    const sp = supplyProjects.find(p => p.id === spId);
                    if (sp && sp.pendingReceipt !== undefined) {
                      setDirectAmount(String(sp.pendingReceipt));
                    }
                  }}
                  className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold"
                >
                  <option value="">-- Select Supply Project --</option>
                  {supplyProjects.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} (Pending: Rs. {Number(sp.pendingReceipt || 0).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSupplyProject && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-md text-xs space-y-1.5">
                  <div className="flex justify-between font-semibold text-emerald-900">
                    <span>Total Project Value Billed:</span>
                    <span>Rs. {Number(selectedSupplyProject.totalBilled || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-800">
                    <span>Total Previously Received:</span>
                    <span>Rs. {Number(selectedSupplyProject.totalReceived || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-950 pt-1.5 border-t border-emerald-200">
                    <span>Pending Receivable Balance:</span>
                    <span className="font-mono">Rs. {Number(selectedSupplyProject.pendingReceipt || 0).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Supplier Outstanding Bills */}
          {paymentContext === 'supplier_payment' && (
            <div className="bg-workspace p-4 rounded-md border border-erp-border space-y-3">
              <div className="flex items-center justify-between border-b border-erp-border pb-2">
                <span className="font-bold text-xs text-ink flex items-center gap-1.5">
                  <ListChecks className="w-4 h-4 text-cleared" />
                  Select Bills to Clear
                </span>
                {outstandingBills.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePayAllOutstanding}
                    className="text-xs font-bold text-cleared hover:underline"
                  >
                    Select All Bills
                  </button>
                )}
              </div>

              {loadingBills ? (
                <div className="py-4 text-center text-ink-muted text-xs">Loading bills...</div>
              ) : outstandingBills.length === 0 ? (
                <div className="py-3 text-center text-emerald-700 bg-emerald-50 rounded border border-emerald-200 text-xs font-semibold">
                  ✓ No credit bills pending for this supplier.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {outstandingBills.map((bill) => {
                    const isChecked = selectedBillIds.includes(bill.expenseId);
                    return (
                      <div
                        key={bill.expenseId}
                        onClick={() => handleToggleBill(bill.expenseId)}
                        className={`p-3 rounded border cursor-pointer flex items-center justify-between text-xs transition-all ${
                          isChecked ? 'bg-emerald-50/80 border-cleared text-ink' : 'bg-surface border-erp-border text-ink-muted'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isChecked ? <CheckSquare className="w-4 h-4 text-cleared" /> : <Square className="w-4 h-4 text-ink-light" />}
                          <div>
                            <p className="font-bold text-ink">{bill.billNo} • {bill.category}</p>
                            <p className="text-[11px] text-ink-muted">Date: {bill.date} {bill.particulars ? `• ${bill.particulars}` : ''}</p>
                          </div>
                        </div>
                        <span className="font-bold text-ink text-xs">Rs. {Number(bill.remainingAmount).toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Direct Amount input */}
          {(paymentContext === 'employee_salary' || paymentContext === 'site_clearance' || selectedBills.length === 0) && (
            <div>
              <label htmlFor="directAmount" className="block text-xs font-semibold text-ink mb-1">
                Disbursement Amount (Rs.) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="directAmount"
                name="directAmount"
                required
                min="1"
                step="any"
                value={directAmount}
                onChange={(e) => setDirectAmount(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink font-bold text-sm focus:outline-none focus:border-registry"
              />
            </div>
          )}

          {/* Payment Summary */}
          <div className="bg-cleared/10 p-4 rounded-md border border-cleared/30 flex items-center justify-between">
            <span className="text-xs font-bold text-cleared uppercase">Total Disbursement</span>
            <span className="text-xl font-black text-cleared">Rs. {Number(calculatedAmount).toLocaleString()}</span>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-2">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cash', label: 'Cash', icon: Banknote },
                { id: 'bank', label: 'Bank Transfer', icon: Landmark },
                { id: 'cheque', label: 'Cheque', icon: FileCheck }
              ].map((m) => {
                const Icon = m.icon;
                const isSel = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`py-2 px-3 rounded border font-semibold text-xs flex items-center justify-center gap-1.5 transition-all ${
                      isSel ? 'bg-cleared text-white border-cleared shadow-xs' : 'bg-workspace text-ink-muted border-erp-border hover:bg-concrete'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bank Account Selection (If Bank or Cheque) */}
          {(paymentMethod === 'bank' || paymentMethod === 'cheque') && (
            <div>
              <label htmlFor="paymentBankAccountId" className="block text-xs font-semibold text-ink mb-1">
                Select Company Bank Account <span className="text-red-500">*</span>
              </label>
              <select
                id="paymentBankAccountId"
                name="bankAccountId"
                required
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Bank Account --</option>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} - {b.accountTitle} ({b.accountNumber})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Date & Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="paymentDate" className="block text-xs font-semibold text-ink mb-1">
                Payment Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="paymentDate"
                name="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
            <div>
              <label htmlFor="referenceNo" className="block text-xs font-semibold text-ink mb-1">
                Ref / Cheque #
              </label>
              <input
                type="text"
                id="referenceNo"
                name="referenceNo"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. CHQ-99102"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label htmlFor="paymentRemarks" className="block text-xs font-semibold text-ink mb-1">
              Remarks
            </label>
            <input
              type="text"
              id="paymentRemarks"
              name="remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Additional payment notes..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Document Attachment Field */}
          <div className="pt-2">
            <DocumentAttachmentField
              files={attachments}
              onChange={setAttachments}
              label="Supporting Payment Documents / Proof"
              description="Attach bank transfer screenshot, cheque copy, invoice, or receipt (PDF, JPG, PNG)"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-erp-border">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-workspace border border-erp-border text-ink rounded-md font-semibold text-xs hover:bg-concrete transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || calculatedAmount <= 0}
            className="flex items-center gap-1.5 px-5 py-2 bg-cleared text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{loading ? 'Saving...' : (paymentContext === 'employee_salary' ? 'Pay Salary' : 'Record Payment')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
