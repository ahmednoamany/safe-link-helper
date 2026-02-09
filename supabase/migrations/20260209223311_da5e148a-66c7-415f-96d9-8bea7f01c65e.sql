
-- RPC to fetch active incidents joined with patient profiles (SECURITY DEFINER bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_active_incidents_with_profiles()
RETURNS TABLE (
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
  chronic_conditions text[]
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    ei.id,
    ei.user_id,
    ei.latitude,
    ei.longitude,
    ei.status,
    ei.incident_type,
    ei.description,
    ei.created_at,
    COALESCE(p.full_name, 'مريض غير معروف') as patient_name,
    p.blood_type,
    p.allergies,
    p.chronic_conditions
  FROM emergency_incidents ei
  LEFT JOIN profiles p ON p.user_id = ei.user_id
  ORDER BY 
    CASE ei.status WHEN 'active' THEN 0 WHEN 'responded' THEN 1 ELSE 2 END,
    ei.created_at DESC;
$$;

-- RPC to accept an emergency case (sets responder and status)
CREATE OR REPLACE FUNCTION public.accept_emergency_case(incident_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE emergency_incidents
  SET responder_id = auth.uid(),
      status = 'responded'
  WHERE id = incident_id AND status = 'active';
END;
$$;

-- RPC to resolve a case
CREATE OR REPLACE FUNCTION public.resolve_emergency_case(incident_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE emergency_incidents
  SET status = 'resolved',
      resolved_at = now(),
      response_time_seconds = EXTRACT(EPOCH FROM (now() - created_at))::integer
  WHERE id = incident_id AND responder_id = auth.uid();
END;
$$;
