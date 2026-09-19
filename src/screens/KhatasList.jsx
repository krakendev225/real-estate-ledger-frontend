import React, { useState } from 'react';
import { Search, Plus, ArrowRight, UserPlus, Phone } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function KhatasList({
  accounts = [],
  onSelectAccount,
  onOpenPayment,
  onOpenPaymentForAccount,
  onOpenNewAccount,
  lang = 'en',
  currentUser
}) {
  const handlePayment = onOpenPaymentForAccount || onOpenPayment || (() => {});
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
      {/* Header: Human-Friendly Title + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7D9D3] pb-4">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
            {t.khatasTitle}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {t.khatasSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser?.role === 'admin' && (
            <button
              onClick={onOpenNewAccount}
              className="px-3.5 py-2 bg-surface text-ink border border-[#CBD0D3] rounded font-semibold text-xs hover:bg-concrete transition-colors shadow-xs"
            >
              {t.addNewParty}
            </button>
          )}
          <button
            onClick={() => handlePayment(null)}
            className="flex items-center gap-1.5 px-4 py-2 bg-cleared text-white rounded font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t.recordPayment}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isUrdu ? "پارٹی یا دکان کا نام تلاش کریں..." : "Search party or supplier..."}
          className="w-full pl-9 pr-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink text-xs focus:outline-none focus:border-registry"
        />
      </div>

      {/* Human-Readable Khata Rows / Cards */}
      <div className="space-y-3">
        {filteredAccounts.length === 0 ? (
          <div className="p-8 text-center text-ink-muted bg-surface rounded border border-[#CBD0D3] italic text-xs">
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
                className="bg-surface rounded-md border border-[#CBD0D3] hover:border-registry p-4 sm:p-5 cursor-pointer shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                {/* Party Info */}
                <div>
                  <h2 className={`text-base sm:text-lg font-bold text-ink group-hover:text-registry transition-colors ${isUrdu ? 'urdu-font text-xl' : ''}`}>
                    {acc.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-concrete border border-[#D7D9D3] text-ink">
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

                {/* The Numbers: Billed, Paid, and BOLD Baqaya */}
                <div className="flex items-center gap-6 sm:gap-8 justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E8EAE4]">
                  {/* Billed */}
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold uppercase text-ink-light block">
                      {t.totalBilled}
                    </span>
                    <span className="text-sm font-semibold text-ink tabular-nums">
                      Rs. {Number(acc.totalBilled || 0).toLocaleString('en-PK')}
                    </span>
                  </div>

                  {/* Paid */}
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold uppercase text-cleared block">
                      {t.totalPaid}
                    </span>
                    <span className="text-sm font-semibold text-cleared tabular-nums">
                      Rs. {Number(acc.totalPaid || 0).toLocaleString('en-PK')}
                    </span>
                  </div>

                  {/* THE STAR NUMBER: BAQAYA */}
                  <div className="text-right sm:border-l sm:border-[#E8EAE4] sm:pl-6 min-w-[130px]">
                    <span className="text-[10px] font-bold uppercase text-ink-light block">
                      {t.baqaya}
                    </span>
                    <span className={`text-lg sm:text-xl font-black tabular-nums tracking-tight ${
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
                  <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-concrete group-hover:bg-registry group-hover:text-white transition-colors text-ink-light">
                    <ArrowRight className="w-4 h-4" />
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
