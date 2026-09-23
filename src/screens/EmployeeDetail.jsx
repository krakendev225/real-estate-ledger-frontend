import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, DollarSign, Plus, User, Phone, Shield, CreditCard, RefreshCw } from 'lucide-react';
import { getEmployee, getEmployeeSalaryPeriods, generateEmployeeSalaryPeriods, listPayments } from '../data/db';

export default function EmployeeDetail({
  employeeId,
  onBack,
  onOpenPayment,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [employee, setEmployee] = useState(null);
  const [salaryPeriods, setSalaryPeriods] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  const fetchEmployeeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const cleanId = (typeof employeeId === 'object' && employeeId !== null) ? (employeeId.id || employeeId.employeeId) : employeeId;
      if (!cleanId) {
        setError('Invalid employee ID');
        setLoading(false);
        return;
      }
      
      const empData = await getEmployee(cleanId);
      setEmployee(empData);

      try {
        const [periodsData, payData] = await Promise.all([
          getEmployeeSalaryPeriods(cleanId, selectedYear),
          listPayments({ employeeId: cleanId })
        ]);
        setSalaryPeriods(periodsData || []);
        setPayments(payData || []);
      } catch (subErr) {
        console.warn('Sub-resource load error for employee:', subErr);
      }
    } catch (err) {
      setError(err.message || 'Failed to load employee details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeData();
    }
  }, [employeeId, selectedYear]);

  const handleGeneratePeriods = async () => {
    setGenerating(true);
    setError(null);
    try {
      const cleanId = (typeof employeeId === 'object' && employeeId !== null) ? (employeeId.id || employeeId.employeeId) : employeeId;
      await generateEmployeeSalaryPeriods(cleanId, selectedYear);
      fetchEmployeeData();
    } catch (err) {
      setError(err.message || 'Failed to generate salary periods');
    } finally {
      setGenerating(false);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading && !employee) {
    return (
      <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
        Loading employee detail...
      </div>
    );
  }

  if (error && !employee) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Employees
        </button>
        <div className="p-8 text-center bg-surface rounded-erp border border-red-200 text-xs text-red-600">
          <p className="font-bold text-sm mb-1">Failed to load employee details</p>
          <p className="text-ink-muted font-mono mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Employees
        </button>
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
          Employee not found.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                {employee.name}
              </h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                employee.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
              }`}>
                {employee.status}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              {employee.designation || 'Staff Member'} {employee.phone ? `• ${employee.phone}` : ''} {employee.cnic ? `• CNIC: ${employee.cnic}` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenPayment && onOpenPayment({ employeeId: employee.id, paymentContext: 'employee_salary' })}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cleared text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Pay Salary</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* Salary Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Monthly Base Salary</p>
          <p className="text-xl font-bold text-ink mt-1">Rs. {Number(employee.monthlySalary || 0).toLocaleString()}</p>
        </div>
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Outstanding Salary Due</p>
          <p className={`text-xl font-bold mt-1 ${Number(employee.totalSalaryDue || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            Rs. {Number(employee.totalSalaryDue || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Payments Released</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">Rs. {Number(employee.totalPaid || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Salary Periods Section */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-erp-border pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-registry" />
            <h2 className="text-sm font-bold text-ink">Salary Periods Schedule ({selectedYear})</h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-2.5 py-1 bg-workspace border border-erp-border rounded-md text-xs text-ink font-semibold"
            >
              {[2024, 2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <button
              onClick={handleGeneratePeriods}
              disabled={generating}
              className="flex items-center gap-1 px-3 py-1 bg-workspace hover:bg-concrete border border-erp-border rounded-md text-xs font-semibold text-ink transition-colors disabled:opacity-50"
              title="Generate full year 12 monthly salary periods"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              <span>{generating ? 'Generating...' : 'Generate 12 Months'}</span>
            </button>
          </div>
        </div>

        {salaryPeriods.length === 0 ? (
          <div className="p-6 text-center text-ink-muted italic text-xs">
            No salary periods generated for {selectedYear} yet. Click "Generate 12 Months" to create monthly periods.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-erp-border bg-workspace text-ink-muted font-bold text-[11px] uppercase">
                  <th className="p-2.5">Month</th>
                  <th className="p-2.5">Due Date</th>
                  <th className="p-2.5 text-right">Base Salary</th>
                  <th className="p-2.5 text-right">Paid Amount</th>
                  <th className="p-2.5 text-right">Salary Due</th>
                  <th className="p-2.5 text-center">Status</th>
                  <th className="p-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border">
                {salaryPeriods.map((period) => {
                  const mName = monthNames[period.periodMonth - 1] || `Month ${period.periodMonth}`;
                  const isPaidOut = Number(period.pendingAmount) <= 0;
                  const isPartial = Number(period.paidAmount) > 0 && Number(period.pendingAmount) > 0;

                  return (
                    <tr key={period.id} className="hover:bg-concrete/50 transition-colors">
                      <td className="p-2.5 font-bold text-ink">
                        {mName} {period.periodYear}
                      </td>
                      <td className="p-2.5 text-ink-muted font-mono">
                        {period.dueDate ? period.dueDate.split('T')[0] : '-'}
                      </td>
                      <td className="p-2.5 text-right font-medium text-ink">
                        Rs. {Number(period.baseSalary || 0).toLocaleString()}
                      </td>
                      <td className="p-2.5 text-right font-medium text-emerald-600">
                        Rs. {Number(period.paidAmount || 0).toLocaleString()}
                      </td>
                      <td className={`p-2.5 text-right font-bold ${Number(period.pendingAmount) > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                        Rs. {Number(period.pendingAmount || 0).toLocaleString()}
                      </td>
                      <td className="p-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isPaidOut
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200'
                            : (isPartial ? 'bg-amber-500/10 text-amber-600 border border-amber-200' : 'bg-red-500/10 text-red-600 border border-red-200')
                        }`}>
                          {isPaidOut ? 'Paid' : (isPartial ? 'Partial' : 'Pending')}
                        </span>
                      </td>
                      <td className="p-2.5 text-center">
                        {!isPaidOut && (
                          <button
                            onClick={() => onOpenPayment && onOpenPayment({
                              employeeId: employee.id,
                              paymentContext: 'employee_salary',
                              amount: period.pendingAmount
                            })}
                            className="px-2.5 py-1 bg-cleared text-white text-[11px] font-bold rounded hover:bg-emerald-700 transition-colors"
                          >
                            Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-3">
        <div className="flex items-center gap-2 border-b border-erp-border pb-3">
          <CreditCard className="w-4 h-4 text-registry" />
          <h2 className="text-sm font-bold text-ink">Salary Payment Disbursements ({payments.length})</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-4 text-center text-ink-muted italic text-xs">
            No payments recorded yet for this employee.
          </div>
        ) : (
          <div className="divide-y divide-erp-border">
            {payments.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-ink">Payment #{p.id.slice(0, 8)}</p>
                  <p className="text-[11px] text-ink-muted font-mono">
                    Date: {p.date} • Method: <span className="uppercase font-semibold">{p.paymentMethod}</span> {p.bankName ? `(${p.bankName})` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600 text-sm">Rs. {Number(p.amount).toLocaleString()}</p>
                  {p.remarks && <p className="text-[11px] text-ink-light">{p.remarks}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
