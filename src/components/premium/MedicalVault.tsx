import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '@/context/SubscriptionContext';
import FeatureGate from './FeatureGate';
import { 
  FileText, 
  Image, 
  Upload, 
  Trash2, 
  Download, 
  Eye,
  Calendar,
  File
} from 'lucide-react';

interface MedicalDocument {
  id: string;
  name: string;
  type: 'pdf' | 'image';
  size: string;
  uploadedAt: string;
  category: string;
}

const mockDocuments: MedicalDocument[] = [
  {
    id: '1',
    name: 'Blood Test Results.pdf',
    type: 'pdf',
    size: '1.2 MB',
    uploadedAt: '2024-01-15',
    category: 'Lab Results',
  },
  {
    id: '2',
    name: 'X-Ray Scan.jpg',
    type: 'image',
    size: '3.5 MB',
    uploadedAt: '2024-01-10',
    category: 'Imaging',
  },
  {
    id: '3',
    name: 'Prescription.pdf',
    type: 'pdf',
    size: '0.5 MB',
    uploadedAt: '2024-01-05',
    category: 'Prescriptions',
  },
];

const MedicalVaultContent = () => {
  const [documents, setDocuments] = useState<MedicalDocument[]>(mockDocuments);

  const handleUpload = () => {
    // Simulate file upload
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.jpg,.jpeg,.png';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const newDoc: MedicalDocument = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type.includes('pdf') ? 'pdf' : 'image',
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          uploadedAt: new Date().toISOString().split('T')[0],
          category: 'Uncategorized',
        };
        setDocuments(prev => [newDoc, ...prev]);
      }
    };
    input.click();
  };

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Upload Button */}
      <Button 
        onClick={handleUpload}
        className="w-full bg-gradient-to-r from-primary to-primary/80"
      >
        <Upload className="w-4 h-4 mr-2" />
        Upload Medical Document
      </Button>

      {/* Documents List */}
      <div className="space-y-3">
        {documents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <File className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No documents uploaded yet</p>
            <p className="text-sm">Upload your medical records for safekeeping</p>
          </div>
        ) : (
          documents.map((doc) => (
            <Card key={doc.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    doc.type === 'pdf' ? 'bg-destructive/10' : 'bg-success/10'
                  }`}>
                    {doc.type === 'pdf' ? (
                      <FileText className="w-5 h-5 text-destructive" />
                    ) : (
                      <Image className="w-5 h-5 text-success" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{doc.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {doc.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {doc.uploadedAt}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(doc.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

const MedicalVault = () => {
  const { subscription } = useSubscription();

  if (!subscription.isPremium) {
    return (
      <FeatureGate 
        feature="medical_vault"
        title="Medical Document Vault"
        description="Securely store and access your medical records, prescriptions, and health documents anytime."
      >
        <MedicalVaultContent />
      </FeatureGate>
    );
  }

  return <MedicalVaultContent />;
};

export default MedicalVault;
