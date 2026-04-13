import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clockIn, clockOut, getPortalDashboard } from '../../api/portal';
import {
  Clock, Play, Square, AlertCircle, CalendarDays, Users,
  User, LayoutDashboard, CalendarCheck, Timer, Globe,
  ShieldCheck, ClipboardList, Sun, Sunset, Moon, Star,
  ChevronRight, Sparkles, TrendingUp, Coffee
} from 'lucide-react';

import { LeaveBalanceTab }     from './tabs/LeaveBalanceTab';
import { TeamCalendarTab }     from './tabs/TeamCalendarTab';
import { WhosInTab }           from './tabs/WhosInTab';
import { PublicHolidaysTab }   from './tabs/PublicHolidaysTab';
import { TimesheetTab }        from './tabs/TimesheetTab';
import { MyProfileTab }        from './tabs/MyProfileTab';
import { DirectoryTab }        from './tabs/DirectoryTab';
import { PendingApprovalsTab } from './tabs/PendingApprovalsTab';
import { AdminOverviewTab }    from './tabs/AdminOverviewTab';

// ─── Tab definitions ─────────────────────────────────────────────────────────

const TAB_GROUPS = [
  {
    id: 'me',
    label: 'Me',
    tabs: [
      { id: 'home',      label: 'Home',       icon: LayoutDashboard, module: null /* always visible */ },
      { id: 'leave',     label: 'Leave',       icon: CalendarDays,    module: 'leave_balances'   },
      { id: 'timesheet', label: 'Timesheet',   icon: Timer,           module: 'own_timesheet'    },
      { id: 'profile',   label: 'My Profile',  icon: User,            module: 'own_profile'      },
    ],
  },
  {
    id: 'team',
    label: 'Team',
    tabs: [
      { id: 'whos-in',    label: "Who's In",   icon: Users,           module: 'whos_in_out'     },
      { id: 'calendar',   label: 'Calendar',   icon: CalendarCheck,   module: 'team_calendar'   },
      { id: 'colleagues', label: 'Directory',  icon: Users,           module: 'directory'       },
      { id: 'holidays',   label: 'Holidays',   icon: Globe,           module: 'public_holidays' },
    ],
  },
  {
    id: 'manage',
    label: 'Manage',
    tabs: [
      { id: 'approvals', label: 'Approvals',     icon: ShieldCheck,  module: 'approve_leave'    },
      { id: 'admin',     label: 'Attendance',    icon: ClipboardList, module: 'attendance_board' },
    ],
  },
];

