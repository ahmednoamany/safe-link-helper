import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

interface PushNotificationState {
  isSupported: boolean;
  isSubscribed: boolean;
  subscription: PushSubscription | null;
  registration: ServiceWorkerRegistration | null;
}

export const usePushNotifications = () => {
  const [state, setState] = useState<PushNotificationState>({
    isSupported: false,
    isSubscribed: false,
    subscription: null,
    registration: null,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Check if push notifications are supported and register service worker
  useEffect(() => {
    const init = async () => {
      const isSupported = 'serviceWorker' in navigator && 'PushManager' in window;
      
      if (!isSupported) {
        setState(prev => ({ ...prev, isSupported: false }));
        return;
      }

      try {
        // Register service worker
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });
        
        console.log('Service Worker registered:', registration);

        // Wait for the service worker to be ready
        await navigator.serviceWorker.ready;

        // Check existing subscription
        const subscription = await (registration as any).pushManager.getSubscription();
        
        setState({
          isSupported: true,
          isSubscribed: !!subscription,
          subscription,
          registration,
        });
      } catch (error) {
        console.error('Service Worker registration failed:', error);
        setState(prev => ({ ...prev, isSupported: false }));
      }
    };

    init();
  }, []);

  // Subscribe to push notifications
  const subscribe = useCallback(async () => {
    if (!state.registration) {
      toast({
        title: "غير متوفر",
        description: "الإشعارات غير مدعومة في هذا المتصفح",
        variant: "destructive",
      });
      return false;
    }

    setLoading(true);

    try {
      // Request notification permission
      const permission = await Notification.requestPermission();
      
      if (permission !== 'granted') {
        toast({
          title: "تم الرفض",
          description: "يرجى السماح بالإشعارات للحصول على تنبيهات الطوارئ",
          variant: "destructive",
        });
        setLoading(false);
        return false;
      }

      // Create a subscription
      const applicationServerKey = urlBase64ToUint8Array(
        // This is a demo VAPID public key - in production, generate your own
        'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'
      );
      
      const subscription = await (state.registration as any).pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
      });

      setState(prev => ({
        ...prev,
        isSubscribed: true,
        subscription,
      }));

      toast({
        title: "تم التفعيل",
        description: "ستتلقى إشعارات الطوارئ الآن",
      });

      setLoading(false);
      return true;
    } catch (error) {
      console.error('Push subscription failed:', error);
      toast({
        title: "خطأ",
        description: "فشل تفعيل الإشعارات",
        variant: "destructive",
      });
      setLoading(false);
      return false;
    }
  }, [state.registration, toast]);

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async () => {
    if (!state.subscription) return false;

    setLoading(true);

    try {
      await state.subscription.unsubscribe();
      
      setState(prev => ({
        ...prev,
        isSubscribed: false,
        subscription: null,
      }));

      toast({
        title: "تم الإلغاء",
        description: "تم إلغاء الإشعارات",
      });

      setLoading(false);
      return true;
    } catch (error) {
      console.error('Unsubscribe failed:', error);
      setLoading(false);
      return false;
    }
  }, [state.subscription, toast]);

  // Send emergency notification via service worker
  const sendEmergencyPush = useCallback(async (message?: string) => {
    if (!state.registration) {
      // Fallback to regular notification
      if (Notification.permission === 'granted') {
        new Notification('🆘 تنبيه طوارئ!', {
          body: message || 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
          icon: '/favicon.ico',
          tag: 'emergency',
          requireInteraction: true,
        });
      }
      return;
    }

    // Send message to service worker to show notification
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'EMERGENCY_ALERT',
        message: message || 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
      });
    } else {
      // Direct notification if no controller
      try {
        await state.registration.showNotification('🆘 تنبيه طوارئ!', {
          body: message || 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
          icon: '/favicon.ico',
          tag: 'emergency',
          requireInteraction: true,
        });
      } catch {
        // Fallback handled above
      }
    }
  }, [state.registration]);
  // Send custom notification
  const sendNotification = useCallback(async (title: string, options?: NotificationOptions) => {
    if (!state.registration) return;

    try {
      await state.registration.showNotification(title, {
        icon: '/favicon.ico',
        ...options,
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }, [state.registration]);

  return {
    ...state,
    loading,
    subscribe,
    unsubscribe,
    sendEmergencyPush,
    sendNotification,
  };
};

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
