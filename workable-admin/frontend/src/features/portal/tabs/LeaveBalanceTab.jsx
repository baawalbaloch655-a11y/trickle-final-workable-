import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getLeaveBalance, requestTimeOff } from '../../../api/portal';
import { useAuthStore } from '../../../store/authStore';
import {
    CalendarDays, Heart, Clock, Star, Home, Receipt,
    Plus, X, AlertTriangle, CheckCircle, Loader2
} from 'lucide-react';

const typeConfig = {
    annual:   { label: 'Annual Leave',   color: '#7C3AED', bg: '#F3F0FF', badge: 'planned',   badgeColor: '#7C3AED', badgeBg: '#EDE9FE', Icon: CalendarDays },
    sick:     { label: 'Sick Leave',     color: '#D97706', bg: '#FFFBEB', badge: 'unplanned', badgeColor: '#D97706', badgeBg: '#FEF3C7', Icon: Heart },
    unpaid:   { label: 'Unpaid Leave',   color: '#6B7280', bg: '#F9FAFB', badge: 'unplanned', badgeColor: '#6B7280', badgeBg: '#F3F4F6', Icon: Clock },
    birthday: { label: 'Birthday Leave', color: '#DC2626', bg: '#FFF1F2', badge: 'special',   badgeColor: '#DC2626', badgeBg: '#FFE4E6', Icon: Star },
    parental: { label: 'Parental Leave', color: '#16A34A', bg: '#F0FDF4', badge: 'planned',   badgeColor: '#16A34A', badgeBg: '#DCFCE7', Icon: Home },
    comp_off: { label: 'Comp Off',       color: '#2563EB', bg: '#EFF6FF', badge: 'earned',    badgeColor: '#2563EB', badgeBg: '#DBEAFE', Icon: Receipt },
};

const statusColors = {
    pending:   { color: '#D97706', bg: '#FEF3C7', label: 'Pending' },
    approved:  { color: '#16A34A', bg: '#DCFCE7', label: 'Approved' },
    rejected:  { color: '#DC2626', bg: '#FFE4E6', label: 'Rejected' },
    cancelled: { color: '#6B7280', bg: '#F3F4F6', label: 'Cancelled' },
    revoked:   { color: '#6B7280', bg: '#F3F4F6', label: 'Revoked' },
};

// ─── Unit helpers ─────────────────────────────────────────────────────────────

function unitLabel(leaveUnit, value, compact = false) {
    if (leaveUnit === 'hours') return compact ? `${value}h` : `${value} hr${value !== 1 ? 's' : ''}`;
    return compact ? `${value}d` : `${value} day${value !== 1 ? 's' : ''}`;
}

// ─── Balance card ─────────────────────────────────────────────────────────────

function BalanceCard({ type, total, used, remaining, pending = 0, leaveUnit }) {
    const cfg = typeConfig[type];
    if (!cfg) return null;
    const { Icon, label, color, bg, badge, badgeColor, badgeBg } = cfg;
    const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
    const unit = leaveUnit === 'hours' ? 'hrs' : 'days';

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                        <Icon size={17} style={{ color }} />
                    </div>
                    <span className="text-sm font-bold text-gray-700">{label}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
                    style={{ color: badgeColor, background: badgeBg }}>
                    {badge}
                </span>
            </div>

            {type === 'unpaid' ? (
                <div>
                    <p className="text-3xl font-black" style={{ color }}>{used}</p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">{unit} taken · no limit</p>
                </div>
            ) : (
                <div>
                    <p className="text-3xl font-black" style={{ color }}>{remaining}</p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">/ {total} {unit} remaining</p>
                </div>
            )}

            {type !== 'unpaid' && (
                <div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: color }} />
                    </div>
                    <p className="text-[11px] text-gray-400 font-medium mt-1.5">
                        {used} used
                        {pending > 0 && <span className="text-amber-500"> · {pending} pending</span>}
                        {type !== 'comp_off' && <span> · {remaining} left</span>}
                    </p>
                </div>
            )}

            {type === 'birthday' && (
                <p className="text-[10px] text-gray-400 italic mt-1">Use within 7 days of your birthday</p>
            )}
        </div>
    );
}

