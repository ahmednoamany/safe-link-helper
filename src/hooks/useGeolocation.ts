import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

interface Location {
  lat: number;
  lng: number;
  accuracy?: number;
  timestamp?: number;
}

interface GeolocationState {
  location: Location | null;
  error: string | null;
  loading: boolean;
}

export const useGeolocation = (watchPosition = false) => {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    loading: true,
  });
  const { toast } = useToast();
  const watchIdRef = useRef<number | undefined>();
  const mountedRef = useRef(true);

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'Geolocation is not supported',
        loading: false,
      }));
      toast({
        title: "GPS غير مدعوم",
        description: "المتصفح لا يدعم خدمات الموقع",
        variant: "destructive",
      });
      return;
    }

    setState(prev => ({ ...prev, loading: true }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!mountedRef.current) return;
        setState({
          location: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          },
          error: null,
          loading: false,
        });
      },
      (error) => {
        if (!mountedRef.current) return;
        let errorMessage = 'Failed to get location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied';
            toast({
              title: "تم رفض إذن الموقع",
              description: "يرجى السماح بالوصول إلى موقعك",
              variant: "destructive",
            });
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timeout';
            break;
        }
        setState({
          location: null,
          error: errorMessage,
          loading: false,
        });
      },
      {
        enableHighAccuracy: false, // Faster initial fix
        timeout: 5000, // Reduced timeout
        maximumAge: 30000, // Allow cached location up to 30s
      }
    );
  }, [toast]);

  const requestLocationPermission = useCallback(async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        if (result.state === 'granted' || result.state === 'prompt') {
          getCurrentLocation();
        } else {
          toast({
            title: "إذن الموقع مطلوب",
            description: "يرجى تفعيل إذن الموقع من إعدادات المتصفح",
            variant: "destructive",
          });
        }
      } catch {
        getCurrentLocation();
      }
    } else {
      getCurrentLocation();
    }
  }, [getCurrentLocation, toast]);

  useEffect(() => {
    mountedRef.current = true;
    getCurrentLocation();

    if (watchPosition && navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          if (!mountedRef.current) return;
          setState({
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp,
            },
            error: null,
            loading: false,
          });
        },
        () => {}, // Silent fail for watch
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 30000,
        }
      );
    }

    return () => {
      mountedRef.current = false;
      if (watchIdRef.current !== undefined) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [getCurrentLocation, watchPosition]);

  return {
    ...state,
    refresh: getCurrentLocation,
    requestPermission: requestLocationPermission,
  };
};
