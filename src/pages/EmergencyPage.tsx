import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, MapPin, Home, Shield, Volume2, VolumeX, Flashlight, ChevronLeft, ChevronRight } from 'lucide-react';
import Layout from '@/components/Layout';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { RecordingControls } from '@/components/RecordingControls';
import { Badge } from '@/components/ui/badge';

const BYSTANDER_MESSAGES = [
  "Please stay calm. Help is on the way.",
  "Lay the patient on their side if unconscious.",
  "Check for breathing. Clear the airway if needed.",
  "Do not move the patient if spinal injury is suspected.",
  "Apply pressure to any bleeding wound with a clean cloth.",
  "If the patient is not breathing, begin CPR: 30 compressions, 2 breaths.",
];

const getSpeechSynthesis = (): SpeechSynthesis | null => {
  try {
    if (typeof window === 'undefined') return null;
    const browserWindow = window as Window & { webkitSpeechSynthesis?: SpeechSynthesis };
    const synth = browserWindow.speechSynthesis ?? browserWindow.webkitSpeechSynthesis;
    return synth && typeof synth.cancel === 'function' && typeof synth.speak === 'function'
      ? synth
      : null;
  } catch {
    return null;
  }
};

const safelyCancelSpeech = () => {
  const synth = getSpeechSynthesis();
  if (!synth) return false;
  try {
    synth.cancel();
    return true;
  } catch {
    return false;
  }
};

