import { useMemo } from 'react';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Singleton — one Echo instance for the whole app
let echoInstance = null;

function createEcho() {
  // MUST set window.Pusher BEFORE new Echo()
  window.Pusher = Pusher;

  const key    = import.meta.env.VITE_REVERB_APP_KEY  || 'workable-key';
  const host   = import.meta.env.VITE_REVERB_HOST     || 'localhost';
  const port   = Number(import.meta.env.VITE_REVERB_PORT) || 8080;
  const scheme = import.meta.env.VITE_REVERB_SCHEME   || 'http';
  const token  = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';

  return new Echo({
    broadcaster:       'reverb',           // ← MUST be 'reverb' not 'pusher'
    key:               key,
    wsHost:            host,
    wsPort:            port,
    wssPort:           port,
    forceTLS:          scheme === 'https', // false for local http
    enabledTransports: ['ws', 'wss'],
    disableStats:      true,
    authEndpoint:      `http://localhost:8000/api/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept:        'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
    },
  });
}

export function getEchoInstance() {
  if (!echoInstance) {
    echoInstance = createEcho();
  }
  return echoInstance;
}

export function refreshEchoToken() {
  // Call this after login to update the token in Echo auth headers
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
  echoInstance = createEcho();
  return echoInstance;
}

export function destroyEcho() {
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
}

export function useEcho() {
  const echo = useMemo(() => {
    return getEchoInstance();
  }, []);
  return echo;
}
