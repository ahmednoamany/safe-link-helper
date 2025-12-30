import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Mic, Navigation, Plus, LogIn, MessageSquare } from 'lucide-react';
import Layout from '@/components/Layout';
import ContactCard from '@/components/ContactCard';
import { useApp } from '@/context/AppContext';
import { useSendSMS } from '@/hooks/useSendSMS';
import { useNotifications } from '@/hooks/useNotifications';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, contacts, setIsEmergencyActive, setEmergencyStartTime } = useApp();
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { sendEmergencySMS, loading: smsLoading } = useSendSMS();
  const { requestPermission, sendEmergencyNotification, permission } = useNotifications();

  // Check authentication status
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Location error:', error);
        }
      );
    }
  }, []);

  const triggerEmergency = useCallback(async () => {
    // Set emergency state
    setIsEmergencyActive(true);
    setEmergencyStartTime(new Date());

    // Send notification
    sendEmergencyNotification();

    // Send SMS to all contacts with phone numbers
    const contactsWithPhone = contacts.filter(c => c.phone);
    if (contactsWithPhone.length > 0) {
      await sendEmergencySMS(
        contactsWithPhone.map(c => ({ name: c.name, phone: c.phone })),
        user.fullName,
        userLocation || undefined
      );
    }

    // Navigate to emergency page
    navigate('/emergency');
  }, [contacts, user.fullName, userLocation, sendEmergencySMS, sendEmergencyNotification, setIsEmergencyActive, setEmergencyStartTime, navigate]);

  const startHold = useCallback(() => {
    setIsHolding(true);
    setHoldProgress(0);

    // Progress animation - 3 seconds hold
    const duration = 3000;
    const interval = 16;
    const steps = duration / interval;
    let currentStep = 0;

    progressTimerRef.current = setInterval(() => {
      currentStep++;
      setHoldProgress((currentStep / steps) * 100);
    }, interval);

    holdTimerRef.current = setTimeout(() => {
      setIsHolding(false);
      setHoldProgress(0);
      triggerEmergency();
    }, duration);
  }, [triggerEmergency]);

  const endHold = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
    }
    setIsHolding(false);
    setHoldProgress(0);
  }, []);

  const handleManualSMS = async () => {
    const contactsWithPhone = contacts.filter(c => c.phone);
    if (contactsWithPhone.length === 0) {
      toast({
        title: "لا توجد جهات اتصال",
        description: "أضف رقم هاتف لجهات الاتصال أولاً",
        variant: "destructive",
      });
      return;
    }

    await sendEmergencySMS(
      contactsWithPhone.map(c => ({ name: c.name, phone: c.phone })),
      user.fullName,
      userLocation || undefined
    );
  };

  return (
    <Layout>
      <div className="page-container px-6 pt-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6 fade-in">
          <div>
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-1">
              Welcome back
            </p>
            <h1 className="text-2xl font-bold text-foreground">{user.fullName}</h1>
          </div>
          <div className="flex gap-2">
            {!isLoggedIn && (
              <button 
                onClick={() => navigate('/auth')}
                className="icon-button bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <LogIn className="w-5 h-5" />
              </button>
            )}
            <button 
              onClick={() => permission !== 'granted' ? requestPermission() : null}
              className={`icon-button ${permission === 'granted' ? 'bg-success/10 text-success' : 'bg-secondary hover:bg-secondary/80'}`}
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Login Prompt */}
        {!isLoggedIn && (
          <div className="bg-primary/10 rounded-2xl p-4 mb-6 fade-in">
            <p className="text-sm text-foreground mb-2">سجل دخولك للاستفادة من جميع المميزات</p>
            <button 
              onClick={() => navigate('/auth')}
              className="text-primary font-medium text-sm hover:underline"
            >
              تسجيل الدخول أو إنشاء حساب ←
            </button>
          </div>
        )}

        {/* GPS Status */}
        <div className="flex items-center gap-2 mb-8 fade-in" style={{ animationDelay: '0.1s' }}>
          <span className={`w-2.5 h-2.5 rounded-full ${userLocation ? 'bg-success' : 'bg-warning animate-pulse'}`} />
          <span className="text-sm text-muted-foreground">
            {userLocation ? 'GPS Signal Active' : 'Getting location...'}
          </span>
        </div>

        {/* SOS Button */}
        <div className="flex flex-col items-center mb-8 slide-up" style={{ animationDelay: '0.2s' }}>
          <button
            className={`sos-button w-44 h-44 flex flex-col items-center justify-center transition-transform ${
              isHolding ? 'scale-95' : ''
            }`}
            onMouseDown={startHold}
            onMouseUp={endHold}
            onMouseLeave={endHold}
            onTouchStart={startHold}
            onTouchEnd={endHold}
          >
            {/* Progress ring */}
            {isHolding && (
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="48%"
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="4"
                />
                <circle
                  cx="50%"
                  cy="50%"
                  r="48%"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeDasharray={`${holdProgress * 2.76} 276`}
                  className="transition-all"
                />
              </svg>
            )}
            <MapPin className="w-10 h-10 mb-2" />
            <span className="text-3xl font-bold">SOS</span>
            <span className="text-sm opacity-80">HOLD</span>
          </button>
          <p className="text-center text-muted-foreground mt-6 max-w-xs">
            Press and hold to alert emergency contacts and services immediately.
          </p>
        </div>

        {/* Emergency Contacts */}
        <div className="fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-foreground">Emergency Contacts</h2>
            <button 
              onClick={() => navigate('/contacts')}
              className="text-primary text-sm font-medium hover:underline"
            >
              Manage
            </button>
          </div>
          <div className="space-y-3">
            {contacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-4 mt-8 pb-8 fade-in" style={{ animationDelay: '0.4s' }}>
          <button className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
            <Plus className="w-6 h-6 text-primary" />
          </button>
          <button 
            onClick={handleManualSMS}
            disabled={smsLoading}
            className="w-14 h-14 rounded-full bg-sos/10 flex items-center justify-center hover:bg-sos/20 transition-colors disabled:opacity-50"
          >
            <MessageSquare className="w-6 h-6 text-sos" />
          </button>
          <button className="w-14 h-14 rounded-2xl bg-warning/10 flex items-center justify-center hover:bg-warning/20 transition-colors">
            <Navigation className="w-6 h-6 text-warning" />
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default HomePage;
