
-- Phase 4: Add medical information to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS blood_type text,
ADD COLUMN IF NOT EXISTS allergies text[],
ADD COLUMN IF NOT EXISTS medications text[],
ADD COLUMN IF NOT EXISTS chronic_conditions text[],
ADD COLUMN IF NOT EXISTS emergency_notes text,
ADD COLUMN IF NOT EXISTS age integer,
ADD COLUMN IF NOT EXISTS accessibility_mode text DEFAULT 'standard';

-- Phase 5: Create incident_recordings table for evidence
CREATE TABLE IF NOT EXISTS public.incident_recordings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  incident_id UUID,
  type text NOT NULL CHECK (type IN ('video', 'audio', 'photo')),
  storage_path text NOT NULL,
  duration_seconds integer,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.incident_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own recordings" 
ON public.incident_recordings FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own recordings" 
ON public.incident_recordings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own recordings" 
ON public.incident_recordings FOR DELETE 
USING (auth.uid() = user_id);

-- Phase 3: Create rescue_nodes table for rescuers network
CREATE TABLE IF NOT EXISTS public.rescue_nodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  is_available boolean DEFAULT true,
  latitude double precision,
  longitude double precision,
  skills text[],
  certifications text[],
  rating numeric(3,2) DEFAULT 5.0,
  total_rescues integer DEFAULT 0,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.rescue_nodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available rescuers" 
ON public.rescue_nodes FOR SELECT 
USING (is_available = true);

CREATE POLICY "Users can manage their rescuer profile" 
ON public.rescue_nodes FOR ALL 
USING (auth.uid() = user_id);

-- Create emergency_incidents table
CREATE TABLE IF NOT EXISTS public.emergency_incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'responded', 'resolved', 'cancelled')),
  latitude double precision,
  longitude double precision,
  incident_type text,
  description text,
  responder_id UUID,
  response_time_seconds integer,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.emergency_incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own incidents" 
ON public.emergency_incidents FOR SELECT 
USING (auth.uid() = user_id OR auth.uid() = responder_id);

CREATE POLICY "Users can create incidents" 
ON public.emergency_incidents FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their incidents" 
ON public.emergency_incidents FOR UPDATE 
USING (auth.uid() = user_id OR auth.uid() = responder_id);

-- Enable realtime for emergency incidents
ALTER PUBLICATION supabase_realtime ADD TABLE public.emergency_incidents;

-- Create storage bucket for recordings
INSERT INTO storage.buckets (id, name, public) 
VALUES ('incident-recordings', 'incident-recordings', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for recordings
CREATE POLICY "Users can upload their own recordings"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'incident-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own recordings"
ON storage.objects FOR SELECT
USING (bucket_id = 'incident-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own recordings"
ON storage.objects FOR DELETE
USING (bucket_id = 'incident-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);
