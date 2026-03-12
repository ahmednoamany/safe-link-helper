import { useState, useEffect, useCallback, useRef } from 'react';

interface FallDetectionState {
  isMonitoring: boolean;
  fallDetected: boolean;
  lastAcceleration: number;
  motionSupported: boolean;
}

interface FallDetectionOptions {
  fallThreshold?: number;
  inactivityTimeout?: number;
  onFallDetected?: () => void;
  onInactivityDetected?: () => void;
  enabled?: boolean;
}

export const useFallDetection = (options: FallDetectionOptions = {}) => {
  const {
    fallThreshold = 2.5,
    inactivityTimeout = 60000,
    onFallDetected,
    onInactivityDetected,
    enabled = true,
  } = options;

  const [state, setState] = useState<FallDetectionState>({
    isMonitoring: false,
    fallDetected: false,
    lastAcceleration: 0,
    motionSupported: false,
  });

  const lastMovementTime = useRef<number>(Date.now());
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallCooldownRef = useRef<boolean>(false);
  const mountedRef = useRef(true);
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    const supported = 'DeviceMotionEvent' in window;
    setState(prev => ({ ...prev, motionSupported: supported }));
    return () => { mountedRef.current = false; };
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        return permission === 'granted';
      } catch {
        return false;
      }
    }
    return true;
  }, []);

  // Throttled motion handler
  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const now = Date.now();
    // Throttle to 10 updates per second max
    if (now - lastUpdateRef.current < 100) return;
    lastUpdateRef.current = now;

    if (!event.accelerationIncludingGravity) return;

    const { x, y, z } = event.accelerationIncludingGravity;
    if (x === null || y === null || z === null) return;

    const acceleration = Math.sqrt(x * x + y * y + z * z);
    const normalizedAcceleration = acceleration / 9.81;

    // Only update state if significant change
    if (Math.abs(normalizedAcceleration - state.lastAcceleration) > 0.3) {
      if (mountedRef.current) {
        setState(prev => ({ ...prev, lastAcceleration: normalizedAcceleration }));
      }
    }

    if (normalizedAcceleration > 1.2 || normalizedAcceleration < 0.8) {
      lastMovementTime.current = now;
    }

    if (normalizedAcceleration > fallThreshold && !fallCooldownRef.current) {
      fallCooldownRef.current = true;
      if (mountedRef.current) {
        setState(prev => ({ ...prev, fallDetected: true }));
      }
      onFallDetected?.();
      setTimeout(() => { fallCooldownRef.current = false; }, 5000);
    }
  }, [fallThreshold, onFallDetected, state.lastAcceleration]);

  const startMonitoring = useCallback(async () => {
    if (!state.motionSupported) return false;

    const hasPermission = await requestPermission();
    if (!hasPermission) return false;

    window.addEventListener('devicemotion', handleMotion);
    setState(prev => ({ ...prev, isMonitoring: true }));

    inactivityTimerRef.current = setInterval(() => {
      const timeSinceLastMovement = Date.now() - lastMovementTime.current;
      if (timeSinceLastMovement > inactivityTimeout) {
        onInactivityDetected?.();
      }
    }, 15000); // Increased from 10s to 15s

    return true;
  }, [state.motionSupported, requestPermission, handleMotion, inactivityTimeout, onInactivityDetected]);

  const stopMonitoring = useCallback(() => {
    window.removeEventListener('devicemotion', handleMotion);
    if (inactivityTimerRef.current) {
      clearInterval(inactivityTimerRef.current);
    }
    setState(prev => ({ ...prev, isMonitoring: false }));
  }, [handleMotion]);

  const resetFallDetection = useCallback(() => {
    setState(prev => ({ ...prev, fallDetected: false }));
    fallCooldownRef.current = false;
  }, []);

  useEffect(() => {
    if (enabled && state.motionSupported && !state.isMonitoring) {
      startMonitoring();
    } else if (!enabled && state.isMonitoring) {
      stopMonitoring();
    }

    return () => {
      if (state.isMonitoring) {
        stopMonitoring();
      }
    };
  }, [enabled, state.motionSupported, state.isMonitoring, startMonitoring, stopMonitoring]);

  return {
    ...state,
    startMonitoring,
    stopMonitoring,
    resetFallDetection,
    requestPermission,
  };
};
