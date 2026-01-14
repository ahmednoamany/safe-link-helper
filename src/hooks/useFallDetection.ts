import { useState, useEffect, useCallback, useRef } from 'react';

interface FallDetectionState {
  isMonitoring: boolean;
  fallDetected: boolean;
  lastAcceleration: number;
  motionSupported: boolean;
}

interface FallDetectionOptions {
  fallThreshold?: number; // g-force threshold for fall detection
  inactivityTimeout?: number; // ms of inactivity before alert
  onFallDetected?: () => void;
  onInactivityDetected?: () => void;
  enabled?: boolean;
}

export const useFallDetection = (options: FallDetectionOptions = {}) => {
  const {
    fallThreshold = 2.5, // 2.5g is typical for a fall
    inactivityTimeout = 60000, // 1 minute of inactivity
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
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fallCooldownRef = useRef<boolean>(false);

  // Check for DeviceMotion support
  useEffect(() => {
    const supported = 'DeviceMotionEvent' in window;
    setState(prev => ({ ...prev, motionSupported: supported }));
  }, []);

  // Request permission for iOS 13+
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        return permission === 'granted';
      } catch {
        return false;
      }
    }
    return true; // Permission not required on other platforms
  }, []);

  // Motion event handler
  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    if (!event.accelerationIncludingGravity) return;

    const { x, y, z } = event.accelerationIncludingGravity;
    if (x === null || y === null || z === null) return;

    // Calculate total acceleration magnitude
    const acceleration = Math.sqrt(x * x + y * y + z * z);
    const normalizedAcceleration = acceleration / 9.81; // Convert to g-force

    setState(prev => ({ ...prev, lastAcceleration: normalizedAcceleration }));

    // Detect significant movement
    if (normalizedAcceleration > 1.2 || normalizedAcceleration < 0.8) {
      lastMovementTime.current = Date.now();
    }

    // Fall detection: sudden high g-force followed by low movement
    if (normalizedAcceleration > fallThreshold && !fallCooldownRef.current) {
      fallCooldownRef.current = true;
      setState(prev => ({ ...prev, fallDetected: true }));
      
      if (onFallDetected) {
        onFallDetected();
      }

      // Reset cooldown after 5 seconds
      setTimeout(() => {
        fallCooldownRef.current = false;
      }, 5000);
    }
  }, [fallThreshold, onFallDetected]);

  // Start monitoring
  const startMonitoring = useCallback(async () => {
    if (!state.motionSupported) return false;

    const hasPermission = await requestPermission();
    if (!hasPermission) return false;

    window.addEventListener('devicemotion', handleMotion);
    setState(prev => ({ ...prev, isMonitoring: true }));

    // Inactivity detection timer
    inactivityTimerRef.current = setInterval(() => {
      const timeSinceLastMovement = Date.now() - lastMovementTime.current;
      if (timeSinceLastMovement > inactivityTimeout && onInactivityDetected) {
        onInactivityDetected();
      }
    }, 10000); // Check every 10 seconds

    return true;
  }, [state.motionSupported, requestPermission, handleMotion, inactivityTimeout, onInactivityDetected]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    window.removeEventListener('devicemotion', handleMotion);
    if (inactivityTimerRef.current) {
      clearInterval(inactivityTimerRef.current);
    }
    setState(prev => ({ ...prev, isMonitoring: false }));
  }, [handleMotion]);

  // Reset fall detection
  const resetFallDetection = useCallback(() => {
    setState(prev => ({ ...prev, fallDetected: false }));
    fallCooldownRef.current = false;
  }, []);

  // Auto-start/stop based on enabled prop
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
