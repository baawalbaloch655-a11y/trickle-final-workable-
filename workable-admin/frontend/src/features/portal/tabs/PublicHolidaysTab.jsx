import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHolidays, broadcastHoliday } from '../../../api/portal';
import { Globe, Bell, Send } from 'lucide-react';

const COUNTRIES = [
    { code: 'US', label: '🇺🇸 United States' },
    { code: 'UK', label: '🇬🇧 United Kingdom' },
    { code: 'PK', label: '🇵🇰 Pakistan' },
    { code: 'IN', label: '🇮🇳 India' },
    { code: 'AU', label: '🇦🇺 Australia' },
    { code: 'CA', label: '🇨🇦 Canada' },
    { code: 'DE', label: '🇩🇪 Germany' },
    { code: 'FR', label: '🇫🇷 France' },
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

import { showToast } from '../../../store/toastStore';

export const PublicHolidaysTab = ({ dashboard }) => {
    const [year,    setYear]    = useState(new Date().getFullYear());
    const [country, setCountry] = useState('US');
    const [isBroadcasting, setIsBroadcasting] = useState(false);

    const { data: holidays = [], isLoading } = useQuery({
        queryKey: ['holidays', year, country],
        queryFn: () => getHolidays(year, country),
    });

    const userRoleName = (dashboard.employee?.user?.role?.name || dashboard.user?.role?.name || '').toLowerCase();
    const isAdmin = ['super admin','admin','recruiting admin'].includes(userRoleName);

    const handleBroadcast = async (h) => {
        if (!confirm(`Broadcast holiday notification to all employees for '${h.name}'?`)) return;
        setIsBroadcasting(true);
        try {
            await broadcastHoliday({ holiday_name: h.name });
            showToast(`Notification for '${h.name}' sent to all employees!`, 'success');
        } catch (err) {
            console.error(err);
            showToast("Failed to send notification.", "error");
        } finally {
            setIsBroadcasting(false);
        }
    };

    const today = new Date();
    const todayMs = today.getTime();

    // Find holidays in next 14 days
    const upcoming14 = holidays.filter(h => {
        const d = new Date(h.date);
        const diff = (d - today) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 14;
    });

    const nextHoliday = holidays.find(h => new Date(h.date) >= today);

    return (
        <div className="space-y-5">
            {/* Controls */}
            <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                    <Globe size={14} className="text-gray-400" />
                    <select
                        value={country}
                        onChange={e => setCountry(e.target.value)}
                        className="text-sm font-bold text-gray-700 focus:outline-none bg-transparent"
                    >
                        {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                    <select
                        value={year}
                        onChange={e => setYear(Number(e.target.value))}
                        className="text-sm font-bold text-gray-700 focus:outline-none bg-transparent"
                    >
                        {[2025, 2026, 2027].map(y => <option key={y}>{y}</option>)}
                    </select>
                </div>
            </div>

            {/* Upcoming 14 day notice */}
            {upcoming14.length > 0 && (
                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                    <Bell size={16} className="text-amber-600 shrink-0" />
                    <div>
                        <p className="text-sm font-bold text-amber-800">
                            {upcoming14[0].name} is coming up on{' '}
                            {new Date(upcoming14[0].date).toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' })}
                        </p>
                        <p className="text-xs text-amber-600 mt-0.5">
                            {Math.ceil((new Date(upcoming14[0].date) - today) / (1000*60*60*24))} day{Math.ceil((new Date(upcoming14[0].date) - today) / (1000*60*60*24)) !== 1 ? 's' : ''} away
                        </p>
                    </div>
                </div>
            )}

            {/* Holiday grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[...Array(8)].map((_, i) => <div key={i} className="h-20 bg-white rounded-2xl border border-gray-100 animate-pulse" />)}
                </div>
            ) : holidays.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                    <p className="text-gray-400 font-medium">No public holidays found for {COUNTRIES.find(c => c.code === country)?.label} in {year}.</p>
                    <p className="text-gray-300 text-sm mt-1">Ask your admin to configure public holidays.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {holidays.map(h => {
                        const date    = new Date(h.date);
                        const isPast  = date < today;
                        const isNext  = nextHoliday?.id === h.id;
                        const monthAbbr = MONTHS[date.getMonth()];
                        const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
                        const dayNum = date.getDate();

                        return (
                            <div
                                key={h.id}
                                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                                    isNext
                                        ? 'bg-purple-50 border-purple-200 shadow-sm'
                                        : isPast
                                        ? 'bg-gray-50 border-gray-100 opacity-70'
                                        : 'bg-white border-gray-100 hover:shadow-sm'
                                }`}
                            >
                                {/* Date block */}
                                <div
                                    className="h-14 w-14 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm"
                                    style={{
                                        background: isNext ? '#7C3AED' : isPast ? '#E5E7EB' : '#F3F0FF',
                                        color: isNext ? '#fff' : isPast ? '#9CA3AF' : '#7C3AED',
                                    }}
                                >
                                    <span className="text-[10px] font-black uppercase tracking-wider">{monthAbbr}</span>
                                    <span className="text-xl font-black leading-none">{dayNum}</span>
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-bold truncate ${isNext ? 'text-purple-800' : 'text-gray-800'}`}>
                                        {h.name}
                                    </p>
                                    <p className="text-xs text-gray-400 font-medium mt-0.5">{dayOfWeek}, {monthAbbr} {dayNum}, {year}</p>
                                </div>

                                {/* Status badge / Broadcast button */}
                                <div className="flex flex-col items-end gap-2">
                                    {isPast ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-blue-600 bg-blue-50 uppercase tracking-wider">Passed</span>
                                    ) : isNext ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-purple-600 bg-purple-100 uppercase tracking-wider">Next up</span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-green-600 bg-green-50 uppercase tracking-wider">Upcoming</span>
                                    )}

                                    {/* Admin Notify Button - Rule 8 */}
                                    {isAdmin && !isPast && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleBroadcast(h); }}
                                            disabled={isBroadcasting}
                                            className="px-2 py-1 rounded-lg text-[10px] font-black text-purple-600 hover:bg-purple-50 transition-colors flex items-center gap-1.5 uppercase tracking-wider border border-purple-100"
                                        >
                                            <Send size={10} /> Notify Team
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
