import React from 'react';
import { Plus, ChevronRight, Menu, X } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function Navbar({
  currentTab,
  setCurrentTab,
  breadcrumbs = [],
  onNavigateBreadcrumb,
  lang,
  onOpenNewExpense,
  onOpenPayment,
  currentUser,
  isMobileMenuOpen,
  setIsMobileMenuOpen
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const isAdmin = currentUser?.role === 'admin';

  // Format active tab header title
  const getTabTitle = () => {
    if (currentTab === 'dashboard') return isUrdu ? "مرکزی ڈیش بورڈ" : "Executive Business Overview";
    if (currentTab === 'sites') return isUrdu ? "تعمیراتی سائٹس رجسٹر" : "Construction Sites Register";
    if (currentTab === 'khatas') return isUrdu ? "سپلاءئرز و پارٹی کھاتے" : "Supplier & Party Khatas";
    if (currentTab === 'payments') return isUrdu ? "مرکزی ادائیگی رجسٹر" : "Central Payments Register";
    if (currentTab === 'reports') return isUrdu ? "کاروباری رپورٹس و روکڑ" : "Business Reports & Rokar Ledger";
    return "Real Estate Site Ledger";
  };

  return (
    <header className="bg-surface border-b border-erp-border z-30 shadow-xs no-print h-16 flex flex-col justify-center px-4 sm:px-6 shrink-0">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile Menu Toggle + Title & Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Sidebar Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-concrete transition-colors"
            title="Toggle Sidebar"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Title & Context */}
          <div className="min-w-0">
            <h1 className={`text-base sm:text-lg font-bold text-ink tracking-tight truncate ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {getTabTitle()}
            </h1>

            {/* Breadcrumb row */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-ink-muted truncate mt-0.5">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={crumb.id || idx}>
                      {idx > 0 && <ChevronRight className="w-3 h-3 text-ink-light shrink-0" />}
                      {isLast ? (
                        <span className="font-bold text-ink truncate max-w-[200px]">{crumb.label}</span>
                      ) : (
                        <button
                          onClick={() => onNavigateBreadcrumb(crumb)}
                          className="hover:text-registry hover:underline transition-colors shrink-0 font-medium"
                        >
                          {crumb.label}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Action Buttons Only (Admin Only) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            currentTab === 'payments' ? (
              <button
                onClick={onOpenPayment}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-cleared text-white text-xs font-bold rounded shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.recordPayment}</span>
              </button>
            ) : (
              <button
                onClick={() => onOpenNewExpense()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white text-xs font-bold rounded shadow-xs hover:bg-registry-hover transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.newExpense}</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
