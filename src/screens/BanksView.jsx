import React, { useState, useEffect } from 'react';
import { Search, Plus, Landmark, CreditCard, ArrowUpRight, ArrowDownRight, ArrowLeft, Edit, Power, Lock, AlertCircle, X, Check, Calendar } from 'lucide-react';
import { listBanks, deactivateBank, updateBank, getBankLedger, setBankOpeningBalance, addBankManualEntry } from '../data/db';

export default function BanksView({
  onOpenNewBank,
  onEditBank,
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Active Ledger Modal State
  const [selectedBankId, setSelectedBankId] = useState(null);
  const [activeLedger, setActiveLedger] = useState(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  // Modals inside Ledger
  const [isOpeningModalOpen, setIsOpeningModalOpen] = useState(false);
  const [openingAmount, setOpeningAmount] = useState('');
  const [openingDate, setOpeningDate] = useState(new Date().toISOString().split('T')[0]);

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualType, setManualType] = useState('incoming');
  const [manualParty, setManualParty] = useState('');
  const [manualParticulars, setManualParticulars] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualRef, setManualRef] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const fetchBankData = async () => {
    setLoading(true);
    setError(null);
    try {
      const bankData = await listBanks();
      setBanks(bankData || []);
    } catch (err) {
      setError(err.message || 'Failed to load bank accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBankData();
  }, []);

  const handleOpenLedger = async (bankId) => {
    setSelectedBankId(bankId);
    setLedgerLoading(true);
    try {
      const ledgerData = await getBankLedger(bankId);
      setActiveLedger(ledgerData);
    } catch (err) {
      alert(err.message || 'Failed to load bank ledger');
    } finally {
      setLedgerLoading(false);
    }
  };

  const handleCloseLedger = () => {
    setSelectedBankId(null);
    setActiveLedger(null);
    setIsOpeningModalOpen(false);
    setIsManualModalOpen(false);
  };

  const handleToggleStatus = async (b, e) => {
    e.stopPropagation();
    try {
      if (b.status === 'active') {
        await deactivateBank(b.id);
      } else {
        await updateBank(b.id, { status: 'active' });
      }
      fetchBankData();
    } catch (err) {
      alert(err.message || 'Failed to change bank account status');
    }
  };

  const handleSetOpeningBalance = async (e) => {
    e.preventDefault();
    if (!openingAmount || Number(openingAmount) < 0) {
      alert('Please enter a valid opening balance amount (0 or positive).');
      return;
    }
    setSubmitting(true);
    try {
      const updatedLedger = await setBankOpeningBalance(selectedBankId, openingAmount, openingDate);
      setActiveLedger(updatedLedger);
      setIsOpeningModalOpen(false);
      setOpeningAmount('');
      fetchBankData();
    } catch (err) {
      alert(err.message || 'Failed to set opening balance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddManualEntry = async (e) => {
    e.preventDefault();
    if (!manualParty.trim() || !manualParticulars.trim() || !manualAmount || Number(manualAmount) <= 0) {
      alert('Please complete all required fields with a valid amount greater than zero.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await addBankManualEntry(selectedBankId, {
        entryType: manualType,
        partyName: manualParty.trim(),
        particulars: manualParticulars.trim(),
        amount: manualAmount,
        date: manualDate,
        referenceNo: manualRef.trim()
      });
      setActiveLedger(res.ledger);
      setIsManualModalOpen(false);
      setManualParty('');
      setManualParticulars('');
      setManualAmount('');
      setManualRef('');
      fetchBankData();
    } catch (err) {
      alert(err.message || 'Failed to add manual ledger entry');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBanks = banks.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchBank = (b.bankName || '').toLowerCase().includes(q);
    const matchTitle = (b.accountTitle || '').toLowerCase().includes(q);
    const matchAccNum = (b.accountNumber || '').toLowerCase().includes(q);
    const matchBranch = (b.branchCode || '').toLowerCase().includes(q);
    return matchBank || matchTitle || matchAccNum || matchBranch;
  });

  const fmt = (n) => n === null || n === undefined ? "—" : `Rs. ${Number(n).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "بینک لیجر اینڈ اکاؤنٹس" : "Bank Accounts & Ledgers"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "کمپنی کے تمام بینک اکاؤنٹس اور مکمل لیجر کا ریکارڈ" : "Company bank accounts, opening balances, and integrated financial ledgers"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              onClick={onOpenNewBank}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? "+ نیا بینک اکاؤنٹ" : "+ Add Bank Account"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? "بینک کا نام یا اکاؤنٹ نمبر تلاش کریں..." : "Search by bank name, title, account #..."}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-surface border border-erp-border rounded-md p-1">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'all' ? 'bg-registry text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            All ({banks.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Active ({banks.filter(b => b.status === 'active').length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'inactive' ? 'bg-gray-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Inactive ({banks.filter(b => b.status === 'inactive').length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* Bank Cards Grid */}
      {loading ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
          Loading bank accounts...
        </div>
      ) : filteredBanks.length === 0 ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border italic text-xs">
          No bank accounts found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBanks.map((b) => {
            const hasOpening = b.openingBalance !== null && b.openingBalance !== undefined;
            const isOverdrawn = b.currentBalance !== null && b.currentBalance < 0;

            return (
              <div
                key={b.id}
                onClick={() => handleOpenLedger(b.id)}
                className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp flex flex-col justify-between gap-4 cursor-pointer hover:border-registry transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-registry group-hover:scale-110 transition-transform" />
                      <h2 className="text-base font-bold text-ink">
                        {b.bankName}
                      </h2>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        b.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-ink font-semibold mt-1">
                      Title: {b.accountTitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {isAdmin && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); onEditBank(b); }}
                          className="p-1.5 text-ink-muted hover:text-registry hover:bg-concrete rounded transition-colors"
                          title="Edit Bank Account"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleToggleStatus(b, e)}
                          className="p-1.5 text-ink-muted hover:text-red-500 hover:bg-concrete rounded transition-colors"
                          title={b.status === 'active' ? 'Deactivate Bank Account' : 'Reactivate Bank Account'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Account details */}
                <div className="space-y-1 text-xs text-ink-muted bg-workspace p-3 rounded border border-erp-border font-mono">
                  <p><strong className="font-sans text-ink-light">Account #:</strong> {b.accountNumber}</p>
                  {b.iban && <p><strong className="font-sans text-ink-light">IBAN:</strong> {b.iban}</p>}
                  {b.branchCode && <p><strong className="font-sans text-ink-light">Branch Code:</strong> {b.branchCode}</p>}
                </div>

                {/* Balance Metrics */}
                <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-erp-border text-xs">
                  <div className="bg-emerald-50/50 p-2 rounded border border-emerald-100">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Total Inflow</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      Rs. {Number(b.totalIncoming || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-red-50/50 p-2 rounded border border-red-100">
                    <span className="text-[10px] text-red-700 uppercase font-bold block">Total Outflow</span>
                    <span className="font-bold text-red-700 tabular-nums">
                      Rs. {Number(b.totalOutgoing || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className={`p-2 rounded border ${isOverdrawn ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-workspace border-erp-border text-ink'}`}>
                    <span className="text-[10px] uppercase font-bold block text-ink-muted">Net Balance</span>
                    <span className="font-bold text-sm tabular-nums">
                      {fmt(b.currentBalance)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-registry font-bold pt-1">
                  <span className="flex items-center gap-1">
                    {hasOpening ? (
                      <span className="text-gray-500 font-normal flex items-center gap-1">
                        <Lock className="w-3 h-3 text-emerald-600" />
                        Opening: Rs. {Number(b.openingBalance).toLocaleString()} ({b.openingBalanceDate})
                      </span>
                    ) : (
                      <span className="text-amber-600 font-normal flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Opening balance not established
                      </span>
                    )}
                  </span>
                  <span className="group-hover:underline">View Bank Ledger &rarr;</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL BANK LEDGER MODAL / DRAWER */}
      {selectedBankId && activeLedger && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-surface w-full max-w-5xl rounded-erp border border-erp-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-4 bg-workspace border-b border-erp-border flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-registry" />
                  <h2 className="text-lg font-bold text-ink">
                    {activeLedger.bank.bankName} — Bank Ledger
                  </h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    activeLedger.bank.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
                  }`}>
                    {activeLedger.bank.status}
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5 font-mono">
                  Title: <strong>{activeLedger.bank.accountTitle}</strong> | Acc #: <strong>{activeLedger.bank.accountNumber}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <>
                    {!activeLedger.bank.isOpeningLocked ? (
                      <button
                        onClick={() => setIsOpeningModalOpen(true)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-bold transition-colors shadow-xs"
                      >
                        Set Opening Balance
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-xs font-semibold flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Opening Balance Established
                      </span>
                    )}

                    <button
                      onClick={() => { setManualType('incoming'); setIsManualModalOpen(true); }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition-colors shadow-xs"
                    >
                      + Manual Addition
                    </button>
                    <button
                      onClick={() => { setManualType('outgoing'); setIsManualModalOpen(true); }}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold transition-colors shadow-xs"
                    >
                      - Manual Deduction
                    </button>
                  </>
                )}

                <button
                  onClick={handleCloseLedger}
                  className="p-1.5 text-ink-muted hover:text-ink hover:bg-concrete rounded-md transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Overdrawn Alert if negative */}
            {activeLedger.bank.currentBalance !== null && activeLedger.bank.currentBalance < 0 && (
              <div className="mx-4 mt-4 p-3 bg-amber-50 border border-amber-300 text-amber-900 text-xs rounded-md flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Overdrawn Balance Alert: Current bank balance is negative ({fmt(activeLedger.bank.currentBalance)}).</span>
              </div>
            )}

            {/* Ledger Overview Cards */}
            <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface border-b border-erp-border">
              <div className="p-3 bg-workspace rounded border border-erp-border">
                <span className="text-[10px] text-ink-muted uppercase font-bold block">Opening Balance</span>
                <span className="text-sm font-bold text-ink font-mono">
                  {activeLedger.bank.openingBalance !== null ? `Rs. ${Number(activeLedger.bank.openingBalance).toLocaleString()}` : '— (Not Established)'}
                </span>
                {activeLedger.bank.openingBalanceDate && (
                  <span className="text-[10px] text-ink-muted block mt-0.5">As of {activeLedger.bank.openingBalanceDate}</span>
                )}
              </div>

              <div className="p-3 bg-emerald-50/40 rounded border border-emerald-100">
                <span className="text-[10px] text-emerald-700 uppercase font-bold block">Total Inflow</span>
                <span className="text-sm font-bold text-emerald-700 font-mono">
                  Rs. {Number(activeLedger.bank.totalIncoming).toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-red-50/40 rounded border border-red-100">
                <span className="text-[10px] text-red-700 uppercase font-bold block">Total Outflow</span>
                <span className="text-sm font-bold text-red-700 font-mono">
                  Rs. {Number(activeLedger.bank.totalOutgoing).toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-registry/5 rounded border border-registry/20">
                <span className="text-[10px] text-registry uppercase font-bold block">Current Net Balance</span>
                <span className="text-base font-extrabold text-registry font-mono">
                  {fmt(activeLedger.bank.currentBalance)}
                </span>
              </div>
            </div>

            {/* Transactions Table */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeLedger.transactions.length === 0 ? (
                <div className="p-8 text-center text-ink-muted italic text-xs">
                  No transactions found for this bank account.
                </div>
              ) : (
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-erp-border bg-workspace text-ink font-bold uppercase text-[10px]">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3">Party / Recipient</th>
                      <th className="py-2.5 px-3">Particulars / Remarks</th>
                      <th className="py-2.5 px-3">Ref #</th>
                      <th className="py-2.5 px-3 text-right text-emerald-700">Incoming (+ PKR)</th>
                      <th className="py-2.5 px-3 text-right text-red-700">Outgoing (- PKR)</th>
                      <th className="py-2.5 px-3 text-right font-mono">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-erp-border/60">
                    {activeLedger.transactions.map((tx) => (
                      <tr
                        key={tx.transactionId}
                        className={`hover:bg-concrete/50 transition-colors ${
                          tx.transactionSource === 'opening' ? 'bg-amber-50/40 font-semibold' : ''
                        }`}
                      >
                        <td className="py-2 px-3 font-mono text-ink-muted whitespace-nowrap">{tx.date}</td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            tx.transactionSource === 'opening' ? 'bg-amber-100 text-amber-800' : (
                              tx.entryType === 'incoming' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            )
                          }`}>
                            {tx.sourceLabel}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-semibold text-ink">{tx.partyName}</td>
                        <td className="py-2 px-3 text-ink-muted max-w-xs truncate">{tx.particulars}</td>
                        <td className="py-2 px-3 font-mono text-ink-muted">{tx.referenceNo}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-emerald-600">
                          {tx.incoming ? `+ ${Number(tx.incoming).toLocaleString()}` : '—'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-red-600">
                          {tx.outgoing ? `- ${Number(tx.outgoing).toLocaleString()}` : '—'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-ink">
                          {fmt(tx.runningBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="p-3 bg-workspace border-t border-erp-border flex justify-end">
              <button
                onClick={handleCloseLedger}
                className="px-4 py-1.5 bg-surface border border-erp-border text-ink hover:bg-concrete font-bold text-xs rounded transition-colors"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL: SET OPENING BALANCE */}
      {isOpeningModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-erp border border-erp-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-erp-border pb-3">
              <h3 className="text-base font-bold text-ink">Establish Bank Opening Balance</h3>
              <button onClick={() => setIsOpeningModalOpen(false)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded border border-amber-200">
              <strong>Notice:</strong> Once established, the Opening Balance becomes immutable and locked.
            </p>

            <form onSubmit={handleSetOpeningBalance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Opening Balance Amount (PKR):
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                  placeholder="e.g. 2000000"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink focus:border-registry focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Opening Balance Date:
                </label>
                <input
                  type="date"
                  required
                  value={openingDate}
                  onChange={(e) => setOpeningDate(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink focus:border-registry focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-erp-border">
                <button
                  type="button"
                  onClick={() => setIsOpeningModalOpen(false)}
                  className="px-4 py-2 bg-surface border border-erp-border text-ink text-xs font-bold rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded"
                >
                  {submitting ? 'Saving...' : 'Lock Opening Balance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL SCREEN PAGE: MANUAL BANK LEDGER ENTRY */}
      {isManualModalOpen && (
        <div className="max-w-3xl mx-auto space-y-6 py-2">
          <div className="flex items-center gap-3 border-b border-erp-border pb-4">
            <button
              onClick={() => setIsManualModalOpen(false)}
              className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-ink">
                Record Manual Bank Entry ({manualType === 'incoming' ? 'Incoming Deposit' : 'Outgoing Withdrawal'})
              </h1>
              <p className="text-xs text-ink-muted mt-0.5">
                {activeLedger?.bank ? `${activeLedger.bank.bankName} - ${activeLedger.bank.accountTitle} (${activeLedger.bank.accountNumber})` : 'Direct bank ledger modification'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAddManualEntry} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Party / Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={manualParty}
                    onChange={(e) => setManualParty(e.target.value)}
                    placeholder="e.g. XYZ Traders"
                    className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Amount (PKR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    placeholder="e.g. 50000"
                    className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs font-bold text-ink focus:outline-none focus:border-registry"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Particulars / Reason *</label>
                <input
                  type="text"
                  required
                  value={manualParticulars}
                  onChange={(e) => setManualParticulars(e.target.value)}
                  placeholder="e.g. External deposit or direct bank adjustment"
                  className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Transaction Date *</label>
                  <input
                    type="date"
                    required
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Reference No / Slip #</label>
                  <input
                    type="text"
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="e.g. SLIP-8841"
                    className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs font-semibold text-ink focus:outline-none focus:border-registry"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-erp-border">
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                className="px-4 py-2 bg-workspace border border-erp-border text-ink rounded-md font-semibold text-xs hover:bg-concrete transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`flex items-center gap-1.5 px-5 py-2 text-white rounded-md font-bold text-xs transition-colors shadow-xs ${
                  manualType === 'incoming' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{submitting ? 'Saving...' : `Save Manual ${manualType === 'incoming' ? 'Deposit' : 'Deduction'}`}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
