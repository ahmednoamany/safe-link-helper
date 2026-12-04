import { useCallback, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, MapPin, Plus, Shield, Phone, Activity, Droplets,
  Heart, Clock, Smartphone, Sun, Moon, X, User, Fingerprint,
  AlertTriangle, ChevronRight, LogOut,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { SafetyCheckDialog } from '@/components/SafetyCheckDialog';
import { useApp } from '@/context/AppContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { useSendSMS } from '@/hooks/useSendSMS';
import { useNotifications } from '@/hooks/useNotifications';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useFallDetection } from '@/hooks/useFallDetection';
import { useActivityMonitor } from '@/hooks/useActivityMonitor';
import { useEmergencyContacts } from '@/hooks/useEmergencyContacts';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/translations';
import { useIncidentRecording } from '@/hooks/useIncidentRecording';
import { useRescueNetwork } from '@/hooks/useRescueNetwork';
import { supabase } from '@/integrations/supabase/client-safe';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/* ───────────────────────── HomePage ───────────────────────── */
const HomePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, contacts: appContacts, setContacts: setAppContacts, setIsEmergencyActive, setEmergencyStartTime, language } = useApp();
  const { subscription } = useSubscription();
  const { t } = useTranslation(language);
  const { toggleTheme, isDark } = useTheme();
  const isRTL = language === 'ar';

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  // Emergency contacts from DB
  const {
    contacts: dbContacts,
    loading: contactsLoading,
    addContact,
    deleteContact,
  } = useEmergencyContacts();

  // Sync DB contacts into app context
  useEffect(() => {
    if (!contactsLoading) setAppContacts(dbContacts);
  }, [dbContacts, contactsLoading, setAppContacts]);

  // SOS states
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const sosTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isLongPressing, setIsLongPressing] = useState(false);

  // Safety
  const [safetyDialogOpen, setSafetyDialogOpen] = useState(false);
  const [safetyAlertType, setSafetyAlertType] = useState<'fall' | 'inactivity'>('fall');
  const [smartSafetyEnabled, setSmartSafetyEnabled] = useState(false);

  // Add contact modal
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [addingContact, setAddingContact] = useState(false);

  const { sendEmergencySMS, loading: smsLoading } = useSendSMS();
  const { sendEmergencyNotification, permission, requestPermission } = useNotifications();
  const { location, loading: locationLoading, error: locationError, refresh: refreshLocation, requestPermission: requestLocationPermission } = useGeolocation(true);
  const { startRecording, stopRecording } = useIncidentRecording();
  const { createIncident } = useRescueNetwork();

  /* ─── Emergency trigger ─── */
  const triggerEmergency = useCallback(async () => {
    setIsEmergencyActive(true);
    setEmergencyStartTime(new Date());
    sendEmergencyNotification();
    toast({
      title: isRTL ? 'جارٍ إرسال الاستغاثة' : 'Sending emergency alert',
      description: isRTL ? 'جارٍ تسجيل البلاغ للمستشفى...' : 'Registering the incident for the hospital...',
    });

    // ★ INSERT incident into DB so hospital dashboard receives it
    console.log('[SOS] Inserting emergency incident into database...');
    const incident = await createIncident({
      latitude: location?.lat,
      longitude: location?.lng,
      incident_type: 'sos',
      description: `SOS from ${user.fullName}`,
    });
    console.log('[SOS] Incident created:', incident);

    if (!incident) {
      setIsEmergencyActive(false);
      setEmergencyStartTime(null);
      toast({
        title: isRTL ? 'تعذر تسجيل البلاغ' : 'Alert could not be confirmed',
        description: isRTL ? 'اتصل بالإسعاف على 123 إذا كنت بحاجة لمساعدة فورية.' : 'Call 123 for immediate help if needed.',
        variant: 'destructive',
      });
      return;
    }

    navigate('/emergency');

    void startRecording('audio')
      .then(() => { setTimeout(() => { void stopRecording(); }, 30000); })
      .catch((error) => console.warn('Recording failed:', error));

    const withPhone = appContacts.filter(c => c.phone);
    if (withPhone.length > 0) {
      void sendEmergencySMS(
        withPhone.map(c => ({ name: c.name, phone: c.phone })),
        user.fullName,
        location || undefined,
      ).catch((error) => console.warn('Emergency contact notification failed:', error));
    }
  }, [appContacts, user.fullName, location, sendEmergencySMS, sendEmergencyNotification, setIsEmergencyActive, setEmergencyStartTime, navigate, startRecording, stopRecording, createIncident, toast, isRTL]);

  /* ─── Safety callbacks ─── */
  const handleFallDetected = useCallback(() => { setSafetyAlertType('fall'); setSafetyDialogOpen(true); }, []);
  const handleInactivityDetected = useCallback(() => { setSafetyAlertType('inactivity'); setSafetyDialogOpen(true); }, []);

  const { motionSupported } = useFallDetection({ enabled: smartSafetyEnabled, onFallDetected: handleFallDetected, onInactivityDetected: handleInactivityDetected });
  useActivityMonitor({ enabled: smartSafetyEnabled, inactivityThreshold: 120000, onInactivityDetected: handleInactivityDetected });

  const handleConfirmSafe = useCallback(() => { setSafetyDialogOpen(false); toast({ title: isRTL ? 'سعيد أنك بخير!' : 'Glad you\'re okay!' }); }, [toast, isRTL]);
  const handleEmergencyFromDialog = useCallback(() => { setSafetyDialogOpen(false); triggerEmergency(); }, [triggerEmergency]);

  /* ─── SOS long-press / countdown ─── */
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
    const wasReleasedBeforeHold = longPressRef.current !== null && sosCountdown === null;
    setIsLongPressing(false);
    if (longPressRef.current) { clearTimeout(longPressRef.current); longPressRef.current = null; }
    if (wasReleasedBeforeHold) {
      toast({
        title: isRTL ? 'اضغط مع الاستمرار لتفعيل الطوارئ' : 'Press and hold to activate SOS',
        description: isRTL ? 'استمر بالضغط حتى يبدأ العد التنازلي.' : 'Keep holding until the countdown begins.',
      });
    }
  }, [isRTL, sosCountdown, toast]);

  const handleCancelSOS = useCallback(() => {
    setSosCountdown(null);
    if (sosTimerRef.current) { clearInterval(sosTimerRef.current); sosTimerRef.current = null; }
    toast({ title: isRTL ? 'تم الإلغاء' : 'Cancelled' });
  }, [toast, isRTL]);

  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown <= 0) { setSosCountdown(null); triggerEmergency(); return; }
    sosTimerRef.current = setTimeout(() => {
      setSosCountdown(prev => (prev !== null ? prev - 1 : null));
      if ('vibrate' in navigator) navigator.vibrate(100);
    }, 1000);
    return () => { if (sosTimerRef.current) clearTimeout(sosTimerRef.current); };
  }, [sosCountdown, triggerEmergency]);

  /* ─── Add contact ─── */
  const handleAddContact = async () => {
    if (!newName.trim() || !newPhone.trim()) return;
    setAddingContact(true);
    await addContact({
      name: newName.trim(),
      phone: newPhone.trim(),
      relationship: 'Other',
      avatar: '',
      isPrimary: false,
      priority: dbContacts.length + 1,
    });
    setNewName('');
    setNewPhone('');
    setAddContactOpen(false);
    setAddingContact(false);
    toast({ title: isRTL ? 'تمت الإضافة' : 'Contact added' });
  };

  const isCountingDown = sosCountdown !== null;
  const activeAlerts = 0; // placeholder — could come from realtime

  /* ═══════════════════════ RENDER ═══════════════════════ */
  return (
    <Layout>
      <div className="page-container px-4 pt-4 pb-24" dir={isRTL ? 'rtl' : 'ltr'}>

        {/* ─── Fixed Emergency Call Button ─── */}
        <a
          href="tel:123"
          className="flex items-center gap-3 mb-4 p-3 rounded-2xl bg-destructive text-destructive-foreground shadow-lg hover:opacity-90 transition-opacity"
        >
          <div className="w-10 h-10 rounded-full bg-destructive-foreground/20 flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">{isRTL ? 'اتصل بالإسعاف — 123' : 'Call Ambulance — 123'}</p>
            <p className="text-xs opacity-80">{isRTL ? 'خط الطوارئ الوطني' : 'National Emergency Hotline'}</p>
          </div>
          <span className="text-2xl font-black">123</span>
        </a>

        {/* ─── Header row ─── */}
        <h1 className="sr-only">{isRTL ? 'لوحة الأمان الخاصة بي' : 'My Safety Dashboard'}</h1>
        <div className="flex items-center justify-between mb-5">
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground tracking-[0.2em] uppercase">{isRTL ? 'مرحباً' : 'Welcome back'}</p>
            <p className="text-xl font-bold text-foreground truncate">{user.fullName}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
            </button>
            <button
              onClick={() => permission !== 'granted' ? requestPermission() : null}
              aria-label={isRTL ? 'تفعيل إشعارات الطوارئ' : 'Enable emergency notifications'}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${permission === 'granted' ? 'bg-success/10 text-success' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'}`}
            >
              <Bell className="w-4 h-4" />
            </button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              aria-label="خروج"
              className="h-9 gap-1 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج</span>
            </Button>
          </div>
        </div>

        {/* ─── SOS Button ─── */}
        <div className="flex flex-col items-center mb-6">
          {isCountingDown ? (
            <div className="relative">
              <button
                className="sos-button w-40 h-40 flex flex-col items-center justify-center"
                onClick={handleCancelSOS}
                style={{ animation: 'sos-panic-pulse 0.5s ease-in-out infinite' }}
              >
                <span className="text-5xl font-black tabular-nums">{sosCountdown}</span>
                <span className="text-xs font-semibold opacity-90 mt-1">{isRTL ? 'اضغط للإلغاء' : 'Tap to Cancel'}</span>
              </button>
              <div className="absolute inset-0 -m-3 rounded-full border-2 border-sos/40 animate-ping" />
            </div>
          ) : (
            <button
              className={`sos-button w-36 h-36 flex flex-col items-center justify-center transition-transform ${isLongPressing ? 'scale-110' : 'active:scale-95'}`}
              type="button"
              onPointerDown={handleSOSDown}
              onPointerUp={handleSOSUp}
              onPointerCancel={handleSOSUp}
              onPointerLeave={handleSOSUp}
            >
              <MapPin className="w-8 h-8 mb-1" />
              <span className="text-2xl font-bold">SOS</span>
              <span className="text-[10px] opacity-80">{isRTL ? 'اضغط مع الاستمرار' : 'Hold to Alert'}</span>
            </button>
          )}
          <p className="text-center text-muted-foreground mt-3 text-xs max-w-[240px]">
            {isCountingDown
              ? (isRTL ? 'سيتم إرسال التنبيه تلقائياً...' : 'Alert will be sent automatically...')
              : (isRTL ? 'اضغط مع الاستمرار لتفعيل الطوارئ' : 'Press and hold to activate emergency')
            }
          </p>
        </div>

        {/* ─── GPS status (compact) ─── */}
        <button
          onClick={() => locationError ? requestLocationPermission() : refreshLocation()}
          className="flex items-center gap-2 mb-5 w-full p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${location ? 'bg-success' : locationLoading ? 'bg-warning animate-pulse' : 'bg-destructive'}`} />
          <span className="text-xs text-muted-foreground flex-1 truncate">
            {location
              ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
              : locationLoading ? (isRTL ? 'جاري التحديد...' : 'Locating...') : (isRTL ? 'اضغط لتفعيل GPS' : 'Tap to enable GPS')
            }
          </span>
          {location && <span className="text-[10px] text-success shrink-0">±{location.accuracy?.toFixed(0)}m</span>}
        </button>

        {/* ═══ Dashboard Grid ═══ */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* Medical Profile Card */}
          <Card
            className="col-span-1 cursor-pointer hover:shadow-md transition-shadow border-border/60 bg-card"
            onClick={() => navigate('/medical-profile')}
          >
            <CardContent className="p-4">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Heart className="w-4.5 h-4.5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">{isRTL ? 'الملف الطبي' : 'Medical Profile'}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {user.bloodType || '—'} · {user.medicalConditions ? user.medicalConditions.split(',').length : 0} {isRTL ? 'حالات' : 'conditions'}
              </p>
            </CardContent>
          </Card>

          {/* Recent Alerts Card */}
          <Card
            className="col-span-1 cursor-pointer hover:shadow-md transition-shadow border-border/60 bg-card"
            onClick={() => navigate('/history')}
          >
            <CardContent className="p-4">
              <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center mb-3">
                <AlertTriangle className="w-4.5 h-4.5 text-destructive" />
              </div>
              <p className="text-sm font-semibold text-foreground">{isRTL ? 'التنبيهات الأخيرة' : 'Recent Alerts'}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {activeAlerts} {isRTL ? 'نشط' : 'active'}
              </p>
            </CardContent>
          </Card>

          {/* Device Status Card */}
          <Card className="col-span-1 border-border/60 bg-card">
            <CardContent className="p-4">
              <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center mb-3">
                <Smartphone className="w-4.5 h-4.5 text-success" />
              </div>
              <p className="text-sm font-semibold text-foreground">{isRTL ? 'حالة الجهاز' : 'Device Status'}</p>
              <div className="flex flex-col gap-1 mt-1">
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${location ? 'bg-success' : 'bg-destructive'}`} />
                  GPS {location ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Off')}
                </span>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${permission === 'granted' ? 'bg-success' : 'bg-warning'}`} />
                  {isRTL ? 'الإشعارات' : 'Notifications'} {permission === 'granted' ? '✓' : '—'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Smart Safety Card */}
          <Card
            className={`col-span-1 cursor-pointer hover:shadow-md transition-shadow border-border/60 ${smartSafetyEnabled ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}
            onClick={() => setSmartSafetyEnabled(prev => !prev)}
          >
            <CardContent className="p-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${smartSafetyEnabled ? 'bg-primary/15' : 'bg-muted'}`}>
                <Shield className={`w-4.5 h-4.5 ${smartSafetyEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <p className="text-sm font-semibold text-foreground">{isRTL ? 'السلامة الذكية' : 'Smart Safety'}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {smartSafetyEnabled
                  ? (isRTL ? 'نشطة — كشف السقوط' : 'Active — Fall detect')
                  : (isRTL ? 'اضغط للتفعيل' : 'Tap to enable')
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ═══ Emergency Contacts Section ═══ */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-foreground tracking-wide">{isRTL ? 'جهات اتصال الطوارئ' : 'Emergency Contacts'}</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setAddContactOpen(true)}
                className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                aria-label="Add contact"
              >
                <Plus className="w-4 h-4 text-primary" />
              </button>
              <button
                onClick={() => navigate('/contacts')}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5"
              >
                {isRTL ? 'الكل' : 'All'} <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {contactsLoading ? (
            <div className="flex justify-center py-6"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : dbContacts.length > 0 ? (
            <div className="space-y-2">
              {dbContacts.slice(0, 3).map(contact => (
                <div
                  key={contact.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/60 hover:shadow-sm transition-shadow group"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{contact.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{contact.phone}</p>
                  </div>
                  {contact.isPrimary && (
                    <Badge variant="outline" className="text-[9px] border-primary/30 text-primary shrink-0">
                      {isRTL ? 'أساسي' : 'Primary'}
                    </Badge>
                  )}
                  <a
                    href={`tel:${contact.phone}`}
                    className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center hover:bg-success/20 transition-colors shrink-0"
                    onClick={e => e.stopPropagation()}
                  >
                    <Phone className="w-3.5 h-3.5 text-success" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 rounded-xl bg-secondary/30 border border-dashed border-border">
              <User className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
              <p className="text-sm text-muted-foreground mb-2">{isRTL ? 'لا توجد جهات اتصال' : 'No contacts yet'}</p>
              <Button variant="outline" size="sm" onClick={() => setAddContactOpen(true)}>
                <Plus className="w-4 h-4 mr-1" /> {isRTL ? 'إضافة جهة اتصال' : 'Add Contact'}
              </Button>
            </div>
          )}
        </div>

        {/* Quick nav row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button onClick={() => navigate('/pill-scanner')} className="p-3 rounded-xl bg-card border border-border/60 hover:shadow-sm transition-shadow text-center">
            <Activity className="w-5 h-5 text-primary mx-auto mb-1" />
            <span className="text-[10px] font-medium text-foreground">{isRTL ? 'ماسح الأدوية' : 'Pill Scanner'}</span>
          </button>
          <button onClick={() => navigate('/family-link')} className="p-3 rounded-xl bg-card border border-border/60 hover:shadow-sm transition-shadow text-center">
            <Fingerprint className="w-5 h-5 text-primary mx-auto mb-1" />
            <span className="text-[10px] font-medium text-foreground">{isRTL ? 'رابط العائلة' : 'Family Link'}</span>
          </button>
          <button onClick={() => navigate('/settings')} className="p-3 rounded-xl bg-card border border-border/60 hover:shadow-sm transition-shadow text-center">
            <Droplets className="w-5 h-5 text-primary mx-auto mb-1" />
            <span className="text-[10px] font-medium text-foreground">{isRTL ? 'الإعدادات' : 'Settings'}</span>
          </button>
        </div>
      </div>

      {/* ─── Add Contact Modal ─── */}
      <Dialog open={addContactOpen} onOpenChange={setAddContactOpen}>
        <DialogContent className="max-w-[340px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">{isRTL ? 'إضافة جهة اتصال' : 'Add Emergency Contact'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name" className="text-xs">{isRTL ? 'الاسم' : 'Name'}</Label>
              <Input id="contact-name" placeholder={isRTL ? 'أدخل الاسم' : 'Enter name'} value={newName} onChange={e => setNewName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone" className="text-xs">{isRTL ? 'رقم الهاتف' : 'Phone Number'}</Label>
              <Input id="contact-phone" type="tel" placeholder="+1 (555) 000-0000" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setAddContactOpen(false)}>{isRTL ? 'إلغاء' : 'Cancel'}</Button>
            <Button size="sm" onClick={handleAddContact} disabled={addingContact || !newName.trim() || !newPhone.trim()}>
              {addingContact ? '...' : (isRTL ? 'إضافة' : 'Add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
