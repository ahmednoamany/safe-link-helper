
-- 1. Verified-hospital flag (cannot be self-assigned)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hospital_verified boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Nobody can self-register as an already-verified hospital
    NEW.hospital_verified := false;
    RETURN NEW;
  END IF;

  IF NEW.user_role IS DISTINCT FROM OLD.user_role THEN
    NEW.user_role := OLD.user_role;
  END IF;
  NEW.hospital_verified := OLD.hospital_verified;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_role_self_escalation_ins ON public.profiles;
DROP TRIGGER IF EXISTS prevent_role_self_escalation_upd ON public.profiles;

CREATE TRIGGER prevent_role_self_escalation_ins
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

CREATE TRIGGER prevent_role_self_escalation_upd
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2. Central verified-hospital check
CREATE OR REPLACE FUNCTION public.is_verified_hospital(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id
      AND user_role = 'hospital'
      AND hospital_verified = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_verified_hospital(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_verified_hospital(uuid) TO authenticated, service_role;

-- 3. Incidents visibility requires a VERIFIED hospital
DROP POLICY IF EXISTS "Hospital users can view all incidents" ON public.emergency_incidents;
CREATE POLICY "Verified hospitals can view all incidents"
ON public.emergency_incidents FOR SELECT TO authenticated
USING (public.is_verified_hospital(auth.uid()));

-- 4. Harden SECURITY DEFINER functions: verified hospital + minimal data
CREATE OR REPLACE FUNCTION public.get_patient_contacts(patient_user_id uuid)
RETURNS TABLE(id uuid, name text, phone text, relationship text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  -- Only the patient themselves, or a verified hospital that is handling an
  -- active/responded incident for this patient.
  IF auth.uid() <> patient_user_id
     AND NOT (
       public.is_verified_hospital(auth.uid())
       AND EXISTS (
         SELECT 1 FROM public.emergency_incidents i
         WHERE i.user_id = patient_user_id
           AND i.status IN ('active', 'responded')
       )
     )
  THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT ec.id, ec.name, ec.phone, ec.relationship
  FROM public.emergency_contacts ec
  WHERE ec.user_id = patient_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_active_incidents_with_profiles()
RETURNS TABLE(id uuid, user_id uuid, latitude double precision, longitude double precision, status text, incident_type text, description text, created_at timestamp with time zone, patient_name text, blood_type text, allergies text[], chronic_conditions text[], national_id text, phone text, city text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_verified_hospital(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: verified hospital role required';
  END IF;

  RETURN QUERY
  SELECT
    i.id, i.user_id, i.latitude, i.longitude, i.status, i.incident_type,
    i.description, i.created_at,
    COALESCE(p.full_name, 'غير معروف') AS patient_name,
    p.blood_type, p.allergies, p.chronic_conditions, p.national_id, p.phone, p.city
  FROM public.emergency_incidents i
  LEFT JOIN public.profiles p ON p.user_id = i.user_id
  -- Only incidents that still need a response; resolved cases stop exposing PHI
  WHERE i.status IN ('active', 'responded')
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
  IF NOT public.is_verified_hospital(auth.uid())
     AND NOT EXISTS (SELECT 1 FROM public.rescue_nodes WHERE user_id = auth.uid())
  THEN
    RAISE EXCEPTION 'Access denied: must be a verified hospital or registered rescuer';
  END IF;

  UPDATE public.emergency_incidents
  SET responder_id = auth.uid(), status = 'responded'
  WHERE id = incident_id AND status = 'active';
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_emergency_case(incident_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  UPDATE public.emergency_incidents
  SET status = 'resolved',
      resolved_at = now(),
      response_time_seconds = EXTRACT(EPOCH FROM (now() - created_at))::integer
  WHERE id = incident_id AND responder_id = auth.uid();
END;
$$;

-- 5. Lock down EXECUTE: no anon access, trigger functions not callable via API
REVOKE ALL ON FUNCTION public.get_patient_contacts(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_active_incidents_with_profiles() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_emergency_case(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.resolve_emergency_case(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_patient_contacts(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_active_incidents_with_profiles() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.accept_emergency_case(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.resolve_emergency_case(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.prevent_role_self_escalation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- 6. Avatars: owner-scoped SELECT only (idempotent re-assert)
DROP POLICY IF EXISTS "Authenticated users can view avatars" ON storage.objects;

-- 7. rescue_nodes: hide precise location of unavailable rescuers from others
DROP POLICY IF EXISTS "Authenticated users can view available rescuers" ON public.rescue_nodes;
CREATE POLICY "Authenticated users can view available rescuers"
ON public.rescue_nodes FOR SELECT TO authenticated
USING (is_available = true OR auth.uid() = user_id);
