import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTimeOffRequest } from '../../api/timeoff';
import { X, AlertCircle } from 'lucide-react';

export default function EditTimeOffModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [type, setType] = useState('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysCount, setDaysCount] = useState('');
  const [employeeReason, setEmployeeReason] = useState('');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    if (request) {
      setType(request.type || 'annual');
      setStartDate(request.start_date ? request.start_date.split('T')[0] : '');
      setEndDate(request.end_date ? request.end_date.split('T')[0] : '');
      setDaysCount(request.days_count?.toString() || '');
      setEmployeeReason(request.reason || '');
      setAdminNote('');
    }
  }, [request]);

  const updateMutation = useMutation({
    mutationFn: (data) => updateTimeOffRequest(request.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  if (!isOpen || !request) return null;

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
    updateMutation.mutate({
      type,
      start_date: startDate,
      end_date: endDate,
      days_count: parseFloat(daysCount),
      reason: employeeReason,
      admin_note: adminNote,
    });
  };

  // Check diff logic visually
  const isChanged = (field, currentVal) => {
    const orig = request[field];
    if (field === 'start_date' || field === 'end_date') {
      return orig !== currentVal && orig?.split('T')[0] !== currentVal;
    }
    return orig?.toString() !== currentVal?.toString();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-500/75">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-medium text-gray-900">Edit Time-Off Request</h3>
            <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase
              ${request.status === 'approved' ? 'bg-green-100 text-green-800' :
                request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-amber-100 text-amber-800'}`}>
              {request.status}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm
                  ${isChanged('type', type) ? 'border-amber-400 bg-amber-50 focus:border-amber-500' : 'border-gray-300 focus:border-indigo-500'}`}
              >
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="unpaid">Unpaid Leave</option>
                <option value="parental">Parental Leave</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Days count</label>
              <input
                type="number"
                step="0.5"
                required
                value={daysCount}
                onChange={(e) => setDaysCount(e.target.value)}
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm
                  ${isChanged('days_count', daysCount) ? 'border-amber-400 bg-amber-50 focus:border-amber-500' : 'border-gray-300 focus:border-indigo-500'}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={handleStartChange}
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm
                  ${isChanged('start_date', startDate) ? 'border-amber-400 bg-amber-50 focus:border-amber-500' : 'border-gray-300 focus:border-indigo-500'}`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End date</label>
              <input
                type="date"
                required
                value={endDate}
                min={startDate}
                onChange={handleEndChange}
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm
                  ${isChanged('end_date', endDate) ? 'border-amber-400 bg-amber-50 focus:border-amber-500' : 'border-gray-300 focus:border-indigo-500'}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Employee reason</label>
            <textarea
              rows={2}
              value={employeeReason}
              onChange={(e) => setEmployeeReason(e.target.value)}
              className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm
                ${isChanged('reason', employeeReason) ? 'border-amber-400 bg-amber-50 focus:border-amber-500' : 'border-gray-300 focus:border-indigo-500'}`}
            />
          </div>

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
              placeholder="Explain why you are editing this request (required)"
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
              disabled={updateMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
