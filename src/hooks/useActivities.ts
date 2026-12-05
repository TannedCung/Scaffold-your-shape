import { useEffect, useState, useCallback } from 'react';
import { fetchActivities } from '@/services/activityService';
import type { Activity } from '@/types';
import { useSession } from 'next-auth/react';
import { subscribeToActivityUpdates } from '@/utils/activityEvents';

export function useActivities(userId?: string) {
  const { data: session, status } = useSession();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveUserId = userId || session?.user?.id;

  const loadActivities = useCallback(async () => {
    if (status === 'loading') return;

    setError(null);

    try {
      if (effectiveUserId || userId === undefined) {
        const data = await fetchActivities(effectiveUserId);
        setActivities(data);
      } else {
        setActivities([]);
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load activities');
      }
    } finally {
      setLoading(false);
    }
  }, [effectiveUserId, status, userId]);

  useEffect(() => {
    loadActivities();

    const unsubscribeGlobalEvents = subscribeToActivityUpdates(() => {
      loadActivities();
    });

    return () => {
      unsubscribeGlobalEvents();
    };
  }, [effectiveUserId, status, loadActivities]);

  return {
    activities,
    loading: loading || status === 'loading',
    error,
    refresh: loadActivities,
  };
}
