import { useEffect, useState, useRef } from 'react';
import { Bell, CheckCircle2, XCircle, Calendar, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { useCompanyChannel } from '../../hooks/useCompanyChannel';
import { apiClient } from '../../api/axios';

const INDICATOR = {
    connected:    { color: '#22C55E', bg: '#F0FDF4', text: 'Live',          pulse: true  },
    connecting:   { color: '#F59E0B', bg: '#FFFBEB', text: 'Connecting',    pulse: false },
    disconnected: { color: '#EF4444', bg: '#FEF2F2', text: 'Offline',       pulse: false },
};

const TYPE_CONFIG = {
    time_off_requested:  { Icon: Calendar,     color: '#7C3AED', bg: '#EDE9FE' },
    time_off_approved:   { Icon: CheckCircle2, color: '#16A34A', bg: '#DCFCE7' },
    time_off_rejected:   { Icon: XCircle,      color: '#DC2626', bg: '#FFE4E6' },
    attendance_approved: { Icon: CheckCircle2, color: '#0D9488', bg: '#CCFBF1' },
};

function NotifIcon({ type }) {
    const cfg = TYPE_CONFIG[type] || { Icon: AlertCircle, color: '#6B7280', bg: '#F3F4F6' };
    return (
        <div className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: cfg.bg }}>
            <cfg.Icon size={14} style={{ color: cfg.color }} />
        </div>
    );
}

function timeAgo(iso) {
    if (!iso) return '';
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60)   return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(iso).toLocaleDateString();
}

function NotificationPanel({ notifications, unreadCount, onMarkRead, onMarkAll }) {
    return (
        <div className="absolute right-0 top-10 w-88 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50" style={{ width: '340px' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <p className="text-[11px] font-black italic uppercase tracking-widest text-gray-700">
                    Notifications {unreadCount > 0 && <span className="text-purple-500">· {unreadCount} new</span>}
                </p>
                {unreadCount > 0 && (
                    <button onClick={onMarkAll} className="text-[10px] font-black italic text-purple-500 hover:text-purple-700 uppercase tracking-wider">
                        Mark all read
                    </button>
                )}
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                {notifications?.length > 0 ? notifications.slice(0, 20).map(n => (
                    <div
                        key={n.id}
                        onClick={() => !n.read_at && onMarkRead(n.id)}
                        className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                            !n.read_at ? 'border-l-2 border-purple-400 bg-purple-50/20' : ''
                        }`}
                    >
                        <NotifIcon type={n.type} />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-black text-gray-800 leading-snug">{n.title || 'Notification'}</p>
                            <p className="text-[11px] text-gray-500 font-medium mt-0.5 leading-snug">{n.message}</p>
                            <p className="text-[10px] text-gray-300 font-medium mt-1">{timeAgo(n.created_at)}</p>
                        </div>
                        {!n.read_at && <div className="h-2 w-2 rounded-full bg-purple-500 shrink-0 mt-1.5" />}
                    </div>
                )) : (
                    <div className="py-12 text-center">
                        <Bell size={22} className="mx-auto text-gray-200 mb-2" />
                        <p className="text-xs font-black text-gray-300">All caught up</p>
                        <p className="text-[10px] text-gray-200 font-medium mt-0.5">No notifications yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export const Header = ({ title = 'Dashboard' }) => {
    const { user } = useAuthStore();
    const { unreadCount, notifications, setNotifications, markRead, markAllRead } = useNotificationsStore();
    const { connectionState } = useCompanyChannel(user?.company_id);
    const [showNotifs, setShowNotifs] = useState(false);
    const panelRef = useRef(null);

    const ind = INDICATOR[connectionState] ?? { color: '#9CA3AF', bg: '#F9FAFB', text: 'Unknown', pulse: false };

    useEffect(() => {
        if (user?.company_id) {
            apiClient.get('/notifications').then(res => {
                setNotifications(res.data.notifications, res.data.unreadCount);
            }).catch(() => {});
        }
    }, [user, setNotifications]);

    // Close panel on outside click
    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setShowNotifs(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleMarkRead = (id) => {
        apiClient.patch(`/notifications/${id}/read`).catch(() => {});
        markRead(id);
    };

    const handleMarkAll = () => {
        apiClient.post('/notifications/read-all').catch(() => {});
        markAllRead();
    };

    return (
        <header className="fixed top-0 left-60 right-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 z-10 shadow-sm">

            {/* Page title */}
            <h2 className="text-sm font-black italic uppercase tracking-widest text-gray-800">{title}</h2>

            <div className="flex items-center gap-4">

                {/* Live indicator */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black italic uppercase tracking-widest"
                    style={{ background: ind.bg, color: ind.color }}>
                    <span className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{
                            background: ind.color,
                            animation: ind.pulse ? 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite' : 'none'
                        }} />
                    {ind.text}
                </div>

                {/* Notifications */}
                <div ref={panelRef} className="relative">
                    <button
                        onClick={() => setShowNotifs(v => !v)}
                        className="relative p-2 rounded-xl hover:bg-gray-50 transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center leading-none">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>
                    {showNotifs && (
                        <NotificationPanel
                            notifications={notifications}
                            unreadCount={unreadCount}
                            onMarkRead={handleMarkRead}
                            onMarkAll={handleMarkAll}
                        />
                    )}
                </div>

                {/* User avatar */}
                <Link to="/settings" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className="h-8 w-8 rounded-xl bg-purple-600 flex items-center justify-center text-white text-[11px] font-black italic shadow-sm">
                        {`${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.toUpperCase()}
                    </div>
                    <div className="hidden sm:block text-right">
                        <p className="text-[11px] font-black italic text-gray-800 leading-none">{user?.first_name} {user?.last_name}</p>
                        <p className="text-[9px] font-bold italic text-purple-500 uppercase tracking-widest leading-none mt-0.5">
                            {user?.role?.name}
                        </p>
                    </div>
                </Link>
            </div>
        </header>
    );
};
