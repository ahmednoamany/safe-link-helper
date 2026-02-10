import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, Moon, Volume2, Vibrate, Globe, ChevronRight, MessageSquare, Fingerprint, Sun, Headphones, Crown } from 'lucide-react';
import Layout from '@/components/Layout';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/use-toast';
import { useBiometricAuth } from '@/hooks/useBiometricAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useTranslation } from '@/lib/translations';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useApp();
  const { subscription, cancelSubscription } = useSubscription();
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { isAvailable: biometricAvailable, isEnabled: biometricEnabled, toggleBiometric, loading: biometricLoading } = useBiometricAuth();
  const { permission, requestPermission } = useNotifications();
  const { t } = useTranslation(language);
  
  const [settings, setSettings] = useState({
    soundAlerts: true,
    vibration: true,
  });

  const isRTL = language === 'ar';

  const handleLanguageChange = (value: string) => {
    setLanguage(value as 'en' | 'ar');
  };

  const handleBiometricToggle = async (checked: boolean) => {
    await toggleBiometric(checked);
  };

  const handleNotificationToggle = async () => {
    if (permission !== 'granted') {
      await requestPermission();
    }
  };

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground">
            {t('settings')}
          </h1>
          <div className="w-10" />
        </div>

        <div className="px-6 space-y-4">
          {/* Notifications */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in">
            <p className="section-title mb-4">
              <Bell className="w-4 h-4" />
              {t('notifications')}
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{t('pushNotifications')}</p>
                  <p className="text-sm text-muted-foreground">{t('receiveAlerts')}</p>
                </div>
                <Switch
                  checked={permission === 'granted'}
                  onCheckedChange={handleNotificationToggle}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{t('soundAlerts')}</p>
                    <p className="text-sm text-muted-foreground">{t('playSoundForAlerts')}</p>
                  </div>
                </div>
                <Switch
                  checked={settings.soundAlerts}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, soundAlerts: checked })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Vibrate className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{t('vibration')}</p>
                    <p className="text-sm text-muted-foreground">{t('vibrateOnAlerts')}</p>
                  </div>
                </div>
                <Switch
                  checked={settings.vibration}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, vibration: checked })
                  }
                />
              </div>
            </div>
          </div>

          {/* Security */}
          {biometricAvailable && (
            <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
              <p className="section-title mb-4">
                <Fingerprint className="w-4 h-4" />
                {t('security')}
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{t('faceId')}</p>
                  <p className="text-sm text-muted-foreground">{t('useBiometric')}</p>
                </div>
                <Switch
                  checked={biometricEnabled}
                  onCheckedChange={handleBiometricToggle}
                  disabled={biometricLoading}
                />
              </div>
            </div>
          )}

          {/* Appearance */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.15s' }}>
            <p className="section-title mb-4">
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              {t('appearance')}
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{t('darkMode')}</p>
                <p className="text-sm text-muted-foreground">{t('useDarkTheme')}</p>
              </div>
              <Switch
                checked={isDark}
                onCheckedChange={toggleTheme}
              />
            </div>
          </div>

          {/* Language */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.2s' }}>
            <p className="section-title mb-4">
              <Globe className="w-4 h-4" />
              {t('language')}
            </p>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="input-field border-0 h-auto">
                <SelectValue placeholder={t('selectLanguage')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{t('english')}</SelectItem>
                <SelectItem value="ar">{t('arabic')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* SMS Testing */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{ animationDelay: '0.25s' }}>
            <button
              onClick={() => navigate('/sms-test')}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-primary" />
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <span className="font-medium text-foreground block">{t('smsTest')}</span>
                  <span className="text-sm text-muted-foreground">{t('verifyTwilio')}</span>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Manage Subscription */}
          <div className="bg-gradient-to-r from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 rounded-2xl shadow-sm overflow-hidden fade-in border border-amber-200 dark:border-amber-800" style={{ animationDelay: '0.28s' }}>
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Crown className="w-5 h-5 text-amber-500" />
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <span className="font-medium text-foreground block">
                    {subscription.isPremium ? (isRTL ? 'اشتراك Premium' : 'Premium Active') : (isRTL ? 'الخطة المجانية' : 'Free Plan')}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {subscription.isPremium
                      ? `${subscription.billingCycle === 'yearly' ? (isRTL ? 'سنوي' : 'Yearly') : (isRTL ? 'شهري' : 'Monthly')} • ${subscription.billingCycle === 'yearly' ? '$50/yr' : '$5/mo'}`
                      : (isRTL ? 'ميزات محدودة' : 'Limited features')
                    }
                  </span>
                </div>
              </div>
              {subscription.isPremium ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/premium')}
                    className="flex-1 text-sm font-medium text-primary hover:underline py-2"
                  >
                    {isRTL ? 'عرض المزايا' : 'View Benefits'}
                  </button>
                  <button
                    onClick={() => {
                      cancelSubscription();
                      toast({
                        title: isRTL ? 'تم إلغاء الاشتراك' : 'Subscription Cancelled',
                        description: isRTL ? 'ستبقى ميزات Premium حتى نهاية الدورة' : 'Premium features remain until end of cycle',
                      });
                    }}
                    className="flex-1 text-sm font-medium text-destructive hover:underline py-2"
                  >
                    {isRTL ? 'إلغاء الاشتراك' : 'Cancel Plan'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate('/premium')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium text-sm hover:from-amber-600 hover:to-amber-700 transition-colors"
                >
                  <Crown className="w-4 h-4" />
                  {isRTL ? 'ترقية إلى Premium' : 'Upgrade to Premium'}
                </button>
              )}
            </div>
          </div>

          {/* Customer Support */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => navigate('/support')}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Headphones className="w-5 h-5 text-primary" />
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <span className="font-medium text-foreground block">{t('customerSupport')}</span>
                  <span className="text-sm text-muted-foreground">{t('contactUs')}</span>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* About */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => navigate('/privacy')}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <span className="font-medium text-foreground">{t('privacyPolicy')}</span>
              <ChevronRight className={`w-5 h-5 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`} />
            </button>
            <div className="border-t border-border" />
            <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <span className="font-medium text-foreground">{t('termsOfService')}</span>
              <ChevronRight className={`w-5 h-5 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`} />
            </button>
            <div className="border-t border-border" />
            <div className="p-4">
              <p className="text-sm text-muted-foreground">{t('version')} 2.4.1</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
