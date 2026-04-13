import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { employeesApi } from '../../api/employees';
import { commonApi } from '../../api/common';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import {
    Plus, Search, Building2, Users, ChevronDown, ChevronRight,
    User, Briefcase, LayoutList, Network, X, Layers
} from 'lucide-react';

// ─── helpers ────────────────────────────────────────────────────────────────

/** Build a manager→subordinates tree within a flat employee list */
function buildTree(employees) {
    const ids = new Set(employees.map(e => e.id));
    const map = {};
    employees.forEach(e => { map[e.id] = { ...e, subordinates: [] }; });
    const roots = [];
    employees.forEach(e => {
        if (e.manager_id && ids.has(e.manager_id)) {
            map[e.manager_id].subordinates.push(map[e.id]);
        } else {
            roots.push(map[e.id]);
        }
    });
    return roots;
}

function initials(emp) {
    return `${emp.first_name?.[0] || ''}${emp.last_name?.[0] || ''}`.toUpperCase();
}

const DEPT_COLORS = [
    { bg: '#EEEDFE', text: '#3C3489' },
    { bg: '#E1F5EE', text: '#085041' },
    { bg: '#E6F1FB', text: '#0C447C' },
    { bg: '#FAEEDA', text: '#633806' },
    { bg: '#FAECE7', text: '#712B13' },
    { bg: '#EAF3DE', text: '#27500A' },
    { bg: '#F1EFE8', text: '#444441' },
];
function deptColor(idx) { return DEPT_COLORS[idx % DEPT_COLORS.length]; }

// ─── Employee node (recursive) ───────────────────────────────────────────────

