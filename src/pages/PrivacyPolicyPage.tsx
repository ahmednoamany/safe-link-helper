import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Shield, Database, MapPin, Lock, Users, Download } from 'lucide-react';
import Layout from '@/components/Layout';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const PrivacyPolicyPage = () => {
  const navigate = useNavigate();
  const [selectedPolicyIndex, setSelectedPolicyIndex] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const policies = [
    {
      icon: Database,
      title: 'Data Collection',
      description: 'We collect essential health data, location, and emergency contact details to ensure rapid response.',
      details:
        'We only collect the minimum data needed to deliver emergency response features, including basic profile info (like name), medical profile details you choose to provide, your emergency contacts, and location during SOS events. You can update or remove certain profile details at any time from the app settings.',
    },
    {
      icon: MapPin,
      title: 'Location Services',
      description: 'Your location is only shared with verified emergency responders and your designated contacts during an SOS event.',
      details:
        'Location access is used to help responders and trusted contacts reach you quickly. Location sharing is intended to activate only during an SOS/emergency flow (or when you explicitly enable related safety features). You can manage location permissions from your device settings.',
    },
    {
      icon: Lock,
      title: 'Security Measures',
      description: 'All personal data is encrypted both in transit and at rest using industry-standard protocols.',
      details:
        'We use encryption in transit (HTTPS/TLS) and apply secure storage practices to protect personal data. Access is controlled through authentication and authorization rules, and we continuously monitor for abnormal access patterns.',
    },
    {
      icon: Users,
      title: "Children's Privacy",
      description: 'Special protections are in place for data concerning minors, complying with COPPA regulations.',
      details:
        'For users who are minors, we apply additional safeguards and minimize data collection. If you believe a minor has provided personal data without appropriate consent, contact support to request review and deletion where applicable.',
    },
  ];

  const selectedPolicy = useMemo(() => {
    if (selectedPolicyIndex === null) return null;
    return policies[selectedPolicyIndex] ?? null;
  }, [selectedPolicyIndex, policies]);

  const openPolicy = (index: number) => {
    setSelectedPolicyIndex(index);
    setIsDialogOpen(true);
  };

  const handleDownload = () => {
    // Simple, no-dependency approach: open a print-friendly page.
    // The user can “Save as PDF” from the print dialog.
    const printableHtml = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>RescueLink — Privacy Policy</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; padding: 24px; line-height: 1.6; }
            h1 { margin: 0 0 8px; }
            .muted { color: #555; margin: 0 0 24px; }
            h2 { margin: 24px 0 8px; }
            ul { padding-left: 18px; }
            li { margin: 10px 0; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>Privacy Policy</h1>
          <p class="muted">Last updated: Oct 24, 2023</p>
          <p>
            RescueLink is committed to protecting the privacy of our users, especially given the sensitive nature of emergency services for seniors and children.
          </p>
          ${policies
            .map(
              (p) => `
                <h2>${p.title}</h2>
                <p>${p.description}</p>
                <p><strong>More details:</strong> ${p.details}</p>
              `,
            )
            .join('')}
          <hr />
          <p class="muted">Version 2.4.1</p>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `;

    const w = window.open('', '_blank', 'noopener,noreferrer');
    if (!w) return;
    w.document.open();
    w.document.write(printableHtml);
    w.document.close();
  };

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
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
               onClick={() => openPolicy(index)}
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
          <button
            type="button"
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 py-4 text-primary font-medium hover:underline fade-in"
            style={{ animationDelay: '0.5s' }}
          >
            <Download className="w-5 h-5" />
            Download Full PDF Policy
          </button>

          {/* Version */}
          <p className="text-center text-muted-foreground text-sm pb-8 fade-in" style={{ animationDelay: '0.6s' }}>
            Version 2.4.1
          </p>
        </div>
      </div>

      {/* Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          {selectedPolicy ? (
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <selectedPolicy.icon className="w-5 h-5 text-primary" />
                {selectedPolicy.title}
              </DialogTitle>
              <DialogDescription className="space-y-3">
                <p className="text-foreground leading-relaxed">{selectedPolicy.description}</p>
                <p className="text-muted-foreground leading-relaxed">{selectedPolicy.details}</p>
              </DialogDescription>
            </DialogHeader>
          ) : null}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default PrivacyPolicyPage;
