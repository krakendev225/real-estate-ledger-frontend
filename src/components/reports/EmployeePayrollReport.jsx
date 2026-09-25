import React from 'react';
import ReportLayout from './ReportLayout';

export default function EmployeePayrollReport({ data, dateRange }) {
  if (!data || !data.employee) {
    return (
      <ReportLayout title="EMPLOYEE PAYROLL REPORT" subtitle="Salary period and disbursement statement">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No employee selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { employee, kpis, payrollHistory = [], upcomingPayroll = [] } = data;

  const metadata = [
    { label: 'Employee', value: `${employee.name} (${employee.role})` },
    { label: 'Payroll Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Disbursement Day', value: `${employee.salaryDueDay || 15} of each month` },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'MONTHLY SALARY', value: kpis.monthlySalary },
    { label: 'PAID', value: kpis.paidAmount, color: 'emerald' },
    { label: 'REMAINING DUE', value: kpis.remainingDue, color: kpis.remainingDue > 0 ? 'red' : 'emerald' }
  ];

  return (
    <ReportLayout title="EMPLOYEE PAYROLL REPORT" subtitle="Salary period and disbursement statement" metadata={metadata} kpis={kpiCards} pageNumber={5}>
      {/* PAYROLL HISTORY */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          PAYROLL HISTORY
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Period</th>
              <th className="py-2 px-2.5">Due Date</th>
              <th className="py-2 px-2.5">Status</th>
              <th className="py-2 px-2.5">Payment Ref.</th>
              <th className="py-2 px-2.5 text-right">Paid</th>
              <th className="py-2 px-2.5 text-right">Remaining</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {payrollHistory.length > 0 ? (
              payrollHistory.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-bold text-slate-900">{row.period}</td>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.dueDate}</td>
                  <td className="py-2 px-2.5 font-semibold">
                    <span className={`px-2 py-0.5 rounded-xs text-[10px] uppercase ${row.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 font-mono text-slate-900">{row.paymentRef}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-emerald-700">Rs. {row.paid.toLocaleString()}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">Rs. {row.remaining.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400 text-xs italic">
                  No payroll history records found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* UPCOMING PAYROLL */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          UPCOMING PAYROLL
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Period</th>
              <th className="py-2 px-2.5">Expected Due Date</th>
              <th className="py-2 px-2.5 text-right">Expected Salary</th>
              <th className="py-2 px-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {upcomingPayroll.length > 0 ? (
              upcomingPayroll.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{row.period}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.expectedDueDate}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold text-slate-900">Rs. {row.expectedSalary.toLocaleString()}</td>
                  <td className="py-2 px-2.5 text-right font-semibold text-amber-700">{row.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-4 text-center text-slate-400 text-xs italic">
                  No upcoming payroll obligations.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ReportLayout>
  );
}
