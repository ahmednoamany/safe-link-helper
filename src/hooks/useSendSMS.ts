import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

interface SMSResult {
  success: boolean;
  sid?: string;
  error?: string;
}

export const useSendSMS = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const sendSMS = useCallback(async (to: string, message: string): Promise<SMSResult> => {
    setLoading(true);
    
    try {
      console.log(`Sending SMS to ${to}`);
      
      const { data, error } = await supabase.functions.invoke('send-sms', {
        body: { to, message },
      });

      if (error) {
        console.error('SMS error:', error);
        toast({
          title: "خطأ في الإرسال",
          description: "فشل إرسال الرسالة النصية",
          variant: "destructive",
        });
        return { success: false, error: error.message };
      }

      if (data?.success) {
        console.log('SMS sent successfully:', data.sid);
        return { success: true, sid: data.sid };
      }

      return { success: false, error: data?.error || 'Unknown error' };
    } catch (error: any) {
      console.error('SMS error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const sendEmergencySMS = useCallback(async (
    contacts: { name: string; phone: string }[],
    userName: string,
    location?: { lat: number; lng: number }
  ) => {
    const locationText = location 
      ? `الموقع: https://maps.google.com/?q=${location.lat},${location.lng}`
      : 'الموقع غير متوفر';

    const message = `🆘 تنبيه طوارئ من ${userName}!\n\nأحتاج مساعدة فورية.\n${locationText}\n\nتم إرسال هذه الرسالة من تطبيق RescueLink`;

    const results = await Promise.all(
      contacts.map(contact => sendSMS(contact.phone, message))
    );

    const successCount = results.filter(r => r.success).length;
    
    if (successCount > 0) {
      toast({
        title: "تم الإرسال",
        description: `تم إرسال التنبيه إلى ${successCount} جهة اتصال`,
      });
    }

    return results;
  }, [sendSMS, toast]);

  return {
    sendSMS,
    sendEmergencySMS,
    loading,
  };
};
