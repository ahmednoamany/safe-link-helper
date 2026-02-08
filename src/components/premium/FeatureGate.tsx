import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscription, PremiumFeature } from '@/context/SubscriptionContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface FeatureGateProps {
  feature: PremiumFeature;
  children: ReactNode;
  fallback?: ReactNode;
  blur?: boolean;
  title?: string;
  description?: string;
}

const featureMessages: Record<PremiumFeature, { title: string; description: string }> = {
  unlimited_contacts: {
    title: 'Unlimited SOS Contacts',
    description: 'Add unlimited emergency contacts to ensure your loved ones are always notified.',
  },
  family_link: {
    title: 'Protect Your Family',
    description: 'Track your family members in real-time and ensure their safety with Family Link.',
  },
  ai_voice_guidance: {
    title: 'AI Voice Emergency Guidance',
    description: 'Get real-time voice-guided first-aid instructions during emergencies.',
  },
  offline_sms: {
    title: 'Offline SMS Protocol',
    description: 'Send emergency alerts even without internet connection.',
  },
  medical_vault: {
    title: 'Medical Document Vault',
    description: 'Securely store and share your medical records, prescriptions, and health documents.',
  },
  priority_support: {
    title: 'Priority Support',
    description: 'Get 24/7 priority customer support for all your emergency needs.',
  },
};

const FeatureGate = ({ 
  feature, 
  children, 
  fallback,
  blur = false,
  title,
  description,
}: FeatureGateProps) => {
  const { checkFeatureAccess } = useSubscription();
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);

  const hasAccess = checkFeatureAccess(feature);
  const message = featureMessages[feature];

  if (hasAccess) {
    return <>{children}</>;
  }

  if (blur) {
    return (
      <div className="relative">
        <div className="blur-sm pointer-events-none select-none">
          {children}
        </div>
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[2px] cursor-pointer rounded-xl"
          onClick={() => setShowDialog(true)}
        >
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {title || message.title}
            </p>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/premium');
              }}
            >
              <Sparkles className="w-4 h-4 mr-1" />
              Upgrade to Premium
            </Button>
          </div>
        </div>

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" />
                {title || message.title}
              </DialogTitle>
              <DialogDescription>
                {description || message.description}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <Button 
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
                onClick={() => navigate('/premium')}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade to Premium
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowDialog(false)}
              >
                Maybe Later
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div 
      className="flex flex-col items-center justify-center p-6 bg-muted/50 rounded-xl border border-dashed border-border cursor-pointer hover:bg-muted/70 transition-colors"
      onClick={() => setShowDialog(true)}
    >
      <Lock className="w-8 h-8 text-muted-foreground mb-2" />
      <p className="text-sm text-muted-foreground text-center">
        {title || message.title}
      </p>
      <Button 
        size="sm" 
        variant="link" 
        className="text-amber-600 mt-1"
        onClick={(e) => {
          e.stopPropagation();
          navigate('/premium');
        }}
      >
        Unlock with Premium
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              {title || message.title}
            </DialogTitle>
            <DialogDescription>
              {description || message.description}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-4">
            <Button 
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
              onClick={() => navigate('/premium')}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Upgrade to Premium
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowDialog(false)}
            >
              Maybe Later
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FeatureGate;
