import React from 'react';
import { Plus, ChevronRight, Menu, X, Shield, LogOut, User, Globe } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function Navbar({
  currentTab,
  setCurrentTab,
  breadcrumbs = [],
  onNavigateBreadcrumb,
  lang,
  setLang,
  onResetDemo,
  onOpenNewExpense,
  onOpenPayment,
  currentUser,
  onLogout,
  onOpenUserManagement,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isMobileMenuOpen,
  setIsMobileMenuOpen
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const isAdmin = currentUser?.role === 'admin';

  // Format active tab header title
  const getTabTitle = () => {
    if (currentTab === 'sites') return isUrdu ? "تعمیراتی سائٹس رجسٹر" : "Construction Sites Register";
    if (currentTab === 'khatas') return isUrdu ? "سپلاءئرز و پارٹی کھاتے" : "Supplier & Party Khatas";
    if (currentTab === 'payments') return isUrdu ? "مرکزی ادائیگی رجسٹر" : "Central Payments Register";
    if (currentTab === 'reports') return isUrdu ? "کاروباری رپورٹس و روکڑ" : "Business Reports & Rokar Ledger";
    return "Real Estate Site Ledger";
  };

  return (
    <header className="bg-surface border-b border-erp-border sticky top-0 z-30 shadow-xs no-print h-16 flex flex-col justify-center px-4 sm:px-6">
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

            {/* Breadcrumb row inline or subtitled */}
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

        {/* Right: Existing Primary Action Buttons + Admin & User Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick Action buttons (Existing triggers only - Admin only) */}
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

          {/* Admin Tools Trigger */}
          {isAdmin && (
            <button
              onClick={onOpenUserManagement}
              className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 text-xs font-bold rounded transition-colors"
              title="System Administration & User Management"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {/* Compact User Profile Pill */}
          {currentUser && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-workspace border border-erp-border text-xs font-bold text-ink">
              <User className="w-3.5 h-3.5 text-ink-light" />
              <span className="truncate max-w-[90px] sm:max-w-[120px]">{currentUser.name || currentUser.username}</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono uppercase ${
                isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {currentUser.role}
              </span>
            </div>
          )}

          {/* Sign Out Button */}
          {currentUser && (
            <button
              onClick={onLogout}
              className="p-1.5 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded border border-transparent hover:border-red-200 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
