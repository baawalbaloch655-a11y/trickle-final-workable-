import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';

export const ActivityPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['system-activity'],
    queryFn: async () => {
      const { data } = await apiClient.get('/activity');
      return data;
    }
  });

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading activity...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Activity</h1>
          <p className="text-sm text-gray-500 mt-1">Audit log of all actions across the platform</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <ActivityFeed activities={data?.data || []} />
        </CardContent>
      </Card>
    </div>
  );
};
