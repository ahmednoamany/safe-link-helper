import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, MapPin, Home, User, Shield, Grid3X3 } from 'lucide-react';
import Layout from '@/components/Layout';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';

const EmergencyPage = () => {
  const navigate = useNavigate();
  const { emergencyStartTime, setIsEmergencyActive, contacts } = useApp();
  const [elapsedTime, setElapsedTime] = useState({ minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!emergencyStartTime) {
      navigate('/home');
      return;
    }

    const interval = setInterval(() => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - emergencyStartTime.getTime()) / 1000);
      setElapsedTime({
        minutes: Math.floor(diff / 60),
        seconds: diff % 60,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [emergencyStartTime, navigate]);

  const handleCancel = () => {
    setIsEmergencyActive(false);
    navigate('/home');
  };

  const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0];

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <Layout>
      <div className="page-container px-6 pt-12">
        {/* Status Header */}
        <div className="text-center mb-8 slide-up">
          <p className="text-xs text-muted-foreground tracking-widest uppercase mb-2">
            Emergency Status
          </p>
          <h1 className="text-3xl font-bold text-foreground">Alert Sent</h1>
        </div>

        {/* Map Card */}
        <div className="bg-card rounded-3xl p-1 shadow-sm mb-6 scale-in">
          <div className="bg-secondary/50 rounded-2xl h-56 relative overflow-hidden">
            {/* Simplified map visualization */}
            <div className="absolute inset-0 opacity-30">
              <svg className="w-full h-full" viewBox="0 0 200 150">
                <line x1="0" y1="75" x2="200" y2="75" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground" />
                <line x1="100" y1="0" x2="100" y2="150" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground" />
                <line x1="0" y1="0" x2="200" y2="150" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground" />
                <line x1="200" y1="0" x2="0" y2="150" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground" />
                {/* Grid */}
                {[...Array(10)].map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 15} x2="200" y2={i * 15} stroke="currentColor" strokeWidth="0.3" className="text-muted-foreground/50" />
                ))}
                {[...Array(14)].map((_, i) => (
                  <line key={`v${i}`} x1={i * 15} y1="0" x2={i * 15} y2="150" stroke="currentColor" strokeWidth="0.3" className="text-muted-foreground/50" />
                ))}
              </svg>
            </div>
            
            {/* Location Pin */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
              <div className="w-8 h-8 bg-sos rounded-full rounded-br-none rotate-45 flex items-center justify-center shadow-lg">
                <div className="w-3 h-3 bg-card rounded-full -rotate-45" />
              </div>
            </div>

            {/* Address Label */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-card px-4 py-2 rounded-full shadow-sm">
              <p className="text-sm text-foreground">Near 124 Main St.</p>
            </div>
          </div>
        </div>

        {/* Location Shared Message */}
        <p className="text-center text-foreground mb-8 fade-in" style={{ animationDelay: '0.2s' }}>
          Your precise location has been shared with emergency responders.
        </p>

        {/* Timer */}
        <div className="text-center mb-6 fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-sm text-muted-foreground mb-2">Time since alert</p>
          <div className="text-5xl font-bold text-foreground tracking-wider">
            {formatTime(elapsedTime.minutes)}:{formatTime(elapsedTime.seconds)}
          </div>
          <div className="status-badge status-active mt-4 mx-auto w-fit">
            <span className="w-2 h-2 bg-success rounded-full" />
            Responders Notified
          </div>
        </div>

        {/* Call Button */}
        <Button
          onClick={() => window.location.href = `tel:${primaryContact?.phone}`}
          variant="secondary"
          className="w-full h-14 rounded-2xl text-foreground font-semibold flex items-center justify-center gap-3 mb-4"
        >
          <Phone className="w-5 h-5" />
          Call Emergency Contact
        </Button>

        {/* Cancel Button */}
        <Button
          onClick={handleCancel}
          variant="ghost"
          className="w-full text-muted-foreground hover:text-foreground"
        >
          Cancel Alert
        </Button>
      </div>
    </Layout>
  );
};

export default EmergencyPage;
