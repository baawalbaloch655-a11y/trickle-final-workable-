import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar } from 'lucide-react';

export default function StatCards({ data }) {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 md:grid-cols-1 gap-3 mb-4">
      {/* Card 1 — Active employees */}
      <div
        onClick={() => navigate('/employees')}
        className="bg-white border border-gray-100 rounded-xl p-4 cursor-pointer hover:border-gray-200 hover:shadow-sm transition-all flex flex-col justify-between"
      >
        <div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-gray-500 font-medium">Active employees</span>
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <Building2 size={18} />
            </div>
          </div>
          <div className="text-3xl font-medium text-gray-900">{data?.total_employees?.active || 0}</div>
          <div className="text-xs text-gray-400 mt-1">of {data?.total_employees?.total || 0} total</div>
        </div>
        <div className="text-xs text-transparent mt-4">Spacer</div>
      </div>

      {/* Card 2 — Pending time off */}
      <div
        onClick={() => navigate('/time-off')}
        className="bg-white border border-gray-100 rounded-xl p-4 cursor-pointer hover:border-gray-200 hover:shadow-sm transition-all flex flex-col justify-between"
      >
        <div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-gray-500 font-medium">Pending time off</span>
            <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
              <Calendar size={18} />
            </div>
          </div>
          <div className="text-3xl font-medium text-gray-900">{data?.open_time_off_requests || 0}</div>
        </div>
        <div className="text-xs font-medium mt-4 h-4">
          {(data?.open_time_off_requests > 0) ? (
            <span className="text-red-600">{data.open_time_off_requests} need action</span>
          ) : (
            <span className="text-gray-400">All caught up</span>
          )}
        </div>
      </div>
    </div>
  );
}
