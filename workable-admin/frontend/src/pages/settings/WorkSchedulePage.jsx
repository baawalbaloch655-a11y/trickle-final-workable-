import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/axios';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';
import { Clock, Save, CalendarDays, Timer } from 'lucide-react';

const DAYS = [
  { dow: 1, label: 'Monday' },
  { dow: 2, label: 'Tuesday' },
  { dow: 3, label: 'Wednesday' },
  { dow: 4, label: 'Thursday' },
  { dow: 5, label: 'Friday' },
  { dow: 6, label: 'Saturday' },
  { dow: 7, label: 'Sunday' },
];

function fmtHours(mins) {
  if (!mins) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function WorkSchedulePage() {
  const addToast    = useToastStore(s => s.addToast);
  const queryClient = useQueryClient();
  const { company, setAuth, user, token } = useAuthStore();
  const [schedule, setSchedule] = useState(null);

  // ── Work schedule ──────────────────────────────────────────────────────────
  const { data, isLoading } = useQuery({
    queryKey: ['work-schedule'],
    queryFn: () => apiClient.get('/work-schedule').then(r => r.data),
  });

  useEffect(() => {
    if (data) {
      const map = {};
      data.forEach(d => { map[d.day_of_week] = d; });
      setSchedule(DAYS.map(day => {
        const existing = map[day.dow];
        return {
          day_of_week:    day.dow,
          label:          day.label,
          start_time:     existing?.start_time?.slice(0, 5) ?? '09:00',
          end_time:       existing?.end_time?.slice(0, 5)   ?? '17:00',
          break_minutes:  existing?.break_minutes ?? 60,
          is_working_day: existing?.is_working_day ?? (day.dow <= 5),
        };
      }));
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (payload) => apiClient.put('/work-schedule', { schedule: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries(['work-schedule']);
      addToast('Work schedule saved', 'success');
    },
    onError: () => addToast('Failed to save schedule', 'error'),
  });

  const update = (dow, field, value) => {
    setSchedule(prev => prev.map(d =>
      d.day_of_week === dow ? { ...d, [field]: value } : d
    ));
  };

  const expectedMins = (row) => {
    if (!row.is_working_day) return 0;
    const [sh, sm] = row.start_time.split(':').map(Number);
    const [eh, em] = row.end_time.split(':').map(Number);
    return Math.max(0, (eh * 60 + em) - (sh * 60 + sm) - (row.break_minutes || 0));
  };

  // ── Leave unit setting ─────────────────────────────────────────────────────
  const { data: companySettings } = useQuery({
    queryKey: ['company-settings'],
    queryFn: () => apiClient.get('/company-settings').then(r => r.data),
  });

  const [leaveUnit, setLeaveUnit] = useState(company?.leave_unit ?? 'days');

  useEffect(() => {
    if (companySettings?.leave_unit) setLeaveUnit(companySettings.leave_unit);
  }, [companySettings]);

  const leaveUnitMutation = useMutation({
    mutationFn: (unit) => apiClient.put('/company-settings', { leave_unit: unit }),
    onSuccess: (res) => {
      const newUnit = res.data.leave_unit;
      setLeaveUnit(newUnit);
      // Update the company in the auth store so it persists
      const updatedCompany = { ...company, leave_unit: newUnit };
      setAuth(user, token, updatedCompany);
      queryClient.invalidateQueries(['company-settings']);
      addToast(`Leave tracking set to ${newUnit === 'hours' ? 'Hours' : 'Days'}`, 'success');
    },
    onError: () => addToast('Failed to update leave unit', 'error'),
  });

  if (isLoading || !schedule) {
    return <div className="p-8 animate-pulse text-gray-400 italic">Loading schedule...</div>;
  }

  const weeklyMins = schedule.reduce((s, d) => s + expectedMins(d), 0);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">

      {/* ── Leave Unit Setting ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-black italic uppercase tracking-tight text-gray-900">
              Leave Tracking Unit
            </h2>
            <p className="text-xs text-gray-400 font-medium mt-1">
              Choose how leave is measured across the company. Affects all balances, requests and displays.
            </p>
          </div>
          {leaveUnitMutation.isPending && (
            <span className="text-[10px] text-purple-500 font-bold italic animate-pulse">Saving...</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5">
          {/* Days option */}
          <button
            type="button"
            onClick={() => leaveUnitMutation.mutate('days')}
            disabled={leaveUnitMutation.isPending}
            className={`flex items-start gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
              leaveUnit === 'days'
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-100 bg-gray-50 hover:border-gray-200'
            }`}
          >
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              leaveUnit === 'days' ? 'bg-purple-600' : 'bg-gray-200'
            }`}>
              <CalendarDays size={18} className={leaveUnit === 'days' ? 'text-white' : 'text-gray-400'} />
            </div>
            <div>
              <p className={`text-sm font-black ${leaveUnit === 'days' ? 'text-purple-800' : 'text-gray-700'}`}>
                Days
              </p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                Employees request full or half days. Balances shown in days (e.g. 20 days annual).
              </p>
              {leaveUnit === 'days' && (
                <span className="mt-2 inline-block text-[10px] font-black uppercase tracking-wider text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </div>
          </button>

          {/* Hours option */}
          <button
            type="button"
            onClick={() => leaveUnitMutation.mutate('hours')}
            disabled={leaveUnitMutation.isPending}
            className={`flex items-start gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
              leaveUnit === 'hours'
                ? 'border-teal-500 bg-teal-50'
                : 'border-gray-100 bg-gray-50 hover:border-gray-200'
            }`}
          >
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              leaveUnit === 'hours' ? 'bg-teal-600' : 'bg-gray-200'
            }`}>
              <Timer size={18} className={leaveUnit === 'hours' ? 'text-white' : 'text-gray-400'} />
            </div>
            <div>
              <p className={`text-sm font-black ${leaveUnit === 'hours' ? 'text-teal-800' : 'text-gray-700'}`}>
                Hours
              </p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                Employees request specific hours. Balances shown in hours (e.g. 160 hrs annual).
              </p>
              {leaveUnit === 'hours' && (
                <span className="mt-2 inline-block text-[10px] font-black uppercase tracking-wider text-teal-600 bg-teal-100 px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </div>
          </button>
        </div>

        {leaveUnit === 'hours' && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700 font-medium">
            <strong>Note:</strong> Existing leave balances are stored as numbers — make sure your balances reflect hours (e.g. update Annual from 20 → 160 for 20 × 8h days).
          </div>
        )}
      </div>

      {/* ── Work Schedule ──────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-black italic uppercase tracking-tight text-gray-900">Work Schedule</h2>
            <p className="text-xs text-gray-400 font-medium mt-1">
              Set working hours per day — used to calculate overtime and late arrivals.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Weekly hours</p>
              <p className="text-xl font-black text-purple-600">{fmtHours(weeklyMins)}</p>
            </div>
            <button
              onClick={() => saveMutation.mutate(schedule.map(d => ({
                day_of_week:    d.day_of_week,
                start_time:     d.start_time,
                end_time:       d.end_time,
                break_minutes:  Number(d.break_minutes),
                is_working_day: d.is_working_day,
              })))}
              disabled={saveMutation.isPending}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
            >
              <Save size={14} />
              {saveMutation.isPending ? 'Saving...' : 'Save Schedule'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid grid-cols-[140px_1fr_1fr_140px_100px_80px] gap-0 bg-gray-50 border-b border-gray-100 px-5 py-3">
            {['Day', 'Start time', 'End time', 'Break', 'Expected', 'Working'].map(h => (
              <p key={h} className="text-[10px] font-black uppercase tracking-widest text-gray-400">{h}</p>
            ))}
          </div>

          {schedule.map((row, i) => {
            const expected = expectedMins(row);
            const isWeekend = row.day_of_week >= 6;
            return (
              <div
                key={row.day_of_week}
                className={`grid grid-cols-[140px_1fr_1fr_140px_100px_80px] gap-0 items-center px-5 py-4 ${
                  i < schedule.length - 1 ? 'border-b border-gray-50' : ''
                } ${!row.is_working_day ? 'bg-gray-50/50 opacity-60' : 'hover:bg-gray-50/30'} transition-colors`}
              >
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${row.is_working_day ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <span className={`text-sm font-black italic ${isWeekend ? 'text-gray-400' : 'text-gray-800'}`}>
                    {row.label}
                  </span>
                </div>
                <input type="time" value={row.start_time} disabled={!row.is_working_day}
                  onChange={e => update(row.day_of_week, 'start_time', e.target.value)}
                  className="w-32 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed" />
                <input type="time" value={row.end_time} disabled={!row.is_working_day}
                  onChange={e => update(row.day_of_week, 'end_time', e.target.value)}
                  className="w-32 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed" />
                <div className="flex items-center gap-2">
                  <input type="number" min={0} max={240} step={15} value={row.break_minutes} disabled={!row.is_working_day}
                    onChange={e => update(row.day_of_week, 'break_minutes', e.target.value)}
                    className="w-20 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed" />
                  <span className="text-xs text-gray-400 font-medium">min</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={13} className="text-gray-300" />
                  <span className={`text-sm font-black ${expected > 0 ? 'text-purple-600' : 'text-gray-300'}`}>
                    {expected > 0 ? fmtHours(expected) : '—'}
                  </span>
                </div>
                <button type="button"
                  onClick={() => update(row.day_of_week, 'is_working_day', !row.is_working_day)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${row.is_working_day ? 'bg-purple-600' : 'bg-gray-200'}`}>
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${row.is_working_day ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Working days / week', value: schedule.filter(d => d.is_working_day).length },
            { label: 'Daily hours (avg)',    value: schedule.filter(d => d.is_working_day).length > 0
                ? fmtHours(Math.round(weeklyMins / schedule.filter(d => d.is_working_day).length))
                : '—' },
            { label: 'Weekly hours total',  value: fmtHours(weeklyMins) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <p className="text-2xl font-black text-purple-600">{value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
