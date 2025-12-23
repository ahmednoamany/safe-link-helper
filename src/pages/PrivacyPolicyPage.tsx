import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Shield, Database, MapPin, Lock, Users, FileText, Download } from 'lucide-react';
import Layout from '@/components/Layout';

const PrivacyPolicyPage = () => {
  const navigate = useNavigate();

  const policies = [
    {
      icon: Database,
      title: 'Data Collection',
      description: 'We collect essential health data, location, and emergency contact details to ensure rapid response.',
    },
    {
      icon: MapPin,
      title: 'Location Services',
      description: 'Your location is only shared with verified emergency responders and your designated contacts during an SOS event.',
    },
    {
      icon: Lock,
      title: 'Security Measures',
      description: 'All personal data is encrypted both in transit and at rest using industry-standard protocols.',
    },
    {
      icon: Users,
      title: "Children's Privacy",
      description: 'Special protections are in place for data concerning minors, complying with COPPA regulations.',
    },
  ];

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground mr-10">
            Privacy Policy
          </h1>
        </div>

        <div className="px-6 space-y-4">
          {/* Main Card */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Your Safety, Our Priority</h2>
                <p className="text-sm text-muted-foreground">Last updated: Oct 24, 2023</p>
              </div>
            </div>
            <p className="text-foreground leading-relaxed">
              RescueLink is committed to protecting the privacy of our users, especially given the 
              sensitive nature of emergency services for seniors and children.
            </p>
          </div>

          {/* Policy Items */}
          {policies.map((policy, index) => (
            <button
              key={index}
              className="w-full bg-card rounded-2xl p-4 shadow-sm text-left flex items-start gap-4 hover:bg-secondary/50 transition-colors fade-in"
              style={{ animationDelay: `${0.1 * (index + 1)}s` }}
            >
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                <policy.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground mb-1">{policy.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {policy.description}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />
            </button>
          ))}

          {/* Download PDF */}
          <button className="w-full flex items-center justify-center gap-2 py-4 text-primary font-medium hover:underline fade-in" style={{ animationDelay: '0.5s' }}>
            <Download className="w-5 h-5" />
            Download Full PDF Policy
          </button>

          {/* Version */}
          <p className="text-center text-muted-foreground text-sm pb-8 fade-in" style={{ animationDelay: '0.6s' }}>
            Version 2.4.1
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default PrivacyPolicyPage;
