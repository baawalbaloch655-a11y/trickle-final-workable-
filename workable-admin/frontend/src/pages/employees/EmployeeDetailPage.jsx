import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeesApi } from '../../api/employees';
import { commonApi } from '../../api/common';
import { Badge } from '../../components/ui/Badge';
import {
    ArrowLeft, Mail, Phone, Calendar, MapPin, Building2,
    User, Briefcase, Clock, DollarSign, Users, ChevronRight,
    Hash, TrendingUp, Shield, Pencil, X
} from 'lucide-react';

// ─── helpers ────────────────────────────────────────────────────────────────

const STATUS_COLORS = {
    active:     { from: '#7C3AED', to: '#4F46E5' },
    on_leave:   { from: '#D97706', to: '#B45309' },
    terminated: { from: '#6B7280', to: '#4B5563' },
};

function initials(emp) {
    return `${emp?.first_name?.[0] || ''}${emp?.last_name?.[0] || ''}`.toUpperCase();
}

function fmt(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function DetailRow({ label, value, icon: Icon }) {
    return (
        <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
            {Icon && (
                <div className="mt-0.5 p-1.5 rounded-lg bg-gray-50 shrink-0">
                    <Icon size={13} className="text-gray-400" />
                </div>
            )}
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{label}</p>
                <div className="text-sm font-bold text-gray-800 italic mt-0.5">{value || '—'}</div>
            </div>
        </div>
    );
}

// ─── Edit Modal ──────────────────────────────────────────────────────────────

function EditEmployeeModal({ employee, departments, locations, employees, onClose, onSave, saving }) {
    const handleSubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const data = Object.fromEntries(fd);
        // coerce numerics / empty strings
        if (!data.manager_id) delete data.manager_id;
        if (!data.department_id) delete data.department_id;
        if (!data.location_id) delete data.location_id;
        if (!data.salary) delete data.salary;
        if (data.termination_date === '') delete data.termination_date;
        onSave(data);
    };

    const field = (label, name, type = 'text', placeholder = '') => (
        <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase italic">{label}</label>
            <input
                name={name}
                type={type}
                defaultValue={employee[name] ?? ''}
                placeholder={placeholder}
                className="input italic w-full"
            />
        </div>
    );

    const selectField = (label, name, options, defaultVal) => (
        <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase italic">{label}</label>
            <select name={name} defaultValue={defaultVal ?? ''} className="input italic w-full">
                {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 z-10 px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-purple-600 text-white rounded-t-2xl">
                    <div>
                        <h3 className="text-base font-black italic uppercase">Edit Employee</h3>
                        <p className="text-[11px] text-purple-200 italic mt-0.5">{employee.first_name} {employee.last_name}</p>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-lg transition-all"><X size={18} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">

                    {/* Personal */}
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Personal Info</p>
                        <div className="grid grid-cols-2 gap-4">
                            {field('First Name', 'first_name', 'text', 'Jane')}
                            {field('Last Name', 'last_name', 'text', 'Smith')}
                            {field('Email', 'email', 'email', 'jane@company.com')}
                            {field('Phone', 'phone', 'tel', '+1 555 000 0000')}
                        </div>
                    </div>

                    {/* Employment */}
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Employment</p>
                        <div className="grid grid-cols-2 gap-4">
                            {field('Job Title', 'job_title', 'text', 'e.g. QA Checker')}
                            {field('Hire Date', 'hire_date', 'date')}
                            {selectField('Employment Type', 'employment_type', [
                                { value: 'full_time', label: 'Full Time' },
                                { value: 'part_time', label: 'Part Time' },
                                { value: 'contract',  label: 'Contract' },
                            ], employee.employment_type)}
                            {selectField('Status', 'status', [
                                { value: 'active',     label: 'Active' },
                                { value: 'on_leave',   label: 'On Leave' },
                                { value: 'terminated', label: 'Terminated' },
                            ], employee.status)}
                            {field('Termination Date', 'termination_date', 'date')}
                        </div>
                    </div>

                    {/* Org */}
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Organisation</p>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-gray-400 uppercase italic">Department</label>
                                <select name="department_id" defaultValue={employee.department_id ?? ''} className="input italic w-full">
                                    <option value="">None</option>
                                    {departments?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-gray-400 uppercase italic">Location</label>
                                <select name="location_id" defaultValue={employee.location_id ?? ''} className="input italic w-full">
                                    <option value="">None</option>
                                    {locations?.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1 col-span-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase italic">Manager</label>
                                <select name="manager_id" defaultValue={employee.manager_id ?? ''} className="input italic w-full">
                                    <option value="">No manager</option>
                                    {employees?.filter(e => e.id !== employee.id).map(e => (
                                        <option key={e.id} value={e.id}>
                                            {e.first_name} {e.last_name}{e.job_title ? ` — ${e.job_title}` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Compensation */}
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Compensation</p>
                        <div className="grid grid-cols-2 gap-4">
                            {field('Salary', 'salary', 'number', '0.00')}
                            {field('Currency', 'currency', 'text', 'USD')}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const TABS = ['Overview', 'Team', 'Time Off'];

// ─── Page ────────────────────────────────────────────────────────────────────

export const EmployeeDetailPage = () => {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const [tab, setTab] = useState('Overview');
    const [showEdit, setShowEdit] = useState(false);

    const { data: employee, isLoading } = useQuery({
        queryKey: ['employee', id],
        queryFn: () => employeesApi.getEmployee(id),
    });

    const { data: departments } = useQuery({ queryKey: ['departments'], queryFn: commonApi.getDepartments });
    const { data: locations }   = useQuery({ queryKey: ['locations'],   queryFn: commonApi.getLocations });
    const { data: allEmployees } = useQuery({
        queryKey: ['employees-all'],
        queryFn: () => employeesApi.getEmployees({ per_page: 200 }),
        select: (d) => d?.data ?? d ?? [],
        staleTime: 60_000,
    });

    const updateMutation = useMutation({
        mutationFn: (data) => employeesApi.updateEmployee(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['employee', id]);
            queryClient.invalidateQueries(['employees-all']);
            queryClient.invalidateQueries(['departments-org']);
            setShowEdit(false);
        },
    });

    if (isLoading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-40 bg-gray-100 rounded-2xl" />
                <div className="h-64 bg-gray-100 rounded-2xl" />
            </div>
        );
    }
    if (!employee) return <div className="p-8 text-center text-red-500 italic font-bold">Employee not found</div>;

    const colors = STATUS_COLORS[employee.status] ?? STATUS_COLORS.active;
    const empType = employee.employment_type?.replace(/_/g, ' ') ?? '—';

    return (
        <div className="space-y-5 animate-in fade-in duration-500">

            {/* Back */}
            <div className="flex items-center justify-between">
                <Link to="/employees" className="inline-flex items-center gap-1.5 text-[11px] font-black italic uppercase text-gray-400 hover:text-purple-600 transition-colors">
                    <ArrowLeft size={13} /> All Employees
                </Link>
                <button
                    onClick={() => setShowEdit(true)}
                    className="flex items-center gap-2 px-4 py-2 text-[11px] font-black italic uppercase bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all shadow-sm"
                >
                    <Pencil size={12} /> Edit Employee
                </button>
            </div>

            {/* Hero banner */}
            <div className="relative rounded-2xl overflow-hidden shadow-sm">
                <div className="h-28" style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}>
                    <div className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)' }} />
                    <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase italic bg-white/20 text-white tracking-widest">
                            {employee.status?.replace('_', ' ')}
                        </span>
                    </div>
                    <div className="absolute top-4 left-5 flex items-center gap-1.5">
                        <Hash size={11} className="text-white/60" />
                        <span className="text-[11px] font-black italic text-white/80 uppercase">{employee.employee_id}</span>
                    </div>
                </div>
                <div className="bg-white px-6 pb-5 border border-gray-100 border-t-0 rounded-b-2xl">
                    <div className="flex items-end gap-5 -mt-8">
                        <div className="h-16 w-16 rounded-2xl border-4 border-white shadow-md flex items-center justify-center text-xl font-black italic shrink-0"
                            style={{ background: `linear-gradient(135deg, ${colors.from}22, ${colors.to}44)`, color: colors.from }}>
                            {initials(employee)}
                        </div>
                        <div className="pb-1 flex-1 min-w-0">
                            <h1 className="text-xl font-black italic text-gray-900 leading-tight">
                                {employee.first_name} {employee.last_name}
                            </h1>
                            <p className="text-xs font-bold italic text-gray-400">{employee.job_title}</p>
                        </div>
                        <div className="hidden sm:flex items-center gap-6 pb-2 shrink-0">
                            <div className="text-center">
                                <p className="text-[10px] font-black text-gray-400 uppercase italic tracking-widest">Department</p>
                                <p className="text-sm font-black italic text-gray-800">{employee.department?.name ?? '—'}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-gray-400 uppercase italic tracking-widest">Location</p>
                                <p className="text-sm font-black italic text-gray-800">{employee.location?.name ?? '—'}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-gray-400 uppercase italic tracking-widest">Type</p>
                                <p className="text-sm font-black italic text-gray-800 capitalize">{empType}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100/60 p-1 rounded-xl w-fit">
                {TABS.map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`px-4 py-2 text-[11px] font-black uppercase tracking-wider italic rounded-lg transition-all
                            ${tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                        {t}
                    </button>
                ))}
            </div>

            {/* ── OVERVIEW ─────────────────────────────────────────────────────── */}
            {tab === 'Overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-5">
                        {/* Contact */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Contact</p>
                            <DetailRow label="Email" icon={Mail} value={
                                <a href={`mailto:${employee.email}`} className="text-purple-600 hover:underline break-all">{employee.email}</a>
                            } />
                            <DetailRow label="Phone" icon={Phone} value={employee.phone} />
                        </div>

                        {/* Status */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Status</p>
                            <div className="flex items-center justify-between py-2">
                                <span className="text-sm font-bold italic text-gray-700 capitalize">{employee.status?.replace('_', ' ')}</span>
                                <select
                                    value={employee.status}
                                    onChange={e => updateMutation.mutate({ status: e.target.value })}
                                    disabled={updateMutation.isPending}
                                    className="text-[11px] font-black italic border border-gray-200 rounded-lg px-2 py-1 bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-300"
                                >
                                    <option value="active">Active</option>
                                    <option value="on_leave">On Leave</option>
                                    <option value="terminated">Terminated</option>
                                </select>
                            </div>
                            {employee.termination_date && (
                                <DetailRow label="Termination Date" icon={Calendar} value={fmt(employee.termination_date)} />
                            )}
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-5">
                        {/* Employment details */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Employment Details</p>
                            <div className="grid grid-cols-2 gap-x-8">
                                <DetailRow label="Employee ID" icon={Hash} value={employee.employee_id} />
                                <DetailRow label="Hire Date" icon={Calendar} value={fmt(employee.hire_date)} />
                                <DetailRow label="Department" icon={Building2} value={employee.department?.name} />
                                <DetailRow label="Location" icon={MapPin} value={employee.location?.name} />
                                <DetailRow label="Employment Type" icon={Briefcase} value={empType} />
                                <DetailRow label="Manager" icon={User}
                                    value={employee.manager
                                        ? `${employee.manager.first_name} ${employee.manager.last_name}`
                                        : 'None'} />
                            </div>
                        </div>

                        {/* Compensation */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-3">Compensation</p>
                            <div className="grid grid-cols-2 gap-x-8">
                                <DetailRow label="Salary" icon={DollarSign}
                                    value={employee.salary
                                        ? `${employee.currency ?? 'USD'} ${Number(employee.salary).toLocaleString()}`
                                        : null} />
                                <DetailRow label="Currency" icon={TrendingUp} value={employee.currency} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TEAM ─────────────────────────────────────────────────────────── */}
            {tab === 'Team' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-4">Reports To</p>
                        {employee.manager ? (
                            <Link to={`/employees/${employee.manager.id}`}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                                <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-xs font-black italic text-purple-600 shrink-0">
                                    {initials(employee.manager)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black italic text-gray-900">{employee.manager.first_name} {employee.manager.last_name}</p>
                                    <p className="text-[10px] text-gray-400 font-medium italic">{employee.manager.job_title}</p>
                                </div>
                                <ChevronRight size={14} className="text-gray-300 group-hover:text-purple-400 transition-colors" />
                            </Link>
                        ) : (
                            <div className="py-8 text-center">
                                <Shield size={20} className="mx-auto text-gray-200 mb-2" />
                                <p className="text-xs italic font-bold text-gray-300">No manager assigned</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-4">
                            Direct Reports <span className="text-purple-500">({employee.subordinates?.length ?? 0})</span>
                        </p>
                        {employee.subordinates?.length > 0 ? (
                            <div className="space-y-1">
                                {employee.subordinates.map(sub => (
                                    <Link key={sub.id} to={`/employees/${sub.id}`}
                                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                                        <div className="h-8 w-8 rounded-xl bg-indigo-50 flex items-center justify-center text-[11px] font-black italic text-indigo-600 shrink-0">
                                            {initials(sub)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-black italic text-gray-800">{sub.first_name} {sub.last_name}</p>
                                            <p className="text-[10px] text-gray-400 font-medium italic truncate">{sub.job_title}</p>
                                        </div>
                                        <Badge variant={sub.status === 'active' ? 'green' : 'gray'} className="text-[9px] italic uppercase shrink-0">
                                            {sub.status}
                                        </Badge>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center">
                                <Users size={20} className="mx-auto text-gray-200 mb-2" />
                                <p className="text-xs italic font-bold text-gray-300">No direct reports</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── TIME OFF ─────────────────────────────────────────────────────── */}
            {tab === 'Time Off' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {employee.time_off_requests?.length > 0 ? (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Type</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Start</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">End</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Days</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employee.time_off_requests.map(req => (
                                    <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50/40 transition-colors">
                                        <td className="px-5 py-3 text-sm font-bold italic text-gray-800 capitalize">{req.type?.replace(/_/g, ' ')}</td>
                                        <td className="px-5 py-3 text-xs text-gray-500 italic font-medium">{fmt(req.start_date)}</td>
                                        <td className="px-5 py-3 text-xs text-gray-500 italic font-medium">{fmt(req.end_date)}</td>
                                        <td className="px-5 py-3 text-xs font-black italic text-gray-700">{req.days_count}d</td>
                                        <td className="px-5 py-3">
                                            <Badge
                                                variant={req.status === 'approved' ? 'green' : req.status === 'rejected' ? 'red' : 'yellow'}
                                                className="text-[9px] italic uppercase"
                                            >
                                                {req.status}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="py-20 text-center">
                            <Clock size={28} className="mx-auto text-gray-200 mb-3" />
                            <p className="text-sm font-black italic text-gray-300 uppercase">No time off requests</p>
                        </div>
                    )}
                </div>
            )}

            {/* Edit Modal */}
            {showEdit && (
                <EditEmployeeModal
                    employee={employee}
                    departments={departments}
                    locations={locations}
                    employees={allEmployees}
                    onClose={() => setShowEdit(false)}
                    onSave={(data) => updateMutation.mutate(data)}
                    saving={updateMutation.isPending}
                />
            )}

        </div>
    );
};
