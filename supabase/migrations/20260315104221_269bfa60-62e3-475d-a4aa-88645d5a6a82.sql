
-- Create storage bucket for medical documents
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('medical-documents', 'medical-documents', false, 10485760)
ON CONFLICT (id) DO NOTHING;

-- Create medical_documents table to track uploads
CREATE TABLE IF NOT EXISTS public.medical_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL DEFAULT 'pdf',
  file_size text,
  storage_path text NOT NULL,
  category text DEFAULT 'Uncategorized',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.medical_documents ENABLE ROW LEVEL SECURITY;

-- Users can only see their own documents
CREATE POLICY "Users can view own documents"
  ON public.medical_documents FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own documents"
  ON public.medical_documents FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own documents"
  ON public.medical_documents FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Storage RLS policies
CREATE POLICY "Users can upload own medical docs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'medical-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can view own medical docs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'medical-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own medical docs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'medical-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
