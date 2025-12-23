import { Shield, FileText, Users, Phone, AlertTriangle, Heart } from 'lucide-react';
import Layout from '@/components/Layout';
import { useNavigate } from 'react-router-dom';

const SafetyPage = () => {
  const navigate = useNavigate();

  const safetyTips = [
    {
      icon: Phone,
      title: 'Emergency Numbers',
      description: 'Keep local emergency numbers saved and easily accessible.',
      color: 'bg-sos/10 text-sos',
    },
    {
      icon: Users,
      title: 'Trusted Contacts',
      description: 'Update your emergency contacts regularly.',
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: Heart,
      title: 'Medical Info',
      description: 'Keep your medical information up to date.',
      color: 'bg-success/10 text-success',
    },
    {
      icon: AlertTriangle,
      title: 'Test Regularly',
      description: 'Test your SOS button monthly to ensure it works.',
      color: 'bg-warning/10 text-warning',
    },
  ];

  const quickActions = [
    { label: 'Medical ID', path: '/medical-id' },
    { label: 'Emergency Contacts', path: '/contacts' },
    { label: 'Privacy Policy', path: '/privacy' },
  ];

  return (
    <Layout>
      <div className="page-container px-6 pt-6">
        {/* Header */}
        <div className="mb-6 fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Safety Center</h1>
              <p className="text-muted-foreground text-sm">Your safety resources</p>
            </div>
          </div>
        </div>

        {/* Safety Tips */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Safety Tips</h2>
          <div className="grid grid-cols-2 gap-3">
            {safetyTips.map((tip, index) => (
              <div
                key={index}
                className="bg-card rounded-2xl p-4 shadow-sm fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <div className={`w-10 h-10 rounded-xl ${tip.color} flex items-center justify-center mb-3`}>
                  <tip.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-foreground text-sm mb-1">{tip.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{tip.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="fade-in" style={{ animationDelay: '0.4s' }}>
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors border-b border-border last:border-b-0"
              >
                <span className="font-medium text-foreground">{action.label}</span>
                <svg className="w-5 h-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Emergency Card */}
        <div className="mt-6 bg-sos/10 rounded-2xl p-4 fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-6 h-6 text-sos" />
            <h3 className="font-semibold text-foreground">In Case of Emergency</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Press and hold the SOS button for immediate assistance. Your location and medical information will be shared with responders.
          </p>
          <button
            onClick={() => navigate('/home')}
            className="w-full py-3 bg-sos text-sos-foreground rounded-xl font-semibold hover:bg-sos/90 transition-colors"
          >
            Go to SOS Button
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default SafetyPage;
