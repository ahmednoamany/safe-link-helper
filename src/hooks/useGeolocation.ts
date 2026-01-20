import { useState, useEffect, useCallback } from 'react';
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
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [toast]);

  const requestLocationPermission = useCallback(async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        if (result.state === 'granted') {
          getCurrentLocation();
        } else if (result.state === 'prompt') {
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
    getCurrentLocation();

    let watchId: number | undefined;

    if (watchPosition && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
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
          // Only log if it's not a permission error (already handled in getCurrentLocation)
          if (error.code !== error.PERMISSION_DENIED) {
            console.warn('Watch position error:', error.message);
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [getCurrentLocation, watchPosition]);

  return {
    ...state,
    refresh: getCurrentLocation,
    requestPermission: requestLocationPermission,
  };
};
