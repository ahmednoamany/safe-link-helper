import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useSubscription, BillingCycle } from '@/context/SubscriptionContext';
import {
  ArrowLeft,
  CreditCard,
  Smartphone,
  Lock,
  Crown,
  Sparkles,
  Check,
  Shield,
} from 'lucide-react';

type PaymentMethod = 'card' | 'wallet' | 'paypal';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cycle = (searchParams.get('cycle') as BillingCycle) || 'monthly';
  const { upgradeToPremium } = useSubscription();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [processing, setProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [cardForm, setCardForm] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });

  const price = cycle === 'yearly' ? 50 : 5;
  const period = cycle === 'yearly' ? 'year' : 'month';

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      upgradeToPremium(cycle);
      setShowSuccess(true);
    }, 2000);
  };

  if (showSuccess) {
    return (
      <Layout showNav={false}>
        <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background flex flex-col items-center justify-center p-6">
          {/* Success Animation */}
          <div className="relative mb-8">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl shadow-green-500/30 animate-bounce">
              <Check className="w-14 h-14 text-white" />
            </div>
            <div className="absolute inset-0 w-28 h-28 rounded-full bg-green-400/30 animate-ping" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Payment Successful! 🎉</h1>
          <p className="text-muted-foreground text-center mb-2">
            Welcome to RescueLink Premium
          </p>
          <p className="text-sm text-muted-foreground text-center mb-8">
            ${price}/{period} • All premium features unlocked
          </p>
          <div className="space-y-3 w-full max-w-xs">
            <Button
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
              size="lg"
              onClick={() => navigate('/home')}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Access Pro Features Now
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate('/family-link')}
            >
              Try Family Link
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showNav={false}>
      <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
        {/* Header */}
        <div className="page-header">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold ml-2">Checkout</h1>
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="w-3 h-3" />
            Secure
          </div>
        </div>

        <div className="p-6 space-y-6 max-w-md mx-auto">
          {/* Order Summary */}
          <Card className="border-amber-200 bg-gradient-to-br from-amber-50/50 to-background dark:from-amber-900/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                    <Crown className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">Premium Plan</p>
                    <p className="text-xs text-muted-foreground capitalize">{cycle} billing</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">${price}</p>
                  <p className="text-xs text-muted-foreground">/{period}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Tabs */}
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">PAYMENT METHOD</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'card' as const, label: 'Card', icon: CreditCard },
                { id: 'wallet' as const, label: 'Wallet', icon: Smartphone },
                { id: 'paypal' as const, label: 'PayPal', icon: Shield },
              ]).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === m.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <m.icon className={`w-5 h-5 ${paymentMethod === m.id ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className={`text-xs font-medium ${paymentMethod === m.id ? 'text-primary' : 'text-muted-foreground'}`}>
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Form */}
          {paymentMethod === 'card' && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Cardholder Name</label>
                <Input
                  placeholder="John Doe"
                  value={cardForm.name}
                  onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Card Number</label>
                <div className="relative">
                  <Input
                    placeholder="4242 4242 4242 4242"
                    value={cardForm.number}
                    onChange={(e) => setCardForm({ ...cardForm, number: formatCardNumber(e.target.value) })}
                    maxLength={19}
                  />
                  <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Expiry</label>
                  <Input
                    placeholder="MM/YY"
                    value={cardForm.expiry}
                    onChange={(e) => setCardForm({ ...cardForm, expiry: formatExpiry(e.target.value) })}
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">CVV</label>
                  <Input
                    placeholder="123"
                    type="password"
                    value={cardForm.cvv}
                    onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    maxLength={4}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Digital Wallets */}
          {paymentMethod === 'wallet' && (
            <div className="space-y-3">
              {[
                { name: 'Apple Pay', icon: '🍎', bg: 'bg-black text-white dark:bg-white dark:text-black' },
                { name: 'Google Pay', icon: '🔵', bg: 'bg-white border text-foreground' },
                { name: 'Vodafone Cash', icon: '🔴', bg: 'bg-red-600 text-white' },
                { name: 'Fawry', icon: '🟡', bg: 'bg-amber-500 text-white' },
              ].map((wallet) => (
                <button
                  key={wallet.name}
                  onClick={handlePay}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl font-medium transition-all hover:opacity-90 ${wallet.bg}`}
                >
                  <span className="text-xl">{wallet.icon}</span>
                  <span>Pay with {wallet.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* PayPal */}
          {paymentMethod === 'paypal' && (
            <div className="space-y-4">
              <button
                onClick={handlePay}
                className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-[#0070ba] text-white font-bold text-lg hover:bg-[#005ea6] transition-colors"
              >
                Pay with PayPal
              </button>
              <p className="text-xs text-center text-muted-foreground">
                You will be redirected to PayPal to complete your payment securely.
              </p>
            </div>
          )}

          {/* Pay Button (Card) */}
          {paymentMethod === 'card' && (
            <Button
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg h-12 text-base"
              onClick={handlePay}
              disabled={processing}
            >
              {processing ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </div>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Pay ${price}
                </>
              )}
            </Button>
          )}

          {/* Trust */}
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2">
            <div className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              256-bit SSL
            </div>
            <div className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              PCI Compliant
            </div>
            <div className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Cancel Anytime
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CheckoutPage;
