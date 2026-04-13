import { useEffect, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useEcho } from './useEcho';

export function useCompanyChannel(companyId) {
  const echo         = useEcho();
  const qc           = useQueryClient();
  const [isConnected, setIsConnected]       = useState(false);
  const [connectionState, setConnectionState] = useState('connecting');
  const channelRef   = useRef(null);
  const bindDoneRef  = useRef(false);

  // Track connection state from Pusher connector
  useEffect(() => {
    if (!echo) return;

    const connector = echo?.connector?.pusher;
    if (!connector) return;

    const onConnected     = () => { setIsConnected(true);  setConnectionState('connected'); };
    const onDisconnected  = () => { setIsConnected(false); setConnectionState('disconnected'); };
    const onConnecting    = () => { setIsConnected(false); setConnectionState('connecting'); };
    const onUnavailable   = () => { setIsConnected(false); setConnectionState('disconnected'); };

    connector.connection.bind('connected',    onConnected);
    connector.connection.bind('disconnected', onDisconnected);
    connector.connection.bind('connecting',   onConnecting);
    connector.connection.bind('unavailable',  onUnavailable);

    // Set initial state if already connected
    if (connector.connection.state === 'connected') {
      setIsConnected(true);
      setConnectionState('connected');
    }

    return () => {
      connector.connection.unbind('connected',    onConnected);
      connector.connection.unbind('disconnected', onDisconnected);
      connector.connection.unbind('connecting',   onConnecting);
      connector.connection.unbind('unavailable',  onUnavailable);
    };
  }, [echo]);

  // Subscribe to company channel and listen for events
  useEffect(() => {
    if (!echo || !companyId || bindDoneRef.current) return;
    bindDoneRef.current = true;

    try {
      const channel = echo.private(`company.${companyId}`);
      channelRef.current = channel;

      channel
        .listen('.candidate.applied', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['candidates'] });
        })
        .listen('.candidate.stage.updated', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['candidates'] });
        })
        .listen('.job.status.changed', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['jobs'] });
        })
        .listen('.timeoff.created', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['time-off'] });
        })
        .listen('.timeoff.updated', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['time-off'] });
          qc.invalidateQueries({ queryKey: ['time-off-pending-count'] });
          // Note: specific ID invalidations removed from hook, can be handled locally or just refetched
        })
        .listen('.activity.created', () => {
          qc.invalidateQueries({ queryKey: ['dashboard'] });
          qc.invalidateQueries({ queryKey: ['activity'] });
        });

    } catch (err) {
      console.warn('[useCompanyChannel] subscription error:', err);
      bindDoneRef.current = false;
    }

    return () => {
      if (channelRef.current) {
        try {
          echo.leave(`company.${companyId}`);
        } catch (_) {}
        channelRef.current = null;
        bindDoneRef.current = false;
      }
    };
  }, [echo, companyId, qc]);

  return { isConnected, connectionState };
}