const TAB_COMPONENTS = {
  leave:      LeaveBalanceTab,
  calendar:   TeamCalendarTab,
  'whos-in':  WhosInTab,
  holidays:   PublicHolidaysTab,
  timesheet:  TimesheetTab,
  profile:    MyProfileTab,
  colleagues: DirectoryTab,
  approvals:  PendingApprovalsTab,
  admin:      AdminOverviewTab,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good morning',   Icon: Sun    };
  if (h < 17) return { text: 'Good afternoon', Icon: Sunset };
  return              { text: 'Good evening',   Icon: Moon   };
}

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="font-mono tabular-nums">
      {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

function ElapsedTimer({ since, accumulatedMins = 0 }) {
  const [elapsed, setElapsed] = useState('');
  useEffect(() => {
    const calc = () => {
      const sessionSecs = Math.floor((Date.now() - new Date(since).getTime()) / 1000);
      const totalSecs   = sessionSecs + (accumulatedMins * 60);
      const h = Math.floor(totalSecs / 3600).toString().padStart(2, '0');
      const m = Math.floor((totalSecs % 3600) / 60).toString().padStart(2, '0');
      const s = (totalSecs % 60).toString().padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [since, accumulatedMins]);
  return <span className="font-mono tabular-nums text-green-600 font-black">{elapsed}</span>;
}

// ─── Clock widget (sidebar) ───────────────────────────────────────────────────

function ClockWidget({ attendance, onClockIn, onClockOut, isLoading }) {
  const isClockedIn  = !!attendance?.clocked_in_at && !attendance?.clocked_out_at;
  const isOnBreak    = !!attendance?.clocked_out_at && !!attendance?.clocked_in_at;
  const accumulatedMins = attendance?.worked_minutes ?? 0;
  const workedDisplay = accumulatedMins > 0
    ? `${Math.floor(accumulatedMins / 60)}h ${accumulatedMins % 60}m` : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-violet-600 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Clock size={13} className="opacity-80" />
          <span className="text-[10px] font-black uppercase tracking-widest opacity-90">Attendance</span>
        </div>
        <div className="text-white text-xs font-bold opacity-90"><LiveClock /></div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Status */}
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
          isClockedIn ? 'bg-green-50 text-green-700' : isOnBreak ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${
            isClockedIn ? 'bg-green-500 animate-pulse' : isOnBreak ? 'bg-amber-500 animate-pulse' : 'bg-gray-300'
          }`} />
          {isClockedIn ? 'Working' : isOnBreak ? 'On break' : 'Not clocked in'}
        </div>

        {/* Time display */}
        <div>
          {isClockedIn && (
            <>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Total today</p>
              <p className="text-xl mt-0.5"><ElapsedTimer since={attendance.clocked_in_at} accumulatedMins={accumulatedMins} /></p>
            </>
          )}
          {isOnBreak && (
            <>
              <p className="text-[9px] text-amber-500 font-bold uppercase tracking-wider">Worked so far</p>
              <p className="text-xl font-black text-amber-600 mt-0.5">{workedDisplay ?? '0h 0m'}</p>
            </>
          )}
          {!attendance && (
            <p className="text-xs font-black text-gray-300 italic">No shift started</p>
          )}
        </div>

        {/* Clock in/out info */}
        {attendance?.clocked_in_at && (
          <div className="flex items-center gap-3 text-[10px] text-gray-400 font-bold flex-wrap">
            <span className="flex items-center gap-1">
              <Play size={8} className="text-green-500" fill="currentColor" />
              {new Date(attendance.clocked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
            {attendance?.clocked_out_at && (
              <span className="flex items-center gap-1">
                <Square size={8} className="text-amber-500" fill="currentColor" />
                {new Date(attendance.clocked_out_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        )}

        {/* Action button */}
        {isClockedIn ? (
          <button onClick={onClockOut} disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-500 hover:bg-red-600 active:scale-95 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50 shadow-sm shadow-red-200">
            {isLoading ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Square size={11} fill="currentColor" />}
            Take a Break
          </button>
        ) : isOnBreak ? (
          <button onClick={onClockIn} disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50 shadow-sm shadow-amber-200">
            {isLoading ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play size={11} fill="currentColor" />}
            Resume Work
          </button>
        ) : (
          <button onClick={onClockIn} disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-green-500 hover:bg-green-600 active:scale-95 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50 shadow-sm shadow-green-200">
            {isLoading ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play size={11} fill="currentColor" />}
            Clock In
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Leave balance mini widget (sidebar) ──────────────────────────────────────

function LeaveWidget({ balance, leaveUnit = 'days', onNavigate }) {
  if (!balance) return null;
  const unit = leaveUnit === 'hours' ? 'h' : 'd';
  const items = [
    { label: 'Annual',   value: balance.annual_remaining,   color: 'text-purple-600', bar: 'bg-purple-500' },
    { label: 'Sick',     value: balance.sick_remaining,     color: 'text-blue-500',   bar: 'bg-blue-400'   },
    { label: 'Birthday', value: balance.birthday_remaining, color: 'text-pink-500',   bar: 'bg-pink-400'   },
  ];
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Leave Balance</p>
        <button onClick={onNavigate} className="text-[10px] font-black text-purple-600 hover:text-purple-800 uppercase tracking-wide">
          Details →
        </button>
      </div>
      <div className="space-y-2.5">
        {items.map(({ label, value, color, bar }) => (
          <div key={label}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-gray-500">{label}</span>
              <span className={`text-[11px] font-black ${color}`}>{value ?? 0}{unit}</span>
            </div>
            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full ${bar} rounded-full`} style={{ width: `${Math.min(100, ((value ?? 0) / 30) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Next holiday widget (sidebar) ────────────────────────────────────────────

function NextHolidayWidget({ dashboard }) {
  const holidays = dashboard?.holidays ?? [];
  const next = holidays[0];
  if (!next) return null;

  const daysUntil = Math.ceil((new Date(next.date) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Star size={12} className="text-indigo-400" />
        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Next Holiday</p>
      </div>
      <p className="text-sm font-black text-indigo-900">{next.name}</p>
      <p className="text-xs text-indigo-500 font-medium mt-0.5">
        {new Date(next.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </p>
      <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 rounded-full">
        <span className="text-[10px] font-black text-indigo-700">
          {daysUntil <= 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
        </span>
      </div>
    </div>
  );
}

// ─── Home tab ─────────────────────────────────────────────────────────────────

function HomeTab({ dashboard, attendance, onNavigate, onClockIn, onClockOut, isClockLoading, clockError }) {
  const isClockedIn = !!attendance?.clocked_in_at && !attendance?.clocked_out_at;
  const isOnBreak   = !!attendance?.clocked_out_at && !!attendance?.clocked_in_at;
  const accumulatedMins = attendance?.worked_minutes ?? 0;
  const workedDisplay = accumulatedMins > 0
    ? `${Math.floor(accumulatedMins / 60)}h ${accumulatedMins % 60}m` : '0h 0m';

  const leaveUnit = dashboard?.leave_unit ?? 'days';
  const unitLabel = leaveUnit === 'hours' ? 'hrs' : 'days';

  const pending = dashboard?.pending_approvals?.filter(r => r.status === 'pending') ?? [];
  const balance = dashboard?.balance;
  const holidays = dashboard?.holidays ?? [];
  const nextHoliday = holidays[0];
  const daysUntil = nextHoliday
    ? Math.ceil((new Date(nextHoliday.date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const quickCards = [
    {
      label: 'Annual leave left',
      value: `${balance?.annual_remaining ?? 0} ${unitLabel}`,
      sub: `${balance?.annual_used ?? 0} used`,
      color: 'from-purple-500 to-violet-600',
      onClick: () => onNavigate('leave'),
    },
    {
      label: "Today's attendance",
      value: isClockedIn ? <ElapsedTimer since={attendance.clocked_in_at} accumulatedMins={accumulatedMins} />
           : isOnBreak   ? workedDisplay
           : 'Not started',
      sub: isClockedIn ? 'Currently working' : isOnBreak ? 'On break' : 'Clock in to start',
      color: isClockedIn ? 'from-green-500 to-emerald-600' : isOnBreak ? 'from-amber-400 to-orange-500' : 'from-gray-400 to-gray-500',
      onClick: null,
    },
    {
      label: 'Pending approvals',
      value: pending.length,
      sub: pending.length > 0 ? 'Need your review' : 'All caught up',
      color: pending.length > 0 ? 'from-red-500 to-rose-600' : 'from-teal-500 to-cyan-600',
      onClick: () => onNavigate('approvals'),
      hidden: !dashboard?.accessible_modules?.approve_leave,
    },
    {
      label: 'Next holiday',
      value: nextHoliday?.name ?? '—',
      sub: daysUntil != null ? (daysUntil <= 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`) : 'None upcoming',
      color: 'from-indigo-500 to-blue-600',
      onClick: () => onNavigate('holidays'),
    },
  ].filter(c => !c.hidden);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Quick stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickCards.map((card, i) => (
          <div
            key={i}
            onClick={card.onClick ?? undefined}
            className={`bg-gradient-to-br ${card.color} rounded-2xl p-4 text-white shadow-sm ${card.onClick ? 'cursor-pointer hover:opacity-90 active:scale-95 transition-all' : ''}`}
          >
            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{card.label}</p>
            <p className="text-xl font-black mt-1 leading-tight">{card.value}</p>
            <p className="text-[11px] opacity-70 font-medium mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Clock + Leave row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Clock-in card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Clock size={14} className="text-purple-500" /> Today's Shift
            </h3>
            <LiveClock />
          </div>

          <div className="flex items-center gap-4">
            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 ${
              isClockedIn ? 'bg-green-50' : isOnBreak ? 'bg-amber-50' : 'bg-gray-50'
            }`}>
              {isClockedIn ? <TrendingUp size={28} className="text-green-500" />
               : isOnBreak ? <Coffee size={28} className="text-amber-500" />
               : <Clock size={28} className="text-gray-300" />}
            </div>
            <div className="flex-1">
              {isClockedIn && (
                <>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Working for</p>
                  <p className="text-2xl font-black">
                    <ElapsedTimer since={attendance.clocked_in_at} accumulatedMins={accumulatedMins} />
                  </p>
                </>
              )}
              {isOnBreak && (
                <>
                  <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">On break — worked</p>
                  <p className="text-2xl font-black text-amber-600">{workedDisplay}</p>
                </>
              )}
              {!attendance && (
                <>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Status</p>
                  <p className="text-sm font-black text-gray-300 italic">No shift started yet</p>
                </>
              )}
            </div>
          </div>

          {clockError && (
            <div className="mt-3 flex items-center gap-2 p-2.5 bg-red-50 border border-red-100 rounded-xl text-[10px] text-red-600 font-bold">
              <AlertCircle size={11} /> {clockError}
            </div>
          )}

          <div className="mt-4">
            {isClockedIn ? (
              <button onClick={onClockOut} disabled={isClockLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 shadow-sm shadow-red-100">
                {isClockLoading ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Square size={12} fill="currentColor" />}
                Take a Break
              </button>
            ) : isOnBreak ? (
              <button onClick={onClockIn} disabled={isClockLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 shadow-sm shadow-amber-100">
                {isClockLoading ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play size={12} fill="currentColor" />}
                Resume Work
              </button>
            ) : (
              <button onClick={onClockIn} disabled={isClockLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 shadow-sm shadow-green-100">
                {isClockLoading ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play size={12} fill="currentColor" />}
                Clock In
              </button>
            )}
          </div>
        </div>

        {/* Leave balances card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <CalendarDays size={14} className="text-purple-500" /> Leave Balances
            </h3>
            <button onClick={() => onNavigate('leave')}
              className="text-[10px] font-black text-purple-600 hover:text-purple-800 uppercase tracking-wide flex items-center gap-1">
              Request Leave <ChevronRight size={12} />
            </button>
          </div>
          {balance ? (
            <div className="space-y-3">
              {[
                { label: 'Annual Leave',   value: balance.annual_remaining,   total: balance.annual_total,   color: 'bg-purple-500', text: 'text-purple-700' },
                { label: 'Sick Leave',     value: balance.sick_remaining,     total: balance.sick_total,     color: 'bg-blue-400',   text: 'text-blue-700'   },
                { label: 'Birthday Leave', value: balance.birthday_remaining, total: balance.birthday_total, color: 'bg-pink-400',   text: 'text-pink-700'   },
              ].map(({ label, value, total, color, text }) => {
                const pct = total > 0 ? Math.min(100, ((value ?? 0) / total) * 100) : 0;
                return (
                  <div key={label}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-bold text-gray-600">{label}</span>
                      <span className={`text-xs font-black ${text}`}>{value ?? 0} / {total ?? 0} {unitLabel}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-300 italic font-medium">No balance data available</p>
          )}
        </div>
      </div>

      {/* Quick navigation */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Quick Access</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Who's In",  icon: Users,         id: 'whos-in',    color: 'text-green-600',  bg: 'bg-green-50'  },
            { label: 'Calendar',  icon: CalendarCheck, id: 'calendar',   color: 'text-blue-600',   bg: 'bg-blue-50'   },
            { label: 'Directory', icon: User,          id: 'colleagues', color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: 'Holidays',  icon: Globe,         id: 'holidays',   color: 'text-amber-600',  bg: 'bg-amber-50'  },
          ].map(({ label, icon: Icon, id, color, bg }) => (
            <button key={id} onClick={() => onNavigate(id)}
              className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all active:scale-95 text-left">
              <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                <Icon size={16} className={color} />
              </div>
              <span className="text-sm font-black text-gray-700">{label}</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export const EmployeePortalPage = () => {
  const queryClient  = useQueryClient();
  const [activeTabId, setActiveTabId] = useState('home');
  const [clockError,  setClockError]  = useState(null);

  const { data: dashboard, isLoading, error } = useQuery({
    queryKey: ['portal-dashboard'],
    queryFn: getPortalDashboard,
    refetchInterval: 60000,
  });

  const clockInMutation = useMutation({
    mutationFn: clockIn,
    onSuccess: () => { setClockError(null); queryClient.invalidateQueries({ queryKey: ['portal-dashboard'] }); },
    onError:   (err) => setClockError(err.response?.data?.message || 'Clock in failed.'),
  });

  const clockOutMutation = useMutation({
    mutationFn: clockOut,
    onSuccess: () => { setClockError(null); queryClient.invalidateQueries({ queryKey: ['portal-dashboard'] }); },
    onError:   (err) => setClockError(err.response?.data?.message || 'Clock out failed.'),
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh] flex-col gap-3">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-400 font-medium italic">Loading your portal...</p>
    </div>
  );

  if (error || !dashboard) return (
    <div className="flex items-center justify-center min-h-[60vh] flex-col gap-3">
      <AlertCircle className="text-red-300" size={40} />
      <p className="text-sm text-red-500 font-bold">Failed to load portal.</p>
    </div>
  );

  const modules       = dashboard.accessible_modules ?? {};
  const isClockLoading = clockInMutation.isPending || clockOutMutation.isPending;
  const pendingCount  = (dashboard.pending_approvals ?? []).filter(r => r.status === 'pending').length;
  const { text: greetText, Icon: GreetIcon } = greeting();

  // Build visible tabs per group
  const visibleGroups = TAB_GROUPS.map(group => ({
    ...group,
    tabs: group.tabs.filter(t => t.module === null || modules[t.module]),
  })).filter(g => g.tabs.length > 0);

  const allVisibleTabs = visibleGroups.flatMap(g => g.tabs);
  const currentTab     = allVisibleTabs.find(t => t.id === activeTabId) || allVisibleTabs[0];
  const ActiveComponent = currentTab?.id === 'home' ? null : TAB_COMPONENTS[currentTab?.id];

  const navigate = (tabId) => setActiveTabId(tabId);

  return (
    <div className="flex-1 bg-gray-50/50 min-h-full flex flex-col">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 px-6 pt-5 pb-0 shrink-0">

        {/* Top row: greeting + date */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-sm">
              <GreetIcon size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-black italic text-gray-900 uppercase tracking-tight leading-none">
                {greetText}, <span className="text-purple-600">{dashboard.employee?.first_name}</span>
              </h1>
              <p className="text-xs font-medium text-gray-400 mt-0.5 italic">
                {dashboard.employee?.department?.name && `${dashboard.employee.department.name} · `}
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Mobile clock-in button */}
          <div className="lg:hidden">
            {(() => {
              const att = dashboard.today_attendance;
              const isClockedIn = att?.clocked_in_at && !att?.clocked_out_at;
              const isOnBreak   = att?.clocked_out_at && att?.clocked_in_at;
              if (isClockedIn) return (
                <button onClick={() => clockOutMutation.mutate()} disabled={isClockLoading}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider disabled:opacity-50 active:scale-95 transition-all">
                  <Square size={10} fill="currentColor" /> Break
                </button>
              );
              if (isOnBreak) return (
                <button onClick={() => clockInMutation.mutate()} disabled={isClockLoading}
                  className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider disabled:opacity-50 active:scale-95 transition-all">
                  <Play size={10} fill="currentColor" /> Resume
                </button>
              );
              return (
                <button onClick={() => clockInMutation.mutate()} disabled={isClockLoading}
                  className="flex items-center gap-1.5 px-3 py-2 bg-green-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider disabled:opacity-50 active:scale-95 transition-all">
                  <Play size={10} fill="currentColor" /> Clock In
                </button>
              );
            })()}
          </div>
        </div>

        {/* ── Grouped tab bar ───────────────────────────────────────────────── */}
        <div className="flex items-end gap-6 overflow-x-auto no-scrollbar">
          {visibleGroups.map((group, gi) => (
            <div key={group.id} className="flex items-end gap-1 shrink-0">
              {/* Group label */}
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-300 mr-1 mb-3 hidden sm:block">
                {group.label}
              </span>

              {group.tabs.map(tab => {
                const isActive = currentTab?.id === tab.id;
                const Icon     = tab.icon;
                const badge    = tab.id === 'approvals' && pendingCount > 0 ? pendingCount : null;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`relative flex items-center gap-1.5 px-3 pb-3 pt-1 text-[11px] font-black italic tracking-wider uppercase transition-colors whitespace-nowrap border-b-2 ${
                      isActive
                        ? 'text-purple-600 border-purple-600'
                        : 'text-gray-400 border-transparent hover:text-gray-700 hover:border-gray-200'
                    }`}
                  >
                    <Icon size={13} />
                    {tab.label}
                    {badge && (
                      <span className="ml-0.5 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Divider between groups */}
              {gi < visibleGroups.length - 1 && (
                <div className="w-px h-5 bg-gray-100 mx-2 mb-3 self-end hidden sm:block" />
              )}
            </div>
          ))}
        </div>
      </header>

      {/* ── Body ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col gap-4 w-60 shrink-0 p-4 border-r border-gray-100 bg-white overflow-y-auto">
          <ClockWidget
            attendance={dashboard.today_attendance}
            onClockIn={() => clockInMutation.mutate()}
            onClockOut={() => clockOutMutation.mutate()}
            isLoading={isClockLoading}
          />
          {clockError && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-[10px] text-red-600 font-bold">
              <AlertCircle size={11} className="shrink-0 mt-0.5" /> {clockError}
            </div>
          )}
          <LeaveWidget balance={dashboard.balance} leaveUnit={dashboard.leave_unit ?? 'days'} onNavigate={() => setActiveTabId('leave')} />
          <NextHolidayWidget dashboard={dashboard} />
        </aside>

        {/* Tab content */}
        <main className="flex-1 overflow-y-auto p-5">
          <div className="max-w-[1200px] mx-auto">
            {currentTab?.id === 'home' ? (
              <HomeTab
                dashboard={dashboard}
                attendance={dashboard.today_attendance}
                onNavigate={navigate}
                onClockIn={() => clockInMutation.mutate()}
                onClockOut={() => clockOutMutation.mutate()}
                isClockLoading={isClockLoading}
                clockError={clockError}
              />
            ) : ActiveComponent ? (
              <ActiveComponent dashboard={dashboard} />
            ) : (
              <div className="text-center py-16 text-gray-300 font-bold italic">Select a tab above</div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
