import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Navigation, Plus, MessageSquare } from 'lucide-react';
import Layout from '@/components/Layout';
import ContactCard from '@/components/ContactCard';
import { useApp } from '@/context/AppContext';
import { useSendSMS } from '@/hooks/useSendSMS';
import { useNotifications } from '@/hooks/useNotifications';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useToast } from '@/hooks/use-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, contacts, setIsEmergencyActive, setEmergencyStartTime } = useApp();

  const { sendEmergencySMS, loading: smsLoading } = useSendSMS();
  const { requestPermission, sendEmergencyNotification, permission } = useNotifications();
  const { location, loading: locationLoading, error: locationError, refresh: refreshLocation, requestPermission: requestLocationPermission } = useGeolocation(true);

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
        location || undefined
      );
    } else {
      toast({
        title: "لا توجد جهات اتصال",
        description: "أضف جهات اتصال طوارئ أولاً",
        variant: "destructive",
      });
    }

    // Navigate to emergency page
    navigate('/emergency');
  }, [contacts, user.fullName, location, sendEmergencySMS, sendEmergencyNotification, setIsEmergencyActive, setEmergencyStartTime, navigate, toast]);

  // Trigger SOS immediately on click
  const handleSOSClick = useCallback(() => {
    triggerEmergency();
  }, [triggerEmergency]);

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

  return (
    <Layout>
      <div className="page-container px-6 pt-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6 fade-in">
          <div>
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-1">
              مرحباً بك
            </p>
            <h1 className="text-2xl font-bold text-foreground">{user.fullName}</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => permission !== 'granted' ? requestPermission() : null}
              className={`icon-button ${permission === 'granted' ? 'bg-success/10 text-success' : 'bg-secondary hover:bg-secondary/80'}`}
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* GPS Status */}
        <button 
          onClick={handleLocationClick}
          className="flex items-center gap-2 mb-8 fade-in w-full p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors" 
          style={{ animationDelay: '0.1s' }}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${location ? 'bg-success' : locationLoading ? 'bg-warning animate-pulse' : 'bg-destructive'}`} />
          <span className="text-sm text-muted-foreground flex-1 text-right">
            {location 
              ? `موقعك: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
              : locationLoading 
                ? 'جاري تحديد الموقع...' 
                : 'اضغط لتفعيل GPS'
            }
          </span>
          {location && (
            <span className="text-xs text-success">
              دقة: {location.accuracy?.toFixed(0)}م
            </span>
          )}
        </button>

        {/* SOS Button */}
        <div className="flex flex-col items-center mb-8 slide-up" style={{ animationDelay: '0.2s' }}>
          <button
            className="sos-button w-44 h-44 flex flex-col items-center justify-center transition-transform active:scale-95"
            onClick={handleSOSClick}
          >
            <MapPin className="w-10 h-10 mb-2" />
            <span className="text-3xl font-bold">SOS</span>
            <span className="text-sm opacity-80">اضغط</span>
          </button>
          <p className="text-center text-muted-foreground mt-6 max-w-xs">
            اضغط لتنبيه جهات الاتصال الطارئة فوراً مع موقعك.
          </p>
        </div>

        {/* Emergency Contacts */}
        <div className="fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-foreground">جهات اتصال الطوارئ</h2>
            <button 
              onClick={() => navigate('/contacts')}
              className="text-primary text-sm font-medium hover:underline"
            >
              إدارة
            </button>
          </div>
          <div className="space-y-3">
            {contacts.length > 0 ? (
              contacts.map((contact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))
            ) : (
              <div className="text-center py-8 bg-secondary/30 rounded-2xl">
                <p className="text-muted-foreground mb-2">لا توجد جهات اتصال</p>
                <button 
                  onClick={() => navigate('/contacts')}
                  className="text-primary text-sm font-medium hover:underline"
                >
                  إضافة جهة اتصال
                </button>
              </div>
            )}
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
    </Layout>
  );
};

export default HomePage;
