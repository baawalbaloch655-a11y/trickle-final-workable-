import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTeamCalendar } from '../../../api/portal';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';

const MONTHS  = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEKDAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const typeColors = {
    annual: '#7C3AED', sick: '#D97706', unpaid: '#6B7280',
    birthday: '#DC2626', parental: '#16A34A', comp_off: '#2563EB', other: '#9CA3AF'
};

function buildCalendar(month, year) {
    const first = new Date(year, month - 1, 1);
    const last  = new Date(year, month, 0);
    const startDay = (first.getDay() + 6) % 7; // 0=Mon
    const days = [];
    for (let i = 0; i < startDay; i++) {
        const d = new Date(year, month - 1, -startDay + i + 1);
        days.push({ date: d, current: false });
    }
    for (let d = 1; d <= last.getDate(); d++) {
        days.push({ date: new Date(year, month - 1, d), current: true });
    }
    while (days.length % 7 !== 0) {
        const d = new Date(year, month, days.length - last.getDate() - startDay + 1);
        days.push({ date: d, current: false });
    }
    return days;
}

function fmt(date) {
    if (!date) return '';
    return `${String(new Date(date).getDate()).padStart(2,'0')} ${MONTHS[new Date(date).getMonth()].slice(0,3)} ${new Date(date).getFullYear()}`;
}

export const TeamCalendarTab = () => {
    const today = new Date();
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year,  setYear]  = useState(today.getFullYear());
    const [tooltip, setTooltip] = useState(null);

    const { data, isLoading } = useQuery({
        queryKey: ['team-calendar', month, year],
        queryFn: () => getTeamCalendar(month, year)
    });

    const leaves   = data?.leaves   || [];
    const holidays = data?.holidays || [];

    // Build date-indexed maps
    const leaveMap = useMemo(() => {
        const map = {};
        leaves.forEach(l => {
            const s = new Date(l.start_date);
            const e = new Date(l.end_date);
            for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
                const key = d.toISOString().split('T')[0];
                if (!map[key]) map[key] = [];
                map[key].push(l);
            }
        });
        return map;
    }, [leaves]);

    const holidayMap = useMemo(() => {
        const map = {};
        holidays.forEach(h => { map[h.date?.split('T')[0] || h.date] = h; });
        return map;
    }, [holidays]);

    const days = useMemo(() => buildCalendar(month, year), [month, year]);

    const prevMonth = () => {
        if (month === 1) { setMonth(12); setYear(y => y - 1); }
        else setMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (month === 12) { setMonth(1); setYear(y => y + 1); }
        else setMonth(m => m + 1);
    };

    const todayStr = today.toISOString().split('T')[0];

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-5">
                    <button onClick={prevMonth} className="h-8 w-8 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors">
                        <ChevronLeft size={16} className="text-gray-600" />
                    </button>
                    <h2 className="text-base font-black italic text-gray-900 uppercase tracking-tight">
                        {MONTHS[month - 1]} {year}
                    </h2>
                    <button onClick={nextMonth} className="h-8 w-8 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors">
                        <ChevronRight size={16} className="text-gray-600" />
                    </button>
                </div>

                {/* Day labels */}
                <div className="grid grid-cols-7 mb-2">
                    {WEEKDAYS.map(d => (
                        <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-gray-400 py-1">
                            {d}
                        </div>
                    ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7 gap-1">
                    {days.map(({ date, current }, i) => {
                        const key = date.toISOString().split('T')[0];
                        const isToday    = key === todayStr;
                        const dayLeaves  = leaveMap[key] || [];
                        const holiday    = holidayMap[key];
                        const isWeekend  = [0, 6].includes(date.getDay());

                        return (
                            <div
                                key={i}
                                onClick={() => dayLeaves.length > 0 && setTooltip(tooltip?.key === key ? null : { key, dayLeaves, holiday })}
                                className={`
                                    relative min-h-[52px] rounded-xl p-1.5 cursor-pointer transition-all
                                    ${!current ? 'opacity-30' : ''}
                                    ${isToday ? 'bg-purple-600 text-white' : holiday ? 'bg-blue-50' : 'hover:bg-gray-50'}
                                `}
                            >
                                <span className={`text-xs font-bold block text-center ${
                                    isToday ? 'text-white' : isWeekend ? 'text-gray-400' : 'text-gray-700'
                                }`}>
                                    {date.getDate()}
                                </span>

                                {/* Leave dots */}
                                <div className="flex flex-wrap gap-0.5 mt-1 justify-center">
                                    {dayLeaves.slice(0, 3).map((l, li) => (
                                        <div
                                            key={li}
                                            className="h-1.5 w-1.5 rounded-full"
                                            style={{ background: typeColors[l.type] || '#9CA3AF' }}
                                        />
                                    ))}
                                    {dayLeaves.length > 3 && (
                                        <span className="text-[8px] font-black text-gray-400">+{dayLeaves.length - 3}</span>
                                    )}
                                </div>

                                {holiday && (
                                    <div className="absolute bottom-1 left-0 right-0 flex justify-center">
                                        <div className="h-1 w-1 rounded-full bg-blue-400" />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Tooltip */}
                {tooltip && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">
                            {new Date(tooltip.key).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}
                        </h4>
                        {tooltip.holiday && (
                            <div className="flex items-center gap-2 mb-2 text-sm text-blue-700 font-medium">
                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                🏖 {tooltip.holiday.name} (Public Holiday)
                            </div>
                        )}
                        <div className="space-y-2">
                            {tooltip.dayLeaves.map(l => (
                                <div key={l.id} className="flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full shrink-0" style={{ background: typeColors[l.type] }} />
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">
                                            {l.employee?.first_name} {l.employee?.last_name}
                                        </p>
                                        <p className="text-xs text-gray-400">{l.type?.replace('_',' ')} · {l.status}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Legend */}
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 flex-wrap">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                        <div className="h-3 w-3 rounded-full bg-purple-600" /> Today
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                        <div className="h-3 w-3 rounded-full bg-blue-100 border border-blue-300" /> Holiday
                    </div>
                    {Object.entries(typeColors).slice(0, 4).map(([type, color]) => (
                        <div key={type} className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                            <div className="h-3 w-3 rounded-full" style={{ background: color }} />
                            {type.replace('_',' ')}
                        </div>
                    ))}
                </div>
            </div>

            {/* People on leave this month */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-50">
                    <Users size={15} className="text-gray-400" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-gray-800">On leave this month</h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-black text-purple-600 bg-purple-50">{leaves.length}</span>
                </div>
                {leaves.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm font-medium py-8">No team members on leave this month</p>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {leaves.map(l => (
                            <div key={l.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                                <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 font-black text-sm flex items-center justify-center shrink-0">
                                    {l.employee?.first_name?.[0]}{l.employee?.last_name?.[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-800">{l.employee?.first_name} {l.employee?.last_name}</p>
                                    <p className="text-xs text-gray-400">{fmt(l.start_date)} – {fmt(l.end_date)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
                                        style={{ color: typeColors[l.type] || '#6B7280', background: '#F3F4F6' }}
                                    >
                                        {l.type?.replace('_',' ')}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                        l.status === 'approved' ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'
                                    }`}>
                                        {l.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
