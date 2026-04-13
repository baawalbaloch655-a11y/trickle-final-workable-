import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { approveTimeOff, rejectTimeOff, revokeTimeOff, reopenTimeOff, cancelTimeOff } from '../../api/timeoff';
import { X, AlertTriangle } from 'lucide-react';

const ModalWrapper = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-500/75">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export function ApproveModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [overrideReason, setOverrideReason] = useState('');
  
  const isOverride = request?.status === 'rejected' || request?.status === 'approved';

  const mutation = useMutation({
    mutationFn: () => approveTimeOff(request.id, { override_reason: overrideReason }),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Approve time-off request">
      <div className="p-6 space-y-4">
        {isOverride && (
          <div className="p-4 bg-amber-50 border-l-4 border-amber-400 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm border-amber-400 text-amber-800">
              This request was previously <span className="font-bold uppercase">{request.status}</span>. Please explain why you are overriding.
            </p>
          </div>
        )}
        <p className="text-sm text-gray-600">
          Approving this request will add {request?.days_count} days to the employee's used leave balance.
        </p>
        {isOverride && (
          <div className="space-y-1">
            <label className="block text-sm font-bold text-amber-700">Required: Override Reason</label>
            <textarea
              required
              rows={3}
              value={overrideReason}
              onChange={e => setOverrideReason(e.target.value)}
              className="mt-1 block w-full rounded-md border-amber-300 bg-amber-50 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
              placeholder="Please explain this status change (required for overrides)..."
            />
          </div>
        )}
        {mutation.isError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-600 text-xs">
            {mutation.error?.response?.data?.message || 'Failed to approve request. Please try again.'}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || (isOverride && !overrideReason)} className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50">
            {mutation.isPending ? 'Approving...' : 'Confirm Approve'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function RejectModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [rejectionReason, setRejectionReason] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  
  const isOverride = request?.status === 'approved';

  const mutation = useMutation({
    mutationFn: () => rejectTimeOff(request.id, { rejection_reason: rejectionReason, override_reason: overrideReason }),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Reject time-off request">
      <div className="p-6 space-y-4">
        {isOverride && (
          <div className="p-4 bg-amber-50 border-l-4 border-amber-400 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">
              This will REMOVE {request.days_count} days from the employee's used balance. Please explain why you are overriding the approval.
            </p>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">Rejection reason *</label>
          <textarea
            required
            rows={2}
            value={rejectionReason}
            onChange={e => setRejectionReason(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Reason for employee"
          />
        </div>
        {isOverride && (
          <div className="space-y-1">
            <label className="block text-sm font-bold text-amber-700">Required: Override Reason</label>
            <textarea
              required
              rows={3}
              value={overrideReason}
              onChange={e => setOverrideReason(e.target.value)}
              className="mt-1 block w-full rounded-md border-amber-300 bg-amber-50 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
              placeholder="Please explain this status change (required for overrides)..."
            />
          </div>
        )}
        {mutation.isError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-600 text-xs">
            {mutation.error?.response?.data?.message || 'Failed to reject request. Please try again.'}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !rejectionReason || (isOverride && !overrideReason)} className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 disabled:opacity-50">
            {mutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function RevokeModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [revokeReason, setRevokeReason] = useState('');
  const [confirmText, setConfirmText] = useState('');

  const mutation = useMutation({
    mutationFn: () => revokeTimeOff(request.id, { revoke_reason: revokeReason }),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Revoke approved request">
      <div className="p-6 space-y-4">
        <div className="p-4 bg-amber-50 border-l-4 border-amber-400 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800">
            Revoking this request will deduct {request?.days_count} days from {request?.employee?.first_name}'s balance. This action is logged and cannot be undone.
          </p>
        </div>
        
        <div className="bg-gray-50 p-3 rounded-md border border-gray-200 text-sm">
          <strong>Request details:</strong> {request?.employee?.first_name} {request?.employee?.last_name} · {request?.days_count} days ({new Date(request?.start_date).toLocaleDateString()} - {new Date(request?.end_date).toLocaleDateString()})
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Revoke reason *</label>
          <textarea
            required
            rows={3}
            value={revokeReason}
            onChange={e => setRevokeReason(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm focus:border-red-500 focus:ring-red-500"
            placeholder="Describe the misuse or reason for revoking (e.g. employee did not actually take the leave, policy violation, unauthorized absence...)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Type REVOKE to confirm</label>
          <input
            type="text"
            required
            value={confirmText}
            onChange={e => setConfirmText(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm focus:border-red-500 focus:ring-red-500"
            placeholder="REVOKE"
          />
        </div>
        
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
          <button 
            onClick={() => mutation.mutate()} 
            disabled={mutation.isPending || confirmText !== 'REVOKE' || !revokeReason} 
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {mutation.isPending ? 'Processing...' : 'Revoke request'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function ReopenModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [adminNote, setAdminNote] = useState('');

  const mutation = useMutation({
    mutationFn: () => reopenTimeOff(request.id, { admin_note: adminNote }),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Reopen rejected request">
      <div className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Admin note *</label>
          <textarea
            required
            rows={3}
            value={adminNote}
            onChange={e => setAdminNote(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="Why are you reopening this to pending?"
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !adminNote} className="px-4 py-2 text-sm font-medium text-white bg-amber-600 border border-transparent rounded-md hover:bg-amber-700 disabled:opacity-50">
            {mutation.isPending ? 'Processing...' : 'Reopen to pending'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function CancelModal({ isOpen, onClose, request }) {
  const queryClient = useQueryClient();
  const [adminNote, setAdminNote] = useState('');

  const mutation = useMutation({
    mutationFn: () => cancelTimeOff(request.id, { admin_note: adminNote }),
    onSuccess: () => {
      queryClient.invalidateQueries(['time-off']);
      onClose();
    },
  });

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Cancel pending request">
      <div className="p-6 space-y-4">
        <p className="text-sm text-gray-600">The request will be permanently removed from the pending queue.</p>
        <div>
          <label className="block text-sm font-medium text-gray-700">Admin note *</label>
          <textarea
            required
            rows={3}
            value={adminNote}
            onChange={e => setAdminNote(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="Reason for cancellation"
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Close</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !adminNote} className="px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-transparent rounded-md hover:bg-gray-700 disabled:opacity-50">
            {mutation.isPending ? 'Processing...' : 'Cancel request'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}
