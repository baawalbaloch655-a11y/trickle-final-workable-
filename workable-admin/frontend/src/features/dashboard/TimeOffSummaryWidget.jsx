import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, CalendarCheck, UserPlus, ShieldAlert, Calendar, CheckCircle } from 'lucide-react';

export default function TimeOffSummaryWidget({ data }) {
  const navigate = useNavigate();
  if (!data) return null;

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-indigo-500" />
        Time-Off System Overview
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Row 1 */}
        <div 
          onClick={() => navigate('/time-off')} 
          className="p-4 rounded-lg bg-gray-50 border border-gray-100 cursor-pointer hover:border-gray-300 transition-colors flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{data.pending || 0}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">Pending action</p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{data.on_leave_today || 0}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">Employees absent today</p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{data.approved_today || 0}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">Approved today</p>
          </div>
        </div>

        {/* Row 2 */}
        <div 
          onClick={() => navigate('/time-off')} 
          className="p-4 rounded-lg bg-gray-50 border border-gray-100 cursor-pointer hover:border-gray-300 transition-colors flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{data.admin_created || 0}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">Created on behalf</p>
          </div>
        </div>

        <div 
          onClick={() => navigate('/time-off')} 
          className="p-4 rounded-lg bg-gray-50 border border-gray-100 cursor-pointer hover:border-gray-300 transition-colors flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{data.revoked_total || 0}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">Misuse resolved (revoked)</p>
          </div>
        </div>

        <div 
          onClick={() => navigate('/time-off')} 
          className="p-4 rounded-lg bg-red-50 border border-red-200 cursor-pointer hover:bg-red-100 transition-colors flex items-center gap-4 shadow-sm"
        >
          <div className="w-10 h-10 rounded-full bg-red-200 flex items-center justify-center text-red-700">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-red-900">{data.suspicious_count || 0}</p>
            <p className="text-xs font-medium text-red-700 uppercase tracking-widest">Suspicious Activity</p>
          </div>
        </div>

      </div>
    </div>
  );
}
