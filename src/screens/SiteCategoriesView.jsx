import React, { useState } from 'react';
import { ArrowLeft, Plus, ArrowRight, Printer, Folder } from 'lucide-react';
import { translations } from '../i18n/translations';
import SiteDocumentsModal from '../components/SiteDocumentsModal';

export default function SiteCategoriesView({
  siteData,
  categoriesData,
  onBack,
  onSelectCategory,
  onOpenNewExpense,
  onRefresh,
  lang = 'en',
  currentUser
}) {
  const activeData = siteData || categoriesData;
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);

  if (!activeData || !activeData.site) return null;

  const { site, categories } = activeData;

  const totalCost = Number(activeData.totalSiteCost ?? activeData.totalCost ?? 0);
  const paidAmount = Number(activeData.totalSitePaid ?? activeData.paidAmount ?? 0);
  const pendingPayment = Number(activeData.totalSitePending ?? activeData.pendingPayment ?? Math.max(0, totalCost - paidAmount));
  const documentsCount = Number(activeData.documentsCount ?? 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Back & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-[#CBD0D3] rounded hover:bg-concrete transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isUrdu ? "تمام سائٹس" : "Back to Sites"}</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Secondary Action: Site Documents Repository */}
          <button
            onClick={() => setShowDocumentsModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-[#CBD0D3] hover:bg-concrete text-xs font-semibold rounded shadow-xs transition-colors"
            title="Ownership papers, land records, electricity sanctions, approvals & agreements"
          >
            <Folder className="w-3.5 h-3.5 text-ink-light" />
            <span>
              {isUrdu ? t.siteDocuments : "Site Documents"} {documentsCount > 0 ? `(${documentsCount})` : ''}
            </span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-[#CBD0D3] hover:bg-concrete text-xs font-semibold rounded shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.printReport}</span>
          </button>

          {currentUser?.role === 'admin' && (
            <button
              onClick={() => onOpenNewExpense(site.id)}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-registry text-white hover:bg-registry-hover text-xs font-bold rounded shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newExpense}</span>
            </button>
          )}
        </div>
      </div>

      {/* Site Header Card */}
      <div className="bg-surface p-5 sm:p-6 rounded-md border border-[#CBD0D3] shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
              CONSTRUCTION SITE
            </span>
            <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight mt-1.5 ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
              {site.name}
            </h1>
            {site.location && (
              <p className="text-xs text-ink-muted mt-0.5">
                {site.location} {site.area ? `• ${site.area}` : ''}
              </p>
            )}
          </div>

          {/* Key Figures: TOTAL COST → PAID AMOUNT → PENDING PAYMENT */}
          <div className="flex items-center gap-6 text-right">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-light block">
                {isUrdu ? t.totalCost : "TOTAL COST"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-ink tabular-nums tracking-tight">
                Rs. {totalCost.toLocaleString('en-PK')}
              </div>
            </div>

            <div className="border-l border-[#E8EAE4] pl-6">
              <span className="text-[11px] font-bold uppercase text-ink-light block">
                {isUrdu ? t.paidAmount : "PAID AMOUNT"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums tracking-tight">
                Rs. {paidAmount.toLocaleString('en-PK')}
              </div>
            </div>

            <div className="border-l border-[#E8EAE4] pl-6">
              <span className="text-[11px] font-bold uppercase text-baqaya block">
                {isUrdu ? t.pendingPayment : "PENDING PAYMENT"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-baqaya tabular-nums tracking-tight">
                Rs. {pendingPayment.toLocaleString('en-PK')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Subtitle */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-ink">
            {isUrdu ? "سائٹ کے اخراجات کی کیٹیگریز" : "Site Expenses by Category"}
          </h2>
          <p className="text-xs text-ink-muted">
            {isUrdu 
              ? "کسی بھی کیٹیگری پر کلک کر کے اس کا مکمل لیجر اور سپلائر ٹرانزیکشنز دیکھیں" 
              : "Click any category to view its complete ledger across all suppliers"}
          </p>
        </div>
      </div>

      {/* Categories Table / Rows: Category | Total Cost | Paid Amount | Pending Payment */}
      <div className="bg-surface rounded-md border border-[#CBD0D3] overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#FAFBF9] text-ink border-b border-[#D7D9D3] font-bold text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4 text-right">Total Cost</th>
              <th className="py-3 px-4 text-right">Paid Amount</th>
              <th className="py-3 px-4 text-right">Pending Payment</th>
              <th className="py-3 px-4 text-right w-36">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECE6]">
            {categories.map((cat) => {
              const catCost = Number(cat.totalCost ?? cat.totalSpent ?? 0);
              const catPaid = Number(cat.paidAmount ?? 0);
              const catPending = Number(cat.pendingPayment ?? Math.max(0, catCost - catPaid));

              return (
                <tr
                  key={cat.name}
                  onClick={() => onSelectCategory(cat.name)}
                  className="hover:bg-concrete/60 cursor-pointer transition-colors group"
                >
                  {/* Category Name */}
                  <td className="py-3.5 px-4 font-bold text-sm text-ink group-hover:text-registry transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-registry/70 group-hover:bg-registry"></span>
                      <span>{cat.name}</span>
                    </div>
                  </td>

                  {/* Total Cost */}
                  <td className="py-3.5 px-4 text-right font-black tabular-nums text-sm text-ink whitespace-nowrap">
                    Rs. {catCost.toLocaleString('en-PK')}
                  </td>

                  {/* Paid Amount */}
                  <td className="py-3.5 px-4 text-right font-bold tabular-nums text-sm text-emerald-700 whitespace-nowrap">
                    Rs. {catPaid.toLocaleString('en-PK')}
                  </td>

                  {/* Pending Payment */}
                  <td className="py-3.5 px-4 text-right font-bold tabular-nums text-sm text-baqaya whitespace-nowrap">
                    Rs. {catPending.toLocaleString('en-PK')}
                  </td>

                  {/* Open Ledger Button */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCategory(cat.name);
                      }}
                      className="px-3 py-1 bg-surface border border-[#CBD0D3] group-hover:border-registry group-hover:bg-registry group-hover:text-white text-ink rounded font-semibold text-xs transition-colors inline-flex items-center gap-1"
                    >
                      <span>Open Ledger</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {/* Total Footer */}
          <tfoot>
            <tr className="bg-concrete/70 font-bold border-t-2 border-ink text-ink text-xs">
              <td className="py-3.5 px-4 uppercase font-bold tracking-wider">
                TOTAL:
              </td>
              <td className="py-3.5 px-4 text-right text-base text-ink font-black tabular-nums whitespace-nowrap">
                Rs. {totalCost.toLocaleString('en-PK')}
              </td>
              <td className="py-3.5 px-4 text-right text-base text-emerald-700 font-black tabular-nums whitespace-nowrap">
                Rs. {paidAmount.toLocaleString('en-PK')}
              </td>
              <td className="py-3.5 px-4 text-right text-base text-baqaya font-black tabular-nums whitespace-nowrap">
                Rs. {pendingPayment.toLocaleString('en-PK')}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Site Documents Repository Modal */}
      {showDocumentsModal && (
        <SiteDocumentsModal
          isOpen={showDocumentsModal}
          onClose={() => setShowDocumentsModal(false)}
          site={site}
          lang={lang}
          currentUser={currentUser}
          onDocumentsUpdated={() => {
            if (onRefresh) onRefresh();
          }}
        />
      )}
    </div>
  );
}
