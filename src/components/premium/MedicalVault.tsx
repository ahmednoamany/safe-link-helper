import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';
import {
  FileText, Image, Upload, Trash2, Calendar, File, Plus, Loader2,
} from 'lucide-react';

interface MedicalDocument {
  id: string;
  file_name: string;
  file_type: string;
  file_size: string | null;
  storage_path: string;
  category: string;
  created_at: string;
}

const MedicalVault = () => {
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const loadDocuments = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) { setLoading(false); return; }

    const { data, error } = await supabase
      .from('medical_documents')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    if (!error && data) setDocuments(data as MedicalDocument[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);

  const handleUpload = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      toast({ title: 'Error', description: 'Please sign in first', variant: 'destructive' });
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.jpg,.jpeg,.png,.webp';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const filePath = `${session.user.id}/${Date.now()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('medical-documents')
        .upload(filePath, file);

      if (uploadError) {
        toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
        setUploading(false);
        return;
      }

      // Save metadata
      const fileType = file.type.includes('pdf') ? 'pdf' : 'image';
      const fileSize = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

      const { error: dbError } = await supabase
        .from('medical_documents')
        .insert({
          user_id: session.user.id,
          file_name: file.name,
          file_type: fileType,
          file_size: fileSize,
          storage_path: filePath,
          category: fileType === 'pdf' ? 'Document' : 'Image',
        });

      if (dbError) {
        toast({ title: 'Error', description: 'Failed to save document record', variant: 'destructive' });
      } else {
        toast({ title: 'Uploaded', description: file.name });
        await loadDocuments();
      }
      setUploading(false);
    };
    input.click();
  };

  const handleDelete = async (doc: MedicalDocument) => {
    // Delete from storage
    await supabase.storage.from('medical-documents').remove([doc.storage_path]);
    // Delete metadata
    const { error } = await supabase.from('medical_documents').delete().eq('id', doc.id);
    if (error) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    } else {
      setDocuments(prev => prev.filter(d => d.id !== doc.id));
      toast({ title: 'Deleted', description: doc.file_name });
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Upload Button */}
      <Button
        onClick={handleUpload}
        disabled={uploading}
        className="w-full h-11 rounded-xl gap-2"
      >
        {uploading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
        ) : (
          <><Plus className="w-4 h-4" /> Add New Document</>
        )}
      </Button>

      {/* Documents List */}
      {documents.length === 0 ? (
        <div className="text-center py-10 rounded-xl bg-secondary/30 border border-dashed border-border">
          <File className="w-10 h-10 mx-auto mb-2 text-muted-foreground opacity-40" />
          <p className="text-sm text-muted-foreground">No documents uploaded yet</p>
          <p className="text-xs text-muted-foreground mt-1">Upload medical records, prescriptions, or images</p>
        </div>
      ) : (
        <ScrollArea className="max-h-[320px]">
          <div className="space-y-2 pr-2">
            {documents.map((doc) => (
              <Card key={doc.id} className="border-border/60 bg-card hover:shadow-sm transition-shadow">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      doc.file_type === 'pdf' ? 'bg-destructive/10' : 'bg-success/10'
                    }`}>
                      {doc.file_type === 'pdf' ? (
                        <FileText className="w-5 h-5 text-destructive" />
                      ) : (
                        <Image className="w-5 h-5 text-success" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{doc.file_name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(doc.created_at)}
                        </span>
                        {doc.file_size && (
                          <span className="text-[10px] text-muted-foreground">{doc.file_size}</span>
                        )}
                      </div>
                    </div>

                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                      onClick={() => handleDelete(doc)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};

export default MedicalVault;
