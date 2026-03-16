
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS national_id text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS facility_license text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city text;

DROP FUNCTION IF EXISTS public.get_active_incidents_with_profiles();

CREATE FUNCTION public.get_active_incidents_with_profiles()
RETURNS TABLE(
  id uuid,
  user_id uuid,
  latitude double precision,
  longitude double precision,
  status text,
  incident_type text,
  description text,
  created_at timestamptz,
  patient_name text,
  blood_type text,
  allergies text[],
  chronic_conditions text[],
  national_id text,
  phone text,
  city text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.id,
    i.user_id,
    i.latitude,
    i.longitude,
    i.status,
    i.incident_type,
    i.description,
    i.created_at,
    COALESCE(p.full_name, 'غير معروف') AS patient_name,
    p.blood_type,
    p.allergies,
    p.chronic_conditions,
    p.national_id,
    p.phone,
    p.city
  FROM public.emergency_incidents i
  LEFT JOIN public.profiles p ON p.user_id = i.user_id
  ORDER BY i.created_at DESC;
$$;
