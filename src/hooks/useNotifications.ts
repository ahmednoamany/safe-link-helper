import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('ServiceWorker registered:', registration);
          setSwRegistration(registration);
        })
        .catch((error) => {
          console.log('ServiceWorker registration failed:', error);
        });
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast({
        title: "غير مدعوم",
        description: "الإشعارات غير مدعومة في هذا المتصفح",
        variant: "destructive",
      });
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        toast({
          title: "تم التفعيل",
          description: "تم تفعيل الإشعارات بنجاح",
        });
        return true;
      } else {
        toast({
          title: "تم الرفض",
          description: "لم يتم تفعيل الإشعارات",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, [toast]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (permission !== 'granted') {
      console.log('Notifications not permitted');
      return null;
    }

    try {
      // Use service worker notification if available
      if (swRegistration) {
        swRegistration.showNotification(title, {
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          ...options,
        });
        return null;
      }

      // Fallback to regular notification
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      return notification;
    } catch (error) {
      console.error('Error sending notification:', error);
      return null;
    }
  }, [permission, swRegistration]);

  const sendEmergencyNotification = useCallback(() => {
    // Send via service worker for better reliability
    if (swRegistration && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'EMERGENCY_ALERT',
        message: 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
      });
      return null;
    }

    return sendNotification('🆘 تنبيه طوارئ!', {
      body: 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
      tag: 'emergency',
      requireInteraction: true,
    });
  }, [sendNotification, swRegistration]);

  return {
    permission,
    requestPermission,
    sendNotification,
    sendEmergencyNotification,
    isSupported: 'Notification' in window,
    hasServiceWorker: !!swRegistration,
  };
};
