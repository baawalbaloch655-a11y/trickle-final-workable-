import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../../api/reports';
import { Badge } from '../../components/ui/Badge';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    PieChart, Pie, Cell, Legend, ResponsiveContainer
} from 'recharts';
import { Users, Clock, Building2 } from 'lucide-react';

// ─── helpers ────────────────────────────────────────────────────────────────

const CHART_COLORS = ['#7C3AED', '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#8B5CF6'];

function StatCard({ label, value, icon: Icon, color = 'purple' }) {
    const colors = {
        purple:  { bg: 'bg-purple-50',  text: 'text-purple-500'  },
        blue:    { bg: 'bg-blue-50',    text: 'text-blue-500'    },
        green:   { bg: 'bg-emerald-50', text: 'text-emerald-500' },
        amber:   { bg: 'bg-amber-50',   text: 'text-amber-500'   },
    }[color];
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
            <div className={`p-2.5 rounded-xl ${colors.bg} shrink-0`}>
                <Icon size={18} className={colors.text} />
            </div>
            <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{label}</p>
                <p className="text-2xl font-black italic text-gray-900 leading-tight">{value ?? '—'}</p>
            </div>
        </div>
    );
}

function SectionTitle({ children }) {
    return <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic mb-4">{children}</p>;
}

const TABS = ['Overview', 'Employees', 'Time Off'];

// ─── Page ────────────────────────────────────────────────────────────────────

export const ReportsPage = () => {
    const [tab, setTab] = useState('Overview');

    const { data: overview, isLoading: loadingOverview } = useQuery({
        queryKey: ['reports', 'dashboard'],
        queryFn: reportsApi.getDashboard,
    });

    const { data: employees, isLoading: loadingEmployees } = useQuery({
        queryKey: ['reports', 'employees'],
        queryFn: reportsApi.getEmployees,
        enabled: tab === 'Employees',
    });

    const { data: timeOff, isLoading: loadingTimeOff } = useQuery({
        queryKey: ['reports', 'time-off'],
        queryFn: reportsApi.getTimeOff,
        enabled: tab === 'Time Off',
    });

    const deptData = Object.entries(overview?.headcount_by_department || {}).map(([dept, count]) => ({
        name: dept, value: count,
    }));

    return (
        <div className="space-y-5 animate-in fade-in duration-500">

            {/* Header */}
            <div>
                <h1 className="text-lg font-black text-gray-900 italic tracking-tight uppercase">Reports</h1>
                <p className="text-xs text-gray-400 font-medium italic mt-0.5">Analytics and organisational insights</p>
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

            {/* ── OVERVIEW ──────────────────────────────────────────────── */}
            {tab === 'Overview' && (
                loadingOverview ? <Skeleton /> : (
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <StatCard label="Total Headcount" value={overview?.total_employees} icon={Users} color="green" />
                            <StatCard label="Avg Time to Hire" value={`${overview?.avg_time_to_hire_days ?? 0}d`} icon={Clock} color="purple" />
                        </div>

                        <div className="grid grid-cols-1 gap-5">
                            {/* Dept pie */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <SectionTitle>Headcount by Department</SectionTitle>
                                {deptData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={220}>
                                        <PieChart>
                                            <Pie data={deptData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                                                {deptData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontStyle: 'italic', fontSize: 12 }} />
                                            <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: 11, fontStyle: 'italic', fontWeight: 700, color: '#6B7280' }}>{v}</span>} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : <Empty label="No department data" />}
                            </div>
                        </div>
                    </div>
                )
            )}

            {/* ── EMPLOYEES ─────────────────────────────────────────────── */}
            {tab === 'Employees' && (
                loadingEmployees ? <Skeleton /> : (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {/* By department */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <SectionTitle>Headcount by Department</SectionTitle>
                                {employees?.by_department?.length > 0 ? (
                                    <>
                                        <ResponsiveContainer width="100%" height={200}>
                                            <BarChart data={employees.by_department} layout="vertical" barSize={18}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
                                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                                                <YAxis dataKey="name" type="category" width={90} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11, fontStyle: 'italic', fontWeight: 700 }} />
                                                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontStyle: 'italic', fontSize: 12 }} />
                                                <Bar dataKey="count" fill="#10B981" radius={[0, 6, 6, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                        <div className="mt-3 divide-y divide-gray-50">
                                            {employees.by_department.map(d => (
                                                <div key={d.name} className="flex items-center justify-between py-2">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 size={12} className="text-gray-400" />
                                                        <span className="text-xs font-bold italic text-gray-700">{d.name}</span>
                                                    </div>
                                                    <span className="text-xs font-black italic text-gray-900">{d.count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : <Empty label="No department data" />}
                            </div>

                            {/* By type */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <SectionTitle>By Employment Type</SectionTitle>
                                {employees?.by_type?.length > 0 ? (
                                    <>
                                        <ResponsiveContainer width="100%" height={200}>
                                            <PieChart>
                                                <Pie data={employees.by_type.map(t => ({ name: t.employment_type?.replace(/_/g, ' '), value: t.count }))}
                                                    cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                                                    {employees.by_type.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                                </Pie>
                                                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontStyle: 'italic', fontSize: 12 }} />
                                                <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: 11, fontStyle: 'italic', fontWeight: 700, color: '#6B7280', textTransform: 'capitalize' }}>{v}</span>} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="mt-3 divide-y divide-gray-50">
                                            {employees.by_type.map(t => (
                                                <div key={t.employment_type} className="flex items-center justify-between py-2">
                                                    <span className="text-xs font-bold italic text-gray-700 capitalize">{t.employment_type?.replace(/_/g, ' ')}</span>
                                                    <span className="text-xs font-black italic text-gray-900">{t.count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : <Empty label="No type data" />}
                            </div>
                        </div>
                    </div>
                )
            )}

            {/* ── TIME OFF ──────────────────────────────────────────────── */}
            {tab === 'Time Off' && (
                loadingTimeOff ? <Skeleton /> : (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100">
                            <SectionTitle>Time Off Usage by Employee</SectionTitle>
                        </div>
                        {timeOff?.usage?.length > 0 ? (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        {['Employee', 'Type', 'Total Days'].map(h => (
                                            <th key={h} className="px-5 py-3 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {timeOff.usage.map((row, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/40 transition-colors">
                                            <td className="px-5 py-3 text-sm font-black italic text-gray-900">
                                                {row.first_name} {row.last_name}
                                            </td>
                                            <td className="px-5 py-3">
                                                <Badge variant={row.type === 'sick' ? 'red' : row.type === 'vacation' ? 'green' : 'gray'} className="text-[9px] italic uppercase">
                                                    {row.type?.replace(/_/g, ' ')}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3 text-sm font-black italic text-purple-600">
                                                {row.total_days}d
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : <div className="py-20"><Empty label="No time off data" /></div>}
                    </div>
                )
            )}

        </div>
    );
};

function Skeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="grid grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl" />)}</div>
            <div className="grid grid-cols-2 gap-4">{[1,2].map(i => <div key={i} className="h-64 bg-gray-100 rounded-2xl" />)}</div>
        </div>
    );
}

function Empty({ label }) {
    return (
        <div className="py-12 text-center">
            <p className="text-xs italic font-bold text-gray-300 uppercase">{label}</p>
        </div>
    );
}
