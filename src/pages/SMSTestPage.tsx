import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface TestResult {
  success: boolean;
  message: string;
  details?: string;
  status?: number;
}

const SMSTestPage = () => {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [testMessage, setTestMessage] = useState('رسالة اختبارية من تطبيق RescueLink 🧪');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const handleTestSMS = async () => {
    if (!phoneNumber.trim()) {
      setResult({
        success: false,
        message: 'يرجى إدخال رقم الهاتف',
        details: 'أدخل رقم هاتف صالح بصيغة دولية مثل: +201234567890',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      console.log('Testing SMS to:', phoneNumber);
      
      const { data, error } = await supabase.functions.invoke('send-sms', {
        body: { 
          to: phoneNumber.trim(), 
          message: testMessage 
        },
      });

      console.log('SMS Test Response:', { data, error });

      if (error) {
        // Parse edge function error
        let errorDetails = error.message;
        let statusCode = 500;

        // Try to extract status code from error
        if (error.message.includes('401')) {
          statusCode = 401;
        } else if (error.message.includes('400')) {
          statusCode = 400;
        } else if (error.message.includes('500')) {
          statusCode = 500;
        }

        setResult({
          success: false,
          message: `خطأ ${statusCode}`,
          details: errorDetails,
          status: statusCode,
        });
        return;
      }

      if (data?.success) {
        setResult({
          success: true,
          message: 'تم إرسال الرسالة بنجاح! ✅',
          details: `SID: ${data.sid}`,
          status: 200,
        });
      } else {
        // Handle application-level errors from the function
        const errorMessage = data?.error || 'خطأ غير معروف';
        const hint = data?.hint || '';
        
        setResult({
          success: false,
          message: 'فشل الإرسال',
          details: `${errorMessage}${hint ? '\n\n💡 ' + hint : ''}`,
          status: data?.status || 500,
        });
      }
    } catch (err: any) {
      console.error('SMS Test Error:', err);
      setResult({
        success: false,
        message: 'خطأ في الاتصال',
        details: err.message || 'تعذر الاتصال بالخادم',
        status: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-foreground">اختبار SMS</h1>
          <div className="w-10" />
        </div>

        <div className="px-6 space-y-6">
          {/* Info Card */}
          <div className="bg-primary/10 rounded-2xl p-4">
            <h3 className="font-semibold text-foreground mb-2">🔧 اختبار إعدادات Twilio</h3>
            <p className="text-sm text-muted-foreground">
              استخدم هذه الصفحة لاختبار إرسال رسالة SMS دون تفعيل حالة الطوارئ.
              سيظهر لك سبب الخطأ بالتفصيل.
            </p>
          </div>

          {/* Phone Input */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              رقم الهاتف (بالصيغة الدولية)
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="input-field text-left"
              placeholder="+201234567890"
              dir="ltr"
            />
            <p className="text-xs text-muted-foreground mt-1">
              مثال: +201234567890 أو +966501234567
            </p>
          </div>

          {/* Message Input */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">
              نص الرسالة
            </label>
            <textarea
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              className="input-field min-h-[100px] resize-none"
              placeholder="اكتب رسالة الاختبار..."
            />
          </div>

          {/* Send Button */}
          <Button
            onClick={handleTestSMS}
            disabled={loading}
            className="w-full h-12"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                جاري الإرسال...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                إرسال رسالة اختبارية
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
            <h3 className="font-semibold text-foreground">🔍 دليل استكشاف الأخطاء</h3>
            
            <div className="space-y-2 text-sm">
              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-destructive">خطأ 401 - Authentication Error</p>
                <p className="text-muted-foreground">
                  بيانات اعتماد Twilio غير صحيحة. تأكد من:
                </p>
                <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                  <li>TWILIO_ACCOUNT_SID يبدأ بـ <code className="bg-secondary px-1 rounded">AC</code></li>
                  <li>TWILIO_AUTH_TOKEN هو Auth Token وليس API Key</li>
                </ul>
              </div>

              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-warning">خطأ 400 - Bad Request</p>
                <p className="text-muted-foreground">
                  رقم الهاتف غير صالح أو رقم المرسل غير مفعل.
                </p>
              </div>

              <div className="p-2 bg-background rounded-lg">
                <p className="font-medium text-muted-foreground">خطأ 500 - Server Error</p>
                <p className="text-muted-foreground">
                  مشكلة في الخادم. تحقق من إعدادات الـ Secrets.
                </p>
              </div>
            </div>
          </div>

          {/* Twilio Console Link */}
          <a
            href="https://console.twilio.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-primary text-sm font-medium hover:underline"
          >
            افتح لوحة تحكم Twilio ↗
          </a>
        </div>
      </div>
    </Layout>
  );
};

export default SMSTestPage;
