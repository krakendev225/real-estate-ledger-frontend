import React from 'react';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  CreditCard,
  FileText,
  ChevronLeft,
  ChevronRight,
  Shield,
  LogOut,
  User,
  Globe,
  Circle
} from 'lucide-react';
import { translations } from '../i18n/translations';

export default function Sidebar({
  currentTab,
  setCurrentTab,
  isCollapsed,
  setIsCollapsed,
  lang,
  setLang,
  currentUser,
  onLogout,
  onOpenUserManagement
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  // Navigation Items with Dashboard as 1st item
  const navItems = [
    { id: 'dashboard', label: t.navDashboard || "Dashboard", icon: LayoutDashboard },
    { id: 'sites', label: t.navSites || "Construction Sites", icon: Building2 },
    { id: 'khatas', label: t.navKhatas || "Party Khatas", icon: BookOpen },
    { id: 'payments', label: t.navPayments || "Payments Register", icon: CreditCard },
    { id: 'reports', label: t.navReports || "Reports & Rokar", icon: FileText },
  ];

  return (
    <aside
      className={`bg-sidebar text-sidebar-text flex flex-col h-screen sticky top-0 border-r border-sidebar-border z-40 transition-all duration-300 ease-in-out no-print select-none shrink-0 ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 border-b border-sidebar-border shrink-0 flex items-center ${
          isCollapsed ? 'justify-center px-0' : 'justify-between px-3'
        }`}
      >
        {isCollapsed ? (
          /* Collapsed Top Control: Centered Expand/Collapse Button */
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-10 h-10 rounded-md bg-registry hover:bg-registry-hover text-white flex items-center justify-center transition-colors shadow-xs border border-registry-border"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          /* Expanded Brand Header */
          <>
            <div
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center gap-3 cursor-pointer overflow-hidden py-1 min-w-0"
              title="Real Estate Site Ledger"
            >
              <div className="w-9 h-9 rounded-md bg-registry flex items-center justify-center text-white shrink-0 shadow-sm border border-registry-border">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className={`text-xs font-black tracking-wider text-white uppercase truncate ${isUrdu ? 'urdu-font text-sm font-bold' : ''}`}>
                  {isUrdu ? "سائٹ کھاتہ" : "REAL ESTATE LEDGER"}
                </h1>
                <p className="text-[10px] text-sidebar-text truncate">
                  {isUrdu ? "تعمیراتی سسٽم" : "Commercial ERP v1.2"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCollapsed(true)}
              className="p-1.5 rounded-md text-sidebar-text hover:text-white hover:bg-sidebar-hover transition-colors hidden md:flex items-center justify-center shrink-0"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Main Navigation */}
      <div
        className={`flex-1 py-4 space-y-6 overflow-y-auto sidebar-scrollbar ${
          isCollapsed ? 'px-0' : 'px-2'
        }`}
      >
        {/* Nav Group 1: OVERVIEW & CORE LEDGERS */}
        <div className="space-y-1.5">
          {!isCollapsed && (
            <div className="px-2.5 mb-1 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              {isUrdu ? "بنیادی کھاتے" : "OVERVIEW"}
            </div>
          )}
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`transition-all group relative border ${
                  isCollapsed
                    ? 'w-10 h-10 mx-auto flex items-center justify-center rounded-md'
                    : 'w-full flex items-center gap-3 px-2.5 py-2.5 rounded-md text-xs font-semibold'
                } ${
                  isActive
                    ? 'bg-registry text-white font-bold shadow-xs border-registry-border'
                    : 'text-sidebar-text hover:text-white hover:bg-sidebar-hover border-transparent'
                }`}
              >
                <Icon
                  className={`shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} ${
                    isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <span className={`truncate ${isUrdu ? 'urdu-font text-sm' : ''}`}>
                    {item.label}
                  </span>
                )}
                {isActive && !isCollapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Nav Group 2: TRANSACTIONS & REPORTS */}
        <div className="space-y-1.5">
          {!isCollapsed && (
            <div className="px-2.5 mb-1 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              {isUrdu ? "لین دین و رپورٹس" : "TRANSACTIONS"}
            </div>
          )}
          {navItems.slice(3, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`transition-all group relative border ${
                  isCollapsed
                    ? 'w-10 h-10 mx-auto flex items-center justify-center rounded-md'
                    : 'w-full flex items-center gap-3 px-2.5 py-2.5 rounded-md text-xs font-semibold'
                } ${
                  isActive
                    ? 'bg-registry text-white font-bold shadow-xs border-registry-border'
                    : 'text-sidebar-text hover:text-white hover:bg-sidebar-hover border-transparent'
                }`}
              >
                <Icon
                  className={`shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} ${
                    isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <span className={`truncate ${isUrdu ? 'urdu-font text-sm' : ''}`}>
                    {item.label}
                  </span>
                )}
                {isActive && !isCollapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Section: Language Switcher, User & Status */}
      <div
        className={`border-t border-sidebar-border shrink-0 space-y-1.5 ${
          isCollapsed ? 'py-3 px-0' : 'p-2'
        }`}
      >
        {/* Admin Management Trigger */}
        {isAdmin && (
          <button
            onClick={onOpenUserManagement}
            title={isCollapsed ? "System Admin" : undefined}
            className={`transition-colors border ${
              isCollapsed
                ? 'w-10 h-10 mx-auto flex items-center justify-center rounded-md text-purple-300 hover:text-white hover:bg-purple-950/40 border-purple-900/40'
                : 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-purple-300 hover:text-white hover:bg-purple-950/40 border-purple-900/40'
            }`}
          >
            <Shield
              className={`text-purple-400 shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'}`}
            />
            {!isCollapsed && <span className="truncate">System Admin</span>}
          </button>
        )}

        {/* Language Switcher */}
        <button
          onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
          title={isCollapsed ? (lang === 'en' ? 'اردو' : 'English') : undefined}
          className={`transition-colors border ${
            isCollapsed
              ? 'w-10 h-10 mx-auto flex items-center justify-center rounded-md text-sidebar-text hover:text-white hover:bg-sidebar-hover border-transparent'
              : 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-sidebar-text hover:text-white hover:bg-sidebar-hover border-transparent'
          }`}
        >
          <Globe
            className={`text-gray-400 shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'}`}
          />
          {!isCollapsed && (
            <span className="truncate">
              {lang === 'en' ? 'اردو (Urdu)' : 'English'}
            </span>
          )}
        </button>

        {/* User Card & Logout */}
        {currentUser &&
          (isCollapsed ? (
            <div className="space-y-1.5 pt-1.5 border-t border-sidebar-border">
              <div
                title={`${currentUser.name || currentUser.username} (${currentUser.role})`}
                className="w-10 h-10 mx-auto rounded-md bg-sidebar-hover flex items-center justify-center text-white border border-sidebar-border shrink-0"
              >
                <User className="w-5 h-5 text-gray-300" />
              </div>
              <button
                onClick={onLogout}
                title="Sign Out"
                className="w-10 h-10 mx-auto flex items-center justify-center rounded-md text-sidebar-text hover:text-red-400 hover:bg-sidebar-hover border border-transparent transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="pt-2 mt-1 border-t border-sidebar-border flex items-center justify-between gap-2 px-2.5 py-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-sidebar-hover flex items-center justify-center text-white border border-sidebar-border shrink-0">
                  <User className="w-3.5 h-3.5 text-gray-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {currentUser.name || currentUser.username}
                  </p>
                  <p className="text-[10px] text-sidebar-text uppercase font-mono tracking-wider">
                    {currentUser.role}
                  </p>
                </div>
              </div>

              <button
                onClick={onLogout}
                title="Sign Out"
                className="p-1 text-sidebar-text hover:text-red-400 hover:bg-sidebar-hover rounded transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ))}

        {/* Bottom System Status */}
        {!isCollapsed && (
          <div className="pt-2 px-2.5 flex items-center justify-between text-[10px] text-gray-400">
            <span className="flex items-center gap-1">
              <Circle className="w-2 h-2 text-emerald-500 fill-emerald-500 animate-pulse" />
              Online
            </span>
            <span className="font-mono">v1.2 ERP</span>
          </div>
        )}
      </div>
    </aside>
  );
}
