import { useQuery } from '@tanstack/react-query';
import { getProfile } from '../../../api/portal';
import { Mail, Phone, MapPin, Building2, Briefcase, Calendar, Clock, CheckCircle2, Minus, ExternalLink } from 'lucide-react';

const roleColors = {
    super_admin:   { color: '#7C3AED', bg: '#EDE9FE' },
    admin:         { color: '#7C3AED', bg: '#EDE9FE' },
    employee:      { color: '#2563EB', bg: '#DBEAFE' },
    manager:       { color: '#16A34A', bg: '#DCFCE7' },
    hiring_manager:{ color: '#16A34A', bg: '#DCFCE7' },
    interviewer:   { color: '#D97706', bg: '#FEF3C7' },
};

const MODULE_LABELS = {
    leave_balances:   'Leave balances',
    request_time_off: 'Request time off',
    team_calendar:    'Team calendar',
    whos_in_out:      "Who's in / out",
    public_holidays:  'Public holidays',
    own_timesheet:    'Own timesheet',
    own_profile:      'Own profile',
    team_leave:       'View team leave',
    approve_leave:    'Approve leave',
    all_timesheets:   'All timesheets',
    attendance_board: 'Attendance board',
    company_reports:  'Company reports',
    manage_balances:  'Manage balances',
    create_on_behalf: 'Create on behalf',
};

function InfoRow({ icon: Icon, label, value, href }) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0">
            <Icon size={14} className="text-gray-300 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">{label}</p>
                {href ? (
                    <a href={href} className="text-sm font-medium text-purple-600 hover:underline truncate block mt-0.5">{value}</a>
                ) : (
                    <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{value}</p>
                )}
            </div>
        </div>
    );
}

export const MyProfileTab = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['portal-profile'],
        queryFn: getProfile,
    });

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-gray-100 h-96 animate-pulse" />
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl border border-gray-100 h-28 animate-pulse" />)}
                </div>
            </div>
        );
    }

    const { employee, user, manager, team, accessible_modules } = data || {};
    const fullName = `${user?.first_name || ''} ${user?.last_name || ''}`.trim();
    const initials = user ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase() : '??';
    
    const roleKey = user?.role?.name?.toLowerCase().replace(/ /g, '_') ?? 'employee';
    const userRoleName = (user?.role?.name || '').toLowerCase();
    const isAdmin = ['super admin', 'admin', 'recruiting admin'].includes(userRoleName);
    const roleStyle = roleColors[roleKey] || roleColors.employee;
    const role = user?.role?.name ?? '';

    const hireDate = employee?.hire_date ? new Date(employee.hire_date).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-5 items-start">
            {/* LEFT: Personal info */}
            <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    {/* Avatar + name */}
                    <div className="flex items-start gap-4 mb-5 pb-5 border-b border-gray-100">
                        <div
                            className="h-16 w-16 rounded-2xl flex items-center justify-center text-xl font-black shrink-0"
                            style={{ background: roleStyle.bg, color: roleStyle.color }}
                        >
                            {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h2 className="text-lg font-black text-gray-900">{fullName}</h2>
                            <p className="text-sm text-gray-500 font-medium mt-0.5">{user?.job_title || 'N/A'}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <span
                                    className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase"
                                    style={{ color: roleStyle.color, background: roleStyle.bg }}
                                >
                                    {role}
                                </span>
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${
                                    user?.status === 'active' ? 'text-green-600 bg-green-50' : 'text-gray-500 bg-gray-100'
                                }`}>
                                    {user?.status || 'Unknown'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Info rows */}
                    <InfoRow icon={Mail}     label="Email"       value={user?.email}       href={`mailto:${user?.email}`} />
                    <InfoRow icon={Phone}    label="Phone"       value={user?.phone}       href={`tel:${user?.phone}`} />
                    <InfoRow icon={MapPin}   label="Location"    value={employee?.location ? `${employee.location?.city}, ${employee.location?.country}` : null} />
                    <InfoRow icon={Building2} label="Department" value={employee?.department?.name} />
                    <InfoRow icon={Briefcase} label="Employee ID" value={employee?.id ? `#${employee.id}` : null} />
                    <InfoRow icon={Calendar} label="Hire date"   value={hireDate} />
                    <InfoRow icon={Clock}    label="Schedule"    value={employee?.work_schedule?.name} />
                </div>
            </div>

            {/* RIGHT: Manager + Team + Modules */}
            <div className="space-y-4">
                {/* Manager card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-4">My manager</h3>
                    {!manager ? (
                        <p className="text-sm text-gray-400 font-medium">No manager assigned</p>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-green-100 text-green-600 font-black text-sm flex items-center justify-center shrink-0">
                                {manager.user?.first_name?.[0]}{manager.user?.last_name?.[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-800 truncate">
                                    {manager.user?.first_name} {manager.user?.last_name}
                                </p>
                                <p className="text-xs text-gray-400 font-medium truncate">{manager.user?.job_title}</p>
                                {manager.user?.email && (
                                    <a href={`mailto:${manager.user.email}`} className="text-xs text-purple-500 hover:underline flex items-center gap-1 mt-0.5">
                                        <Mail size={10} />{manager.user.email}
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Team card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-4">
                        My team <span className="text-gray-300">({team?.length || 0})</span>
                    </h3>
                    {!team?.length ? (
                        <p className="text-sm text-gray-400 font-medium">No team members found</p>
                    ) : (
                        <div className="space-y-2.5">
                            {team.slice(0, 8).map(m => (
                                <div key={m.id} className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-600 font-black text-xs flex items-center justify-center shrink-0">
                                        {m.user?.first_name?.[0]}{m.user?.last_name?.[0]}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-gray-700 truncate">{m.user?.first_name} {m.user?.last_name}</p>
                                        <p className="text-xs text-gray-400 truncate">{m.user?.job_title}</p>
                                    </div>
                                    <div className="h-2 w-2 rounded-full bg-gray-300 shrink-0" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Accessible modules */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-4">My accessible modules</h3>
                    <div className="space-y-1.5">
                        {Object.entries(accessible_modules || {}).map(([mod, allowed]) => (
                            <div key={mod} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                <span className="text-sm font-medium text-gray-600">{MODULE_LABELS[mod] || mod}</span>
                                {allowed ? (
                                    <CheckCircle2 size={16} className="text-purple-500" />
                                ) : (
                                    <Minus size={16} className="text-gray-300" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
