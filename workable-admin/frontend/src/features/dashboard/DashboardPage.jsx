import React, { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useDashboard, useApproveTimeOff, useRejectTimeOff } from '../../hooks/useDashboard';
import { useCompanyChannel } from '../../hooks/useCompanyChannel';
import { useAuthStore } from '../../store/authStore';
import StatCards from './StatCards';
import RoleDonutChart from './RoleDonutChart';
import PendingTimeOff from './PendingTimeOff';
import ActivityFeed from './ActivityFeed';

function DashboardSkeleton() {
  return (
    <div className="p-5 animate-pulse min-h-full">
      {/* Stat cards skeleton */}
      <div className="grid grid-cols-4 md:grid-cols-2 sm:grid-cols-1 gap-3 mb-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white border border-gray-100 rounded-xl p-4 h-28">
            <div className="h-3 bg-gray-100 rounded w-24 mb-4" />
            <div className="h-8 bg-gray-100 rounded w-16 mb-3" />
            <div className="h-2.5 bg-gray-100 rounded w-20" />
          </div>
        ))}
      </div>
      {/* Chart row skeleton */}
      <div className="grid grid-cols-3 md:grid-cols-1 gap-4 mb-4">
        <div className="col-span-2 bg-white border border-gray-100 rounded-xl p-4 h-64">
          <div className="h-3 bg-gray-100 rounded w-32 mb-6" />
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-2 mb-4">
              <div className="h-2.5 bg-gray-100 rounded w-16 shrink-0" />
              <div className="flex-1 h-3 bg-gray-100 rounded-full" style={{width: `${60-i*8}%`}} />
              <div className="h-2.5 bg-gray-100 rounded w-8 shrink-0" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4 h-64 flex flex-col">
          <div className="h-3 bg-gray-100 rounded w-24 mb-6" />
          <div className="h-32 w-32 bg-gray-100 rounded-full mx-auto my-auto" />
        </div>
      </div>
    </div>
  );
}

function ErrorState({ onRetry }) {
  return (
    <div className="p-10 flex flex-col items-center justify-center h-full text-center">
      <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4 text-xl">!</div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">Failed to load dashboard</h3>
      <p className="text-sm text-gray-500 mb-4">There was an error communicating with the server.</p>
      <button onClick={onRetry} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
        Try again
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboard();
  const approveMutation = useApproveTimeOff();
  const rejectMutation = useRejectTimeOff();
  const { user } = useAuthStore();
  
  // Real-time hook connection and state
  const { isConnected } = useCompanyChannel(user?.company_id);
  const qc = useQueryClient();

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorState onRetry={() => qc.invalidateQueries({ queryKey: ['dashboard'] })} />;
  if (!data) return null;

  return (
    <div className="p-5 bg-gray-50 min-h-full">

      {/* Page header */}
      <div className="flex items-center gap-3 mb-5">
        <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Dashboard</h1>
        {isConnected ? (
          <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Live
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Reconnecting...
          </span>
        )}
      </div>

      {/* Row 1: Stat cards */}
      <StatCards data={data} />

      {/* Row 2: Role chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-5">Users by role</h2>
          <RoleDonutChart data={data.users_by_role} />
        </div>
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Pending time off</h2>
            <button className="text-[11px] font-medium text-purple-600 hover:text-purple-800 uppercase tracking-wide">Manage &rarr;</button>
          </div>
          <PendingTimeOff
            requests={data.pending_time_off}
            onApprove={(id) => approveMutation.mutate(id)}
            onReject={(id, reason) => rejectMutation.mutate({ id, reason })}
          />
        </div>
      </div>

      {/* Row 4: Activity feed full width */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-5 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Live activity feed</h2>
          <button className="text-[11px] font-medium text-purple-600 hover:text-purple-800 uppercase tracking-wide">View all &rarr;</button>
        </div>
        <ActivityFeed activities={data.recent_activity} />
      </div>

    </div>
  );
}
