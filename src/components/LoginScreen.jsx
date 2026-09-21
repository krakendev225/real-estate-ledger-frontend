import React, { useState } from 'react';
import { Building2, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { loginUser } from '../data/db';

export default function LoginScreen({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginUser(username.trim(), password);
      if (data && data.user) {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen bg-workspace flex items-center justify-center p-4 font-sans">
      <div className="bg-surface rounded-erp border border-erp-border shadow-2xl w-full max-w-md overflow-hidden">
        {/* Top Header Banner */}
        <div className="bg-sidebar p-6 text-white text-center relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
            <Building2 className="w-48 h-48" />
          </div>
          <div className="w-12 h-12 bg-registry rounded-md flex items-center justify-center mx-auto mb-3 border border-registry-border shadow-sm">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-wider text-white uppercase">Real Estate Site Ledger</h1>
          <p className="text-xs text-sidebar-text mt-1 urdu-font text-sm">الرحمٰن ریئل اسٹیٹ اینڈ بلڈرز</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/40 text-[10px] font-bold tracking-wider uppercase border border-white/10">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Commercial ERP Access</span>
          </div>
        </div>

        {/* Login Form */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-baqaya text-xs rounded-md font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-light">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-erp-border rounded-md bg-surface text-ink focus:outline-none focus:border-registry shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-light">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-erp-border rounded-md bg-surface text-ink focus:outline-none focus:border-registry shadow-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-registry text-white font-bold text-xs rounded-md shadow-xs hover:bg-registry-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Login Toggles for Testing */}
          <div className="pt-4 border-t border-erp-border">
            <span className="text-[10px] font-semibold text-ink-muted uppercase tracking-wider block mb-2 text-center">
              Quick Bootstrap Logins (Demo / Test)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('admin', 'admin123')}
                className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-md text-left transition-colors"
              >
                <div className="text-[11px] font-bold">Admin Login</div>
                <div className="text-[9px] text-purple-600 font-mono">admin / admin123</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('boss', 'boss123')}
                className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-md text-left transition-colors"
              >
                <div className="text-[11px] font-bold">Manager / Boss Login</div>
                <div className="text-[9px] text-blue-600 font-mono">boss / boss123</div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-workspace border-t border-erp-border text-center text-[10px] text-ink-muted">
          Real Estate &amp; Site Expense Management System &bull; Commercial ERP Engine
        </div>
      </div>
    </div>
  );
}
