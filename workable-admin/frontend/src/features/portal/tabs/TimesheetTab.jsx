import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTimesheet } from '../../../api/portal';
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, AlertCircle, TrendingUp, AlertTriangle } from 'lucide-react';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function fmt(mins) {
  if (!mins && mins !== 0) return '—';
  if (mins === 0) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2,'0')}m` : `${m}m`;
}

function fmtTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12: true });
}

const workTypeStyles = {
  office:      { label: 'Office',      color: '#2563EB', bg: '#DBEAFE' },
  remote:      { label: 'Remote',      color: '#0D9488', bg: '#CCFBF1' },
  client_site: { label: 'Client site', color: '#7C3AED', bg: '#EDE9FE' },
};

const approvalStyles = {
  approved:     { label: 'Approved',     color: '#16A34A', bg: '#DCFCE7' },
  needs_review: { label: 'Needs review', color: '#D97706', bg: '#FEF3C7' },
  pending:      { label: 'Pending',      color: '#6B7280', bg: '#F3F4F6' },
};

function groupByWeek(records) {
  if (!records.length) return [];
  const weeks = [];
  let currentWeek = [];
  records.forEach((r, i) => {
    currentWeek.push(r);
    const date = new Date(r.work_date);
    const isEndOfWeek = date.getDay() === 0 || i === records.length - 1;
    if (isEndOfWeek) { weeks.push(currentWeek); currentWeek = []; }
  });
  return weeks;
}

export const TimesheetTab = () => {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year,  setYear]  = useState(today.getFullYear());

  const { data, isLoading } = useQuery({
    queryKey: ['timesheet', month, year],
    queryFn: () => getTimesheet(month, year),
  });

  const records  = data?.records  || [];
  const summary  = data?.summary  || {};
  const schedule = data?.schedule || {};
  const weeks    = groupByWeek(records);
  const todayStr = today.toISOString().split('T')[0];

  const prevMonth = () => { if (month === 1) { setMonth(12); setYear(y=>y-1); } else setMonth(m=>m-1); };
  const nextMonth = () => { if (month===12) { setMonth(1); setYear(y=>y+1); } else setMonth(m=>m+1); };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="h-8 w-8 rounded-xl hover:bg-gray-100 flex items-center justify-center border border-gray-200 transition-colors">
            <ChevronLeft size={15} className="text-gray-600" />
          </button>
          <h2 className="text-base font-black italic text-gray-900 uppercase tracking-tight">
            {MONTHS[month - 1]} {year}
          </h2>
          <button onClick={nextMonth} className="h-8 w-8 rounded-xl hover:bg-gray-100 flex items-center justify-center border border-gray-200 transition-colors">
            <ChevronRight size={15} className="text-gray-600" />
          </button>
        </div>

        {/* Work schedule quick reference */}
        {Object.keys(schedule).length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <Clock size={12} />
            <span>
              {(() => {
                const workingDays = Object.values(schedule).filter(s => s.is_working_day);
                if (!workingDays.length) return 'No schedule set';
                const first = workingDays[0];
                return `${first.start_time} – ${first.end_time} · ${first.break_minutes}m break`;
              })()}
            </span>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Days worked',   value: summary.total_days_worked ?? 0, Icon: CheckCircle2, color: '#16A34A', bg: '#DCFCE7' },
          { label: 'Total hours',   value: fmt(summary.total_minutes),      Icon: Clock,        color: '#7C3AED', bg: '#EDE9FE' },
          { label: 'Overtime',      value: fmt(summary.total_overtime),      Icon: TrendingUp,   color: '#2563EB', bg: '#DBEAFE' },
          { label: 'Late days',     value: summary.total_late_days ?? 0,    Icon: AlertTriangle,color: '#D97706', bg: '#FEF3C7' },
          { label: 'Needs review',  value: summary.pending_review ?? 0,     Icon: AlertCircle,  color: '#DC2626', bg: '#FFE4E6' },
        ].map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <p className="text-lg font-black" style={{ color }}>{value}</p>
              <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 h-64 animate-pulse" />
      ) : records.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400 font-medium">No timesheet records for {MONTHS[month - 1]} {year}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Date','Clock in','Clock out','Break','Worked','Expected','Overtime','Status'].map(h => (
                    <th key={h} className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, wi) => (
                  <>
                    {week.map(r => {
                      const dateObj = new Date(r.work_date);
                      const dateKey = r.work_date?.split('T')[0] || r.work_date;
                      const isToday  = dateKey === todayStr;
                      const isActive = r.status === 'working';
                      const isLate   = r.is_late;
                      const sched    = r.schedule;
                      const ap       = approvalStyles[r.approval_status] || approvalStyles.pending;

                      return (
                        <tr
                          key={r.id}
                          className={`border-b border-gray-50 transition-colors ${
                            isActive ? 'bg-green-50/40' : isLate ? 'bg-amber-50/30' : 'hover:bg-gray-50/40'
                          }`}
                        >
                          {/* Date */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div>
                              <span className={`text-sm font-bold ${isToday ? 'text-purple-600' : 'text-gray-800'}`}>
                                {dateObj.toLocaleDateString('en-GB', { weekday:'short', day:'2-digit', month:'short' })}
                              </span>
                              {isLate && (
                                <span className="ml-2 text-[9px] font-black uppercase bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                                  Late {r.late_by_minutes}m
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Clock in */}
                          <td className="py-3 px-4">
                            <div>
                              <span className={`text-sm font-medium ${isLate ? 'text-amber-600 font-bold' : 'text-gray-700'}`}>
                                {fmtTime(r.clocked_in_at)}
                              </span>
                              {sched?.start_time && (
                                <p className="text-[10px] text-gray-400">Sched: {sched.start_time}</p>
                              )}
                            </div>
                          </td>

                          {/* Clock out */}
                          <td className="py-3 px-4">
                            {isActive ? (
                              <span className="text-xs font-black text-green-600 flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse inline-block" /> Active
                              </span>
                            ) : (
                              <div>
                                <span className="text-sm font-medium text-gray-700">{fmtTime(r.clocked_out_at)}</span>
                                {sched?.end_time && (
                                  <p className="text-[10px] text-gray-400">Sched: {sched.end_time}</p>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Break */}
                          <td className="py-3 px-4">
                            <div>
                              <span className="text-sm font-medium text-gray-500">{fmt(r.total_break_minutes)}</span>
                              {sched?.break_minutes > 0 && (
                                <p className="text-[10px] text-gray-400">Alloc: {sched.break_minutes}m</p>
                              )}
                            </div>
                          </td>

                          {/* Worked */}
                          <td className="py-3 px-4">
                            <span className="text-sm font-black text-gray-800">{fmt(r.worked_minutes)}</span>
                          </td>

                          {/* Expected */}
                          <td className="py-3 px-4">
                            {sched?.expected_minutes > 0 ? (
                              <span className="text-sm font-medium text-gray-500">{fmt(sched.expected_minutes)}</span>
                            ) : (
                              <span className="text-gray-300 text-sm">—</span>
                            )}
                          </td>

                          {/* Overtime */}
                          <td className="py-3 px-4">
                            {r.overtime_minutes > 0 ? (
                              <span className="text-sm font-black text-blue-600">+{fmt(r.overtime_minutes)}</span>
                            ) : (
                              <span className="text-sm text-gray-300">—</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black" style={{ color: ap.color, background: ap.bg }}>
                              {ap.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {/* Weekly subtotal */}
                    <tr key={`w${wi}-total`} className="bg-gray-50/80">
                      <td className="py-2 px-4 text-[10px] font-black uppercase tracking-wider text-gray-400" colSpan={3}>
                        Week {wi + 1} total
                      </td>
                      <td className="py-2 px-4 text-xs font-black text-gray-600">
                        {fmt(week.reduce((s,r) => s + (r.total_break_minutes||0), 0))}
                      </td>
                      <td className="py-2 px-4 text-xs font-black text-purple-700">
                        {fmt(week.reduce((s,r) => s + (r.worked_minutes||0), 0))}
                      </td>
                      <td className="py-2 px-4 text-xs font-black text-gray-400">
                        {fmt(week.reduce((s,r) => s + (r.schedule?.expected_minutes||0), 0))}
                      </td>
                      <td className="py-2 px-4 text-xs font-black text-blue-600">
                        {week.some(r => r.overtime_minutes > 0) ? `+${fmt(week.reduce((s,r) => s + (r.overtime_minutes||0), 0))}` : '—'}
                      </td>
                      <td />
                    </tr>
                  </>
                ))}

                {/* Monthly footer */}
                <tr className="bg-purple-50 border-t-2 border-purple-100">
                  <td className="py-3 px-4 text-xs font-black text-purple-700 uppercase tracking-wider" colSpan={3}>Monthly total</td>
                  <td className="py-3 px-4 text-sm font-black text-gray-700">{fmt(records.reduce((s,r) => s + (r.total_break_minutes||0), 0))}</td>
                  <td className="py-3 px-4 text-sm font-black text-purple-700">{fmt(summary.total_minutes)}</td>
                  <td className="py-3 px-4 text-sm font-black text-gray-500">{fmt(records.reduce((s,r) => s + (r.schedule?.expected_minutes||0), 0))}</td>
                  <td className="py-3 px-4 text-sm font-black text-blue-700">+{fmt(summary.total_overtime)}</td>
                  <td className="py-3 px-4 text-xs font-medium text-amber-600">{summary.pending_review} pending</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
