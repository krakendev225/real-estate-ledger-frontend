import React, { useState, useEffect } from 'react';
import { Search, Plus, UserCheck, Phone, DollarSign, Calendar, ChevronRight, Eye, Edit, Power } from 'lucide-react';
import { listEmployees, deactivateEmployee, updateEmployee } from '../data/db';

export default function EmployeesView({
  onSelectEmployee,
  onOpenNewEmployee,
  onEditEmployee,
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listEmployees();
      setEmployees(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleToggleStatus = async (emp, e) => {
    e.stopPropagation();
    try {
      if (emp.status === 'active') {
        await deactivateEmployee(emp.id);
      } else {
        await updateEmployee(emp.id, { status: 'active' });
      }
      fetchEmployees();
    } catch (err) {
      alert(err.message || 'Failed to change employee status');
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    if (statusFilter !== 'all' && emp.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchName = (emp.name || '').toLowerCase().includes(q);
    const matchDesignation = (emp.designation || '').toLowerCase().includes(q);
    const matchCnic = (emp.cnic || '').toLowerCase().includes(q);
    const matchPhone = (emp.phone || '').toLowerCase().includes(q);
    return matchName || matchDesignation || matchCnic || matchPhone;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "ملازمین کے اکاؤنٹس" : "Employees & Payroll"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "ملازمین، ماہانہ تنخواہیں اور ادائیگیوں کی تفصیلات" : "Staff directory, monthly base salaries, salary period tracking & payments"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser?.role === 'admin' && (
            <button
              onClick={onOpenNewEmployee}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? "+ نیا ملازم" : "+ Add Employee"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? "نام، عہدہ، یا شناختی کارڈ تلاش کریں..." : "Search by name, designation, CNIC..."}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-surface border border-erp-border rounded-md p-1">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'all' ? 'bg-registry text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            All ({employees.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Active ({employees.filter(e => e.status === 'active').length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'inactive' ? 'bg-gray-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Inactive ({employees.filter(e => e.status === 'inactive').length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
          Loading employees...
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border italic text-xs">
          No employees found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              onClick={() => onSelectEmployee(emp.id)}
              className="bg-surface rounded-erp border border-erp-border hover:border-registry p-4 cursor-pointer shadow-erp hover:shadow-erp-hover transition-all flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-ink group-hover:text-registry transition-colors">
                      {emp.name}
                    </h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      emp.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
                    }`}>
                      {emp.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5 font-medium">
                    {emp.designation || 'Staff Member'}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {currentUser?.role === 'admin' && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEmployee(emp);
                        }}
                        className="p-1.5 text-ink-muted hover:text-registry hover:bg-concrete rounded transition-colors"
                        title="Edit Employee"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleToggleStatus(emp, e)}
                        className="p-1.5 text-ink-muted hover:text-red-500 hover:bg-concrete rounded transition-colors"
                        title={emp.status === 'active' ? 'Deactivate Employee' : 'Reactivate Employee'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Employee Metrics */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-border text-xs">
                <div>
                  <span className="text-[10px] text-ink-muted uppercase block font-semibold">Monthly Base Salary</span>
                  <span className="font-bold text-ink text-sm">Rs. {Number(emp.monthlySalary || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted uppercase block font-semibold">Current Salary Due</span>
                  <span className={`font-bold text-sm ${Number(emp.totalSalaryDue || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    Rs. {Number(emp.totalSalaryDue || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Footer info */}
              <div className="flex items-center justify-between text-[11px] text-ink-light pt-1">
                <span>{emp.phone ? `Phone: ${emp.phone}` : (emp.cnic ? `CNIC: ${emp.cnic}` : '')}</span>
                <span className="flex items-center gap-1 font-semibold text-registry group-hover:translate-x-0.5 transition-transform">
                  View Payroll Details <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
