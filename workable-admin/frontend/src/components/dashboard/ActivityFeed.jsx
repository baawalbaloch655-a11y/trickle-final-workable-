import React from 'react';
import { formatDistanceToNow } from 'date-fns';

export const ActivityFeed = ({ activities = [] }) => {
  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {activities.map((activity, activityIdx) => (
          <li key={activity.id}>
            <div className="relative pb-8">
              {activityIdx !== activities.length - 1 ? (
                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center ring-8 ring-white">
                    <span className="text-purple-600 font-medium text-xs">
                      {activity.user?.first_name?.charAt(0)}{activity.user?.last_name?.charAt(0)}
                    </span>
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium text-gray-900">
                        {activity.user?.first_name} {activity.user?.last_name}
                      </span>{' '}
                      {activity.description}
                    </p>
                  </div>
                  <div className="whitespace-nowrap text-right text-sm text-gray-500">
                    <time dateTime={activity.created_at}>
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
        {activities.length === 0 && (
          <p className="text-sm text-gray-500 italic">No recent activity.</p>
        )}
      </ul>
    </div>
  );
};
