import { useCallback, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Navigation, Plus, MessageSquare, Shield, Crown, Users, Fingerprint, Volume2, Lock, Settings, Phone } from 'lucide-react';
import Layout from '@/components/Layout';
import ContactCard from '@/components/ContactCard';
import { SafetyCheckDialog } from '@/components/SafetyCheckDialog';
import { useApp } from '@/context/AppContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { useSendSMS } from '@/hooks/useSendSMS';
import { useNotifications } from '@/hooks/useNotifications';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useFallDetection } from '@/hooks/useFallDetection';
import { useActivityMonitor } from '@/hooks/useActivityMonitor';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/translations';
import { useIncidentRecording } from '@/hooks/useIncidentRecording';

const HomePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, contacts, setIsEmergencyActive, setEmergencyStartTime, language } = useApp();
  const { subscription } = useSubscription();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';

  // SOS States
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const sosTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [silentSOSActive, setSilentSOSActive] = useState(false);
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isLongPressing, setIsLongPressing] = useState(false);

  // Safety states
  const [safetyDialogOpen, setSafetyDialogOpen] = useState(false);
  const [safetyAlertType, setSafetyAlertType] = useState<'fall' | 'inactivity'>('fall');
  const [smartSafetyEnabled, setSmartSafetyEnabled] = useState(false);

  const { sendEmergencySMS, loading: smsLoading } = useSendSMS();
  const { requestPermission, sendEmergencyNotification, permission } = useNotifications();
  const { location, loading: locationLoading, error: locationError, refresh: refreshLocation, requestPermission: requestLocationPermission } = useGeolocation(true);
  const { startRecording, stopRecording } = useIncidentRecording();

  const triggerEmergency = useCallback(async (silent = false) => {
    setIsEmergencyActive(true);
    setEmergencyStartTime(new Date());
    sendEmergencyNotification();

    try {
      await startRecording('audio');
      setTimeout(async () => {
        await stopRecording();
      }, 30000);
    } catch (e) {
      console.warn('Black box recording failed:', e);
    }

    const contactsWithPhone = contacts.filter(c => c.phone);
    if (contactsWithPhone.length > 0) {
      await sendEmergencySMS(
        contactsWithPhone.map(c => ({ name: c.name, phone: c.phone })),
        user.fullName,
        location || undefined
      );
    } else if (!silent) {
      toast({
        title: isRTL ? "لا توجد جهات اتصال" : "No contacts",
        description: isRTL ? "أضف جهات اتصال طوارئ أولاً" : "Add emergency contacts first",
        variant: "destructive",
      });
    }

    if (!silent) {
      navigate('/emergency');
    } else {
      setSilentSOSActive(true);
      toast({
        title: isRTL ? '🔇 تم إرسال تنبيه صامت' : '🔇 Silent Alert Sent',
        description: isRTL ? 'تم إخطار جهات الاتصال بصمت' : 'Contacts notified silently',
      });
      setTimeout(() => setSilentSOSActive(false), 5000);
    }
  }, [contacts, user.fullName, location, sendEmergencySMS, sendEmergencyNotification, setIsEmergencyActive, setEmergencyStartTime, navigate, toast, isRTL, startRecording, stopRecording]);

  const handleFallDetected = useCallback(() => {
    setSafetyAlertType('fall');
    setSafetyDialogOpen(true);
    if ('vibrate' in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
  }, []);

  const handleInactivityDetected = useCallback(() => {
    setSafetyAlertType('inactivity');
    setSafetyDialogOpen(true);
    if ('vibrate' in navigator) navigator.vibrate([300, 100, 300]);
  }, []);

  const { motionSupported } = useFallDetection({
    enabled: smartSafetyEnabled,
    onFallDetected: handleFallDetected,
    onInactivityDetected: handleInactivityDetected,
  });

  useActivityMonitor({
    enabled: smartSafetyEnabled,
    inactivityThreshold: 120000,
    onInactivityDetected: handleInactivityDetected,
  });

  const handleConfirmSafe = useCallback(() => {
    setSafetyDialogOpen(false);
    toast({
      title: isRTL ? 'سعيد أنك بخير!' : 'Glad you are okay!',
      description: isRTL ? 'تم إلغاء التنبيه' : 'Alert cancelled',
    });
  }, [toast, isRTL]);

  const handleEmergencyFromDialog = useCallback(() => {
    setSafetyDialogOpen(false);
    triggerEmergency();
  }, [triggerEmergency]);

  const handleSOSDown = useCallback(() => {
    setIsLongPressing(true);
    if ('vibrate' in navigator) navigator.vibrate(50);
    longPressRef.current = setTimeout(() => {
      setIsLongPressing(false);
      setSosCountdown(5);
      if ('vibrate' in navigator) navigator.vibrate(200);
    }, 800);
  }, []);

  const handleSOSUp = useCallback(() => {
    setIsLongPressing(false);
    if (longPressRef.current) {
      clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  }, []);

  const handleCancelSOS = useCallback(() => {
    setSosCountdown(null);
    if (sosTimerRef.current) {
      clearInterval(sosTimerRef.current);
      sosTimerRef.current = null;
    }
    toast({
      title: isRTL ? 'تم الإلغاء' : 'Cancelled',
      description: isRTL ? 'تم إلغاء تنبيه الطوارئ' : 'Emergency alert cancelled',
    });
  }, [toast, isRTL]);

  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown <= 0) {
      setSosCountdown(null);
      triggerEmergency();
      return;
    }
    sosTimerRef.current = setTimeout(() => {
      setSosCountdown(prev => (prev !== null ? prev - 1 : null));
      if ('vibrate' in navigator) navigator.vibrate(100);
    }, 1000);
    return () => {
      if (sosTimerRef.current) clearTimeout(sosTimerRef.current);
    };
  }, [sosCountdown, triggerEmergency]);

  const silentTapCountRef = useRef(0);
  const silentTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSilentSOS = useCallback(() => {
    silentTapCountRef.current += 1;
    if (silentTapTimerRef.current) clearTimeout(silentTapTimerRef.current);
    if (silentTapCountRef.current >= 3) {
      silentTapCountRef.current = 0;
      triggerEmergency(true);
    } else {
      silentTapTimerRef.current = setTimeout(() => {
        silentTapCountRef.current = 0;
      }, 1000);
    }
  }, [triggerEmergency]);

  const handleManualSMS = async () => {
    const contactsWithPhone = contacts.filter(c => c.phone);
    if (contactsWithPhone.length === 0) {
      toast({
        title: isRTL ? "لا توجد جهات اتصال" : "No contacts",
        description: isRTL ? "أضف رقم هاتف لجهات الاتصال أولاً" : "Add phone numbers first",
        variant: "destructive",
      });
      return;
    }
    await sendEmergencySMS(
      contactsWithPhone.map(c => ({ name: c.name, phone: c.phone })),
      user.fullName,
      location || undefined
    );
  };

  const handleLocationClick = () => {
    if (locationError) {
      requestLocationPermission();
    } else {
      refreshLocation();
    }
  };

  const isCountingDown = sosCountdown !== null;

  return (
    <Layout>
      <div className="page-container px-6 pt-6" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="flex justify-between items-start mb-4 fade-in">
          <div>
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-1">
              {t('welcomeBack')}
            </p>
            <h1 className="text-2xl font-bold text-foreground">{user.fullName}</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSilentSOS}
              className={`icon-button transition-all ${silentSOSActive ? 'bg-success/20 text-success' : 'bg-secondary hover:bg-secondary/80'}`}
              title={isRTL ? 'اضغط 3 مرات لتنبيه صامت' : 'Triple-tap for silent SOS'}
            >
              <Fingerprint className="w-5 h-5" />
            </button>
            <button
              onClick={() => permission !== 'granted' ? requestPermission() : null}
              className={`icon-button ${permission === 'granted' ? 'bg-success/10 text-success' : 'bg-secondary hover:bg-secondary/80'}`}
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* National Emergency Call 123 */}
        <a
          href="tel:123"
          className="flex items-center gap-3 mb-4 p-3.5 rounded-2xl bg-destructive/10 border border-destructive/20 hover:bg-destructive/15 transition-colors fade-in"
          style={{ animationDelay: '0.05s' }}
        >
          <div className="w-10 h-10 rounded-full bg-destructive flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5 text-destructive-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-destructive">
              {isRTL ? 'اتصل بالإسعاف — 123' : 'Call Ambulance — 123'}
            </p>
            <p className="text-xs text-muted-foreground">
              {isRTL ? 'خط الطوارئ الوطني' : 'National Emergency Hotline'}
            </p>
          </div>
          <div className="text-2xl font-black text-destructive">123</div>
        </a>

        {/* GPS Status */}
        <button
          onClick={handleLocationClick}
          className="flex items-center gap-2 mb-4 fade-in w-full p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
          style={{ animationDelay: '0.1s' }}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${location ? 'bg-success' : locationLoading ? 'bg-warning animate-pulse' : 'bg-destructive'}`} />
          <span className="text-sm text-muted-foreground flex-1">
            {location
              ? `${t('yourLocation')}: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
              : locationLoading
                ? t('gettingLocation')
                : t('tapToEnableGPS')
            }
          </span>
          {location && (
            <span className="text-xs text-success">
              {t('accuracy')}: {location.accuracy?.toFixed(0)}m
            </span>
          )}
        </button>

        {/* Privacy Shield Badge */}
        <div className="flex items-center justify-center gap-2 mb-3 fade-in" style={{ animationDelay: '0.12s' }}>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
            <Lock className="w-3 h-3 text-success" />
            <span className="text-[10px] font-semibold text-success tracking-wide uppercase">
              {isRTL ? 'تشفير من طرف لطرف' : 'End-to-End Encrypted'}
            </span>
          </div>
        </div>

        {/* Smart Safety Toggle */}
        {smartSafetyEnabled ? (
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-success/10 border border-success/20 fade-in" style={{ animationDelay: '0.15s' }}>
            <Shield className="w-5 h-5 text-success" />
            <div className="flex-1">
              <p className="text-sm font-medium text-success">
                {isRTL ? 'السلامة الذكية نشطة' : 'Smart Safety Active'}
              </p>
              <p className="text-xs text-muted-foreground">
                {motionSupported
                  ? (isRTL ? 'كشف السقوط ومراقبة النشاط' : 'Fall detection & activity monitoring')
                  : (isRTL ? 'مراقبة النشاط فقط' : 'Activity monitoring only')
                }
              </p>
            </div>
            <button onClick={() => setSmartSafetyEnabled(false)} className="text-xs text-muted-foreground hover:text-foreground">
              {isRTL ? 'إيقاف' : 'Off'}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSmartSafetyEnabled(true)}
            className="flex items-center justify-center gap-2 mb-4 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors w-full fade-in"
            style={{ animationDelay: '0.15s' }}
          >
            <Shield className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isRTL ? 'تفعيل السلامة الذكية' : 'Enable Smart Safety'}
            </span>
          </button>
        )}

        {/* SOS Button */}
        <div className="flex flex-col items-center mb-8 slide-up" style={{ animationDelay: '0.2s' }}>
          {isCountingDown ? (
            <div className="relative">
              <button
                className="sos-button w-48 h-48 flex flex-col items-center justify-center transition-transform"
                onClick={handleCancelSOS}
                style={{ animation: 'sos-panic-pulse 0.5s ease-in-out infinite' }}
              >
                <span className="text-6xl font-black tabular-nums">{sosCountdown}</span>
                <span className="text-sm font-semibold opacity-90 mt-1">
                  {isRTL ? 'اضغط للإلغاء' : 'Tap to Cancel'}
                </span>
              </button>
              <div className="absolute inset-0 -m-4 rounded-full border-2 border-sos/40 animate-ping" />
              <div className="absolute inset-0 -m-8 rounded-full border border-sos/20 animate-ping" style={{ animationDelay: '0.3s' }} />
            </div>
          ) : (
            <button
              className={`sos-button w-44 h-44 flex flex-col items-center justify-center transition-transform ${isLongPressing ? 'scale-110' : 'active:scale-95'}`}
              onTouchStart={handleSOSDown}
              onTouchEnd={handleSOSUp}
              onMouseDown={handleSOSDown}
              onMouseUp={handleSOSUp}
              onMouseLeave={handleSOSUp}
            >
              <MapPin className="w-10 h-10 mb-2" />
              <span className="text-3xl font-bold">SOS</span>
              <span className="text-sm opacity-80">{isRTL ? 'اضغط مع الاستمرار' : 'Hold to Alert'}</span>
            </button>
          )}
          <p className="text-center text-muted-foreground mt-6 max-w-xs text-sm">
            {isCountingDown
              ? (isRTL ? 'سيتم إرسال التنبيه تلقائياً...' : 'Alert will be sent automatically...')
              : t('pressForEmergency')
            }
          </p>
        </div>

        {/* Emergency Contacts */}
        <div className="fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-foreground">{t('emergencyContacts')}</h2>
            <button onClick={() => navigate('/contacts')} className="text-primary text-sm font-medium hover:underline">
              {t('manage')}
            </button>
          </div>
          <div className="space-y-3">
            {contacts.length > 0 ? (
              contacts.map((contact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))
            ) : (
              <div className="text-center py-8 bg-secondary/30 rounded-2xl">
                <p className="text-muted-foreground mb-2">{t('noContacts')}</p>
                <button onClick={() => navigate('/contacts')} className="text-primary text-sm font-medium hover:underline">
                  {t('addContact')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Premium Features */}
        <div className="mt-6 fade-in" style={{ animationDelay: '0.35s' }}>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-foreground">
              {isRTL ? 'ميزات متقدمة' : 'Premium Features'}
            </h2>
            {!subscription.isPremium && (
              <button onClick={() => navigate('/premium')} className="text-amber-600 text-sm font-medium hover:underline flex items-center gap-1">
                <Crown className="w-4 h-4" />
                {isRTL ? 'ترقية' : 'Upgrade'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/family-link')}
              className={`p-4 rounded-2xl text-left transition-all ${
                subscription.isPremium
                  ? 'bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20'
                  : 'bg-muted/50 border border-dashed border-border'
              }`}
            >
              <Users className={`w-6 h-6 mb-2 ${subscription.isPremium ? 'text-primary' : 'text-muted-foreground'}`} />
              <p className={`font-medium text-sm ${subscription.isPremium ? 'text-foreground' : 'text-muted-foreground'}`}>
                {isRTL ? 'رابط العائلة' : 'Family Link'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {isRTL ? 'تتبع مباشر' : 'Live tracking'}
              </p>
            </button>
            <button
              onClick={() => navigate('/pill-scanner')}
              className="p-4 rounded-2xl text-left transition-all bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20"
            >
              <Volume2 className="w-6 h-6 mb-2 text-emerald-500" />
              <p className="font-medium text-sm text-foreground">
                {isRTL ? 'ماسح الأدوية' : 'Pill Scanner'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {isRTL ? 'تعرف بالكاميرا' : 'AI Camera ID'}
              </p>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-4 mt-8 pb-8 fade-in" style={{ animationDelay: '0.4s' }}>
          <button
            onClick={() => navigate('/contacts')}
            className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
          >
            <Plus className="w-6 h-6 text-primary" />
          </button>
          <button
            onClick={handleManualSMS}
            disabled={smsLoading}
            className="w-14 h-14 rounded-full bg-sos/10 flex items-center justify-center hover:bg-sos/20 transition-colors disabled:opacity-50"
          >
            <MessageSquare className="w-6 h-6 text-sos" />
          </button>
          <button
            onClick={handleLocationClick}
            className="w-14 h-14 rounded-2xl bg-warning/10 flex items-center justify-center hover:bg-warning/20 transition-colors"
          >
            <Navigation className="w-6 h-6 text-warning" />
          </button>
        </div>
      </div>

      {/* Safety Check Dialog */}
      <SafetyCheckDialog
        isOpen={safetyDialogOpen}
        onClose={() => setSafetyDialogOpen(false)}
        onConfirmSafe={handleConfirmSafe}
        onEmergency={handleEmergencyFromDialog}
        type={safetyAlertType}
        countdownSeconds={30}
      />
    </Layout>
  );
};

export default HomePage;
