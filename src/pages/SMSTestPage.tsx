import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client-safe';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/translations';

interface TestResult {
  success: boolean;
  message: string;
  details?: string;
  status?: number;
}

const SMSTestPage = () => {
  const navigate = useNavigate();
  const { language } = useApp();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [testMessage, setTestMessage] = useState(
    isRTL ? 'رسالة اختبارية من تطبيق RescueLink 🧪' : 'Test message from RescueLink 🧪'
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const handleTestSMS = async () => {
    if (!phoneNumber.trim()) {
      setResult({
        success: false,
        message: isRTL ? 'يرجى إدخال رقم الهاتف' : 'Please enter phone number',
        details: isRTL 
          ? 'أدخل رقم هاتف صالح بصيغة دولية مثل: +201234567890'
          : 'Enter a valid phone number in international format like: +201234567890',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('send-sms', {
        body: { 
          to: phoneNumber.trim(), 
          message: testMessage 
        },
      });

      if (error) {
        let statusCode = 500;
        if (error.message.includes('401')) statusCode = 401;
        else if (error.message.includes('400')) statusCode = 400;

        setResult({
          success: false,
          message: `${isRTL ? 'خطأ' : 'Error'} ${statusCode}`,
          details: error.message,
          status: statusCode,
        });
        return;
      }

      if (data?.success) {
        setResult({
          success: true,
          message: t('sentSuccess'),
          details: `SID: ${data.sid}`,
          status: 200,
        });
      } else {
        const errorMessage = data?.error || (isRTL ? 'خطأ غير معروف' : 'Unknown error');
        const hint = data?.hint || '';
        
        setResult({
          success: false,
          message: t('sendFailed'),
          details: `${errorMessage}${hint ? '\n\n💡 ' + hint : ''}`,
          status: data?.status || 500,
        });
      }
    } catch (err: any) {
      setResult({
        success: false,
        message: t('connectionError'),
        details: err.message || (isRTL ? 'تعذر الاتصال بالخادم' : 'Could not connect to server'),
        status: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <h1 className="text-lg font-semibold text-foreground">{t('smsTestTitle')}</h1>
          <div className="w-10" />
        </div>

        <div className="px-6 space-y-6">
          {/* Info Card */}
          <div className="bg-primary/10 rounded-2xl p-4">
            <h3 className="font-semibold text-foreground mb-2">🔧 {t('twilioSettings')}</h3>
            <p className="text-sm text-muted-foreground">{t('testSmsDesc')}</p>
          </div>

          {/* Phone Input */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              {t('phoneInternational')}
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="input-field"
              placeholder="+201234567890"
              dir="ltr"
            />
          </div>

          {/* Message Input */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              {t('messageText')}
            </label>
            <textarea
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              className="input-field min-h-[100px] resize-none"
            />
          </div>

          {/* Send Button */}
          <Button onClick={handleTestSMS} disabled={loading} className="w-full h-12">
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {t('sending')}
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                {t('sendTestMessage')}
              </>
            )}
          </Button>

          {/* Result Display */}
          {result && (
            <div
              className={`rounded-2xl p-4 ${
                result.success
                  ? 'bg-success/10 border border-success/30'
                  : 'bg-destructive/10 border border-destructive/30'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-semibold ${result.success ? 'text-success' : 'text-destructive'}`}>
                    {result.message}
                  </h4>
                  {result.status !== undefined && (
                    <p className="text-xs text-muted-foreground mt-1">
                      HTTP Status: {result.status}
                    </p>
                  )}
                  {result.details && (
                    <pre className="mt-2 text-sm text-foreground bg-background/50 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-words">
                      {result.details}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Troubleshooting Guide */}
          <div className="bg-secondary/50 rounded-2xl p-4 space-y-3">
            <h3 className="font-semibold text-foreground">🔍 {t('troubleshootingGuide')}</h3>
            
            <div className="space-y-2 text-sm">
              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-destructive">{t('error401')}</p>
                <p className="text-muted-foreground">{t('error401Desc')}</p>
                <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                  <li>{t('error401Tip1')}</li>
                  <li>{t('error401Tip2')}</li>
                </ul>
              </div>

              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-warning">{t('error400')}</p>
                <p className="text-muted-foreground">{t('error400Desc')}</p>
              </div>

              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-muted-foreground">{t('error500')}</p>
                <p className="text-muted-foreground">{t('error500Desc')}</p>
              </div>
            </div>
          </div>

          <a
            href="https://console.twilio.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-primary text-sm font-medium hover:underline"
          >
            {t('openTwilioConsole')}
          </a>
        </div>
      </div>
    </Layout>
  );
};

export default SMSTestPage;
