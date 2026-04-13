import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getWhosIn } from '../../../api/portal';
import { Wifi, Coffee, CalendarOff, LogOut, Clock, RefreshCw } from 'lucide-react';

const statusConfig = {
    working:        { label: 'Working',      color: '#16A34A', bg: '#DCFCE7', dot: 'bg-green-500', pulse: true },
    on_break:       { label: 'On break',     color: '#D97706', bg: '#FEF3C7', dot: 'bg-amber-400', pulse: false },
    on_leave:       { label: 'On leave',     color: '#7C3AED', bg: '#EDE9FE', dot: 'bg-purple-500', pulse: false },
    clocked_out:    { label: 'Clocked out',  color: '#6B7280', bg: '#F3F4F6', dot: 'bg-gray-400', pulse: false },
    not_clocked_in: { label: 'Not in',       color: '#DC2626', bg: '#FFE4E6', dot: 'bg-red-400', pulse: false },
};

function StatusDot({ status }) {
    const cfg = statusConfig[status] || statusConfig.not_clocked_in;
    return (
        <div className="relative inline-flex">
            <div className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
            {cfg.pulse && (
                <div className={`absolute inset-0 rounded-full ${cfg.dot} animate-ping opacity-60`} />
            )}
        </div>
    );
}

function EmployeeRow({ emp, isCompact }) {
    const cfg = statusConfig[emp.status] || statusConfig.not_clocked_in;
    const name = `${emp.employee?.first_name || ''} ${emp.employee?.last_name || ''}`.trim() || 
                 `${emp.employee?.user?.first_name || ''} ${emp.employee?.user?.last_name || ''}`.trim();
    const dept = emp.employee?.department?.name || emp.employee?.user?.department?.name || '';
    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const formatTime = (iso) => {
        if (!iso) return null;
        const d = new Date(iso);
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const hours = emp.elapsed_minutes > 0 ? Math.floor(emp.elapsed_minutes / 60) : 0;
    const mins  = emp.elapsed_minutes > 0 ? emp.elapsed_minutes % 60 : 0;

    return (
        <div className="flex items-center gap-3.5 py-3 px-5 hover:bg-gray-50/60 transition-colors border-b border-gray-50 last:border-0">
            <div className="relative shrink-0">
                <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 font-black text-sm flex items-center justify-center">
                    {initials || '?'}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5">
                    <StatusDot status={emp.status} />
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-800 truncate">{name}</p>
                {dept && <p className="text-xs text-gray-400 font-medium truncate">{dept}</p>}
            </div>
            <div className="text-right shrink-0">
                {emp.status === 'working' && emp.elapsed_minutes > 0 && (
                    <div>
                        <p className="text-xs font-black text-green-600">
                            {emp.clocked_in_at && `Since ${formatTime(emp.clocked_in_at)}`}
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">
                            {hours > 0 ? `${hours}h ` : ''}{mins}m elapsed
                        </p>
                    </div>
                )}
                {emp.status === 'on_break' && (
                    <span className="text-xs font-black text-amber-600 px-2 py-0.5 bg-amber-50 rounded-lg">On break</span>
                )}
                {emp.status === 'on_leave' && (
                    <span className="text-xs font-bold text-purple-600 px-2 py-0.5 bg-purple-50 rounded-lg">
                        {emp.leave_type || 'On leave'}
                    </span>
                )}
                {emp.status === 'clocked_out' && (
                    <span className="text-xs font-medium text-gray-400">Clocked out</span>
                )}
                {emp.status === 'not_clocked_in' && (
                    <span className="text-xs font-black text-red-500 px-2 py-0.5 bg-red-50 rounded-lg">Not in</span>
                )}
            </div>
        </div>
    );
}

export const WhosInTab = () => {
    const { data, isLoading, refetch, dataUpdatedAt } = useQuery({
        queryKey: ['whos-in'],
        queryFn: getWhosIn,
        refetchInterval: 30000,
    });

    if (isLoading) {
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />)}
                </div>
                <div className="bg-white rounded-2xl h-64 animate-pulse border border-gray-100" />
            </div>
        );
    }

    const employees   = data?.employees || [];
    const working     = employees.filter(e => e.status === 'working');
    const on_break    = employees.filter(e => e.status === 'on_break');
    const on_leave    = employees.filter(e => e.status === 'on_leave');
    const not_clocked = employees.filter(e => e.status === 'not_clocked_in');
    const clocked_out = employees.filter(e => e.status === 'clocked_out');

    const updatedAt = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }) : '';

    const stats = [
        { label: 'Clocked in', value: data?.clocked_in_count ?? 0, color: '#16A34A', bg: '#DCFCE7', Icon: Wifi },
        { label: 'On break',   value: data?.on_break_count ?? 0,   color: '#D97706', bg: '#FEF3C7', Icon: Coffee },
        { label: 'On leave',   value: data?.on_leave_count ?? 0,   color: '#7C3AED', bg: '#EDE9FE', Icon: CalendarOff },
        { label: 'Not in',     value: data?.absent_count ?? 0,     color: '#DC2626', bg: '#FFE4E6', Icon: LogOut },
    ];

    return (
        <div className="space-y-5">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map(({ label, value, color, bg, Icon }) => (
                    <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
                        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg }}>
                            <Icon size={17} style={{ color }} />
                        </div>
                        <div>
                            <p className="text-2xl font-black" style={{ color }}>{value}</p>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Working */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                        <h3 className="text-sm font-black uppercase tracking-wider text-gray-800 flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse inline-block" />
                            Working & In
                        </h3>
                        <span className="text-xs font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                            {working.length + on_break.length}
                        </span>
                    </div>
                    {working.length === 0 && on_break.length === 0 ? (
                        <p className="text-center text-gray-400 text-sm py-8">No one clocked in yet</p>
                    ) : (
                        <>
                            {working.map(e => <EmployeeRow key={e.employee?.id} emp={e} />)}
                            {on_break.map(e => <EmployeeRow key={e.employee?.id} emp={e} />)}
                        </>
                    )}
                </div>

                {/* Away */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                        <h3 className="text-sm font-black uppercase tracking-wider text-gray-800">Away & Not Working</h3>
                        <span className="text-xs font-black text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            {on_leave.length + clocked_out.length + not_clocked.length}
                        </span>
                    </div>
                    {on_leave.length === 0 && clocked_out.length === 0 && not_clocked.length === 0 ? (
                        <p className="text-center text-gray-400 text-sm py-8">Everyone is present</p>
                    ) : (
                        <>
                            {on_leave.map(e => <EmployeeRow key={e.employee?.id} emp={e} />)}
                            {clocked_out.map(e => <EmployeeRow key={e.employee?.id} emp={e} />)}
                            {not_clocked.map(e => <EmployeeRow key={e.employee?.id} emp={e} />)}
                        </>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-gray-400 font-medium px-1">
                <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    Auto-refreshes every 30s · Last updated {updatedAt}
                </div>
                <button
                    onClick={() => refetch()}
                    className="flex items-center gap-1 hover:text-purple-600 transition-colors"
                >
                    <RefreshCw size={12} /> Refresh now
                </button>
            </div>
        </div>
    );
};
