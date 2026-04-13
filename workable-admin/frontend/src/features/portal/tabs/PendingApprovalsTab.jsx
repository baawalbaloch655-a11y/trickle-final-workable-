import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPortalDashboard, approveTimeOff, rejectTimeOff } from '../../../api/portal';
import { CalendarDays, Check, X, AlertTriangle, ChevronDown } from 'lucide-react';

const typeColors = {
    annual:   { label: 'Annual',   color: '#7C3AED', bg: '#EDE9FE' },
    sick:     { label: 'Sick',     color: '#D97706', bg: '#FEF3C7' },
    unpaid:   { label: 'Unpaid',   color: '#6B7280', bg: '#F3F4F6' },
    birthday: { label: 'Birthday', color: '#DC2626', bg: '#FFE4E6' },
    parental: { label: 'Parental', color: '#16A34A', bg: '#DCFCE7' },
    comp_off: { label: 'Comp off', color: '#2563EB', bg: '#DBEAFE' },
    other:    { label: 'Other',    color: '#9CA3AF', bg: '#F3F4F6' },
};

function ApprovalCard({ req, onApprove, onReject, isPending }) {
    const [showReject, setShowReject] = useState(false);
    const [reason, setReason] = useState('');

    const type = typeColors[req.type] || typeColors.other;
    const emp = req.employee || {};
    const initials = `${emp.first_name?.[0] || ''}${emp.last_name?.[0] || ''}`.toUpperCase();

    const start = req.start_date ? new Date(req.start_date).toLocaleDateString('en-GB', { day:'2-digit', month:'short' }) : '';
    const end   = req.end_date   ? new Date(req.end_date).toLocaleDateString('en-GB',   { day:'2-digit', month:'short', year:'numeric' }) : '';

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5">
                <div className="flex items-start gap-4">
                    {/* Employee */}
                    <div className="h-11 w-11 rounded-xl bg-purple-100 text-purple-600 font-black text-sm flex items-center justify-center shrink-0">
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-gray-900">{emp.first_name} {emp.last_name}</p>
                        <p className="text-xs text-gray-400 font-medium">{emp.job_title || 'Employee'}</p>
                    </div>
                    {/* Actions */}
                    {!showReject && (
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                onClick={() => onApprove(req.id)}
                                disabled={isPending}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-black rounded-xl hover:bg-green-700 active:scale-95 transition-all disabled:opacity-60"
                            >
                                <Check size={13} /> Approve
                            </button>
                            <button
                                onClick={() => setShowReject(true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-black rounded-xl hover:bg-red-100 active:scale-95 transition-all"
                            >
                                <X size={13} /> Reject
                            </button>
                        </div>
                    )}
                </div>

                {/* Leave details */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-black" style={{ color: type.color, background: type.bg }}>
                        {type.label} leave
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-black text-purple-600 bg-purple-50">
                        {req.category || 'planned'}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-gray-700">
                        <CalendarDays size={13} className="text-gray-400" />
                        {start} – {end} · {req.days_count}d
                    </span>
                    {req.half_day && (
                        <span className="text-[11px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            Half day ({req.half_day_period})
                        </span>
                    )}
                </div>
                {req.reason && (
                    <p className="mt-2 text-sm italic text-gray-400">"{req.reason}"</p>
                )}
                {req.covering_employee && (
                    <p className="mt-1 text-xs text-gray-400">Covering: {req.covering_employee}</p>
                )}
            </div>

            {/* Reject form */}
            {showReject && (
                <div className="px-5 pb-5 pt-0 border-t border-red-50 bg-red-50/30">
                    <p className="text-xs font-black text-red-700 uppercase tracking-wider mb-2 mt-3">Rejection reason</p>
                    <textarea
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        rows={2}
                        placeholder="Explain why this request is being rejected..."
                        className="w-full px-3 py-2 border border-red-200 rounded-xl text-sm text-gray-700 resize-none focus:outline-none focus:border-red-400"
                    />
                    <div className="flex gap-2 mt-2">
                        <button
                            onClick={() => setShowReject(false)}
                            className="px-3 py-1.5 text-xs font-black text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => { onReject(req.id, reason); setShowReject(false); }}
                            disabled={!reason.trim() || isPending}
                            className="px-3 py-1.5 text-xs font-black bg-red-600 text-white rounded-xl hover:bg-red-700 active:scale-95 transition-all disabled:opacity-60"
                        >
                            Confirm Rejection
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

import { showToast } from '../../../store/toastStore';

export const PendingApprovalsTab = () => {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState('pending');

    const { data: dashboard } = useQuery({
        queryKey: ['portal-dashboard'],
        queryFn: getPortalDashboard,
    });

    const pendingApprovals = dashboard?.pending_approvals || [];
    const pending   = pendingApprovals.filter(r => r.status === 'pending');
    const approved  = pendingApprovals.filter(r => r.status === 'approved');
    const rejected  = pendingApprovals.filter(r => r.status === 'rejected');

    const approveMut = useMutation({
        mutationFn: (id) => approveTimeOff(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['portal-dashboard']);
            showToast("Request approved successfully", "success");
        },
        onError: () => showToast("Failed to approve request", "error")
    });

    const rejectMut = useMutation({
        mutationFn: ({ id, reason }) => rejectTimeOff(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries(['portal-dashboard']);
            showToast("Request rejected", "info");
        },
        onError: () => showToast("Failed to reject request", "error")
    });

    const tabs = [
        { id: 'pending',  label: `Pending (${pending.length})` },
        { id: 'approved', label: `Approved (${approved.length})` },
        { id: 'rejected', label: `Rejected (${rejected.length})` },
    ];

    const displayList = activeTab === 'pending' ? pending : activeTab === 'approved' ? approved : rejected;

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-base font-black italic text-gray-900 uppercase tracking-tight">Pending Approvals</h2>
                    <p className="text-sm text-gray-400 font-medium mt-0.5">
                        {pending.length} request{pending.length !== 1 ? 's' : ''} waiting for your review
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                            activeTab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* List */}
            {displayList.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                    <p className="text-gray-400 font-medium">No {activeTab} requests</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {displayList.map(req => (
                        <ApprovalCard
                            key={req.id}
                            req={req}
                            isPending={approveMut.isPending || rejectMut.isPending}
                            onApprove={(id) => approveMut.mutate(id)}
                            onReject={(id, reason) => rejectMut.mutate({ id, reason })}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
