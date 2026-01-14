import { useState, useEffect, useCallback, useRef } from 'react';

interface ActivityState {
  isActive: boolean;
  lastActivityTime: number;
  inactivityDuration: number;
  isInactivityAlertShown: boolean;
}

interface ActivityMonitorOptions {
  inactivityThreshold?: number; // ms before considering user inactive
  checkInterval?: number; // ms between checks
  onInactivityDetected?: () => void;
  enabled?: boolean;
}

export const useActivityMonitor = (options: ActivityMonitorOptions = {}) => {
  const {
    inactivityThreshold = 120000, // 2 minutes default
    checkInterval = 5000, // Check every 5 seconds
    onInactivityDetected,
    enabled = true,
  } = options;

  const [state, setState] = useState<ActivityState>({
    isActive: true,
    lastActivityTime: Date.now(),
    inactivityDuration: 0,
    isInactivityAlertShown: false,
  });

  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasTriggeredRef = useRef<boolean>(false);

  // Update activity on user interaction
  const updateActivity = useCallback(() => {
    const now = Date.now();
    setState(prev => ({
      ...prev,
      isActive: true,
      lastActivityTime: now,
      inactivityDuration: 0,
      isInactivityAlertShown: false,
    }));
    hasTriggeredRef.current = false;
  }, []);

  // Reset inactivity alert
  const resetInactivityAlert = useCallback(() => {
    setState(prev => ({ ...prev, isInactivityAlertShown: false }));
    hasTriggeredRef.current = false;
    updateActivity();
  }, [updateActivity]);

  // Check for inactivity
  useEffect(() => {
    if (!enabled) return;

    const activityEvents = [
      'mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'touchmove', 'click'
    ];

    // Add activity listeners
    activityEvents.forEach(event => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    // Periodic inactivity check
    checkIntervalRef.current = setInterval(() => {
      const now = Date.now();
      setState(prev => {
        const duration = now - prev.lastActivityTime;
        const isInactive = duration > inactivityThreshold;

        // Trigger callback only once per inactivity period
        if (isInactive && !hasTriggeredRef.current && onInactivityDetected) {
          hasTriggeredRef.current = true;
          setTimeout(() => onInactivityDetected(), 0);
        }

        return {
          ...prev,
          isActive: !isInactive,
          inactivityDuration: duration,
          isInactivityAlertShown: isInactive && !prev.isInactivityAlertShown ? true : prev.isInactivityAlertShown,
        };
      });
    }, checkInterval);

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, updateActivity);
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
