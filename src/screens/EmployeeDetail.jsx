import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, DollarSign, Plus, User, Phone, Shield, CreditCard, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { getEmployee, listPayments } from '../data/db';

export default function EmployeeDetail({
  employeeId,
  onBack,
  onOpenPayment,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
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
  }, [employeeId]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading && !employee) {
    return (
      <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
        Loading employee payroll details...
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

  const currentPayroll = employee.currentPayroll || {};
  const payrollHistory = employee.payrollHistory || [];
  const futurePayroll = employee.futurePayroll || [];
  const paymentHistory = employee.paymentHistory || [];

  const isCurrentPaid = currentPayroll.status === 'paid';
  const isCurrentPartial = currentPayroll.status === 'partial';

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
              {employee.role || employee.designation || 'Staff Member'} • Monthly Salary Disbursement Day: <strong className="text-ink">{employee.salaryDueDay || 15}th</strong> of every month
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenPayment && onOpenPayment({
            employeeId: employee.id,
            paymentContext: 'employee_salary',
            amount: currentPayroll.remainingDue || employee.monthlySalary
          })}
          className="flex items-center gap-1.5 px-4 py-2 bg-cleared text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Pay Salary</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* SECTION A: Employee Information Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Monthly Base Salary</p>
          <p className="text-xl font-bold text-ink mt-1">Rs. {Number(employee.monthlySalary || 0).toLocaleString()}</p>
        </div>
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Salary Disbursement Day</p>
          <p className="text-xl font-bold text-registry mt-1">{employee.salaryDueDay || 15}th <span className="text-xs font-normal text-ink-muted">of month</span></p>
        </div>
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Outstanding Due</p>
          <p className={`text-xl font-bold mt-1 ${Number(employee.totalSalaryDue || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            Rs. {Number(employee.totalSalaryDue || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Released Payments</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">Rs. {Number(employee.totalPaid || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* SECTION B: Current Payroll Status */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-4">
        <div className="flex items-center justify-between border-b border-erp-border pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-registry" />
            <h2 className="text-sm font-bold text-ink">Current Applicable Month Payroll</h2>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            isCurrentPaid
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200'
              : (isCurrentPartial ? 'bg-amber-500/10 text-amber-600 border border-amber-200' : (currentPayroll.status === 'upcoming' ? 'bg-blue-500/10 text-blue-600 border border-blue-200' : 'bg-red-500/10 text-red-600 border border-red-200'))
          }`}>
            {currentPayroll.status ? currentPayroll.status.toUpperCase() : 'PENDING'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-workspace p-4 rounded-md border border-erp-border text-xs">
          <div>
            <span className="text-[10px] text-ink-muted font-bold uppercase block">Period Month</span>
            <span className="font-bold text-ink text-sm">{monthNames[(currentPayroll.periodMonth || new Date().getMonth() + 1) - 1]} {currentPayroll.periodYear || new Date().getFullYear()}</span>
          </div>
          <div>
            <span className="text-[10px] text-ink-muted font-bold uppercase block">Disbursement Due Date</span>
            <span className="font-mono text-ink text-sm font-semibold">{currentPayroll.dueDate || '-'}</span>
          </div>
          <div>
            <span className="text-[10px] text-ink-muted font-bold uppercase block">Salary Amount</span>
            <span className="font-bold text-ink text-sm">Rs. {Number(currentPayroll.salaryAmount || employee.monthlySalary || 0).toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] text-ink-muted font-bold uppercase block">Remaining Due</span>
            <span className={`font-bold text-sm ${Number(currentPayroll.remainingDue) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              Rs. {Number(currentPayroll.remainingDue || 0).toLocaleString()}
            </span>
          </div>
        </div>

        {!isCurrentPaid && (
          <div className="flex justify-end pt-2">
            <button
              onClick={() => onOpenPayment && onOpenPayment({
                employeeId: employee.id,
                paymentContext: 'employee_salary',
                amount: currentPayroll.remainingDue
              })}
              className="px-4 py-2 bg-cleared text-white text-xs font-bold rounded-md hover:bg-emerald-700 transition-colors shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Pay Current Salary (Rs. {Number(currentPayroll.remainingDue || 0).toLocaleString()})
            </button>
          </div>
        )}
      </div>

      {/* SECTION C: Payroll History */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-4">
        <div className="flex items-center gap-2 border-b border-erp-border pb-3">
          <Clock className="w-4 h-4 text-registry" />
          <h2 className="text-sm font-bold text-ink">Previous Salary Periods ({payrollHistory.length})</h2>
        </div>

        {payrollHistory.length === 0 ? (
          <div className="p-4 text-center text-ink-muted italic text-xs">
            No previous salary periods recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-erp-border bg-workspace text-ink-muted font-bold text-[11px] uppercase">
                  <th className="p-2.5">Period</th>
                  <th className="p-2.5">Due Date</th>
                  <th className="p-2.5 text-right">Base Salary</th>
                  <th className="p-2.5 text-right">Paid Amount</th>
                  <th className="p-2.5 text-right">Remaining Due</th>
                  <th className="p-2.5 text-center">Status</th>
                  <th className="p-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border">
                {payrollHistory.map((period) => {
                  const mName = monthNames[period.periodMonth - 1] || `Month ${period.periodMonth}`;
                  const isPaidOut = Number(period.remainingDue) <= 0;
                  const isPartial = Number(period.paidAmount) > 0 && Number(period.remainingDue) > 0;

                  return (
                    <tr key={period.id} className="hover:bg-concrete/50 transition-colors">
                      <td className="p-2.5 font-bold text-ink">
                        {mName} {period.periodYear}
                      </td>
                      <td className="p-2.5 text-ink-muted font-mono">
                        {period.dueDate ? period.dueDate.split('T')[0] : '-'}
                      </td>
                      <td className="p-2.5 text-right font-medium text-ink">
                        Rs. {Number(period.salaryAmount || 0).toLocaleString()}
                      </td>
                      <td className="p-2.5 text-right font-medium text-emerald-600">
                        Rs. {Number(period.paidAmount || 0).toLocaleString()}
                      </td>
                      <td className={`p-2.5 text-right font-bold ${Number(period.remainingDue) > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                        Rs. {Number(period.remainingDue || 0).toLocaleString()}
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
                              amount: period.remainingDue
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

      {/* SECTION D: Future Payroll (Calculated Obligations) */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-4">
        <div className="flex items-center justify-between border-b border-erp-border pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-ink">Upcoming Expected Future Payroll (Calculated Obligations)</h2>
          </div>
          <span className="text-[11px] text-ink-muted italic">Non-transactional expected obligations</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {futurePayroll.map((fp, idx) => (
            <div key={idx} className="bg-workspace p-3.5 rounded-md border border-erp-border flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-ink">{monthNames[fp.periodMonth - 1]} {fp.periodYear}</p>
                <p className="text-[11px] text-ink-muted font-mono mt-0.5">Due: {fp.dueDate}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-ink">Rs. {Number(fp.salaryAmount).toLocaleString()}</p>
                <span className="inline-block mt-0.5 px-2 py-0.5 bg-blue-500/10 text-blue-600 border border-blue-200 rounded text-[9px] font-bold">
                  EXPECTED
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actual Salary Payment Disbursements */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-3">
        <div className="flex items-center gap-2 border-b border-erp-border pb-3">
          <CreditCard className="w-4 h-4 text-registry" />
          <h2 className="text-sm font-bold text-ink">Salary Payment Disbursements Released ({paymentHistory.length})</h2>
        </div>

        {paymentHistory.length === 0 ? (
          <div className="p-4 text-center text-ink-muted italic text-xs">
            No salary payments recorded yet for this employee.
          </div>
        ) : (
          <div className="divide-y divide-erp-border">
            {paymentHistory.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-ink">Payment #{p.id.slice(0, 8)}</p>
                  <p className="text-[11px] text-ink-muted font-mono">
                    Date: {p.date} • Method: <span className="uppercase font-semibold">{p.paymentMethod}</span> {p.referenceNo ? `• Ref: ${p.referenceNo}` : ''}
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