const EmergencyPage = () => {
  const navigate = useNavigate();
  const { emergencyStartTime, setIsEmergencyActive, contacts } = useApp();
  const [elapsedTime, setElapsedTime] = useState({ minutes: 0, seconds: 0 });
  const [beaconActive, setBeaconActive] = useState(false);
  const [voiceGuideActive, setVoiceGuideActive] = useState(false);
  const [guidanceMode, setGuidanceMode] = useState<'voice' | 'visual' | null>(null);
  const [currentMessage, setCurrentMessage] = useState(0);
  const beaconRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guideSessionRef = useRef(0);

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

  // Visual Beacon - Red/Blue flashing
  const toggleBeacon = useCallback(() => {
    if (beaconActive) {
      setBeaconActive(false);
      if (beaconRef.current) clearInterval(beaconRef.current);
      document.body.style.backgroundColor = '';
    } else {
      setBeaconActive(true);
      let isRed = true;
      beaconRef.current = setInterval(() => {
        document.body.style.backgroundColor = isRed ? 'rgba(217, 83, 79, 0.3)' : 'rgba(59, 109, 140, 0.3)';
        isRed = !isRed;
        if ('vibrate' in navigator) navigator.vibrate(100);
      }, 500);
    }
  }, [beaconActive]);

  // Cleanup beacon on unmount
  useEffect(() => {
    return () => {
      if (beaconRef.current) clearInterval(beaconRef.current);
      document.body.style.backgroundColor = '';
    };
  }, []);

  // Bystander Voice Guide
  const toggleVoiceGuide = useCallback(() => {
    if (voiceGuideActive) {
      guideSessionRef.current += 1;
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
      setVoiceGuideActive(false);
      setGuidanceMode(null);
      safelyCancelSpeech();
      return;
    }

    setVoiceGuideActive(true);
    setCurrentMessage(0);
    const session = ++guideSessionRef.current;
    const synth = getSpeechSynthesis();
    const UtteranceConstructor = typeof SpeechSynthesisUtterance === 'undefined'
      ? null
      : SpeechSynthesisUtterance;

    const showVisualFallback = () => {
      if (guideSessionRef.current !== session) return;
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
      safelyCancelSpeech();
      setGuidanceMode('visual');
    };

    if (!synth || !UtteranceConstructor) {
      setGuidanceMode('visual');
      return;
    }

    setGuidanceMode('voice');
    const speakMessage = (index: number) => {
      if (guideSessionRef.current !== session) return;
      if (index >= BYSTANDER_MESSAGES.length) {
        setVoiceGuideActive(false);
        setGuidanceMode(null);
        return;
      }

      setCurrentMessage(index);
      try {
        const utterance = new UtteranceConstructor(BYSTANDER_MESSAGES[index]);
        utterance.rate = 0.85;
        utterance.volume = 1;
        utterance.pitch = 1;
        utterance.onerror = showVisualFallback;
        utterance.onend = () => {
          if (guideSessionRef.current !== session) return;
          speechTimerRef.current = setTimeout(() => speakMessage(index + 1), 2000);
        };
        speechRef.current = utterance;
        synth.speak(utterance);
      } catch {
        showVisualFallback();
      }
    };

    safelyCancelSpeech();
    speakMessage(0);
  }, [voiceGuideActive]);

  // Cleanup voice on unmount
  useEffect(() => {
    return () => {
      guideSessionRef.current += 1;
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      safelyCancelSpeech();
    };
  }, []);

  const handleCancel = () => {
    setIsEmergencyActive(false);
    setBeaconActive(false);
    if (beaconRef.current) clearInterval(beaconRef.current);
    document.body.style.backgroundColor = '';
    guideSessionRef.current += 1;
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    safelyCancelSpeech();
    navigate('/home');
  };


  const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0];
  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <Layout>
      {/* Beacon overlay */}
      {beaconActive && (
        <div className="fixed inset-0 z-50 pointer-events-none animate-pulse" 
          style={{ 
            background: 'linear-gradient(135deg, rgba(217,83,79,0.15) 0%, rgba(59,109,140,0.15) 100%)',
            animation: 'beacon-flash 1s ease-in-out infinite alternate'
          }} 
        />
      )}

      <div className="page-container px-6 pt-8">
        {/* Status Header */}
        <div className="text-center mb-6 slide-up">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Badge className="bg-success/10 text-success border-success/20 gap-1">
              <Shield className="w-3 h-3" />
              E2E Encrypted
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground tracking-widest uppercase mb-2">
            Emergency Status
          </p>
          <h1 className="text-3xl font-bold text-foreground">Alert Sent</h1>
        </div>

        {/* Timer */}
        <div className="text-center mb-6 fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="text-6xl font-black text-foreground tracking-wider tabular-nums">
            {formatTime(elapsedTime.minutes)}:{formatTime(elapsedTime.seconds)}
          </div>
          <div className="status-badge status-active mt-3 mx-auto w-fit">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
            Responders Notified
          </div>
        </div>

        {/* Emergency Tools Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6 fade-in" style={{ animationDelay: '0.2s' }}>
          {/* Visual Beacon */}
          <button
            onClick={toggleBeacon}
            className={`p-4 rounded-2xl flex flex-col items-center gap-2 transition-all border ${
              beaconActive 
                ? 'bg-destructive/10 border-destructive/30 text-destructive' 
                : 'bg-card border-border hover:bg-secondary/50'
            }`}
          >
            <Flashlight className="w-6 h-6" />
            <span className="text-xs font-semibold">
              {beaconActive ? 'Beacon ON' : 'Visual Beacon'}
            </span>
          </button>

          {/* Voice Guide */}
          <button
            onClick={toggleVoiceGuide}
            className={`p-4 rounded-2xl flex flex-col items-center gap-2 transition-all border ${
              voiceGuideActive 
                ? 'bg-primary/10 border-primary/30 text-primary' 
                : 'bg-card border-border hover:bg-secondary/50'
            }`}
          >
            {voiceGuideActive ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            <span className="text-xs font-semibold">
              {voiceGuideActive ? 'Stop Guide' : 'Voice Guide'}
            </span>
          </button>
        </div>

        {/* Voice Guide Message Display */}
        {voiceGuideActive && (
          <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-2xl fade-in">
            <p className="text-xs font-semibold text-primary mb-1 flex items-center gap-1">
              {guidanceMode === 'visual' ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              {guidanceMode === 'visual' ? 'Visual Bystander Instructions' : 'Bystander Instructions'}
            </p>
            {guidanceMode === 'visual' && (
              <p className="text-xs text-muted-foreground mb-2">
                Audio guidance isn’t available here. Follow each step on screen.
              </p>
            )}
            <p className="text-sm text-foreground font-medium">
              {BYSTANDER_MESSAGES[currentMessage]}
            </p>
            {guidanceMode === 'visual' && (
              <div className="flex items-center justify-between gap-3 mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentMessage((index) => Math.max(0, index - 1))}
                  disabled={currentMessage === 0}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {currentMessage + 1} / {BYSTANDER_MESSAGES.length}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentMessage((index) => Math.min(BYSTANDER_MESSAGES.length - 1, index + 1))}
                  disabled={currentMessage === BYSTANDER_MESSAGES.length - 1}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Map Card */}
        <div className="bg-card rounded-3xl p-1 shadow-sm mb-6 scale-in">
          <div className="bg-secondary/50 rounded-2xl h-40 relative overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <svg className="w-full h-full" viewBox="0 0 200 120">
                {[...Array(8)].map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 15} x2="200" y2={i * 15} stroke="currentColor" strokeWidth="0.3" className="text-muted-foreground/50" />
                ))}
                {[...Array(14)].map((_, i) => (
                  <line key={`v${i}`} x1={i * 15} y1="0" x2={i * 15} y2="120" stroke="currentColor" strokeWidth="0.3" className="text-muted-foreground/50" />
                ))}
              </svg>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
              <div className="w-8 h-8 bg-sos rounded-full rounded-br-none rotate-45 flex items-center justify-center shadow-lg">
                <div className="w-3 h-3 bg-card rounded-full -rotate-45" />
              </div>
            </div>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-card px-4 py-1.5 rounded-full shadow-sm">
              <p className="text-xs text-foreground">Location shared with responders</p>
            </div>
          </div>
        </div>

        {/* Evidence Recording - Medical Black Box */}
        <div className="mb-6 fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" />
            Medical Black Box — Evidence Recording
          </p>
          <RecordingControls compact />
        </div>

        {/* Call Button */}
        <Button
          onClick={() => window.location.href = `tel:${primaryContact?.phone}`}
          variant="secondary"
          className="w-full h-14 rounded-2xl text-foreground font-semibold flex items-center justify-center gap-3 mb-3"
        >
          <Phone className="w-5 h-5" />
          Call Emergency Contact
        </Button>

        {/* Cancel Button */}
        <Button
          onClick={handleCancel}
          variant="ghost"
          className="w-full text-muted-foreground hover:text-foreground mb-4"
        >
          Cancel Alert
        </Button>
      </div>
    </Layout>
  );
};

export default EmergencyPage;