// ─── Request Leave Modal ──────────────────────────────────────────────────────

function RequestLeaveModal({ onClose, balance, onSuccess, leaveUnit }) {
    const queryClient = useQueryClient();
    const isHours = leaveUnit === 'hours';
    const unitLabel = isHours ? 'hours' : 'days';

    const [form, setForm] = useState({
        type: '', start_date: '',
        // days mode only
        end_date: '', half_day: false, half_day_period: 'morning',
        // hours mode only
        hours_requested: '',
        // shared
        reason: '', covering_employee: '',
    });
    const [error, setError] = useState('');

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const isOneDay = !isHours && form.start_date && form.end_date && form.start_date === form.end_date;

    const remainingForType = form.type && !['unpaid', 'other'].includes(form.type) ? {
        annual:   balance.annual_remaining,
        sick:     balance.sick_remaining,
        birthday: balance.birthday_remaining,
        parental: balance.parental_remaining,
        comp_off: balance.comp_off_remaining,
    }[form.type] ?? null : null;

    const mut = useMutation({
        mutationFn: requestTimeOff,
        onSuccess: () => {
            queryClient.invalidateQueries(['leave-balance']);
            queryClient.invalidateQueries(['portal-dashboard']);
            onSuccess?.();
            onClose();
        },
        onError: (err) => setError(err.response?.data?.message || 'Failed to submit request'),
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!form.type || !form.start_date) { setError('Please fill in all required fields.'); return; }
        if (isHours) {
            if (!form.hours_requested || Number(form.hours_requested) <= 0) {
                setError('Please enter the number of hours requested.'); return;
            }
            mut.mutate({ type: form.type, start_date: form.start_date, hours_requested: Number(form.hours_requested), reason: form.reason, covering_employee: form.covering_employee });
        } else {
            if (!form.end_date) { setError('Please select an end date.'); return; }
            mut.mutate({ type: form.type, start_date: form.start_date, end_date: form.end_date, half_day: form.half_day, half_day_period: form.half_day_period, reason: form.reason, covering_employee: form.covering_employee });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-base font-black italic text-gray-900 uppercase tracking-tight">Request Leave</h2>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">Tracked in {unitLabel}</p>
                    </div>
                    <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
                        <X size={16} className="text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Leave type */}
                    <div>
                        <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-2 block">Leave type *</label>
                        <div className="grid grid-cols-2 gap-2">
                            {Object.entries(typeConfig).map(([key, cfg]) => {
                                const isSelected = form.type === key;
                                return (
                                    <button key={key} type="button" onClick={() => set('type', key)}
                                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all text-left ${isSelected ? 'border-purple-500 bg-purple-50' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}>
                                        <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: cfg.bg }}>
                                            <cfg.Icon size={14} style={{ color: cfg.color }} />
                                        </div>
                                        <span className={`text-xs font-bold ${isSelected ? 'text-purple-700' : 'text-gray-600'}`}>{cfg.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Balance preview */}
                    {form.type && !['unpaid', 'other'].includes(form.type) && (
                        <div className={`p-3 rounded-xl text-sm font-medium ${remainingForType === 0 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-purple-50 text-purple-700 border border-purple-100'}`}>
                            {remainingForType > 0
                                ? `✓ You have ${remainingForType} ${unitLabel} of ${typeConfig[form.type]?.label} remaining`
                                : `⚠ You have no ${typeConfig[form.type]?.label} remaining`}
                        </div>
                    )}

                    {/* Date fields */}
                    {isHours ? (
                        // Hours mode: start date + hours input
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">Date *</label>
                                <input type="date" value={form.start_date}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={e => set('start_date', e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100" />
                            </div>
                            <div>
                                <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">Hours requested *</label>
                                <div className="relative">
                                    <input type="number" min="0.5" max="744" step="0.5"
                                        value={form.hours_requested}
                                        onChange={e => set('hours_requested', e.target.value)}
                                        placeholder="e.g. 4"
                                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 pr-10" />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-bold">hrs</span>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1">0.5 hr increments</p>
                            </div>
                        </div>
                    ) : (
                        // Days mode: date range
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">Start date *</label>
                                <input type="date" value={form.start_date}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={e => set('start_date', e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100" />
                            </div>
                            <div>
                                <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">End date *</label>
                                <input type="date" value={form.end_date}
                                    min={form.start_date || new Date().toISOString().split('T')[0]}
                                    onChange={e => set('end_date', e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100" />
                            </div>
                        </div>
                    )}

                    {/* Half day (days mode only, single day) */}
                    {!isHours && isOneDay && (
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <span className="text-sm font-bold text-gray-700">Half day?</span>
                            <div className="flex items-center gap-3">
                                <button type="button" onClick={() => set('half_day', !form.half_day)}
                                    className={`h-6 w-10 rounded-full transition-colors relative ${form.half_day ? 'bg-purple-600' : 'bg-gray-200'}`}>
                                    <span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-all ${form.half_day ? 'left-[18px]' : 'left-0.5'}`} />
                                </button>
                                {form.half_day && (
                                    <select value={form.half_day_period} onChange={e => set('half_day_period', e.target.value)}
                                        className="text-xs font-bold text-gray-700 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:border-purple-400">
                                        <option value="morning">Morning</option>
                                        <option value="afternoon">Afternoon</option>
                                    </select>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Reason */}
                    <div>
                        <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">
                            Reason {['annual','parental'].includes(form.type) ? '*' : '(optional)'}
                        </label>
                        <textarea value={form.reason} onChange={e => set('reason', e.target.value)} rows={3}
                            placeholder="Briefly describe the reason..."
                            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 resize-none focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100" />
                    </div>

                    {/* Coverage */}
                    <div>
                        <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5 block">Who will cover you? (optional)</label>
                        <input type="text" value={form.covering_employee} onChange={e => set('covering_employee', e.target.value)}
                            placeholder="Colleague name..."
                            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100" />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-sm text-red-700 font-medium">
                            <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-600 hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={mut.isPending}
                            className="flex-1 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-black hover:bg-purple-700 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                            {mut.isPending ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                            Submit request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Leave request row ────────────────────────────────────────────────────────

function LeaveRequestRow({ req, leaveUnit }) {
    const cfg    = typeConfig[req.type] || typeConfig.annual;
    const status = statusColors[req.status] || statusColors.pending;
    const Icon   = cfg.Icon;
    const start  = new Date(req.start_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const end    = new Date(req.end_date).toLocaleDateString('en-GB',   { day: '2-digit', month: 'short', year: 'numeric' });
    const unit   = leaveUnit === 'hours' ? 'h' : 'd';

    return (
        <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
            <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: cfg.bg }}>
                        <Icon size={13} style={{ color: cfg.color }} />
                    </div>
                    <span className="text-sm font-bold text-gray-700">{cfg.label}</span>
                </div>
            </td>
            <td className="py-3 px-4 text-sm text-gray-500 font-medium">
                {leaveUnit === 'hours' ? start : `${start} – ${end}`}
            </td>
            <td className="py-3 px-4">
                <span className="text-sm font-bold text-gray-800">{req.days_count}{unit}</span>
                {req.half_day && <span className="text-xs text-gray-400 ml-1">({req.half_day_period})</span>}
            </td>
            <td className="py-3 px-4">
                {req.reason && <p className="text-xs text-gray-400 italic truncate max-w-[180px]">{req.reason}</p>}
            </td>
            <td className="py-3 px-4">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide"
                    style={{ color: status.color, background: status.bg }}>
                    {status.label}
                </span>
            </td>
        </tr>
    );
}

// ─── Main tab ─────────────────────────────────────────────────────────────────

export const LeaveBalanceTab = () => {
    const { company } = useAuthStore();
    const leaveUnit   = company?.leave_unit ?? 'days';

    const [showModal,   setShowModal]   = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['leave-balance'],
        queryFn: getLeaveBalance,
    });

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-2xl border border-gray-100 h-40 animate-pulse" />)}
            </div>
        );
    }

    const balance   = data?.balance   || {};
    const planned   = data?.planned_leaves   || [];
    const unplanned = data?.unplanned_leaves || [];
    const special   = data?.special_leaves   || [];
    const unit      = leaveUnit === 'hours' ? 'hrs' : 'days';

    return (
        <div className="space-y-6">
            {showSuccess && (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 font-medium text-sm">
                    <CheckCircle size={18} />
                    Leave request submitted! Your manager will review it shortly.
                    <button onClick={() => setShowSuccess(false)} className="ml-auto"><X size={15} /></button>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-base font-black italic text-gray-900 uppercase tracking-tight">Leave Balances</h2>
                    <p className="text-sm text-gray-400 font-medium mt-0.5">
                        {new Date().getFullYear()} — tracked in <span className="font-black text-purple-600">{unit}</span>
                    </p>
                </div>
                <button onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-black hover:bg-purple-700 active:scale-95 transition-all shadow-sm shadow-purple-200">
                    <Plus size={15} /> Request leave
                </button>
            </div>

            {/* Balance cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <BalanceCard leaveUnit={leaveUnit} type="annual"   total={balance.annual_total}    used={balance.annual_used}   remaining={balance.annual_remaining}   pending={balance.annual_pending} />
                <BalanceCard leaveUnit={leaveUnit} type="sick"     total={balance.sick_total}      used={balance.sick_used}     remaining={balance.sick_remaining} />
                <BalanceCard leaveUnit={leaveUnit} type="unpaid"   total={0}                       used={balance.unpaid_used}   remaining={0} />
                <BalanceCard leaveUnit={leaveUnit} type="birthday" total={balance.birthday_total}  used={balance.birthday_used} remaining={balance.birthday_remaining} />
                <BalanceCard leaveUnit={leaveUnit} type="parental" total={balance.parental_total}  used={balance.parental_used} remaining={balance.parental_remaining} />
                <BalanceCard leaveUnit={leaveUnit} type="comp_off" total={balance.comp_off_earned} used={balance.comp_off_used} remaining={balance.comp_off_remaining} />
            </div>

            {/* Leave history sections */}
            {[
                { title: 'Planned leaves',    data: planned,   color: '#7C3AED', bg: '#EDE9FE' },
                { title: 'Unplanned leaves',  data: unplanned, color: '#D97706', bg: '#FEF3C7' },
                { title: 'Special & other',   data: special,   color: '#DC2626', bg: '#FFE4E6' },
            ].map(({ title, data: rows, color, bg }) => (
                <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-50">
                        <h3 className="text-sm font-black uppercase tracking-wider text-gray-800">{title}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-black" style={{ color, background: bg }}>
                            {rows.length}
                        </span>
                    </div>
                    {rows.length === 0 ? (
                        <p className="text-center text-gray-400 text-sm font-medium py-8">No leave requests this year</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/80">
                                        {['Type', leaveUnit === 'hours' ? 'Date' : 'Dates', unit.charAt(0).toUpperCase() + unit.slice(1), 'Reason', 'Status'].map(h => (
                                            <th key={h} className="py-2.5 px-4 text-[10px] font-black uppercase tracking-wider text-gray-400">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(r => <LeaveRequestRow key={r.id} req={r} leaveUnit={leaveUnit} />)}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ))}

            {showModal && (
                <RequestLeaveModal
                    balance={balance}
                    leaveUnit={leaveUnit}
                    onClose={() => setShowModal(false)}
                    onSuccess={() => setShowSuccess(true)}
                />
            )}
        </div>
    );
};
