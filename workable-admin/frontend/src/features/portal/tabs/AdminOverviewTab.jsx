import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPortalDashboard, getWhosIn, getAttendanceRecords, approveAttendance } from '../../../api/portal';
import { Users, CalendarOff, Clock, AlertCircle, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';
import { useToastStore } from '../../../store/toastStore';

function fmt(mins) {
    if (!mins && mins !== 0) return '—';
    if (mins === 0) return '0h';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

const approvalStyles = {
    approved:     { label: 'Approved',     color: '#16A34A', bg: '#DCFCE7' },
    needs_review: { label: 'Needs review', color: '#D97706', bg: '#FEF3C7' },
    pending:      { label: 'Pending',      color: '#6B7280', bg: '#F3F4F6' },
};

const statusColors = {
    working:        'bg-green-500',
    on_break:       'bg-amber-400',
    on_leave:       'bg-purple-500',
    clocked_out:    'bg-gray-300',
    not_clocked_in: 'bg-red-400',
};
const statusLabels = {
    working:        'Working',
    on_break:       'On break',
    on_leave:       'On leave',
    clocked_out:    'Clocked out',
    not_clocked_in: 'Not in',
};

export const AdminOverviewTab = () => {
    const addToast = useToastStore(s => s.addToast);
    const queryClient = useQueryClient();
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

    const { data: dashboard } = useQuery({
        queryKey: ['portal-dashboard'],
        queryFn: getPortalDashboard,
    });

    const { data: whosIn } = useQuery({
        queryKey: ['whos-in'],
        queryFn: getWhosIn,
        refetchInterval: 30000,
    });

    const { data: attendanceData, isLoading: attendanceLoading } = useQuery({
        queryKey: ['attendance-records', attendanceDate],
        queryFn: () => getAttendanceRecords({ date: attendanceDate, per_page: 50 }),
    });

    const approveMutation = useMutation({
        mutationFn: (id) => approveAttendance(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['attendance-records', attendanceDate]);
            addToast('Attendance approved', 'success');
        },
        onError: () => addToast('Failed to approve', 'error'),
    });

    const stats = dashboard?.company_stats || {};
    const pendingCount = (dashboard?.pending_approvals || []).filter(r => r.status === 'pending').length;
    const employees = whosIn?.employees || [];
    const attendanceRecords = attendanceData?.data || [];

    const cards = [
        { label: 'On leave today',   value: whosIn?.on_leave_count ?? stats.on_leave_today ?? 0, color: '#DC2626', bg: '#FFE4E6', Icon: CalendarOff },
        { label: 'Clocked in now',   value: whosIn?.clocked_in_count ?? 0,                        color: '#16A34A', bg: '#DCFCE7', Icon: Users },
        { label: 'Pending approvals',value: pendingCount,                                          color: '#7C3AED', bg: '#EDE9FE', Icon: Clock },
        { label: 'Total employees',  value: stats.total_employees ?? 0,                            color: '#2563EB', bg: '#DBEAFE', Icon: AlertCircle },
    ];

    return (
        <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cards.map(({ label, value, color, bg, Icon }) => (
                    <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
                        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg }}>
                            <Icon size={16} style={{ color }} />
                        </div>
                        <div>
                            <p className="text-2xl font-black" style={{ color }}>{value}</p>
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Live attendance board */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h3 className="text-sm font-black italic uppercase tracking-wider text-gray-800">Live Attendance Board</h3>
                    <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                        Live · refreshes every 30s
                    </span>
                </div>
                {employees.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-12">No employee data available</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    {['Employee', 'Department', 'Status', 'Clocked in', 'Time worked'].map(h => (
                                        <th key={h} className="py-2.5 px-4 text-[10px] font-black uppercase tracking-wider text-gray-400">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {employees.map(e => {
                                    const emp = e.employee || {};
                                    const name = `${emp.first_name || ''} ${emp.last_name || ''}`.trim();
                                    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                                    const dept = emp.department?.name || '—';
                                    const hours = Math.floor((e.elapsed_minutes || 0) / 60);
                                    const mins = (e.elapsed_minutes || 0) % 60;
                                    const clockedIn = e.clocked_in_at
                                        ? new Date(e.clocked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
                                        : '—';

                                    return (
                                        <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-8 w-8 rounded-xl bg-purple-100 text-purple-600 font-black text-xs flex items-center justify-center shrink-0">
                                                        {initials}
                                                    </div>
                                                    <span className="text-sm font-bold text-gray-800">{name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-500 font-medium">{dept}</td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-2 w-2 rounded-full ${statusColors[e.status] || 'bg-gray-300'}`} />
                                                    <span className="text-xs font-black text-gray-700">{statusLabels[e.status] || e.status}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-500 font-medium">{clockedIn}</td>
                                            <td className="py-3 px-4">
                                                {e.elapsed_minutes > 0 ? (
                                                    <span className="text-sm font-black text-gray-800">
                                                        {hours > 0 ? `${hours}h ` : ''}{mins}m
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-300">—</span>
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

            {/* Attendance Records with approval */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h3 className="text-sm font-black italic uppercase tracking-wider text-gray-800">Attendance Records</h3>
                    <input
                        type="date"
                        value={attendanceDate}
                        onChange={e => setAttendanceDate(e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 font-medium outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400"
                    />
                </div>
                {attendanceLoading ? (
                    <div className="h-40 animate-pulse bg-gray-50/60" />
                ) : attendanceRecords.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-12">No records for this date</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[900px]">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    {['Employee', 'Clock in', 'Clock out', 'Break', 'Worked', 'Expected', 'Overtime', 'Status', ''].map(h => (
                                        <th key={h} className="py-2.5 px-4 text-[10px] font-black uppercase tracking-wider text-gray-400 whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceRecords.map(r => {
                                    const emp = r.employee || {};
                                    const name = `${emp.first_name || ''} ${emp.last_name || ''}`.trim();
                                    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                                    const ap = approvalStyles[r.approval_status] || approvalStyles.pending;
                                    const isActive = r.status === 'working';

                                    return (
                                        <tr key={r.id} className={`border-b border-gray-50 transition-colors ${
                                            isActive ? 'bg-green-50/40' : r.is_late ? 'bg-amber-50/30' : 'hover:bg-gray-50/40'
                                        }`}>
                                            {/* Employee */}
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-7 w-7 rounded-lg bg-purple-100 text-purple-600 font-black text-[10px] flex items-center justify-center shrink-0">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-800 whitespace-nowrap">{name}</p>
                                                        {r.is_late && (
                                                            <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                                                                Late {r.late_by_minutes}m
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Clock in */}
                                            <td className="py-3 px-4">
                                                <span className={`text-sm font-medium ${r.is_late ? 'text-amber-600 font-bold' : 'text-gray-700'}`}>
                                                    {fmtTime(r.clocked_in_at)}
                                                </span>
                                                {r.schedule?.start_time && (
                                                    <p className="text-[10px] text-gray-400">Sched: {r.schedule.start_time}</p>
                                                )}
                                            </td>
                                            {/* Clock out */}
                                            <td className="py-3 px-4">
                                                {isActive ? (
                                                    <span className="text-xs font-black text-green-600 flex items-center gap-1">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse inline-block" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="text-sm font-medium text-gray-700">{fmtTime(r.clocked_out_at)}</span>
                                                )}
                                            </td>
                                            {/* Break */}
                                            <td className="py-3 px-4 text-sm font-medium text-gray-500">{fmt(r.total_break_minutes)}</td>
                                            {/* Worked */}
                                            <td className="py-3 px-4 text-sm font-black text-gray-800">{fmt(r.worked_minutes)}</td>
                                            {/* Expected */}
                                            <td className="py-3 px-4 text-sm font-medium text-gray-500">
                                                {r.schedule?.expected_minutes > 0 ? fmt(r.schedule.expected_minutes) : '—'}
                                            </td>
                                            {/* Overtime */}
                                            <td className="py-3 px-4">
                                                {r.overtime_minutes > 0 ? (
                                                    <span className="text-sm font-black text-blue-600 flex items-center gap-1">
                                                        <TrendingUp size={12} /> +{fmt(r.overtime_minutes)}
                                                    </span>
                                                ) : (
                                                    <span className="text-sm text-gray-300">—</span>
                                                )}
                                            </td>
                                            {/* Approval status */}
                                            <td className="py-3 px-4">
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black" style={{ color: ap.color, background: ap.bg }}>
                                                    {ap.label}
                                                </span>
                                            </td>
                                            {/* Actions */}
                                            <td className="py-3 px-4">
                                                {r.approval_status !== 'approved' && !isActive && (
                                                    <button
                                                        onClick={() => approveMutation.mutate(r.id)}
                                                        disabled={approveMutation.isPending}
                                                        className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-green-600 bg-green-50 hover:bg-green-100 px-2.5 py-1 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                                                    >
                                                        <CheckCircle2 size={11} /> Approve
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

            {/* Pending leave requests */}
            {(dashboard?.pending_approvals || []).filter(r => r.status === 'pending').length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h3 className="text-sm font-black italic uppercase tracking-wider text-gray-800">Pending Leave Requests</h3>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {(dashboard?.pending_approvals || []).filter(r => r.status === 'pending').map(req => {
                            const emp = req.employee || {};
                            const initials = `${emp.first_name?.[0] || ''}${emp.last_name?.[0] || ''}`.toUpperCase();
                            return (
                                <div key={req.id} className="flex items-center gap-4 px-5 py-3.5">
                                    <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-600 font-black text-sm flex items-center justify-center shrink-0">
                                        {initials}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-gray-800">{emp.first_name} {emp.last_name}</p>
                                        <p className="text-xs text-gray-400">{req.type?.replace('_', ' ')} · {req.days_count}d</p>
                                    </div>
                                    <span className="text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
