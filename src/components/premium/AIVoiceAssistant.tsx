import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useSubscription } from '@/context/SubscriptionContext';
import { Mic, MicOff, Volume2, X, AlertTriangle } from 'lucide-react';

interface AIVoiceAssistantProps {
  open: boolean;
  onClose: () => void;
  emergencyType?: string;
}

const firstAidInstructions: Record<string, string[]> = {
  default: [
    "Stay calm. Help is on the way.",
    "Keep the person still and comfortable.",
    "Check for breathing and pulse.",
    "If conscious, reassure them help is coming.",
    "Do not move them unless absolutely necessary.",
  ],
  cardiac: [
    "Call emergency services immediately if not done.",
    "Begin CPR if the person is unresponsive.",
    "Push hard and fast in the center of the chest.",
    "Allow chest to return to normal between compressions.",
    "Continue until help arrives.",
  ],
  choking: [
    "Ask if the person can speak or cough.",
    "If they cannot, stand behind them.",
    "Place your fist above their navel.",
    "Give quick upward thrusts.",
    "Repeat until object is expelled.",
  ],
  bleeding: [
    "Apply direct pressure to the wound.",
    "Use a clean cloth or bandage.",
    "Maintain pressure for at least 10 minutes.",
    "If blood soaks through, add more layers.",
    "Elevate the injured area if possible.",
  ],
};

const AIVoiceAssistant = ({ open, onClose, emergencyType = 'default' }: AIVoiceAssistantProps) => {
  const { subscription } = useSubscription();
  const [isListening, setIsListening] = useState(false);
  const [currentInstruction, setCurrentInstruction] = useState(0);
  const [waveAmplitudes, setWaveAmplitudes] = useState<number[]>(Array(12).fill(0.3));

  const instructions = firstAidInstructions[emergencyType] || firstAidInstructions.default;

  // Simulate voice wave animation
  useEffect(() => {
    if (!open) return;
    
    const interval = setInterval(() => {
      setWaveAmplitudes(prev => 
        prev.map(() => 0.2 + Math.random() * 0.8)
      );
    }, 150);

    return () => clearInterval(interval);
  }, [open]);

  // Auto-advance instructions
  useEffect(() => {
    if (!open) return;

    const interval = setInterval(() => {
      setCurrentInstruction(prev => 
        prev < instructions.length - 1 ? prev + 1 : prev
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [open, instructions.length]);

  if (!subscription.isPremium) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-gradient-to-b from-primary to-primary/90">
        <div className="p-6 text-primary-foreground">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-300" />
              <span className="font-semibold">AI Emergency Assistant</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Voice Wave Animation */}
          <div className="flex items-center justify-center gap-1 h-24 mb-6">
            {waveAmplitudes.map((amplitude, index) => (
              <div
                key={index}
                className="w-2 bg-primary-foreground rounded-full transition-all duration-150"
                style={{ 
                  height: `${amplitude * 80}px`,
                  opacity: 0.6 + amplitude * 0.4,
                }}
              />
            ))}
          </div>

          {/* Current Instruction */}
          <div className="bg-primary-foreground/10 backdrop-blur rounded-2xl p-4 mb-6">
            <p className="text-center text-lg font-medium leading-relaxed">
              {instructions[currentInstruction]}
            </p>
          </div>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 mb-6">
            {instructions.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentInstruction 
                    ? 'bg-primary-foreground w-6' 
                    : index < currentInstruction 
                      ? 'bg-primary-foreground/60' 
                      : 'bg-primary-foreground/30'
                }`}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="secondary"
              size="icon"
              className="w-14 h-14 rounded-full"
              onClick={() => setCurrentInstruction(prev => Math.max(0, prev - 1))}
            >
              <Volume2 className="w-6 h-6" />
            </Button>
            <Button
              variant={isListening ? "destructive" : "secondary"}
              size="icon"
              className="w-16 h-16 rounded-full"
              onClick={() => setIsListening(!isListening)}
            >
              {isListening ? (
                <MicOff className="w-7 h-7" />
              ) : (
                <Mic className="w-7 h-7" />
              )}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="w-14 h-14 rounded-full"
              onClick={() => setCurrentInstruction(prev => Math.min(instructions.length - 1, prev + 1))}
            >
              <span className="text-lg font-bold">→</span>
            </Button>
          </div>

          <p className="text-center text-sm text-primary-foreground/70 mt-4">
            {isListening ? 'Listening for your questions...' : 'Tap mic to ask questions'}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AIVoiceAssistant;
