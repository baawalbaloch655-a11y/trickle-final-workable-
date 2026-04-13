import React, { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Clock } from 'lucide-react';

const dotColors = {
  created: 'bg-green-500',   // #639922 ~ green-600
  updated: 'bg-blue-500',    // #378ADD ~ blue-500
  deleted: 'bg-red-500',     // #E24B4A ~ red-500
  approved: 'bg-teal-500',   // #1D9E75 ~ teal-500
  rejected: 'bg-orange-500', // #D85A30 ~ orange-500
};

const ActivityItem = ({ act, isNew }) => {
  const [inTransition, setInTransition] = useState(isNew);

  useEffect(() => {
    if (isNew) {
      const timer = setTimeout(() => {
        setInTransition(false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isNew]);

  const colorClass = dotColors[act.action?.toLowerCase()] || 'bg-gray-400';
  let timeAgo = 'Unknown time';
  try {
      timeAgo = formatDistanceToNow(new Date(act.created_at), { addSuffix: true });
  } catch(e) {}

  return (
    <div
      className={`flex items-start gap-2.5 py-2 border-b border-gray-100 last:border-0 transition-all duration-300 ease-out
        ${inTransition ? 'opacity-0 -translate-y-2 bg-yellow-50 rounded px-2' : 'opacity-100 translate-y-0 bg-transparent'}
      `}
    >
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${colorClass}`} />

      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 break-words">{act.description}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          by {act.user?.first_name} {act.user?.last_name}
        </p>
      </div>

      <div className="text-xs text-gray-400 whitespace-nowrap shrink-0 text-right">
        {timeAgo}
      </div>
    </div>
  );
};

export default function ActivityFeed({ activities = [] }) {
  const [prevActivities, setPrevActivities] = useState([]);
  const [newIds, setNewIds] = useState(new Set());

  useEffect(() => {
    if (activities.length > 0 && prevActivities.length > 0) {
      const currentIds = new Set(activities.map(a => a.id));
      const oldIds = new Set(prevActivities.map(a => a.id));

      const added = new Set([...currentIds].filter(x => !oldIds.has(x)));
      if (added.size > 0) {
        setNewIds(added);
        // Clear animation flag after 1 second so they don't re-animate on remount
        setTimeout(() => setNewIds(new Set()), 1000);
      }
    }
    setPrevActivities(activities);
  }, [activities]);

  if (!activities || activities.length === 0) {
    return (
      <div className="py-10 flex flex-col items-center justify-center">
        <Clock className="w-8 h-8 text-gray-300 mb-2" />
        <p className="text-sm text-gray-400">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {activities.slice(0, 8).map(act => (
        <ActivityItem
          key={act.id}
          act={act}
          isNew={newIds.has(act.id)}
        />
      ))}
    </div>
  );
}
