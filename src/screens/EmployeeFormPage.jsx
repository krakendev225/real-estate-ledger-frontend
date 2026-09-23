import React, { useState } from 'react';
import { ArrowLeft, Save, User, Phone, DollarSign, Calendar, Shield } from 'lucide-react';
import { createEmployee, updateEmployee } from '../data/db';

export default function EmployeeFormPage({
  employee = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isEdit = Boolean(employee && employee.id);

  const [formData, setFormData] = useState({
    name: employee?.name || '',
    cnic: employee?.cnic || '',
    phone: employee?.phone || '',
    designation: employee?.designation || '',
    monthlySalary: employee?.monthlySalary || '',
    salaryDueDay: employee?.salaryDueDay || 15,
    joiningDate: employee?.joiningDate ? employee.joiningDate.split('T')[0] : new Date().toISOString().split('T')[0],
    status: employee?.status || 'active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Employee name is required');
      return;
    }
    const sal = parseFloat(formData.monthlySalary);
    if (isNaN(sal) || sal < 0) {
      setError('Please enter a valid monthly salary');
      return;
    }

    const dueDay = Math.min(31, Math.max(1, parseInt(formData.salaryDueDay, 10) || 15));

    setLoading(true);
    setError(null);

    try {
      if (isEdit) {
        await updateEmployee(employee.id, {
          name: formData.name,
          cnic: formData.cnic,
          phone: formData.phone,
          designation: formData.designation,
          monthlySalary: sal,
          salaryDueDay: dueDay,
          joiningDate: formData.joiningDate,
          status: formData.status
        });
      } else {
        await createEmployee({
          name: formData.name,
          cnic: formData.cnic,
          phone: formData.phone,
          designation: formData.designation,
          monthlySalary: sal,
          salaryDueDay: dueDay,
          joiningDate: formData.joiningDate
        });
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-erp-border pb-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className={`text-xl font-bold text-ink ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isEdit ? (isUrdu ? "ملازم کی معلومات ترمیم کریں" : "Edit Employee") : (isUrdu ? "نیا ملازم شامل کریں" : "Add New Employee")}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "ملازم کی بنیادی تفصیلات، عہدہ، اور ماہانہ مقررہ تنخواہ درج کریں" : "Enter staff details, designation, CNIC and fixed monthly base salary"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Employee Name */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Employee Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Muhammad Aslam Khan"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Designation */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Designation / Role
            </label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              placeholder="e.g. Site Engineer, Account Manager, Accountant"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Base Monthly Salary */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Base Monthly Salary (Rs.) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                required
                min="0"
                step="any"
                value={formData.monthlySalary}
                onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
                placeholder="e.g. 75000"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* CNIC */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              CNIC #
            </label>
            <input
              type="text"
              value={formData.cnic}
              onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
              placeholder="e.g. 35202-1234567-1"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 0301-7654321"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Joining Date */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Joining Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Salary Disbursement Date (Due Day of Month) */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Monthly Salary Disbursement Day (1 - 31)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                min="1"
                max="31"
                required
                value={formData.salaryDueDay}
                onChange={(e) => setFormData({ ...formData, salaryDueDay: e.target.value })}
                placeholder="e.g. 15 (15th of every month)"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
            <p className="text-[11px] text-ink-muted mt-1">Day of the month when salary becomes due (default 15th).</p>
          </div>

          {/* Status */}
          {isEdit && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Employment Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-erp-border">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-workspace border border-erp-border text-ink rounded-md font-semibold text-xs hover:bg-concrete transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-1.5 px-5 py-2 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Employee'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
