import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';

export type SubscriptionPlan = 'free' | 'premium';
export type BillingCycle = 'monthly' | 'yearly';

export interface SubscriptionState {
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  isPremium: boolean;
  subscribedAt: Date | null;
}

interface SubscriptionContextType {
  subscription: SubscriptionState;
  upgradeToPremium: (cycle: BillingCycle) => void;
  cancelSubscription: () => void;
  checkFeatureAccess: (feature: PremiumFeature) => boolean;
}

export type PremiumFeature = 
  | 'unlimited_contacts'
  | 'family_link'
  | 'ai_voice_guidance'
  | 'offline_sms'
  | 'medical_vault'
  | 'priority_support';

const PREMIUM_FEATURES: PremiumFeature[] = [
  'unlimited_contacts',
  'family_link',
  'ai_voice_guidance',
  'offline_sms',
  'medical_vault',
  'priority_support',
];

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [subscription, setSubscription] = useState<SubscriptionState>(() => {
    const saved = localStorage.getItem('rescuelink_subscription');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        subscribedAt: parsed.subscribedAt ? new Date(parsed.subscribedAt) : null,
      };
    }
    return {
      plan: 'free',
      billingCycle: 'monthly',
      isPremium: false,
      subscribedAt: null,
    };
  });

  const upgradeToPremium = useCallback((cycle: BillingCycle) => {
    const newState: SubscriptionState = {
      plan: 'premium',
      billingCycle: cycle,
      isPremium: true,
      subscribedAt: new Date(),
    };
    setSubscription(newState);
    localStorage.setItem('rescuelink_subscription', JSON.stringify(newState));
  }, []);

  const cancelSubscription = useCallback(() => {
    const newState: SubscriptionState = {
      plan: 'free',
      billingCycle: 'monthly',
      isPremium: false,
      subscribedAt: null,
    };
    setSubscription(newState);
    localStorage.setItem('rescuelink_subscription', JSON.stringify(newState));
  }, []);

  const checkFeatureAccess = useCallback((feature: PremiumFeature): boolean => {
    if (subscription.isPremium) return true;
    return !PREMIUM_FEATURES.includes(feature);
  }, [subscription.isPremium]);

  const value = useMemo(() => ({
    subscription,
    upgradeToPremium,
    cancelSubscription,
    checkFeatureAccess,
  }), [subscription, upgradeToPremium, cancelSubscription, checkFeatureAccess]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
};
