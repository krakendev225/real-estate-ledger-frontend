import React, { useState, useEffect } from 'react';
import { Search, Plus, Landmark, CreditCard, ArrowUpRight, ArrowDownRight, Edit, Power, Lock, ChevronRight } from 'lucide-react';
import { listBanks, deactivateBank, updateBank } from '../data/db';

export default function BanksView({
  onSelectBank,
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
                onClick={() => onSelectBank && onSelectBank(b.id)}
                className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp flex flex-col justify-between gap-4 cursor-pointer hover:border-registry transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-registry/10 text-registry rounded-md group-hover:bg-registry group-hover:text-white transition-colors">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-ink group-hover:text-registry transition-colors">
                          {b.bankName}
                        </h2>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted font-medium mt-0.5">
                        {b.accountTitle} • <span className="font-mono">{b.accountNumber}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {isAdmin && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditBank(b);
                          }}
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

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-erp-border text-xs">
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block font-semibold">Opening</span>
                    <span className="font-bold text-ink">{fmt(b.openingBalance)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block font-semibold">Total Outflow</span>
                    <span className="font-bold text-rose-600">{fmt(b.totalOutgoing)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block font-semibold">Current Balance</span>
                    <span className={`font-bold ${isOverdrawn ? 'text-rose-600 font-extrabold' : 'text-emerald-600'}`}>
                      {fmt(b.currentBalance)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-light pt-1 border-t border-erp-border/50">
                  <span>{b.branch ? `Branch: ${b.branch}` : (b.iban ? `IBAN: ${b.iban}` : 'Bank Account')}</span>
                  <span className="flex items-center gap-1 font-bold text-registry group-hover:translate-x-0.5 transition-transform">
                    View Bank Ledger <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
