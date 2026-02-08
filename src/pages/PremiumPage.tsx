import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useSubscription, BillingCycle } from '@/context/SubscriptionContext';
import { 
  ArrowLeft, 
  Check, 
  Crown, 
  Users, 
  MapPin, 
  Mic, 
  MessageSquare, 
  FileText,
  Shield,
  Sparkles,
  Star,
  Zap
} from 'lucide-react';

const PremiumPage = () => {
  const navigate = useNavigate();
  const { subscription, upgradeToPremium } = useSubscription();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [showSuccess, setShowSuccess] = useState(false);

  const prices = {
    monthly: { price: 5, period: 'month' },
    yearly: { price: 50, period: 'year', savings: '17%' },
  };

  const handleSubscribe = () => {
    upgradeToPremium(billingCycle);
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <Layout showNav={false}>
        <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background flex flex-col items-center justify-center p-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mb-6 animate-bounce">
            <Crown className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Welcome to Premium!</h1>
          <p className="text-muted-foreground text-center mb-8">
            All premium features are now unlocked. Thank you for your support!
          </p>
          <div className="space-y-3 w-full max-w-xs">
            <Button 
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
              onClick={() => navigate('/home')}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Explore Premium Features
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/family-link')}
            >
              <MapPin className="w-4 h-4 mr-2" />
              Try Family Link
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  if (subscription.isPremium) {
    return (
      <Layout>
        <div className="page-container">
          <div className="page-header">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold ml-2">Premium Subscription</h1>
          </div>

          <div className="p-6 space-y-6">
            <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                    <Crown className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">Premium Active</h2>
                    <p className="text-sm text-muted-foreground">
                      {subscription.billingCycle === 'yearly' ? 'Yearly' : 'Monthly'} subscription
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">YOUR BENEFITS</h3>
              {[
                { icon: Users, label: 'Unlimited SOS Contacts' },
                { icon: MapPin, label: 'Family Link Tracking' },
                { icon: Mic, label: 'AI Voice Guidance' },
                { icon: MessageSquare, label: 'Offline SMS Protocol' },
                { icon: FileText, label: 'Medical Document Vault' },
                { icon: Shield, label: 'Priority Support' },
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-card rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium">{feature.label}</span>
                  <Check className="w-5 h-5 text-success ml-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showNav={false}>
      <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
        <div className="page-header">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold ml-2">Upgrade to Premium</h1>
        </div>

        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/30">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Elite Protection</h2>
            <p className="text-muted-foreground mt-1">Advanced safety features for you and your family</p>
          </div>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-3 bg-card p-3 rounded-full">
            <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>
              Monthly
            </span>
            <Switch
              checked={billingCycle === 'yearly'}
              onCheckedChange={(checked) => setBillingCycle(checked ? 'yearly' : 'monthly')}
            />
            <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
              Yearly
            </span>
            {billingCycle === 'yearly' && (
              <Badge className="bg-success text-success-foreground text-xs">Save 17%</Badge>
            )}
          </div>

          {/* Plans */}
          <div className="space-y-4">
            {/* Free Plan */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  Basic
                  <Badge variant="secondary" className="ml-auto">Free</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  '3 Emergency Contacts',
                  'Basic Medical ID',
                  'Nearby Hospitals Map',
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-success" />
                    {feature}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Premium Plan */}
            <Card className="border-amber-300 bg-gradient-to-br from-amber-50/50 to-background dark:from-amber-900/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                <Star className="w-3 h-3 inline mr-1" />
                Most Popular
              </div>
              <CardHeader className="pb-3 pt-8">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Crown className="w-5 h-5 text-amber-500" />
                  Premium
                  <div className="ml-auto text-right">
                    <span className="text-2xl font-bold">${prices[billingCycle].price}</span>
                    <span className="text-sm text-muted-foreground">/{prices[billingCycle].period}</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { icon: Users, label: 'Unlimited SOS Contacts' },
                  { icon: MapPin, label: 'Live Family Tracking (Family Link)' },
                  { icon: Mic, label: 'AI Voice Emergency Guidance' },
                  { icon: MessageSquare, label: 'Offline SMS Protocol' },
                  { icon: FileText, label: 'Cloud Medical Document Vault' },
                  { icon: Zap, label: 'Priority Emergency Response' },
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                      <feature.icon className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    {feature.label}
                  </div>
                ))}

                <Button 
                  className="w-full mt-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg shadow-amber-500/30"
                  size="lg"
                  onClick={handleSubscribe}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Subscribe Now
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" />
              Secure Payment
            </div>
            <div className="flex items-center gap-1">
              <Check className="w-4 h-4" />
              Cancel Anytime
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PremiumPage;
