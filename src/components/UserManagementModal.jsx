import React, { useState, useEffect } from 'react';
import { X, UserPlus, Shield, UserCheck, UserX, Key, Activity } from 'lucide-react';
import { listUsers, createUser, updateUser, getAuditLogs } from '../data/db';

export default function UserManagementModal({ isOpen, onClose, showToast }) {
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'audit'
  const [usersList, setUsersList] = useState([]);
  const [auditLogsList, setAuditLogsList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('manager'); // 'admin' | 'manager'
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const data = await listUsers();
        setUsersList(data);
      } else {
        const logs = await getAuditLogs();
        setAuditLogsList(logs);
      }
    } catch (err) {
      console.error('Failed to load user management data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !username.trim() || !password || !role) {
      setFormError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await createUser({
        name: name.trim(),
        username: username.trim(),
        password,
        role
      });
      showToast && showToast(`User '${username}' created successfully as ${role.toUpperCase()}`);
      setName('');
      setUsername('');
      setPassword('');
      setRole('manager');
      loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleUserStatus = async (user) => {
    try {
      await updateUser(user.id, { active: !user.active });
      showToast && showToast(`User '${user.username}' ${user.active ? 'deactivated' : 'activated'}`);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to update user status');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs no-print">
      <div className="bg-surface rounded-md border border-[#CBD0D3] shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-concrete/70 border-b border-[#CBD0D3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-registry" />
            <h2 className="text-lg font-bold text-ink tracking-tight">System Administration &amp; Security</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-ink-light hover:text-ink rounded hover:bg-concrete transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 border-b border-[#D7D9D3] bg-[#FAFBF9] flex gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-2 flex items-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'users' ? 'border-registry text-registry' : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>User Accounts &amp; Roles</span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-2 flex items-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'audit' ? 'border-registry text-registry' : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Audit Trail &amp; System Logs</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeTab === 'users' ? (
            <>
              {/* Create User Form */}
              <div className="bg-concrete/40 p-4 rounded border border-[#CBD0D3] space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-registry" />
                  <span>Create Production Account</span>
                </h3>

                {formError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded font-medium">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-ink mb-1">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Executive Manager"
                      className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-ink bg-surface focus:outline-none focus:border-registry"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink mb-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. manager_boss"
                      className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-ink bg-surface focus:outline-none focus:border-registry"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink mb-1">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 chars"
                      className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-ink bg-surface focus:outline-none focus:border-registry"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink mb-1">System Role</label>
                    <div className="flex items-center gap-2">
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-[#CBD0D3] rounded text-ink bg-surface focus:outline-none focus:border-registry font-bold"
                      >
                        <option value="manager">Manager (Read-Only Boss)</option>
                        <option value="admin">Admin (Full Control)</option>
                      </select>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-3 py-1.5 bg-registry text-white font-bold rounded hover:bg-registry-hover transition-colors shrink-0 disabled:opacity-50"
                      >
                        {submitting ? 'Creating...' : '+ Create'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Users Table */}
              <div className="bg-surface rounded border border-[#CBD0D3] overflow-hidden">
                <div className="px-4 py-2 bg-concrete/60 border-b border-[#CBD0D3] text-xs font-bold text-ink">
                  SYSTEM USERS &amp; PERMISSION ROLES
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FAFBF9] border-b border-[#D7D9D3] font-bold uppercase text-[10px] tracking-wider text-ink-muted">
                        <th className="py-2.5 px-4">User</th>
                        <th className="py-2.5 px-4">Username</th>
                        <th className="py-2.5 px-4">Role</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                        <th className="py-2.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECE6]">
                      {usersList.map((u) => (
                        <tr key={u.id} className="hover:bg-concrete/30">
                          <td className="py-2.5 px-4 font-bold text-ink">{u.name}</td>
                          <td className="py-2.5 px-4 font-mono text-ink-light">{u.username}</td>
                          <td className="py-2.5 px-4">
                            {u.role === 'admin' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                <Shield className="w-3 h-3" /> Admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                👔 Manager (Read-Only)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            {u.active ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-300">
                                Deactivated
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className={`px-2 py-1 text-[10px] font-bold rounded border transition-colors ${
                                u.active
                                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {u.active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* Audit Logs View */
            <div className="bg-surface rounded border border-[#CBD0D3] overflow-hidden">
              <div className="px-4 py-2 bg-concrete/60 border-b border-[#CBD0D3] text-xs font-bold text-ink">
                SYSTEM AUDIT TRAIL (LAST 100 MUTATIONS)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="bg-[#FAFBF9] border-b border-[#D7D9D3] font-bold uppercase text-[10px] tracking-wider text-ink-muted">
                      <th className="py-2.5 px-4">Timestamp</th>
                      <th className="py-2.5 px-4">User</th>
                      <th className="py-2.5 px-4">Action</th>
                      <th className="py-2.5 px-4">Entity</th>
                      <th className="py-2.5 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAECE6]">
                    {auditLogsList.map((log) => (
                      <tr key={log.id} className="hover:bg-concrete/30 text-[11px]">
                        <td className="py-2 px-4 whitespace-nowrap text-ink-muted">
                          {log.createdAt ? new Date(log.createdAt).toLocaleString('en-PK') : '—'}
                        </td>
                        <td className="py-2 px-4 font-bold text-ink">
                          {log.username} <span className="text-[10px] text-ink-light">({log.userRole})</span>
                        </td>
                        <td className="py-2 px-4 font-bold text-registry">{log.action}</td>
                        <td className="py-2 px-4 text-ink-light">{log.entity} {log.entityId ? `#${log.entityId.slice(-6)}` : ''}</td>
                        <td className="py-2 px-4 text-ink max-w-xs truncate">
                          {log.detailsJson || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-concrete/60 border-t border-[#CBD0D3] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-ink bg-surface border border-[#CBD0D3] rounded hover:bg-concrete transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
