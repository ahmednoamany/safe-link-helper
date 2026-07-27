import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Mail, Phone, MessageCircle, HelpCircle, Send, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/translations';
import { useToast } from '@/hooks/use-toast';
import LiveChatWidget from '@/components/LiveChatWidget';

const CustomerSupportPage = () => {
  const navigate = useNavigate();
  const { language } = useApp();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const isRTL = language === 'ar';

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleSendMessage = async () => {
    if (!email || !message) {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'يرجى ملء جميع الحقول' : 'Please fill all fields',
        variant: 'destructive',
      });
      return;
    }

    setSending(true);
    
    // Simulate sending message
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: isRTL ? 'تم الإرسال' : 'Sent',
      description: t('messageSent'),
    });
    
    setEmail('');
    setMessage('');
    setSending(false);
  };

  const supportOptions = [
    {
      icon: Mail,
      title: t('supportEmail'),
      subtitle: 'support@rescuelink.app',
      action: () => window.open('mailto:support@rescuelink.app'),
    },
    {
      icon: Phone,
      title: t('supportPhone'),
      subtitle: '+966 50 000 0000',
      action: () => window.open('tel:+966500000000'),
    },
    {
      icon: MessageCircle,
      title: t('supportChat'),
      subtitle: isRTL ? 'متاح 24/7' : 'Available 24/7',
      action: () => setIsChatOpen(true),
    },
    {
      icon: HelpCircle,
      title: t('faq'),
      subtitle: t('helpCenter'),
      action: () => {},
    },
  ];

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            aria-label={isRTL ? 'رجوع' : 'Go back'}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground">
            {t('customerSupport')}
          </h1>
          <div className="w-10" />
        </div>

        <div className="px-6 space-y-4">
          {/* Support Options */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in">
            {supportOptions.map((option, index) => (
              <div key={index}>
                <button
                  onClick={option.action}
                  className="w-full flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <option.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    <p className="font-medium text-foreground">{option.title}</p>
                    <p className="text-sm text-muted-foreground">{option.subtitle}</p>
                  </div>
                </button>
                {index < supportOptions.length - 1 && (
                  <div className="border-t border-border mx-4" />
                )}
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
            <h2 className="font-semibold text-foreground mb-4">
              {t('sendMessage')}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  {isRTL ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                  className="input-field"
                  dir="ltr"
                />
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  {t('yourMessage')}
                </label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isRTL ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                  className="input-field min-h-[120px] resize-none"
                />
              </div>
              
              <Button
                onClick={handleSendMessage}
                disabled={sending}
                className="w-full"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    {isRTL ? 'جاري الإرسال...' : 'Sending...'}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {t('sendMessage')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Chat Widget */}
      <LiveChatWidget isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Floating Chat Button */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          aria-label={isRTL ? 'فتح المحادثة المباشرة' : 'Open live chat'}
          className="fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform animate-pulse"
          style={{ left: isRTL ? '1rem' : 'auto', right: isRTL ? 'auto' : '1rem' }}
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}
    </Layout>
  );
};

export default CustomerSupportPage;
