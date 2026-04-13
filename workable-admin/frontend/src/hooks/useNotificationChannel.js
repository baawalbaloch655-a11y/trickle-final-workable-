import { useEffect, useRef } from 'react';
import { useEcho } from './useEcho';
import { useNotificationsStore } from '../store/notificationsStore';
import { useToastStore } from '../store/toastStore';

const TYPE_LABELS = {
    time_off_requested:  'Leave Request',
    time_off_approved:   'Leave Approved',
    time_off_rejected:   'Leave Rejected',
    attendance_approved: 'Attendance Approved',
};

export function useNotificationChannel(userId) {
    const echo      = useEcho();
    const addNotif  = useNotificationsStore(s => s.addNotification);
    const addToast  = useToastStore(s => s.addToast);
    const bindRef   = useRef(false);

    useEffect(() => {
        if (!echo || !userId || bindRef.current) return;
        bindRef.current = true;

        try {
            const channel = echo.private(`notifications.${userId}`);

            channel.listen('.notification.new', (data) => {
                // Add to notification store
                addNotif({
                    id:         data.id,
                    type:       data.type,
                    title:      data.title,
                    message:    data.message,
                    data:       data.data,
                    read_at:    null,
                    created_at: data.created_at,
                });

                // Show a toast for real-time feedback
                const label = TYPE_LABELS[data.type] || 'Notification';
                addToast(`${label}: ${data.message}`, data.type?.includes('rejected') ? 'error' : 'success');
            });
        } catch (err) {
            console.warn('[useNotificationChannel] subscribe error:', err);
            bindRef.current = false;
        }

        return () => {
            try { echo.leave(`notifications.${userId}`); } catch (_) {}
            bindRef.current = false;
        };
    }, [echo, userId]);
}
