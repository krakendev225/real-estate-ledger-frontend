import React, { useState, useEffect } from 'react';
import { Search, Plus, Truck, ArrowLeft, Landmark, DollarSign, Calendar, FileText, Check, AlertCircle, X, Trash2 } from 'lucide-react';
import {
  listSupplyProjects,
  getSupplyProject,
  createSupplyProject,
  addSupplyItem,
  deleteSupplyItem,
  recordSupplyReceipt,
  listBanks
} from '../data/db';

export default function ServicesSupplyView({
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Selected Project Detail State
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [activeProject, setActiveProject] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSubTab, setDetailSubTab] = useState('items'); // 'items' | 'receipts'

  // Modals
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [projName, setProjName] = useState('');
  const [projCode, setProjCode] = useState('');
  const [projLocation, setProjLocation] = useState('');
  const [projStartDate, setProjStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [projDesc, setProjDesc] = useState('');

  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [itemMode, setItemMode] = useState('lumpsum'); // 'lumpsum' | 'rate'
  const [itemDate, setItemDate] = useState(new Date().toISOString().split('T')[0]);
  const [itemDesc, setItemDesc] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemUnit, setItemUnit] = useState('');
  const [itemRate, setItemRate] = useState('');
  const [itemAmount, setItemAmount] = useState('');
  const [itemRemarks, setItemRemarks] = useState('');

  const [isRecordReceiptModalOpen, setIsRecordReceiptModalOpen] = useState(false);
  const [receiptDate, setReceiptDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptAmount, setReceiptAmount] = useState('');
  const [receiptMethod, setReceiptMethod] = useState('bank'); // 'cash' | 'bank' | 'cheque'
  const [receiptBankId, setReceiptBankId] = useState('');
  const [receiptRef, setReceiptRef] = useState('');
  const [receiptRemarks, setReceiptRemarks] = useState('');

  const [banksList, setBanksList] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listSupplyProjects();
      setProjects(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load supply projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    listBanks().then(b => setBanksList(b || [])).catch(() => {});
  }, []);

  const handleOpenDetail = async (id) => {
    setSelectedProjectId(id);
    setDetailLoading(true);
    try {
      const p = await getSupplyProject(id);
      setActiveProject(p);
    } catch (err) {
      alert(err.message || 'Failed to load project details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projName.trim()) {
      alert('Please enter a project name.');
      return;
    }
    setSubmitting(true);
    try {
      await createSupplyProject({
        name: projName.trim(),
        code: projCode.trim(),
        location: projLocation.trim(),
        startDate: projStartDate,
        description: projDesc.trim()
      });
      setIsNewProjectModalOpen(false);
      setProjName('');
      setProjCode('');
      setProjLocation('');
      setProjDesc('');
      fetchProjects();
    } catch (err) {
      alert(err.message || 'Failed to create supply project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!itemDesc.trim()) {
      alert('Please enter item description.');
      return;
    }

    let finalAmt = Number(itemAmount);
    if (itemMode === 'rate') {
      const q = Number(itemQty);
      const r = Number(itemRate);
      if (!q || q <= 0 || !r || r <= 0) {
        alert('Please enter valid quantity and unit rate greater than zero.');
        return;
      }
      finalAmt = q * r;
    } else {
      if (!finalAmt || finalAmt <= 0) {
        alert('Please enter a valid lump-sum amount greater than zero.');
        return;
      }
    }

    setSubmitting(true);
    try {
      await addSupplyItem(selectedProjectId, {
        date: itemDate,
        description: itemDesc.trim(),
        quantity: itemMode === 'rate' ? itemQty : null,
        unit: itemMode === 'rate' ? itemUnit.trim() : null,
        unitRate: itemMode === 'rate' ? itemRate : null,
        amount: finalAmt,
        remarks: itemRemarks.trim()
      });
      setIsAddItemModalOpen(false);
      setItemDesc('');
      setItemQty('');
      setItemUnit('');
      setItemRate('');
      setItemAmount('');
      setItemRemarks('');

      const updated = await getSupplyProject(selectedProjectId);
      setActiveProject(updated);
      fetchProjects();
    } catch (err) {
      alert(err.message || 'Failed to add supply item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this billing item?')) return;
    try {
      await deleteSupplyItem(selectedProjectId, itemId);
      const updated = await getSupplyProject(selectedProjectId);
      setActiveProject(updated);
      fetchProjects();
    } catch (err) {
      alert(err.message || 'Failed to delete item');
    }
  };

  const handleRecordReceipt = async (e) => {
    e.preventDefault();
    const amt = Number(receiptAmount);
    if (!amt || amt <= 0) {
      alert('Please enter a valid receipt amount greater than zero.');
      return;
    }
    if (receiptMethod === 'bank' && !receiptBankId) {
      alert('Please explicitly select a valid bank account.');
      return;
    }

    setSubmitting(true);
    try {
      await recordSupplyReceipt({
        supplyProjectId: selectedProjectId,
        amount: amt,
        paymentMethod: receiptMethod,
        bankAccountId: (receiptMethod === 'bank' || (receiptMethod === 'cheque' && receiptBankId)) ? receiptBankId : null,
        date: receiptDate,
        referenceNo: receiptRef.trim(),
        remarks: receiptRemarks.trim()
      });
      setIsRecordReceiptModalOpen(false);
      setReceiptAmount('');
      setReceiptRef('');
      setReceiptRemarks('');

      const updated = await getSupplyProject(selectedProjectId);
      setActiveProject(updated);
      fetchProjects();
    } catch (err) {
      alert(err.message || 'Failed to record supply receipt');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (p.name || '').toLowerCase().includes(q) || (p.code || '').toLowerCase().includes(q) || (p.location || '').toLowerCase().includes(q);
  });

  const fmt = (n) => `Rs. ${Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      {/* Primary Register View */}
      {!selectedProjectId ? (
        <>
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
            <div>
              <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
                {isUrdu ? "سروسز اینڈ سپلائی پروجیکٹس" : "Services & Supply Projects"}
              </h1>
              <p className="text-xs text-ink-muted mt-0.5">
                {isUrdu ? "فراہم کردہ سروسز اور سپلائی سے آمدنی اور وصولیوں کا ریکاڈ" : "Commercial billing items provided by the business & payment receipts collection"}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {isAdmin && (
                <button
                  onClick={() => setIsNewProjectModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isUrdu ? "+ نیا سپلائی پروجیکٹ" : "+ Add Supply Project"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isUrdu ? "پروجیکٹ تلاش کریں..." : "Search supply projects by name, code, location..."}
                className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
              />
            </div>

            <div className="flex items-center gap-1 bg-surface border border-erp-border rounded-md p-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 text-xs font-semibold rounded ${
                  statusFilter === 'all' ? 'bg-registry text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                All ({projects.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1 text-xs font-semibold rounded ${
                  statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Active ({projects.filter(p => p.status === 'active').length})
              </button>
              <button
                onClick={() => setStatusFilter('completed')}
                className={`px-3 py-1 text-xs font-semibold rounded ${
                  statusFilter === 'completed' ? 'bg-blue-600 text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Completed ({projects.filter(p => p.status === 'completed').length})
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
              {error}
            </div>
          )}

          {/* Projects Table */}
          {loading ? (
            <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
              Loading supply projects...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border italic text-xs">
              No supply projects found.
            </div>
          ) : (
            <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-erp-border bg-workspace text-ink font-bold uppercase text-[10px]">
                    <th className="py-3 px-4">Project Name</th>
                    <th className="py-3 px-4">Code / Location</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Total Billed</th>
                    <th className="py-3 px-4 text-right text-emerald-700">Received Amount</th>
                    <th className="py-3 px-4 text-right text-amber-700">Pending Receipt</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-erp-border/60">
                  {filteredProjects.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => handleOpenDetail(p.id)}
                      className="hover:bg-concrete/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-registry shrink-0" />
                          <div>
                            <p className="font-bold text-ink">{p.name}</p>
                            {p.startDate && <p className="text-[10px] text-ink-muted">Started: {p.startDate}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-ink-muted">
                        <p className="font-bold text-ink">{p.code}</p>
                        <p className="text-[10px]">{p.location || '—'}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          p.status === 'active' ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-200' : (
                            p.status === 'completed' ? 'bg-blue-500/10 text-blue-700 border border-blue-200' : 'bg-gray-500/10 text-gray-600 border border-gray-200'
                          )
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-ink">
                        Rs. {Number(p.totalBilled).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                        Rs. {Number(p.totalReceived).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-amber-600">
                        Rs. {Number(p.pendingReceipt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-registry font-bold hover:underline">View &rarr;</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* PROJECT DETAIL VIEW */
        <div className="space-y-6">
          {detailLoading || !activeProject ? (
            <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
              Loading project detail...
            </div>
          ) : (
            <>
              {/* Header & Back */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedProjectId(null)}
                    className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-concrete transition-colors"
                    title="Back to Register"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-ink">
                        {activeProject.name}
                      </h1>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-registry/10 text-registry font-mono">
                        {activeProject.code}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Location: {activeProject.location || 'N/A'} | Started: {activeProject.startDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => setIsAddItemModalOpen(true)}
                        className="px-3 py-1.5 bg-registry text-white rounded text-xs font-bold hover:bg-registry-hover transition-colors shadow-xs"
                      >
                        + Add Billing Item
                      </button>
                      <button
                        onClick={() => setIsRecordReceiptModalOpen(true)}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs"
                      >
                        + Record Receipt
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-surface rounded-erp border border-erp-border shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-ink-muted block">Total Commercial Billed</span>
                  <span className="text-xl font-bold text-ink font-mono mt-1 block">
                    Rs. {Number(activeProject.totalBilled).toLocaleString()}
                  </span>
                </div>
                <div className="p-4 bg-emerald-50/50 rounded-erp border border-emerald-200 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Total Receipts Collected</span>
                  <span className="text-xl font-bold text-emerald-700 font-mono mt-1 block">
                    Rs. {Number(activeProject.totalReceived).toLocaleString()}
                  </span>
                </div>
                <div className="p-4 bg-amber-50/50 rounded-erp border border-amber-200 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">Pending Receipt Receivable</span>
                  <span className="text-xl font-bold text-amber-800 font-mono mt-1 block">
                    Rs. {Number(activeProject.pendingReceipt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="flex items-center gap-2 border-b border-erp-border">
                <button
                  onClick={() => setDetailSubTab('items')}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                    detailSubTab === 'items' ? 'border-registry text-registry' : 'border-transparent text-ink-muted hover:text-ink'
                  }`}
                >
                  Billing / Items Ledger ({activeProject.items.length})
                </button>
                <button
                  onClick={() => setDetailSubTab('receipts')}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                    detailSubTab === 'receipts' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-ink-muted hover:text-ink'
                  }`}
                >
                  Receipts History ({activeProject.receipts.length})
                </button>
              </div>

              {/* Sub-tab Content: Items */}
              {detailSubTab === 'items' && (
                <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
                  {activeProject.items.length === 0 ? (
                    <div className="p-8 text-center text-ink-muted italic text-xs">
                      No billing items recorded for this project yet.
                    </div>
                  ) : (
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-erp-border bg-workspace text-ink font-bold uppercase text-[10px]">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Item / Service Description</th>
                          <th className="py-3 px-4 text-right">Qty</th>
                          <th className="py-3 px-4 text-right">Unit Rate</th>
                          <th className="py-3 px-4 text-right">Total Amount</th>
                          <th className="py-3 px-4">Remarks</th>
                          {isAdmin && <th className="py-3 px-4 text-center">Action</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-erp-border/60">
                        {activeProject.items.map(item => (
                          <tr key={item.id} className="hover:bg-concrete/50">
                            <td className="py-2.5 px-4 font-mono text-ink-muted">{item.date}</td>
                            <td className="py-2.5 px-4 font-semibold text-ink">{item.description}</td>
                            <td className="py-2.5 px-4 text-right font-mono">
                              {item.quantity ? `${item.quantity} ${item.unit || ''}` : '—'}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono">
                              {item.unitRate ? `Rs. ${Number(item.unitRate).toLocaleString()}` : '—'}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-ink">
                              Rs. {Number(item.amount).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4 text-ink-muted">{item.remarks || '—'}</td>
                            {isAdmin && (
                              <td className="py-2.5 px-4 text-center">
                                <button
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-1 text-ink-muted hover:text-red-600 rounded"
                                  title="Delete Item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Sub-tab Content: Receipts */}
              {detailSubTab === 'receipts' && (
                <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
                  {activeProject.receipts.length === 0 ? (
                    <div className="p-8 text-center text-ink-muted italic text-xs">
                      No payment receipts recorded for this project yet.
                    </div>
                  ) : (
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-erp-border bg-workspace text-ink font-bold uppercase text-[10px]">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Payment Method</th>
                          <th className="py-3 px-4">Bank / Cash</th>
                          <th className="py-3 px-4">Reference No</th>
                          <th className="py-3 px-4 text-right text-emerald-700">Amount Received</th>
                          <th className="py-3 px-4">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-erp-border/60">
                        {activeProject.receipts.map(r => (
                          <tr key={r.id} className="hover:bg-concrete/50">
                            <td className="py-2.5 px-4 font-mono text-ink-muted">{r.date}</td>
                            <td className="py-2.5 px-4 uppercase font-bold text-ink">{r.paymentMethod}</td>
                            <td className="py-2.5 px-4 text-ink font-semibold">{r.bankName}</td>
                            <td className="py-2.5 px-4 font-mono text-ink-muted">{r.referenceNo || '—'}</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600">
                              Rs. {Number(r.amount).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4 text-ink-muted">{r.remarks || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MODAL 1: ADD NEW SUPPLY PROJECT */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-erp border border-erp-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-erp-border pb-3">
              <h3 className="text-base font-bold text-ink">Create Services & Supply Project</h3>
              <button onClick={() => setIsNewProjectModalOpen(false)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g. Al-Madina Commercial Supply"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Project Code</label>
                  <input
                    type="text"
                    value={projCode}
                    onChange={(e) => setProjCode(e.target.value)}
                    placeholder="e.g. SP-2026"
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={projStartDate}
                    onChange={(e) => setProjStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Location / Site Address</label>
                <input
                  type="text"
                  value={projLocation}
                  onChange={(e) => setProjLocation(e.target.value)}
                  placeholder="e.g. Plot # 45, Sector F-8, Islamabad"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Details of services/materials supplied..."
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-erp-border">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="px-4 py-2 bg-surface border border-erp-border text-ink text-xs font-bold rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-registry hover:bg-registry-hover text-white text-xs font-bold rounded"
                >
                  {submitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD BILLING ITEM */}
      {isAddItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-lg rounded-erp border border-erp-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-erp-border pb-3">
              <h3 className="text-base font-bold text-ink">Add Billing Item / Service</h3>
              <button onClick={() => setIsAddItemModalOpen(false)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 bg-workspace p-1 rounded border border-erp-border">
              <button
                type="button"
                onClick={() => setItemMode('lumpsum')}
                className={`flex-1 py-1.5 text-xs font-bold rounded ${
                  itemMode === 'lumpsum' ? 'bg-registry text-white' : 'text-ink-muted'
                }`}
              >
                Lump-Sum Service Amount
              </button>
              <button
                type="button"
                onClick={() => setItemMode('rate')}
                className={`flex-1 py-1.5 text-xs font-bold rounded ${
                  itemMode === 'rate' ? 'bg-registry text-white' : 'text-ink-muted'
                }`}
              >
                Quantity × Unit Rate
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Item / Service Description *</label>
                <input
                  type="text"
                  required
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="e.g. 100 Bags Cement or Excavation Service"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                />
              </div>

              {itemMode === 'rate' ? (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Quantity *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={itemQty}
                      onChange={(e) => setItemQty(e.target.value)}
                      placeholder="100"
                      className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Unit</label>
                    <input
                      type="text"
                      value={itemUnit}
                      onChange={(e) => setItemUnit(e.target.value)}
                      placeholder="Bags, Tons, Hrs"
                      className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Unit Rate (PKR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={itemRate}
                      onChange={(e) => setItemRate(e.target.value)}
                      placeholder="1500"
                      className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Total Amount (PKR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={itemAmount}
                    onChange={(e) => setItemAmount(e.target.value)}
                    placeholder="e.g. 150000"
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                  />
                </div>
              )}

              {itemMode === 'rate' && itemQty && itemRate && (
                <div className="p-2.5 bg-workspace rounded border border-erp-border text-xs flex justify-between font-mono font-bold">
                  <span>Computed Total Amount:</span>
                  <span className="text-registry">Rs. {(Number(itemQty) * Number(itemRate)).toLocaleString()}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={itemDate}
                    onChange={(e) => setItemDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Remarks</label>
                  <input
                    type="text"
                    value={itemRemarks}
                    onChange={(e) => setItemRemarks(e.target.value)}
                    placeholder="Optional notes..."
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-erp-border">
                <button
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="px-4 py-2 bg-surface border border-erp-border text-ink text-xs font-bold rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-registry hover:bg-registry-hover text-white text-xs font-bold rounded"
                >
                  {submitting ? 'Adding...' : 'Add Billing Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RECORD SUPPLY RECEIPT */}
      {isRecordReceiptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-erp border border-erp-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-erp-border pb-3">
              <h3 className="text-base font-bold text-ink">Record Payment Receipt</h3>
              <button onClick={() => setIsRecordReceiptModalOpen(false)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900 font-semibold flex justify-between">
              <span>Pending Receivable:</span>
              <span className="font-mono font-bold">Rs. {Number(activeProject?.pendingReceipt || 0).toLocaleString()}</span>
            </div>

            <form onSubmit={handleRecordReceipt} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Receipt Amount (PKR) *</label>
                <input
                  type="number"
                  step="0.01"
                  max={activeProject?.pendingReceipt}
                  required
                  value={receiptAmount}
                  onChange={(e) => setReceiptAmount(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Payment Method *</label>
                <select
                  value={receiptMethod}
                  onChange={(e) => setReceiptMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                >
                  <option value="bank">Bank Deposit / Transfer</option>
                  <option value="cash">Cash Collection</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>

              {(receiptMethod === 'bank' || receiptMethod === 'cheque') && (
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Select Bank Account *</label>
                  <select
                    required
                    value={receiptBankId}
                    onChange={(e) => setReceiptBankId(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-bold text-ink"
                  >
                    <option value="">-- Choose Target Bank Account --</option>
                    {banksList.filter(b => b.status === 'active').map(b => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - {b.accountTitle} ({b.accountNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={receiptDate}
                    onChange={(e) => setReceiptDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Reference No / Slip #</label>
                  <input
                    type="text"
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    placeholder="e.g. REC-8821"
                    className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Remarks / Notes</label>
                <input
                  type="text"
                  value={receiptRemarks}
                  onChange={(e) => setReceiptRemarks(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs font-semibold text-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-erp-border">
                <button
                  type="button"
                  onClick={() => setIsRecordReceiptModalOpen(false)}
                  className="px-4 py-2 bg-surface border border-erp-border text-ink text-xs font-bold rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded"
                >
                  {submitting ? 'Recording...' : 'Record Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
