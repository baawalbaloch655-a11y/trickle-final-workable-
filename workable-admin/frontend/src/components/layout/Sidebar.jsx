import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Users, Briefcase,
    Building2, Calendar, BarChart3, Activity, LogOut, Settings, Heart, Clock
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useIsSuperAdmin, usePermission } from '../../hooks/usePermission';
import { apiClient } from '../../api/axios';

function NavItem({ item }) {
    return (
        <NavLink
            to={item.path}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[11px] font-black italic uppercase tracking-wider transition-all group ${
                    isActive
                        ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                        : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
                }`
            }
        >
            {({ isActive }) => (
                <>
                    <item.icon size={15} className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'} />
                    {item.name}
                </>
            )}
        </NavLink>
    );
}

export const Sidebar = () => {
    const { user, clearAuth } = useAuthStore();
    const isSuperAdmin = useIsSuperAdmin();

    // Permission checks — each maps to a permission key on the role
    const canManageUsers     = usePermission('manage_users');
    const canViewHRRecords   = usePermission('hr_records');
    const canApproveTimeOff  = usePermission('approve_timeoff');
    const canViewReports     = usePermission('reports');

    const handleLogout = async () => {
        try { await apiClient.post('/auth/logout'); } finally { clearAuth(); }
    };

    const initials = `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.toUpperCase();

    const mainNav = [
        { name: 'Dashboard',  path: '/dashboard',  icon: LayoutDashboard, show: isSuperAdmin },
        { name: 'HR Portal',  path: '/portal',      icon: Heart,           show: true },
        { name: 'Users',      path: '/users',       icon: Users,           show: canManageUsers },
        { name: 'Employees',  path: '/employees',   icon: Building2,       show: canViewHRRecords },
        { name: 'Time Off',   path: '/time-off',    icon: Calendar,        show: canApproveTimeOff },
        { name: 'Reports',    path: '/reports',     icon: BarChart3,       show: canViewReports },
        { name: 'Activity',   path: '/activity',    icon: Activity,        show: isSuperAdmin },
    ];

    const bottomNav = [
        { name: 'Settings',      path: '/settings',               icon: Settings, show: canManageUsers },
        { name: 'Work Schedule', path: '/settings/work-schedule', icon: Clock,    show: isSuperAdmin },
    ];

    return (
        <div className="fixed inset-y-0 left-0 w-60 bg-white border-r border-gray-100 flex flex-col z-20 shadow-sm">

            {/* Logo */}
            <div className="h-16 flex items-center px-5 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-lg bg-purple-600 flex items-center justify-center shadow-sm">
                        <Briefcase size={13} className="text-white" />
                    </div>
                    <div>
                        <p className="text-[13px] font-black italic text-gray-900 uppercase tracking-tight leading-none">Workable</p>
                        <p className="text-[9px] font-bold text-gray-400 italic uppercase tracking-widest leading-none mt-0.5">Admin</p>
                    </div>
                </div>
            </div>

            {/* Main nav */}
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {mainNav.filter(item => item.show).map(item => (
                    <NavItem key={item.path} item={item} />
                ))}

                <div className="pt-3 mt-3 border-t border-gray-100 space-y-1">
                    {bottomNav.filter(item => item.show).map(item => (
                        <NavItem key={item.path} item={item} />
                    ))}
                </div>
            </div>

            {/* User footer */}
            <div className="p-3 border-t border-gray-100">
                <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
                    <div className="h-8 w-8 rounded-xl bg-purple-600 flex items-center justify-center text-white text-[11px] font-black italic shrink-0">
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-black italic text-gray-800 truncate">
                            {user?.first_name} {user?.last_name}
                        </p>
                        <p className="text-[9px] font-bold text-purple-500 italic uppercase tracking-widest truncate">
                            {user?.role?.name}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 text-[10px] font-black italic uppercase tracking-wider text-red-500 rounded-xl hover:bg-red-50 transition-colors"
                >
                    <LogOut size={13} /> Logout
                </button>
            </div>
        </div>
    );
};
