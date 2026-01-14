import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/translations';

interface SafetyCheckDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSafe: () => void;
  onEmergency: () => void;
  type: 'fall' | 'inactivity';
  countdownSeconds?: number;
}

export const SafetyCheckDialog = ({
  isOpen,
  onClose,
  onConfirmSafe,
  onEmergency,
  type,
  countdownSeconds = 30,
}: SafetyCheckDialogProps) => {
  const [timeRemaining, setTimeRemaining] = useState(countdownSeconds);
  const { language } = useApp();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';

  // Reset countdown when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTimeRemaining(countdownSeconds);
    }
  }, [isOpen, countdownSeconds]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => onEmergency(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeRemaining, onEmergency]);

  const handleConfirmSafe = useCallback(() => {
    setTimeRemaining(countdownSeconds);
    onConfirmSafe();
  }, [countdownSeconds, onConfirmSafe]);

  const progressValue = (timeRemaining / countdownSeconds) * 100;

  const titles = {
    fall: {
      ar: '⚠️ تم اكتشاف سقوط!',
      en: '⚠️ Fall Detected!',
    },
    inactivity: {
      ar: '⚠️ لم نلاحظ أي حركة',
      en: '⚠️ No Activity Detected',
    },
  };

  const descriptions = {
    fall: {
      ar: 'اكتشفنا أنك قد سقطت. هل أنت بخير؟',
      en: 'We detected that you may have fallen. Are you okay?',
    },
    inactivity: {
      ar: 'لم نلاحظ أي حركة منذ فترة. هل أنت بخير؟',
      en: "We haven't detected any movement for a while. Are you okay?",
    },
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="max-w-md mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
        <AlertDialogHeader>
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-10 h-10 text-destructive" />
            </div>
          </div>
          <AlertDialogTitle className="text-center text-xl">
            {titles[type][language]}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-base">
            {descriptions[type][language]}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="my-6">
          <div className="flex justify-center items-center gap-2 mb-3">
            <span className="text-4xl font-bold text-destructive">
              {timeRemaining}
            </span>
            <span className="text-sm text-muted-foreground">
              {isRTL ? 'ثانية' : 'seconds'}
            </span>
          </div>
          <Progress 
            value={progressValue} 
            className="h-2"
          />
          <p className="text-center text-xs text-muted-foreground mt-2">
            {isRTL 
              ? 'سيتم إرسال تنبيه طوارئ تلقائياً'
              : 'Emergency alert will be sent automatically'
            }
          </p>
        </div>

        <AlertDialogFooter className="flex-col gap-3 sm:flex-col">
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold bg-success hover:bg-success/90"
            onClick={handleConfirmSafe}
          >
            <CheckCircle className="w-6 h-6 mr-2" />
            {isRTL ? 'نعم، أنا بخير' : "Yes, I'm Okay"}
          </Button>
          <Button
            variant="destructive"
            size="lg"
            className="w-full h-14 text-lg font-semibold"
            onClick={onEmergency}
          >
            <AlertTriangle className="w-6 h-6 mr-2" />
            {isRTL ? 'أحتاج مساعدة!' : 'I Need Help!'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={onClose}
          >
            <X className="w-4 h-4 mr-1" />
            {isRTL ? 'إلغاء' : 'Dismiss'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
