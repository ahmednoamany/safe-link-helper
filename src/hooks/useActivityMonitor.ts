import { useState, useEffect, useCallback, useRef } from 'react';

interface ActivityState {
  isActive: boolean;
  lastActivityTime: number;
  inactivityDuration: number;
  isInactivityAlertShown: boolean;
}

interface ActivityMonitorOptions {
  inactivityThreshold?: number;
  checkInterval?: number;
  onInactivityDetected?: () => void;
  enabled?: boolean;
}

export const useActivityMonitor = (options: ActivityMonitorOptions = {}) => {
  const {
    inactivityThreshold = 120000,
    checkInterval = 10000, // Increased from 5s to 10s
    onInactivityDetected,
    enabled = true,
  } = options;

  const [state, setState] = useState<ActivityState>({
    isActive: true,
    lastActivityTime: Date.now(),
    inactivityDuration: 0,
    isInactivityAlertShown: false,
  });

  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasTriggeredRef = useRef<boolean>(false);
  const lastActivityTimeRef = useRef<number>(Date.now());

  // Throttled activity update
  const updateActivity = useCallback(() => {
    const now = Date.now();
    lastActivityTimeRef.current = now;
    
    if (!state.isActive || state.isInactivityAlertShown) {
      setState(prev => ({
        ...prev,
        isActive: true,
        lastActivityTime: now,
        inactivityDuration: 0,
        isInactivityAlertShown: false,
      }));
      hasTriggeredRef.current = false;
    }
  }, [state.isActive, state.isInactivityAlertShown]);

  const resetInactivityAlert = useCallback(() => {
    setState(prev => ({ ...prev, isInactivityAlertShown: false }));
    hasTriggeredRef.current = false;
    lastActivityTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Use fewer events with passive listeners
    const activityEvents = ['mousedown', 'keydown', 'touchstart', 'scroll'];

    // Throttle the update function
    let lastUpdate = 0;
    const throttledUpdate = () => {
      const now = Date.now();
      if (now - lastUpdate > 1000) { // Throttle to once per second
        lastUpdate = now;
        updateActivity();
      }
    };

    activityEvents.forEach(event => {
      window.addEventListener(event, throttledUpdate, { passive: true });
    });

    checkIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const duration = now - lastActivityTimeRef.current;
      const isInactive = duration > inactivityThreshold;

      if (isInactive && !hasTriggeredRef.current && onInactivityDetected) {
        hasTriggeredRef.current = true;
        onInactivityDetected();
      }

      setState(prev => ({
        ...prev,
        isActive: !isInactive,
        inactivityDuration: duration,
        isInactivityAlertShown: isInactive,
      }));
    }, checkInterval);

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, throttledUpdate);
      });
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [enabled, inactivityThreshold, checkInterval, updateActivity, onInactivityDetected]);

  return {
    ...state,
    updateActivity,
    resetInactivityAlert,
  };
};
