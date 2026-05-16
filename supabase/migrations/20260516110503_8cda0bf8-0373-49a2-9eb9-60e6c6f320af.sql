
-- 1) Prevent users from escalating their own user_role
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.user_role IS DISTINCT FROM OLD.user_role THEN
    NEW.user_role := OLD.user_role;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_prevent_role_change ON public.profiles;
CREATE TRIGGER profiles_prevent_role_change
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2) Rescue nodes: require authentication to view
DROP POLICY IF EXISTS "Anyone can view available rescuers" ON public.rescue_nodes;
CREATE POLICY "Authenticated users can view available rescuers"
ON public.rescue_nodes FOR SELECT
TO authenticated
USING (is_available = true);

-- 3) Avatars bucket: private + ownership-checked policies
UPDATE storage.buckets SET public = false WHERE id = 'avatars';

DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;

CREATE POLICY "Authenticated users can view avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 4) Restrict SECURITY DEFINER functions to hospital users
CREATE OR REPLACE FUNCTION public.get_active_incidents_with_profiles()
RETURNS TABLE(id uuid, user_id uuid, latitude double precision, longitude double precision, status text, incident_type text, description text, created_at timestamp with time zone, patient_name text, blood_type text, allergies text[], chronic_conditions text[], national_id text, phone text, city text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.user_role = 'hospital'
  ) THEN
    RAISE EXCEPTION 'Access denied: hospital role required';
  END IF;

  RETURN QUERY
  SELECT
    i.id, i.user_id, i.latitude, i.longitude, i.status, i.incident_type,
    i.description, i.created_at,
    COALESCE(p.full_name, 'غير معروف') AS patient_name,
    p.blood_type, p.allergies, p.chronic_conditions, p.national_id, p.phone, p.city
  FROM public.emergency_incidents i
  LEFT JOIN public.profiles p ON p.user_id = i.user_id
  ORDER BY i.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_emergency_case(incident_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.user_role = 'hospital'
  ) AND NOT EXISTS (
    SELECT 1 FROM public.rescue_nodes WHERE user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Access denied: must be a hospital or registered rescuer';
  END IF;

  UPDATE public.emergency_incidents
  SET responder_id = auth.uid(), status = 'responded'
  WHERE id = incident_id AND status = 'active';
END;
$$;

CREATE OR REPLACE FUNCTION public.get_patient_contacts(patient_user_id uuid)
RETURNS TABLE(id uuid, name text, phone text, relationship text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.user_role = 'hospital'
  ) AND auth.uid() <> patient_user_id THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT ec.id, ec.name, ec.phone, ec.relationship
  FROM public.emergency_contacts ec
  WHERE ec.user_id = patient_user_id;
END;
$$;
