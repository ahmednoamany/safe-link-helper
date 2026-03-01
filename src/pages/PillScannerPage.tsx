import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Pill, Search, AlertTriangle, Check, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface MedicationResult {
  name: string;
  genericName: string;
  dosage: string;
  usage: string;
  warnings: string[];
  interactions: string[];
}

const MOCK_MEDICATIONS: Record<string, MedicationResult> = {
  default: {
    name: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin Trihydrate',
    dosage: '500mg capsule, 3 times daily',
    usage: 'Antibiotic used to treat bacterial infections including respiratory, urinary, and skin infections.',
    warnings: ['May cause allergic reactions', 'Take with food to reduce stomach upset', 'Complete full course even if feeling better'],
    interactions: ['Warfarin', 'Methotrexate', 'Oral contraceptives'],
  },
};

const PillScannerPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<MedicationResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewImage(ev.target?.result as string);
      simulateScan();
    };
    reader.readAsDataURL(file);
  };

  const simulateScan = () => {
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      setScanning(false);
      setResult(MOCK_MEDICATIONS.default);
    }, 2500);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setPreviewImage(null);
    simulateScan();
  };

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold ml-2">AI Pill Scanner</h1>
          <Badge variant="secondary" className="ml-auto text-xs">Beta</Badge>
        </div>

        <div className="p-6 space-y-6">
          {/* Camera Section */}
          <div className="relative">
            {previewImage ? (
              <div className="rounded-2xl overflow-hidden border border-border">
                <img src={previewImage} alt="Scanned medication" className="w-full h-56 object-cover" />
              </div>
            ) : (
              <button
                onClick={handleCapture}
                className="w-full h-56 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 flex flex-col items-center justify-center gap-3 hover:bg-primary/10 transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-primary" />
                </div>
                <p className="text-sm font-medium text-primary">Scan Medication</p>
                <p className="text-xs text-muted-foreground">Take a photo of the pill or bottle</p>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Manual Search */}
          <div className="flex gap-2">
            <Input
              placeholder="Or search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} size="icon" variant="outline">
              <Search className="w-4 h-4" />
            </Button>
          </div>

          {/* Scanning State */}
          {scanning && (
            <div className="flex flex-col items-center py-8 gap-4 fade-in">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <Pill className="w-10 h-10 text-primary" />
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing medication...
              </div>
            </div>
          )}

          {/* Result */}
          {result && !scanning && (
            <div className="space-y-4 fade-in">
              <Card className="border-primary/20">
                <CardContent className="pt-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Pill className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-foreground">{result.name}</h3>
                      <p className="text-sm text-muted-foreground">{result.genericName}</p>
                    </div>
                    <Badge className="ml-auto bg-success/10 text-success border-0">
                      <Check className="w-3 h-3 mr-1" />
                      Identified
                    </Badge>
                  </div>

                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Dosage</p>
                    <p className="text-sm text-foreground">{result.dosage}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Usage</p>
                    <p className="text-sm text-foreground">{result.usage}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-warning" />
                      Warnings
                    </p>
                    <div className="space-y-1.5">
                      {result.warnings.map((w, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-warning mt-1.5 shrink-0" />
                          <span className="text-foreground">{w}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Drug Interactions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.interactions.map((d, i) => (
                        <Badge key={i} variant="outline" className="text-xs border-destructive/30 text-destructive">{d}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button variant="outline" className="w-full" onClick={() => { setResult(null); setPreviewImage(null); setSearchQuery(''); }}>
                Scan Another Medication
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default PillScannerPage;
