import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTimeOffRequest, getEmployees } from '../../api/timeoff';
import { X, AlertCircle } from 'lucide-react';

export default function CreateTimeOffModal({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [employeeId, setEmployeeId] = useState('');
  const [type, setType] = useState('annual');
  const [status, setStatus] = useState('pending');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysCount, setDaysCount] = useState('');
  const [employeeReason, setEmployeeReason] = useState('');
  const [adminNote, setAdminNote] = useState('');

  const { data: employeesData } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
    enabled: isOpen,
  });

  const createMutation = useMutation({
    mutationFn: createTimeOffRequest,
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      // Should show success toast here in real app
      onClose();
      resetForm();
    },
  });

  const resetForm = () => {
    setEmployeeId(''); setType('annual'); setStatus('pending');
    setStartDate(''); setEndDate(''); setDaysCount('');
    setEmployeeReason(''); setAdminNote('');
  };

  if (!isOpen) return null;

  const employees = employeesData?.data || [];
  const selectedEmployee = employees.find(e => e.id.toString() === employeeId);

  const calculateDays = (start, end) => {
    if (!start || !end) return;
    const s = new Date(start);
    const e = new Date(end);
    if (s > e) return;
    let count = 0;
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      if (d.getDay() !== 0 && d.getDay() !== 6) count++;
    }
    setDaysCount(count.toString());
  };

  const handleStartChange = (e) => {
    setStartDate(e.target.value);
    calculateDays(e.target.value, endDate);
  };

  const handleEndChange = (e) => {
    setEndDate(e.target.value);
    calculateDays(startDate, e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      employee_id: employeeId,
      type,
      status,
      start_date: startDate,
      end_date: endDate,
      days_count: parseFloat(daysCount),
      reason: employeeReason,
      admin_note: adminNote,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-500/75">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Create time-off request on behalf of employee</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-purple-50 border-b border-purple-100 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-purple-600 mt-0.5" />
          <p className="text-sm text-purple-800">
            You are creating this request as Super Admin. An admin note is required explaining why.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Row 1 Employee */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Employee *</label>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="">Select an employee...</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.first_name} {emp.last_name} ({emp.job_title})
                </option>
              ))}
            </select>
            {selectedEmployee && (
              <p className="mt-2 text-sm text-gray-500">
                Annual: {selectedEmployee.used_annual_days || 0}/{selectedEmployee.annual_leave_days || 20} days used ({selectedEmployee.remaining_annual_days || 20} remaining) · Sick: {selectedEmployee.used_sick_days || 0}/{selectedEmployee.sick_leave_days || 10} days used
              </p>
            )}
          </div>

          {/* Row 2 Type and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Type *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="unpaid">Unpaid Leave</option>
                <option value="parental">Parental Leave</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved immediately</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Row 3 Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={handleStartChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End date *</label>
              <input
                type="date"
                required
                value={endDate}
                min={startDate}
                onChange={handleEndChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Row 4 Days */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Days count *</label>
            <input
              type="number"
              step="0.5"
              required
              value={daysCount}
              onChange={(e) => setDaysCount(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">Override auto-calculated working days</p>
          </div>

          {/* Row 5 Employee Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Employee reason</label>
            <textarea
              rows={2}
              value={employeeReason}
              onChange={(e) => setEmployeeReason(e.target.value)}
              placeholder="Reason provided by employee (optional)"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          {/* Row 6 Admin Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Admin note <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Explain why you are creating this on behalf of the employee (e.g. employee was absent and missed the deadline, correcting a data entry error...)"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
