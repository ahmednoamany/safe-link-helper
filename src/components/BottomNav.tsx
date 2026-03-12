import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, Shield, Settings, Crown } from 'lucide-react';
import { useSubscription } from '@/context/SubscriptionContext';
import { useApp } from '@/context/AppContext';
import { useState, useRef, useCallback } from 'react';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subscription } = useSubscription();
  const { setIsEmergencyActive, setEmergencyStartTime } = useApp();
  const [sosPressed, setSosPressed] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/family-link', icon: Users, label: 'Family' },
    { path: '/medical-id', icon: Shield, label: 'Medical ID' },
    { path: subscription.isPremium ? '/settings' : '/premium', icon: subscription.isPremium ? Settings : Crown, label: subscription.isPremium ? 'Settings' : 'Upgrade' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleSOSStart = useCallback(() => {
    setSosPressed(true);
    if ('vibrate' in navigator) navigator.vibrate(50);
    longPressTimer.current = setTimeout(() => {
      setSosPressed(false);
      setIsEmergencyActive(true);
      setEmergencyStartTime(new Date());
      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      navigate('/emergency');
    }, 1500);
  }, [navigate, setIsEmergencyActive, setEmergencyStartTime]);

  const handleSOSEnd = useCallback(() => {
    setSosPressed(false);
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
      // Short tap → go to home
      navigate('/home');
    }
  }, [navigate]);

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
            onTouchStart={handleSOSStart}
            onTouchEnd={handleSOSEnd}
            onMouseDown={handleSOSStart}
            onMouseUp={handleSOSEnd}
            onMouseLeave={() => {
              if (longPressTimer.current) {
                clearTimeout(longPressTimer.current);
                longPressTimer.current = null;
                setSosPressed(false);
              }
            }}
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
