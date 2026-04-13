import React, { useState } from 'react';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';

const typeColors = {
  annual: 'bg-blue-100 text-blue-700',
  sick: 'bg-amber-100 text-amber-700',
  unpaid: 'bg-gray-100 text-gray-700',
  parental: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-700'
};

export default function PendingTimeOff({ requests = [], onApprove, onReject }) {
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');
  const [optimisticRemoved, setOptimisticRemoved] = useState(new Set());

  // Filter out optimistically removed items
  const displayRequests = requests.filter(r => !optimisticRemoved.has(r.id)).slice(0, 3);

  const handleApprove = (id) => {
    setOptimisticRemoved(prev => new Set(prev).add(id));
    onApprove(id);
  };

  const submitReject = (id) => {
    if (!reason.trim()) return;
    setOptimisticRemoved(prev => new Set(prev).add(id));
    onReject(id, reason);
    setRejectingId(null);
    setReason('');
  };

  if (!displayRequests || displayRequests.length === 0) {
    return <div className="text-sm text-gray-500 py-4 text-center">No pending requests</div>;
  }

  return (
    <div className="flex flex-col">
      {displayRequests.map((req) => {
        const initials = `${req.employee?.first_name?.[0] || ''}${req.employee?.last_name?.[0] || ''}`.toUpperCase();
        let dateRange = 'Unknown dates';
        if (req.start_date && req.end_date) {
            dateRange = `${format(new Date(req.start_date), 'MMM d')} – ${format(new Date(req.end_date), 'MMM d')}`;
        }
        
        return (
          <div key={req.id} className="mb-2">
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
              <div className="w-7 h-7 rounded-full bg-gray-200 shrink-0 flex items-center justify-center text-xs font-semibold text-gray-600">
                {initials}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-gray-900 truncate">
                  {req.employee?.first_name} {req.employee?.last_name}
                </div>
                <div className="text-xs text-gray-500 truncate flex items-center gap-1">
                  <span className={`px-1 rounded-sm text-[10px] font-medium ${typeColors[req.type?.toLowerCase()] || typeColors.other}`}>
                    {req.type}
                  </span>
                  <span>· {dateRange} · {req.days_count} days</span>
                </div>
              </div>

              <div className="flex shrink-0 gap-1.5 ml-2">
                <button 
                  onClick={() => handleApprove(req.id)}
                  className="text-xs bg-green-50 text-green-800 border border-green-200 px-2.5 py-1 rounded-md hover:bg-green-100 transition-colors"
                >
                  <Check size={14} className="inline mr-1 -mt-0.5" /> Approve
                </button>
                <button 
                  onClick={() => setRejectingId(rejectingId === req.id ? null : req.id)}
                  className="text-xs bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-md hover:bg-red-100 transition-colors"
                >
                  <X size={14} className="inline mr-1 -mt-0.5" /> Reject
                </button>
              </div>
            </div>

            {/* Inline Rejection Reason Input */}
            {rejectingId === req.id && (
              <div className="mt-1 p-2 bg-red-50/50 rounded-lg border border-red-100 flex flex-col gap-2">
                <textarea
                  className="w-full text-xs p-2 border border-red-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-red-400"
                  rows="2"
                  placeholder="Reason for rejection..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button 
                    onClick={() => setRejectingId(null)}
                    className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => submitReject(req.id)}
                    disabled={!reason.trim()}
                    className="text-xs bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 disabled:opacity-50"
                  >
                    Confirm reject
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
