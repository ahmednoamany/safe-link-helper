import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, Shield, Settings, Crown } from 'lucide-react';
import { useSubscription } from '@/context/SubscriptionContext';
import { useApp } from '@/context/AppContext';
import { useState, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRescueNetwork } from '@/hooks/useRescueNetwork';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subscription } = useSubscription();
  const { user, language, setIsEmergencyActive, setEmergencyStartTime } = useApp();
  const { toast } = useToast();
  const { createIncident } = useRescueNetwork();
  const [sosPressed, setSosPressed] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/family-link', icon: Users, label: 'Family' },
    { path: '/medical-id', icon: Shield, label: 'Medical ID' },
    { path: subscription.isPremium ? '/settings' : '/premium', icon: subscription.isPremium ? Settings : Crown, label: subscription.isPremium ? 'Settings' : 'Upgrade' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const triggerEmergency = useCallback(async () => {
    setIsEmergencyActive(true);
    setEmergencyStartTime(new Date());
    toast({
      title: language === 'ar' ? 'جارٍ إرسال الاستغاثة' : 'Sending emergency alert',
      description: language === 'ar' ? 'جارٍ تسجيل البلاغ للمستشفى...' : 'Registering the incident for the hospital...',
    });

    const incident = await createIncident({
      incident_type: 'sos',
      description: `SOS from ${user.fullName}`,
    });

    if (!incident) {
      setIsEmergencyActive(false);
      setEmergencyStartTime(null);
      toast({
        title: language === 'ar' ? 'تعذر تسجيل البلاغ' : 'Alert could not be confirmed',
        description: language === 'ar' ? 'اتصل بالإسعاف على 123 إذا كنت بحاجة لمساعدة فورية.' : 'Call 123 for immediate help if needed.',
        variant: 'destructive',
      });
      return;
    }

    navigate('/emergency');
  }, [createIncident, language, navigate, setEmergencyStartTime, setIsEmergencyActive, toast, user.fullName]);

  const handleSOSStart = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTriggeredRef.current = false;
    setSosPressed(true);
    if ('vibrate' in navigator) navigator.vibrate(50);
    longPressTimer.current = setTimeout(() => {
      longPressTimer.current = null;
      longPressTriggeredRef.current = true;
      setSosPressed(false);
      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      void triggerEmergency();
    }, 1500);
  }, [triggerEmergency]);

  const handleSOSEnd = useCallback(() => {
    setSosPressed(false);
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
      if (!longPressTriggeredRef.current) {
        toast({
          title: language === 'ar' ? 'اضغط مطولاً لإرسال الاستغاثة' : 'Press and hold to send an SOS',
          description: language === 'ar' ? 'استمر بالضغط لمدة ثانية ونصف.' : 'Keep holding for 1.5 seconds.',
        });
      }
    }
  }, [language, toast]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-around py-2 relative">
          {navItems.slice(0, 2).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive(item.path)
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive(item.path) && (
                <span className="absolute bottom-0 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>
          ))}
          
          {/* SOS Button in center - long press to activate */}
          <button
            type="button"
            aria-label={language === 'ar' ? 'اضغط مطولاً لإرسال استغاثة' : 'Press and hold to send an SOS'}
            onPointerDown={handleSOSStart}
            onPointerUp={handleSOSEnd}
            onPointerCancel={handleSOSEnd}
            onPointerLeave={handleSOSEnd}
            className={`nav-sos-button w-14 h-14 flex items-center justify-center -mt-6 text-sm font-bold transition-transform ${
              sosPressed ? 'scale-110' : ''
            }`}
          >
            SOS
          </button>
          
          {navItems.slice(2).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive(item.path)
                  ? 'text-primary'
                  : item.label === 'Upgrade' ? 'text-amber-500 hover:text-amber-600' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive(item.path) && (
                <span className="absolute bottom-0 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>
          ))}
        </div>
      </div>
      
      {/* Safe area padding for mobile */}
      <div className="h-safe-area-inset-bottom bg-card" />
    </nav>
  );
};

export default BottomNav;