function EmployeeNode({ emp, depth = 0 }) {
    const [open, setOpen] = useState(true);
    const hasSubs = emp.subordinates?.length > 0;

    return (
        <div className={depth > 0 ? 'ml-6 border-l border-gray-100 pl-4' : ''}>
            <div className="flex items-center gap-3 py-2 group">
                {hasSubs ? (
                    <button onClick={() => setOpen(o => !o)} className="text-gray-300 hover:text-purple-500 transition-colors shrink-0">
                        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                ) : (
                    <span className="w-[14px] shrink-0" />
                )}

                {/* Avatar */}
                <div className="h-8 w-8 rounded-xl bg-gray-100 flex items-center justify-center text-[11px] font-black text-gray-500 italic shrink-0">
                    {initials(emp)}
                </div>

                <div className="flex-1 min-w-0">
                    <Link
                        to={`/employees/${emp.id}`}
                        className="text-sm font-black italic text-gray-900 hover:text-purple-600 transition-colors truncate block"
                    >
                        {emp.first_name} {emp.last_name}
                    </Link>
                    <p className="text-[10px] text-gray-400 font-medium italic truncate">{emp.job_title || 'Employee'}</p>
                </div>

                <Badge
                    variant={emp.status === 'active' ? 'green' : emp.status === 'on_leave' ? 'yellow' : 'gray'}
                    className="text-[9px] italic uppercase shrink-0"
                >
                    {emp.status?.replace('_', ' ')}
                </Badge>
            </div>

            {hasSubs && open && (
                <div>
                    {emp.subordinates.map(sub => (
                        <EmployeeNode key={sub.id} emp={sub} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Department card ─────────────────────────────────────────────────────────

function DepartmentCard({ dept, colorIdx, onAddEmployee }) {
    const [open, setOpen] = useState(true);
    const color = deptColor(colorIdx);
    const tree = buildTree(dept.employees || []);
    const total = dept.employees?.length || 0;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div
                className="px-5 py-4 flex items-center justify-between cursor-pointer select-none"
                style={{ background: `linear-gradient(135deg, ${color.bg}, ${color.text}12)` }}
                onClick={() => setOpen(o => !o)}
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ background: color.bg }}>
                        <Building2 size={16} style={{ color: color.text }} />
                    </div>
                    <div>
                        <h3 className="text-sm font-black italic text-gray-900 uppercase tracking-tight">{dept.name}</h3>
                        <p className="text-[10px] font-bold text-gray-400 italic">{total} member{total !== 1 ? 's' : ''}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={(e) => { e.stopPropagation(); onAddEmployee(dept); }}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-black italic uppercase rounded-lg border transition-all hover:shadow-sm"
                        style={{ borderColor: `${color.text}30`, color: color.text, background: color.bg }}
                    >
                        <Plus size={11} /> Add
                    </button>
                    {open ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
                </div>
            </div>

            {/* Employee tree */}
            {open && (
                <div className="px-4 py-2">
                    {total === 0 ? (
                        <div className="py-8 text-center">
                            <Users size={20} className="mx-auto text-gray-200 mb-2" />
                            <p className="text-xs text-gray-300 italic font-bold">No employees yet</p>
                        </div>
                    ) : (
                        tree.map(emp => <EmployeeNode key={emp.id} emp={emp} />)
                    )}
                </div>
            )}

            {/* Sub-departments */}
            {dept.children?.length > 0 && open && (
                <div className="px-4 pb-4 space-y-3">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic pl-1 pt-1 border-t border-gray-50">Sub-departments</p>
                    {dept.children.map((child, ci) => (
                        <DepartmentCard key={child.id} dept={child} colorIdx={colorIdx + ci + 1} onAddEmployee={onAddEmployee} />
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Add Employee Modal ───────────────────────────────────────────────────────

function AddEmployeeModal({ department, departments, locations, employees, onClose, onSave }) {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.target);
        const data = Object.fromEntries(fd);
        await onSave(data);
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-purple-600 text-white">
                    <div>
                        <h3 className="text-base font-black italic uppercase">Add Employee</h3>
                        {department && <p className="text-[11px] text-purple-200 italic mt-0.5">to {department.name}</p>}
                    </div>
                    <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-lg transition-all"><X size={18} /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">First Name</label>
                            <input name="first_name" className="input italic" required placeholder="Jane" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">Last Name</label>
                            <input name="last_name" className="input italic" required placeholder="Smith" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase italic">Email</label>
                        <input name="email" type="email" className="input italic" required placeholder="jane@company.com" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase italic">Job Title</label>
                        <input name="job_title" className="input italic" required placeholder="e.g. Graphic Designer" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">Department</label>
                            <select name="department_id" className="input italic" required defaultValue={department?.id || ''}>
                                <option value="">Select...</option>
                                {departments?.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">Employment Type</label>
                            <select name="employment_type" className="input italic" required>
                                <option value="full_time">Full Time</option>
                                <option value="part_time">Part Time</option>
                                <option value="contract">Contract</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">Location</label>
                            <select name="location_id" className="input italic" required>
                                <option value="">Select...</option>
                                {locations?.map(l => (
                                    <option key={l.id} value={l.id}>{l.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase italic">Hire Date</label>
                            <input name="hire_date" type="date" className="input italic" required />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase italic">Manager (optional)</label>
                        <select name="manager_id" className="input italic">
                            <option value="">No manager</option>
                            {employees?.map(e => (
                                <option key={e.id} value={e.id}>
                                    {e.first_name} {e.last_name}{e.job_title ? ` — ${e.job_title}` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                        <input type="checkbox" name="create_user" value="1" id="create_user" className="rounded" />
                        <label htmlFor="create_user" className="text-xs font-bold italic text-gray-600 cursor-pointer">
                            Also create a system user account
                        </label>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Employee'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Add Department Modal ────────────────────────────────────────────────────

function AddDepartmentModal({ departments, onClose, onSave }) {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const data = Object.fromEntries(new FormData(e.target));
        if (!data.parent_id) delete data.parent_id;
        await onSave(data);
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
                    <h3 className="text-base font-black italic uppercase">New Department</h3>
                    <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-lg transition-all"><X size={18} /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase italic">Department Name</label>
                        <input name="name" className="input italic" required placeholder="e.g. Design, Engineering, HR" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase italic">Parent Department (optional)</label>
                        <select name="parent_id" className="input italic">
                            <option value="">None — top-level</option>
                            {departments?.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
                        <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Department'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export const EmployeesPage = () => {
    const queryClient = useQueryClient();
    const [view, setView] = useState('departments'); // 'departments' | 'list'
    const [search, setSearch] = useState('');
    const [addEmpDept, setAddEmpDept] = useState(null);   // department to add employee to
    const [showAddDept, setShowAddDept] = useState(false);

    const { data: orgData, isLoading: orgLoading } = useQuery({
        queryKey: ['departments-org'],
        queryFn: commonApi.getDepartmentsOrg,
        enabled: view === 'departments',
    });

    const { data: listData, isLoading: listLoading } = useQuery({
        queryKey: ['employees', search],
        queryFn: () => employeesApi.getEmployees({ search, per_page: 50 }),
        enabled: view === 'list',
    });

    const { data: allDepts } = useQuery({
        queryKey: ['departments'],
        queryFn: commonApi.getDepartments,
    });

    const { data: allLocations } = useQuery({
        queryKey: ['locations'],
        queryFn: commonApi.getLocations,
    });

    const { data: allEmployees } = useQuery({
        queryKey: ['employees-all'],
        queryFn: () => employeesApi.getEmployees({ per_page: 200 }),
        select: (d) => d?.data ?? d ?? [],
        staleTime: 60_000,
    });

    const addEmployeeMutation = useMutation({
        mutationFn: (data) => employeesApi.createEmployee(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['departments-org']);
            queryClient.invalidateQueries(['employees']);
            queryClient.invalidateQueries(['employees-all']);
            setAddEmpDept(null);
        },
    });

    const addDeptMutation = useMutation({
        mutationFn: (data) => commonApi.createDepartment(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['departments-org']);
            queryClient.invalidateQueries(['departments']);
            setShowAddDept(false);
        },
    });

    // Stats
    const totalEmployees = orgData?.reduce((sum, d) => sum + (d.employees?.length || 0), 0) ?? 0;
    const totalDepts = orgData?.length ?? 0;
    const activeCount = orgData?.reduce((sum, d) => sum + (d.employees?.filter(e => e.status === 'active').length || 0), 0) ?? 0;

    return (
        <div className="space-y-5 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-black text-gray-900 italic tracking-tight uppercase">Employees</h1>
                    <p className="text-xs text-gray-400 font-medium italic mt-0.5">Manage your team and org structure</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowAddDept(true)}
                        className="btn btn-secondary flex items-center gap-2 text-sm"
                    >
                        <Layers size={15} /> New Department
                    </button>
                    <button
                        onClick={() => setAddEmpDept(null) || setAddEmpDept({})}
                        className="btn btn-primary flex items-center gap-2 text-sm"
                    >
                        <Plus size={15} /> Add Employee
                    </button>
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Employees', value: totalEmployees, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50' },
                    { label: 'Departments', value: totalDepts, icon: Building2, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Active', value: activeCount, icon: User, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${s.bg} shrink-0`}>
                            <s.icon size={18} className={s.color} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{s.label}</p>
                            <p className="text-2xl font-black italic text-gray-900 leading-tight">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* View toggle + search */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex gap-1 bg-gray-100/60 p-1 rounded-xl">
                    <button
                        onClick={() => setView('departments')}
                        className={`flex items-center gap-1.5 px-4 py-2 text-[11px] font-black uppercase tracking-wider italic rounded-lg transition-all ${view === 'departments' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <Network size={13} /> By Department
                    </button>
                    <button
                        onClick={() => setView('list')}
                        className={`flex items-center gap-1.5 px-4 py-2 text-[11px] font-black uppercase tracking-wider italic rounded-lg transition-all ${view === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <LayoutList size={13} /> All Employees
                    </button>
                </div>

                {view === 'list' && (
                    <div className="relative max-w-xs w-full">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            className="input pl-9 text-sm italic"
                            placeholder="Search employees..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {/* Department org view */}
            {view === 'departments' && (
                <div className="space-y-4">
                    {orgLoading ? (
                        <div className="space-y-4 animate-pulse">
                            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-100/60 rounded-2xl" />)}
                        </div>
                    ) : orgData?.length === 0 ? (
                        <div className="py-24 text-center bg-white rounded-2xl border border-gray-100">
                            <Building2 size={32} className="mx-auto text-gray-200 mb-3" />
                            <p className="text-sm font-black italic text-gray-300 uppercase">No departments yet</p>
                            <button onClick={() => setShowAddDept(true)} className="btn btn-primary mt-4 text-sm">
                                <Plus size={14} className="inline mr-1" /> Create First Department
                            </button>
                        </div>
                    ) : (
                        orgData.map((dept, idx) => (
                            <DepartmentCard
                                key={dept.id}
                                dept={dept}
                                colorIdx={idx}
                                onAddEmployee={(d) => setAddEmpDept(d)}
                            />
                        ))
                    )}
                </div>
            )}

            {/* List view */}
            {view === 'list' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {listLoading ? (
                        <div className="p-8 text-center animate-pulse text-gray-300 italic font-bold">Loading...</div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Employee</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Title</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Department</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Manager</th>
                                    <th className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Status</th>
                                    <th className="px-5 py-3" />
                                </tr>
                            </thead>
                            <tbody>
                                {listData?.data?.length === 0 ? (
                                    <tr><td colSpan={6} className="px-5 py-16 text-center text-gray-300 italic font-bold text-sm">No employees found.</td></tr>
                                ) : listData?.data?.map(emp => (
                                    <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/40 transition-colors">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-xl bg-gray-100 flex items-center justify-center text-[11px] font-black text-gray-500 italic shrink-0">
                                                    {initials(emp)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black italic text-gray-900">{emp.first_name} {emp.last_name}</p>
                                                    <p className="text-[10px] text-gray-400 font-medium">{emp.employee_id} · {emp.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-xs font-bold italic text-gray-700">{emp.job_title}</td>
                                        <td className="px-5 py-3 text-xs text-gray-500 font-medium italic">{emp.department?.name || '—'}</td>
                                        <td className="px-5 py-3 text-xs text-gray-500 font-medium italic">
                                            {emp.manager ? `${emp.manager.first_name} ${emp.manager.last_name}` : '—'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <Badge variant={emp.status === 'active' ? 'green' : emp.status === 'on_leave' ? 'yellow' : 'gray'} className="italic uppercase text-[10px]">
                                                {emp.status?.replace('_', ' ')}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <Link to={`/employees/${emp.id}`} className="text-[11px] font-black italic text-purple-600 hover:text-purple-800 uppercase">
                                                View →
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Modals */}
            {(addEmpDept !== null) && (
                <AddEmployeeModal
                    department={addEmpDept?.id ? addEmpDept : null}
                    departments={allDepts}
                    locations={allLocations}
                    employees={allEmployees}
                    onClose={() => setAddEmpDept(null)}
                    onSave={(data) => addEmployeeMutation.mutateAsync(data)}
                />
            )}

            {showAddDept && (
                <AddDepartmentModal
                    departments={allDepts}
                    onClose={() => setShowAddDept(false)}
                    onSave={(data) => addDeptMutation.mutateAsync(data)}
                />
            )}
        </div>
    );
};
