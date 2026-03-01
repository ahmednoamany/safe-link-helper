import { useNavigate } from 'react-router-dom';
import { ArrowLeft, QrCode, Download, Share2, Shield, Lock, Printer } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/context/AppContext';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from '@/hooks/use-toast';

const FamilyQRPage = () => {
  const navigate = useNavigate();
  const { user } = useApp();
  const { toast } = useToast();

  const emergencyProfileUrl = `${window.location.origin}/medical-id?uid=${user.id || 'guest'}&mode=public`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Emergency Profile - ${user.fullName}`,
          text: 'Scan this QR code to view emergency medical information',
          url: emergencyProfileUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      await navigator.clipboard.writeText(emergencyProfileUrl);
      toast({ title: 'Link Copied', description: 'Emergency profile link copied to clipboard.' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold ml-2">Family Emergency QR</h1>
        </div>

        <div className="p-6 space-y-6">
          {/* Info */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Emergency QR Code</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Print and attach to a child's bag or elder's ID card. When scanned, it shows a limited emergency profile.
            </p>
          </div>

          {/* QR Card */}
          <Card className="border-primary/20 overflow-hidden">
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-6 flex flex-col items-center">
              <div className="bg-white p-4 rounded-2xl shadow-lg mb-4">
                <QRCodeSVG
                  value={emergencyProfileUrl}
                  size={200}
                  level="H"
                  includeMargin
                  imageSettings={{
                    src: '/favicon.ico',
                    x: undefined,
                    y: undefined,
                    height: 30,
                    width: 30,
                    excavate: true,
                  }}
                />
              </div>
              <p className="text-sm font-semibold text-foreground">{user.fullName}</p>
              <p className="text-xs text-muted-foreground">Blood Type: {user.bloodType || 'Not Set'}</p>
            </div>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" />
                <span>Shows limited info: Name, blood type, emergency contact only</span>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Badge */}
          <div className="flex items-center justify-center">
            <Badge variant="outline" className="gap-1.5 border-success/30 text-success">
              <Shield className="w-3 h-3" />
              Privacy Protected — No sensitive data exposed
            </Badge>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-12 gap-2" onClick={handlePrint}>
              <Printer className="w-4 h-4" />
              Print QR
            </Button>
            <Button className="h-12 gap-2" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>

          {/* Tips */}
          <div className="bg-secondary/50 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Where to Use</p>
            <div className="space-y-1.5 text-sm text-foreground">
              <p>• Attach to children's school bags</p>
              <p>• Place on elderly family members' ID cards</p>
              <p>• Stick on car dashboards for accident emergencies</p>
              <p>• Add to sports equipment or helmets</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FamilyQRPage;
