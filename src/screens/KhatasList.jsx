import React, { useState } from 'react';
import { Search, Plus, ArrowRight, Phone } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function KhatasList({
  accounts = [],
  onSelectAccount,
  onOpenPayment,
  onOpenNewAccount,
  onOpenSupplierExpense,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [searchQuery, setSearchQuery] = useState('');

  const filteredAccounts = accounts.filter(acc => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchName = (acc.name || '').toLowerCase().includes(q);
    const matchPerson = (acc.person || '').toLowerCase().includes(q);
    const matchPhone = (acc.phone || '').toLowerCase().includes(q);
    return matchName || matchPerson || matchPhone;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {t.khatasTitle}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {t.khatasSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser?.role === 'admin' && (
            <>
              <button
                onClick={onOpenNewAccount}
                className="px-3.5 py-1.5 bg-surface text-ink border border-erp-border rounded-md font-semibold text-xs hover:bg-concrete transition-colors shadow-xs"
              >
                {t.addNewParty || "+ Add Supplier"}
              </button>
              <button
                onClick={() => onOpenSupplierExpense && onOpenSupplierExpense(null)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Record Supplier Expense</span>
              </button>
            </>
          )}
          <button
            onClick={() => onOpenPayment && onOpenPayment(null)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cleared text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.recordPayment}</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative w-full max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isUrdu ? "پارٹی یا دکان کا نام تلاش کریں..." : "Search party or supplier..."}
          className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
        />
      </div>

      {/* Khata Party List */}
      <div className="space-y-3">
        {filteredAccounts.length === 0 ? (
          <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border italic text-xs shadow-erp">
            No parties found.
          </div>
        ) : (
          filteredAccounts.map((acc) => {
            const isDue = acc.currentBaqaya > 0;
            const isAdvance = acc.currentBaqaya < 0;

            return (
              <div
                key={acc.id}
                onClick={() => onSelectAccount(acc.id)}
                className="bg-surface rounded-erp border border-erp-border hover:border-registry p-4 sm:p-5 cursor-pointer shadow-erp hover:shadow-erp-hover transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                {/* Party Info */}
                <div>
                  <h2 className={`text-base sm:text-lg font-bold text-ink group-hover:text-registry transition-colors ${isUrdu ? 'urdu-font text-xl' : ''}`}>
                    {acc.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-workspace border border-erp-border text-ink">
                      {acc.category}
                    </span>
                    {acc.phone && (
                      <span className="flex items-center gap-1 text-ink-light">
                        <Phone className="w-3 h-3" />
                        {acc.phone}
                      </span>
                    )}
                    {acc.person && (
                      <span className="text-ink-light">({acc.person})</span>
                    )}
                  </div>
                </div>

                {/* Financial Figures Container */}
                <div className="flex items-center gap-6 sm:gap-8 justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-erp-border">
                  {/* Billed */}
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-semibold uppercase text-ink-light block">
                      {t.totalBilled}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-ink tabular-nums">
                      Rs. {Number(acc.totalBilled || 0).toLocaleString('en-PK')}
                    </span>
                  </div>

                  {/* Paid */}
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-semibold uppercase text-cleared block">
                      {t.totalPaid}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-cleared tabular-nums">
                      Rs. {Number(acc.totalPaid || 0).toLocaleString('en-PK')}
                    </span>
                  </div>

                  {/* BAQAYA FINANCIAL KPI */}
                  <div className="text-right sm:border-l sm:border-erp-border sm:pl-6 min-w-[130px]">
                    <span className="text-[10px] font-semibold uppercase text-ink-light block">
                      {t.baqaya}
                    </span>
                    <span className={`text-base sm:text-lg font-bold tabular-nums tracking-tight ${
                      isDue ? 'text-baqaya' : (isAdvance ? 'text-advance' : 'text-cleared')
                    }`}>
                      {isDue 
                        ? `Rs. ${Number(acc.currentBaqaya).toLocaleString('en-PK')}`
                        : (isAdvance 
                            ? `Rs. ${Number(Math.abs(acc.currentBaqaya)).toLocaleString('en-PK')} (Adv)`
                            : 'Rs. 0')}
                    </span>
                  </div>

                  {/* Arrow Action */}
                  <div className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full bg-workspace group-hover:bg-registry group-hover:text-white transition-colors text-ink-light">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
