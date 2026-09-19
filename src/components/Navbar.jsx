import React from 'react';
import { Building2, BookOpen, CreditCard, FileText, Globe, RotateCcw, Plus, ChevronRight, Shield, LogOut, User } from 'lucide-react';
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
  onOpenUserManagement
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const navItems = [
    { id: 'sites', label: t.navSites, icon: Building2 },
    { id: 'khatas', label: t.navKhatas, icon: BookOpen },
    { id: 'payments', label: t.navPayments, icon: CreditCard },
    { id: 'reports', label: t.navReports, icon: FileText },
  ];

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager';

  return (
    <header className="bg-surface border-b border-[#D7D9D3] sticky top-0 z-30 shadow-xs no-print">
      {/* Top Header Row */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div 
            onClick={() => setCurrentTab('sites')}
            className="w-9 h-9 rounded-sm bg-registry flex items-center justify-center text-white shadow-xs cursor-pointer hover:bg-registry-hover transition-colors"
          >
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 
              onClick={() => setCurrentTab('sites')}
              className={`text-base font-bold tracking-tight text-ink cursor-pointer ${isUrdu ? 'urdu-font text-lg' : ''}`}
            >
              {isUrdu ? "سائٹ کھاتہ رجسٹر" : "Real Estate Site Ledger"}
            </h1>
            <p className="text-[11px] text-ink-muted">
              {isUrdu ? "تعمیراتی سائٹس و سپلائر کھاتے" : "Site Costing & Supplier Khatas"}
            </p>
          </div>
        </div>

        {/* Center: 4 Primary Tabs ONLY */}
        <nav className="flex space-x-1 sm:space-x-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-md transition-colors ${
                  isActive
                    ? 'bg-registry text-white shadow-xs'
                    : 'text-ink-muted hover:text-ink hover:bg-concrete/70'
                } ${isUrdu ? 'urdu-font text-base py-1.5' : ''}`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Role-Aware Actions + User Profile */}
        <div className="flex items-center gap-2">
          {/* Action buttons — ADMIN ONLY (Manager is read-only) */}
          {isAdmin && (
            currentTab === 'payments' ? (
              <button
                onClick={onOpenPayment}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-cleared text-white text-xs font-bold rounded shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.recordPayment}</span>
              </button>
            ) : (
              <button
                onClick={() => onOpenNewExpense()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-registry text-white text-xs font-bold rounded shadow-xs hover:bg-registry-hover transition-colors"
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
              className="flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 text-xs font-bold rounded transition-colors"
              title="System Administration & User Management"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Admin</span>
            </button>
          )}

          {/* User Role Badge */}
          {currentUser && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-concrete/60 border border-[#CBD0D3] text-xs font-bold text-ink">
              <User className="w-3.5 h-3.5 text-ink-light" />
              <span className="truncate max-w-[110px]">{currentUser.name || currentUser.username}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono uppercase ${
                isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {currentUser.role}
              </span>
            </div>
          )}

          {/* Language Toggle */}
          <button
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold rounded border border-[#CBD0D3] bg-surface hover:bg-concrete transition-colors text-ink"
            title="Toggle English / Urdu"
          >
            <Globe className="w-3.5 h-3.5 text-registry" />
            <span className="hidden sm:inline">{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>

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

      {/* Breadcrumbs Row (Only visible when drilled down) */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="bg-[#FAFBF9] border-t border-[#E8EAE4] py-1.5 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex items-center gap-1.5 text-xs text-ink-muted overflow-x-auto">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={crumb.id || idx}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-ink-light shrink-0" />}
                  {isLast ? (
                    <span className="font-bold text-ink truncate max-w-xs">{crumb.label}</span>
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
        </div>
      )}
    </header>
  );
}
